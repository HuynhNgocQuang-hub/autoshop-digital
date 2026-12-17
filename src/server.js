const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');
const { getConfig } = require('./config');
const { createStore } = require('./store');
const { parsePaymentWebhook } = require('./payment_parser');

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie;
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function makeSessionCookie(token, req, clear = false) {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  const secure = proto.includes('https') ? '; Secure' : '';
  if (clear) {
    return `autoshop_sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
  }
  return `autoshop_sid=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}${secure}`;
}

function safeNextPath(raw, fallback) {
  const s = String(raw || '').trim();
  if (!s || !s.startsWith('/') || s.startsWith('//')) return fallback;
  return s;
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function sendFile(res, filePath, contentType, downloadName = null) {
  if (!fs.existsSync(filePath)) {
    return sendJson(res, 404, { error: 'File not found' });
  }
  const stat = fs.statSync(filePath);
  const headers = {
    'Content-Type': contentType,
    'Content-Length': stat.size,
  };
  if (downloadName) {
    headers['Content-Disposition'] = `attachment; filename="${downloadName}"`;
  }
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function buildVietQrUrl(cfg, order) {
  if (!cfg.bankAccount) return null;
  const base = `https://img.vietqr.io/image/${encodeURIComponent(cfg.bankBin)}-${encodeURIComponent(cfg.bankAccount)}-compact2.png`;
  const params = new URLSearchParams({
    amount: String(order.amountVnd),
    addInfo: order.orderCode,
  });
  if (cfg.bankAccountName) {
    params.set('accountName', cfg.bankAccountName);
  }
  return `${base}?${params.toString()}`;
}

function createApp(customConfig = {}) {
  const cfg = { ...getConfig(), ...customConfig };
  const store = createStore(cfg.dataDir);
  const startedAt = Date.now();

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = url.pathname;
      const cookies = parseCookies(req);
      const session = cookies.autoshop_sid ? store.getSession(cookies.autoshop_sid) : null;

      if (req.method === 'GET' && pathname === '/api/auth/me') {
        if (!session) {
          return sendJson(res, 200, { authenticated: false, user: null });
        }
        return sendJson(res, 200, {
          authenticated: true,
          user: { id: session.userId, name: session.name, email: session.email, role: session.role },
          dashboardUrl: session.role === 'admin' ? '/admin' : '/customer',
        });
      }

      if (req.method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        const result = store.registerUser({
          name: body.name,
          email: body.email,
          password: body.password,
        });
        if (result.error) {
          return sendJson(res, 400, { error: result.error });
        }
        const sess = store.createSession(result.user);
        return sendJson(
          res,
          201,
          { ok: true, user: result.user, redirectTo: '/customer' },
          { 'Set-Cookie': makeSessionCookie(sess.token, req) }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const id = String(body.identifier || body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!id || !password) {
          return sendJson(res, 400, { error: 'Vui lòng nhập tài khoản và mật khẩu.' });
        }

        const adminPass = String(cfg.adminPassword || cfg.adminToken);
        const isAdminId = id === cfg.adminUsername.toLowerCase() || id === 'admin@autoshop.local';
        if (isAdminId && safeEqual(password, adminPass)) {
          const adminUser = { id: 'ADMIN', name: 'Quản trị viên', email: cfg.adminUsername, role: 'admin' };
          const sess = store.createSession(adminUser);
          return sendJson(
            res,
            200,
            { ok: true, user: adminUser, redirectTo: safeNextPath(body.next, '/admin') },
            { 'Set-Cookie': makeSessionCookie(sess.token, req) }
          );
        }

        const customer = store.authenticateCustomer({ email: id, password });
        if (!customer) {
          return sendJson(res, 401, { error: 'Sai tài khoản hoặc mật khẩu.' });
        }
        const sess = store.createSession(customer);
        return sendJson(
          res,
          200,
          { ok: true, user: customer, redirectTo: safeNextPath(body.next, '/customer') },
          { 'Set-Cookie': makeSessionCookie(sess.token, req) }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/logout') {
        if (cookies.autoshop_sid) store.deleteSession(cookies.autoshop_sid);
        return sendJson(
          res,
          200,
          { ok: true, redirectTo: '/login?logged_out=1' },
          { 'Set-Cookie': makeSessionCookie('', req, true) }
        );
      }

      if (req.method === 'GET' && pathname === '/logout') {
        if (cookies.autoshop_sid) store.deleteSession(cookies.autoshop_sid);
        res.writeHead(302, {
          Location: '/login?logged_out=1',
          'Set-Cookie': makeSessionCookie('', req, true),
        });
        return res.end();
      }

      if (req.method === 'GET' && pathname === '/api/health') {
        const treasury = store.getTreasury();
        const bundlesReady = store.getProducts().every((p) =>
          fs.existsSync(path.join(cfg.bundlesDir, p.bundleFile))
        );
        return sendJson(res, 200, {
          status: 'ALIVE',
          shopName: cfg.shopName,
          uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
          bankConfigured: Boolean(cfg.bankAccount),
          bundlesReady,
          treasury: {
            paidOrdersCount: treasury.paidOrdersCount,
            totalRevenueVnd: treasury.totalRevenueVnd,
            totalExpensesVnd: treasury.totalExpensesVnd,
            netProfitVnd: treasury.netProfitVnd,
          },
        });
      }

      if (req.method === 'GET' && pathname === '/api/products') {
        return sendJson(res, 200, {
          shopName: cfg.shopName,
          bankConfigured: Boolean(cfg.bankAccount),
          supportZalo: cfg.supportZalo,
          products: store.getProducts(),
        });
      }

      if (req.method === 'GET' && pathname.startsWith('/api/promo/')) {
        const code = decodeURIComponent(pathname.slice('/api/promo/'.length));
        return sendJson(res, 200, store.validatePromo(code));
      }

      if (req.method === 'POST' && pathname === '/api/orders') {
        const body = await readJsonBody(req);
        const customerEmail = body.customerEmail || (session && session.role === 'customer' ? session.email : '');
        const order = store.createOrder({
          productId: body.productId,
          customerEmail,
          promoCode: body.promoCode,
          paymentMethod: cfg.bankAccount ? 'VIETQR' : 'SANDBOX_NO_BANK',
        });
        if (!order) return sendJson(res, 404, { error: 'Product not found' });

        return sendJson(res, 201, {
          orderCode: order.orderCode,
          productId: order.productId,
          productName: order.productName,
          originalAmountVnd: order.originalAmountVnd,
          discountVnd: order.discountVnd,
          promoCode: order.promoCode,
          amountVnd: order.amountVnd,
          status: order.status,
          paymentMode: order.paymentMethod,
          vietqrUrl: buildVietQrUrl(cfg, order),
          bankInfo: cfg.bankAccount
            ? {
                bankBin: cfg.bankBin,
                bankLabel: cfg.bankLabel,
                bankAccount: cfg.bankAccount,
                accountName: cfg.bankAccountName,
              }
            : null,
        });
      }

      if (req.method === 'GET' && pathname.startsWith('/api/orders/')) {
        const orderCode = decodeURIComponent(pathname.slice('/api/orders/'.length));
        const order = store.getOrder(orderCode);
        if (!order) return sendJson(res, 404, { error: 'Order not found' });

        return sendJson(res, 200, {
          orderCode: order.orderCode,
          productName: order.productName,
          amountVnd: order.amountVnd,
          status: order.status,
          createdAt: order.createdAt,
          paidAt: order.paidAt,
          downloadCount: order.downloadCount || 0,
          licenseKey: order.status === 'PAID' ? order.licenseKey : null,
          downloadUrl: order.status === 'PAID' ? `/download/${order.downloadToken}` : null,
          vietqrUrl: order.status === 'PENDING' ? buildVietQrUrl(cfg, order) : null,
          bankInfo: order.status === 'PENDING' && cfg.bankAccount
            ? {
                bankBin: cfg.bankBin,
                bankLabel: cfg.bankLabel,
                bankAccount: cfg.bankAccount,
                accountName: cfg.bankAccountName,
              }
            : null,
        });
      }

      if (req.method === 'GET' && pathname === '/api/customer/orders') {
        const email = (url.searchParams.get('email') || '').trim();
        if (!email || !email.includes('@') || !email.includes('.')) {
          return sendJson(res, 400, { error: 'Vui lòng nhập email hợp lệ' });
        }
        const orders = store.getOrdersByEmail(email).map((o) => ({
          orderCode: o.orderCode,
          productName: o.productName,
          amountVnd: o.amountVnd,
          status: o.status,
          createdAt: o.createdAt,
          paidAt: o.paidAt,
          downloadCount: o.downloadCount || 0,
          licenseKey: o.status === 'PAID' ? o.licenseKey : null,
          downloadUrl: o.status === 'PAID' ? `/download/${o.downloadToken}` : null,
          vietqrUrl: o.status === 'PENDING' ? buildVietQrUrl(cfg, o) : null,
        }));
        return sendJson(res, 200, { email, orders });
      }

      if (req.method === 'POST' && pathname === '/api/webhook/payment') {
        const secret = req.headers['x-webhook-secret'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
        if (secret !== cfg.webhookSecret) {
          return sendJson(res, 401, { error: 'Invalid webhook secret' });
        }
        const body = await readJsonBody(req);
        const transactions = parsePaymentWebhook(body);
        if (transactions.length === 0) {
          return sendJson(res, 400, { error: 'No valid transaction found in payload' });
        }

        const results = [];
        for (const tx of transactions) {
          const existing = store.getOrder(tx.orderCode);
          if (!existing) {
            results.push({ orderCode: tx.orderCode, ok: false, reason: 'Order not found' });
            continue;
          }
          if (tx.amountVnd > 0 && tx.amountVnd < existing.amountVnd) {
            results.push({ orderCode: tx.orderCode, ok: false, reason: 'Insufficient payment amount' });
            continue;
          }
          const confirmed = store.confirmOrder(tx.orderCode, `webhook:${tx.provider}`);
          results.push({
            ok: true,
            orderCode: confirmed.orderCode,
            status: confirmed.status,
            licenseKey: confirmed.licenseKey,
            downloadUrl: `/download/${confirmed.downloadToken}`,
          });
        }

        if (results.length === 1 && !results[0].ok) {
          const code = results[0].reason === 'Order not found' ? 404 : 400;
          return sendJson(res, code, { error: results[0].reason });
        }
        if (results.length === 1) {
          return sendJson(res, 200, results[0]);
        }
        return sendJson(res, 200, { ok: true, processed: results });
      }

      if (pathname.startsWith('/api/admin/')) {
        const token = req.headers['x-admin-token'] || url.searchParams.get('token');
        const isAdminSession = Boolean(session && session.role === 'admin');
        if (token !== cfg.adminToken && !isAdminSession) {
          return sendJson(res, 401, { error: 'Unauthorized admin token' });
        }

        if (req.method === 'GET' && pathname === '/api/admin/treasury') {
          return sendJson(res, 200, {
            bankConfigured: Boolean(cfg.bankAccount),
            ...store.getTreasury(),
          });
        }

        if (req.method === 'GET' && pathname === '/api/admin/orders.csv') {
          const { orders } = store.getTreasury();
          const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
          const header = ['OrderCode', 'Product', 'CustomerEmail', 'PromoCode', 'AmountVND', 'Status', 'CreatedAt', 'PaidAt', 'DownloadCount'];
          const rows = orders.map((o) =>
            [o.orderCode, o.productName, o.customerEmail, o.promoCode || '', o.amountVnd, o.status, o.createdAt, o.paidAt || '', o.downloadCount || 0]
              .map(esc)
              .join(',')
          );
          const csv = '\ufeff' + [header.join(','), ...rows].join('\n');
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="autoshop-orders.csv"',
            'Content-Length': Buffer.byteLength(csv),
          });
          return res.end(csv);
        }

        if (req.method === 'POST' && pathname === '/api/admin/expenses') {
          const body = await readJsonBody(req);
          if (!body.title || Number(body.amountVnd) <= 0) {
            return sendJson(res, 400, { error: 'Valid title and positive amountVnd required' });
          }
          const expense = store.addExpense(body);
          return sendJson(res, 201, expense);
        }

        const confirmMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/confirm$/);
        if (req.method === 'POST' && confirmMatch) {
          const orderCode = decodeURIComponent(confirmMatch[1]);
          const confirmed = store.confirmOrder(orderCode, 'admin');
          if (!confirmed) return sendJson(res, 404, { error: 'Order not found' });
          return sendJson(res, 200, {
            ok: true,
            orderCode: confirmed.orderCode,
            status: confirmed.status,
            licenseKey: confirmed.licenseKey,
            downloadUrl: `/download/${confirmed.downloadToken}`,
          });
        }

        const cancelMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/cancel$/);
        if (req.method === 'POST' && cancelMatch) {
          const orderCode = decodeURIComponent(cancelMatch[1]);
          const cancelled = store.cancelOrder(orderCode);
          if (!cancelled) return sendJson(res, 404, { error: 'Order not found' });
          return sendJson(res, 200, { ok: true, orderCode: cancelled.orderCode, status: cancelled.status });
        }
      }

      if (req.method === 'GET' && pathname.startsWith('/preview/')) {
        const slug = decodeURIComponent(pathname.slice('/preview/'.length)).replace(/[^a-z0-9-]/gi, '');
        const customPreview = path.join(cfg.rootDir, 'products', slug, 'preview.html');
        if (fs.existsSync(customPreview)) {
          store.recordVisit('previews');
          return sendFile(res, customPreview, 'text/html; charset=utf-8');
        }
        const htmlPreview = path.join(cfg.rootDir, 'products', slug, 'index.html');
        if (fs.existsSync(htmlPreview)) {
          store.recordVisit('previews');
          return sendFile(res, htmlPreview, 'text/html; charset=utf-8');
        }
        const pyPreview = path.join(cfg.rootDir, 'products', slug, 'csv_to_invoices.py');
        if (fs.existsSync(pyPreview)) {
          store.recordVisit('previews');
          return sendFile(res, pyPreview, 'text/plain; charset=utf-8');
        }
        return sendJson(res, 404, { error: 'Preview not available' });
      }

      if (req.method === 'GET' && pathname.startsWith('/download/')) {
        const token = decodeURIComponent(pathname.slice('/download/'.length));
        const order = store.findOrderByDownloadToken(token);
        if (!order) return sendJson(res, 403, { error: 'Invalid or unpaid download token' });
        const bundlePath = path.join(cfg.bundlesDir, order.bundleFile);
        return sendFile(res, bundlePath, 'application/zip', order.bundleFile);
      }

      if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html' || pathname === '/guest')) {
        store.recordVisit('home');
        return sendFile(res, path.join(cfg.publicDir, 'index.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/customer' || pathname === '/customer.html')) {
        store.recordVisit('customer');
        return sendFile(res, path.join(cfg.publicDir, 'customer.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/login' || pathname === '/login.html' || pathname === '/register')) {
        return sendFile(res, path.join(cfg.publicDir, 'login.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/admin' || pathname === '/admin.html')) {
        return sendFile(res, path.join(cfg.publicDir, 'admin.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/tools/profit-calculator' || pathname === '/tools/profit-calculator.html')) {
        store.recordVisit('profitCalculator');
        return sendFile(res, path.join(cfg.publicDir, 'tools', 'profit-calculator.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/tools/quick-reply' || pathname === '/tools/quick-reply.html')) {
        store.recordVisit('quickReply');
        return sendFile(res, path.join(cfg.publicDir, 'tools', 'quick-reply.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/tools/vietqr-card' || pathname === '/tools/vietqr-card.html')) {
        store.recordVisit('vietqrCard');
        return sendFile(res, path.join(cfg.publicDir, 'tools', 'vietqr-card.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && pathname === '/robots.txt') {
        const txt = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${url.origin}/sitemap.xml\n`;
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(txt) });
        return res.end(txt);
      }

      if (req.method === 'GET' && pathname === '/sitemap.xml') {
        const paths = ['/', '/customer', '/tools/profit-calculator', '/tools/quick-reply', '/tools/vietqr-card', '/preview/vietqr-pos-kit', '/preview/mini-storefront-template', '/preview/ai-sales-prompts-pack', '/preview/inventory-tracker-kit'];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
          .map((p) => `  <url><loc>${url.origin}${p}</loc></url>`)
          .join('\n')}\n</urlset>\n`;
        res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Content-Length': Buffer.byteLength(xml) });
        return res.end(xml);
      }

      return sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || 'Internal server error' });
    }
  });

  return { server, cfg, store };
}

if (require.main === module) {
  const { server, cfg } = createApp();
  server.listen(cfg.port, () => {
    console.log(`[${cfg.shopName}] listening on http://localhost:${cfg.port}`);
    console.log(`[Bank Mode] ${cfg.bankAccount ? 'VIETQR LIVE (' + cfg.bankAccount + ')' : 'SANDBOX (chưa gắn STK ngân hàng)'}`);
  });
}

module.exports = { createApp };
