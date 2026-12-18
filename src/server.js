const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');
const { getConfig } = require('./config');
const { createStore } = require('./store');
const { parsePaymentWebhook } = require('./payment_parser');
const { signJwt, verifyJwt } = require('./jwt');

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

function makeCookie(name, value, req, maxAgeSec) {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  const secure = proto.includes('https') ? '; Secure' : '';
  if (!maxAgeSec || maxAgeSec <= 0) {
    return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
  }
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`;
}

function getPublicOrigin(req, url) {
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || url.host || 'localhost').split(',')[0].trim();
  return `${proto}://${host}`;
}

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderMaintenanceHtml(shopName, message, supportZalo) {
  const digits = String(supportZalo || '').replace(/[^\d]/g, '');
  const zaloBtn = digits
    ? `<a href="https://zalo.me/${digits}" target="_blank" rel="noopener" style="display:inline-block;margin-top:14px;background:#0068ff;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:700">💬 Liên hệ hỗ trợ Zalo</a>`
    : '';
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(shopName)} — Đang bảo trì</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090d16;color:#f9fafb;font-family:system-ui,-apple-system,sans-serif;padding:20px">
  <div style="max-width:480px;width:100%;background:#111827;border:1px solid #374151;border-radius:16px;padding:28px;text-align:center">
    <div style="font-size:2.2rem;margin-bottom:10px">🛠️</div>
    <h1 style="margin:0 0 10px;font-size:1.35rem">${escHtml(shopName)} đang bảo trì</h1>
    <p style="margin:0;color:#cbd5e1;line-height:1.6">${escHtml(message)}</p>
    ${zaloBtn}
    <div style="margin-top:16px"><a href="/login" style="color:#94a3b8;font-size:0.84rem;text-decoration:none">Đăng nhập tài khoản →</a></div>
  </div>
</body>
</html>`;
}

async function exchangeGoogleCode({ code, codeVerifier, clientId, clientSecret, redirectUri }) {
  const params = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });
  if (codeVerifier) {
    params.set('code_verifier', codeVerifier);
  }
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || 'Google token exchange failed');
  }
  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profile = await userRes.json();
  if (!userRes.ok || !profile.email) {
    throw new Error('Failed to load Google user profile');
  }
  return profile;
}

function safeNextPath(raw, fallback) {
  const s = String(raw || '').trim();
  if (!s || !s.startsWith('/') || s.startsWith('//')) return fallback;
  return s;
}

function roleHome(role) {
  return role === 'admin' ? '/admin' : '/customer';
}

function roleDest(role, next) {
  const n = safeNextPath(next, '');
  if (!n) return roleHome(role);
  if (role === 'admin' && (n.startsWith('/customer') || n === '/login' || n === '/register')) return '/admin';
  if (role !== 'admin' && n.startsWith('/admin')) return '/customer';
  return n;
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...SECURITY_HEADERS,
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
    ...SECURITY_HEADERS,
  };
  if (downloadName) {
    headers['Content-Disposition'] = `attachment; filename="${downloadName}"`;
    headers['Cache-Control'] = 'no-store';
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

function resolveGoogleOAuth(cfg, store) {
  const saved = store.getGoogleOAuthConfig();
  const clientId = cfg.googleClientId || saved.clientId || '';
  const clientSecret = cfg.googleClientSecret || saved.clientSecret || '';
  const redirectUri = cfg.googleRedirectUri || saved.redirectUri || '';
  const adminEmails = (cfg.googleAdminEmails && cfg.googleAdminEmails.length)
    ? cfg.googleAdminEmails
    : (saved.adminEmails || []);
  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    hasClientSecret: Boolean(clientSecret),
    redirectUri,
    adminEmails,
  };
}

function resolveTelegram(cfg, store) {
  const saved = store.getTelegramConfig();
  const botToken = cfg.telegramBotToken || saved.botToken || '';
  const chatId = cfg.telegramChatId || saved.chatId || '';
  return {
    configured: Boolean(botToken && chatId),
    botToken,
    hasBotToken: Boolean(botToken),
    chatId,
  };
}

async function sendTelegramAlert(tgCfg, text, customSender) {
  if (!tgCfg || !tgCfg.configured) return { sent: false };
  try {
    if (typeof customSender === 'function') {
      await customSender({ botToken: tgCfg.botToken, chatId: tgCfg.chatId, text });
      return { sent: true };
    }
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(tgCfg.botToken)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: tgCfg.chatId, text: String(text || '').slice(0, 3500) }),
    });
    return { sent: res.ok, status: res.status };
  } catch {
    return { sent: false };
  }
}

function createApp(customConfig = {}) {
  const cfg = { ...getConfig(), ...customConfig };
  const store = createStore(cfg.dataDir);
  const startedAt = Date.now();
  const jwtSecret = String(cfg.jwtSecret || cfg.webhookSecret || 'autoshop-jwt-secret');

  function issueAuthJwt(user, ttlSec = 7 * 86400) {
    return signJwt(
      {
        sub: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        provider: user.provider || 'local',
        tv: Number(user.tokenVersion || 1),
      },
      jwtSecret,
      ttlSec
    );
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = url.pathname;
      const cookies = parseCookies(req);
      const authHeader = String(req.headers.authorization || '');
      const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
      const rawJwt = bearerMatch ? bearerMatch[1].trim() : cookies.autoshop_jwt || '';
      const jwtPayload = rawJwt ? verifyJwt(rawJwt, jwtSecret) : null;
      const currentTv = jwtPayload ? store.getUserTokenVersion(jwtPayload.sub, jwtPayload.role) : null;
      const tvMatch = jwtPayload && currentTv !== null && Number(jwtPayload.tv || 1) === Number(currentTv);
      const authUser =
        jwtPayload && tvMatch && !store.isJwtRevoked(jwtPayload.jti)
          ? {
              id: jwtPayload.sub,
              name: jwtPayload.name,
              email: jwtPayload.email,
              role: jwtPayload.role,
              provider: jwtPayload.provider || 'local',
              tokenVersion: Number(jwtPayload.tv || 1),
              jti: jwtPayload.jti,
              exp: jwtPayload.exp,
            }
          : null;

      if (req.method === 'GET' && pathname === '/api/auth/me') {
        const gCfg = resolveGoogleOAuth(cfg, store);
        if (!authUser) {
          return sendJson(res, 200, {
            authenticated: false,
            user: null,
            authType: 'JWT',
            googleEnabled: gCfg.configured,
          });
        }
        return sendJson(res, 200, {
          authenticated: true,
          authType: 'JWT',
          googleEnabled: gCfg.configured,
          expiresAt: new Date(authUser.exp * 1000).toISOString(),
          user: {
            id: authUser.id,
            name: authUser.name,
            email: authUser.email,
            role: authUser.role,
            provider: authUser.provider,
          },
          dashboardUrl: authUser.role === 'admin' ? '/admin' : '/customer',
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
        const token = issueAuthJwt(result.user);
        return sendJson(
          res,
          201,
          { ok: true, user: result.user, accessToken: token, tokenType: 'Bearer', redirectTo: '/customer' },
          { 'Set-Cookie': makeCookie('autoshop_jwt', token, req, 7 * 86400) }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const id = String(body.identifier || body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!id || !password) {
          return sendJson(res, 400, { error: 'Vui lòng nhập tài khoản và mật khẩu.' });
        }

        const rate = store.checkLoginRateLimit(id);
        if (!rate.allowed) {
          return sendJson(
            res,
            429,
            { error: `Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau ${rate.retryAfterSec} giây.`, retryAfterSec: rate.retryAfterSec },
            { 'Retry-After': String(rate.retryAfterSec) }
          );
        }

        const ttlSec = body.rememberMe === true ? 30 * 86400 : body.rememberMe === false ? 86400 : 7 * 86400;
        const adminPass = String(cfg.adminPassword || cfg.adminToken);
        const isAdminId = id === cfg.adminUsername.toLowerCase() || id === 'admin@autoshop.local';
        if (isAdminId && safeEqual(password, adminPass)) {
          store.clearLoginFailures(id);
          const tv = store.getUserTokenVersion('ADMIN', 'admin') || 1;
          const adminUser = { id: 'ADMIN', name: 'Quản trị viên', email: cfg.adminUsername, role: 'admin', provider: 'local', tokenVersion: tv };
          const token = issueAuthJwt(adminUser, ttlSec);
          return sendJson(
            res,
            200,
            { ok: true, user: adminUser, accessToken: token, tokenType: 'Bearer', redirectTo: roleDest('admin', body.next) },
            { 'Set-Cookie': makeCookie('autoshop_jwt', token, req, ttlSec) }
          );
        }

        const customer = store.authenticateCustomer({ email: id, password });
        if (!customer) {
          store.recordLoginFailure(id);
          return sendJson(res, 401, { error: 'Sai tài khoản hoặc mật khẩu.' });
        }
        store.clearLoginFailures(id);
        const token = issueAuthJwt(customer, ttlSec);
        return sendJson(
          res,
          200,
          { ok: true, user: customer, accessToken: token, tokenType: 'Bearer', redirectTo: roleDest(customer.role || 'customer', body.next) },
          { 'Set-Cookie': makeCookie('autoshop_jwt', token, req, ttlSec) }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/refresh') {
        if (!authUser) return sendJson(res, 401, { error: 'Chưa đăng nhập.' });
        store.revokeJwt(authUser.jti, authUser.exp);
        const ttlSec = 7 * 86400;
        const token = issueAuthJwt(authUser, ttlSec);
        return sendJson(
          res,
          200,
          { ok: true, accessToken: token, tokenType: 'Bearer', expiresAt: new Date(Date.now() + ttlSec * 1000).toISOString() },
          { 'Set-Cookie': makeCookie('autoshop_jwt', token, req, ttlSec) }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/logout') {
        if (authUser && authUser.jti) store.revokeJwt(authUser.jti, authUser.exp);
        if (cookies.autoshop_sid) store.deleteSession(cookies.autoshop_sid);
        return sendJson(
          res,
          200,
          { ok: true, redirectTo: '/login?logged_out=1' },
          { 'Set-Cookie': [makeCookie('autoshop_jwt', '', req, 0), makeCookie('autoshop_sid', '', req, 0)] }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/logout-all') {
        if (authUser) {
          store.revokeJwt(authUser.jti, authUser.exp);
          store.bumpTokenVersion(authUser.id, authUser.role);
        }
        if (cookies.autoshop_sid) store.deleteSession(cookies.autoshop_sid);
        return sendJson(
          res,
          200,
          { ok: true, redirectTo: '/login?logged_out=all' },
          { 'Set-Cookie': [makeCookie('autoshop_jwt', '', req, 0), makeCookie('autoshop_sid', '', req, 0)] }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/change-password') {
        if (!authUser || authUser.role !== 'customer') {
          return sendJson(res, 401, { error: 'Vui lòng đăng nhập tài khoản khách hàng.' });
        }
        const body = await readJsonBody(req);
        const changed = store.changeCustomerPassword({
          userId: authUser.id,
          currentPassword: body.currentPassword,
          newPassword: body.newPassword,
        });
        if (changed.error) {
          return sendJson(res, 400, { error: changed.error });
        }
        store.revokeJwt(authUser.jti, authUser.exp);
        const token = issueAuthJwt(changed.user, 7 * 86400);
        return sendJson(
          res,
          200,
          { ok: true, message: 'Đổi mật khẩu thành công. Các thiết bị khác đã được đăng xuất.', accessToken: token },
          { 'Set-Cookie': makeCookie('autoshop_jwt', token, req, 7 * 86400) }
        );
      }

      if (req.method === 'GET' && pathname === '/logout') {
        if (authUser && authUser.jti) store.revokeJwt(authUser.jti, authUser.exp);
        if (cookies.autoshop_sid) store.deleteSession(cookies.autoshop_sid);
        res.writeHead(302, {
          Location: '/login?logged_out=1',
          'Set-Cookie': [makeCookie('autoshop_jwt', '', req, 0), makeCookie('autoshop_sid', '', req, 0)],
        });
        return res.end();
      }

      if (req.method === 'GET' && pathname === '/api/auth/google') {
        const gCfg = resolveGoogleOAuth(cfg, store);
        if (!gCfg.configured) {
          res.writeHead(302, { Location: '/login?error=google_not_configured' });
          return res.end();
        }
        const nonce = crypto.randomBytes(16).toString('hex');
        const codeVerifier = crypto.randomBytes(32).toString('base64url');
        const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
        const nextUrl = safeNextPath(url.searchParams.get('next'), '');
        const stateJwt = signJwt({ nonce, codeVerifier, next: nextUrl }, jwtSecret, 600);
        const redirectUri = gCfg.redirectUri || `${getPublicOrigin(req, url)}/api/auth/google/callback`;
        const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
        authUrl.searchParams.set('client_id', gCfg.clientId);
        authUrl.searchParams.set('redirect_uri', redirectUri);
        authUrl.searchParams.set('response_type', 'code');
        authUrl.searchParams.set('scope', 'openid email profile');
        authUrl.searchParams.set('access_type', 'online');
        authUrl.searchParams.set('state', stateJwt);
        authUrl.searchParams.set('code_challenge', codeChallenge);
        authUrl.searchParams.set('code_challenge_method', 'S256');
        authUrl.searchParams.set('prompt', 'select_account');
        res.writeHead(302, {
          Location: authUrl.toString(),
          'Set-Cookie': makeCookie('autoshop_oauth_state', nonce, req, 600),
        });
        return res.end();
      }

      if (req.method === 'GET' && pathname === '/api/auth/google/callback') {
        if (url.searchParams.get('error')) {
          res.writeHead(302, {
            Location: '/login?error=google_cancelled',
            'Set-Cookie': makeCookie('autoshop_oauth_state', '', req, 0),
          });
          return res.end();
        }
        const code = url.searchParams.get('code') || '';
        const stateToken = url.searchParams.get('state') || '';
        const stateData = verifyJwt(stateToken, jwtSecret);
        if (!code || !stateData || !stateData.nonce || !safeEqual(stateData.nonce, cookies.autoshop_oauth_state || '')) {
          res.writeHead(302, {
            Location: '/login?error=google_state_invalid',
            'Set-Cookie': makeCookie('autoshop_oauth_state', '', req, 0),
          });
          return res.end();
        }
        try {
          const gCfg = resolveGoogleOAuth(cfg, store);
          const redirectUri = gCfg.redirectUri || `${getPublicOrigin(req, url)}/api/auth/google/callback`;
          const exchangeFn = cfg.googleOAuthExchange || exchangeGoogleCode;
          const profile = await exchangeFn({
            code,
            codeVerifier: stateData.codeVerifier || '',
            clientId: gCfg.clientId,
            clientSecret: gCfg.clientSecret,
            redirectUri,
          });
          if (!profile || !profile.email || profile.email_verified === false) {
            throw new Error('Google email not verified');
          }
          const user = store.upsertOAuthUser({
            provider: 'google',
            providerId: profile.sub || '',
            email: profile.email,
            name: profile.name || '',
            avatar: profile.picture || '',
          });
          if (gCfg.adminEmails.includes(user.email.toLowerCase())) {
            user.role = 'admin';
          }
          const token = issueAuthJwt(user);
          res.writeHead(302, {
            Location: roleDest(user.role, stateData.next),
            'Set-Cookie': [
              makeCookie('autoshop_jwt', token, req, 7 * 86400),
              makeCookie('autoshop_oauth_state', '', req, 0),
            ],
          });
          return res.end();
        } catch (err) {
          store.logEvent('OAUTH_GOOGLE_ERROR', err?.message || 'OAuth exchange failed');
          res.writeHead(302, {
            Location: '/login?error=google_failed',
            'Set-Cookie': makeCookie('autoshop_oauth_state', '', req, 0),
          });
          return res.end();
        }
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
          maintenanceMode: Boolean(treasury.maintenance && treasury.maintenance.enabled),
          treasury: {
            paidOrdersCount: treasury.paidOrdersCount,
            totalRevenueVnd: treasury.totalRevenueVnd,
            totalExpensesVnd: treasury.totalExpensesVnd,
            netProfitVnd: treasury.netProfitVnd,
          },
        });
      }

      const maint = store.getMaintenance();
      const isAdminUser = Boolean(authUser && authUser.role === 'admin');
      if (maint.enabled && !isAdminUser) {
        const isPublicApi =
          pathname === '/api/products' ||
          pathname.startsWith('/api/promo/') ||
          pathname === '/api/orders' ||
          pathname.startsWith('/api/orders/') ||
          pathname.startsWith('/api/customer/') ||
          pathname.startsWith('/download/');
        if (isPublicApi) {
          return sendJson(res, 503, {
            error: 'Hệ thống đang bảo trì',
            maintenance: true,
            message: maint.message,
          });
        }
        const isPublicPage =
          pathname === '/' ||
          pathname === '/index.html' ||
          pathname === '/guest' ||
          pathname === '/customer' ||
          pathname === '/customer.html' ||
          pathname.startsWith('/tools/') ||
          pathname.startsWith('/preview/');
        if (isPublicPage) {
          const html = renderMaintenanceHtml(cfg.shopName, maint.message, cfg.supportZalo);
          res.writeHead(503, {
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Length': Buffer.byteLength(html),
            'Retry-After': '300',
          });
          return res.end(html);
        }
      }

      if (req.method === 'GET' && pathname === '/api/products') {
        return sendJson(res, 200, {
          shopName: cfg.shopName,
          bankConfigured: Boolean(cfg.bankAccount),
          supportZalo: cfg.supportZalo,
          supportTelegram: cfg.supportTelegram,
          products: store.getProducts(),
        });
      }

      if (req.method === 'GET' && pathname.startsWith('/api/promo/')) {
        const code = decodeURIComponent(pathname.slice('/api/promo/'.length));
        return sendJson(res, 200, store.validatePromo(code));
      }

      if (req.method === 'POST' && pathname === '/api/orders') {
        const body = await readJsonBody(req);
        const customerEmail = body.customerEmail || (authUser && authUser.role === 'customer' ? authUser.email : '');
        const order = store.createOrder({
          productId: body.productId,
          customerEmail,
          promoCode: body.promoCode,
          paymentMethod: cfg.bankAccount ? 'VIETQR' : 'SANDBOX_NO_BANK',
        });
        if (!order) return sendJson(res, 404, { error: 'Product not found' });

        sendTelegramAlert(
          resolveTelegram(cfg, store),
          `🛒 ĐƠN MỚI ${order.orderCode}\nSản phẩm: ${order.productName}\nSố tiền: ${order.amountVnd}đ\nEmail: ${order.customerEmail || 'Không có'}`,
          cfg.telegramSend
        );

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

      const notifyMatch = pathname.match(/^\/api\/orders\/([^/]+)\/notify-paid$/);
      if (req.method === 'POST' && notifyMatch) {
        const orderCode = decodeURIComponent(notifyMatch[1]);
        const body = await readJsonBody(req);
        const result = store.notifyOrderPaid(orderCode, body.note || '');
        if (!result) return sendJson(res, 404, { error: 'Order not found' });
        if (result.error) return sendJson(res, 400, { error: result.error });
        sendTelegramAlert(
          resolveTelegram(cfg, store),
          `🔔 KHÁCH BÁO ĐÃ CHUYỂN KHOẢN: ${result.order.orderCode}\nSản phẩm: ${result.order.productName}\nSố tiền: ${result.order.amountVnd}đ\nGhi chú: ${result.order.paymentNote || 'Không có'}`,
          cfg.telegramSend
        );
        return sendJson(res, 200, {
          ok: true,
          orderCode: result.order.orderCode,
          status: result.order.status,
          buyerNotifiedAt: result.order.buyerNotifiedAt,
          paymentNote: result.order.paymentNote || '',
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
          buyerNotifiedAt: order.buyerNotifiedAt || null,
          paymentNote: order.paymentNote || '',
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
        const secret = req.headers['x-webhook-secret'] || (req.headers.authorization || '').replace(/^(Bearer|Apikey)\s+/i, '') || url.searchParams.get('secret') || '';
        const rlKey = `webhook:${req.socket?.remoteAddress || 'ip'}`;
        const rl = store.checkLoginRateLimit(rlKey);
        if (rl.locked) {
          return sendJson(res, 429, { error: 'Too many invalid webhook attempts', retryAfterSec: rl.retryAfterSec });
        }
        if (!cfg.webhookSecret || !safeEqual(secret, cfg.webhookSecret)) {
          store.recordLoginFailure(rlKey);
          if (store.checkLoginRateLimit(rlKey).locked) {
            sendTelegramAlert(resolveTelegram(cfg, store), '🚨 CẢNH BÁO BẢO MẬT: Có nhiều lần gọi sai WEBHOOK_SECRET liên tiếp!', cfg.telegramSend);
          }
          return sendJson(res, 401, { error: 'Invalid webhook secret' });
        }
        store.clearLoginFailures(rlKey);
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
          sendTelegramAlert(
            resolveTelegram(cfg, store),
            `✅ ĐƠN ĐÃ THANH TOÁN (+${confirmed.amountVnd}đ): ${confirmed.orderCode}\nSản phẩm: ${confirmed.productName}\nNguồn: webhook:${tx.provider}`,
            cfg.telegramSend
          );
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
        const token = req.headers['x-admin-token'] || url.searchParams.get('token') || '';
        const isAdminJwt = Boolean(authUser && authUser.role === 'admin');
        const admRlKey = `admin_tok:${req.socket?.remoteAddress || 'ip'}`;
        const admRl = store.checkLoginRateLimit(admRlKey);
        if (!isAdminJwt && admRl.locked) {
          return sendJson(res, 429, { error: 'Quá nhiều lần thử sai Admin Token.', retryAfterSec: admRl.retryAfterSec });
        }
        if (!safeEqual(token, cfg.adminToken) && !isAdminJwt) {
          if (token) {
            store.recordLoginFailure(admRlKey);
            if (store.checkLoginRateLimit(admRlKey).locked) {
              sendTelegramAlert(resolveTelegram(cfg, store), '🚨 CẢNH BÁO BẢO MẬT: Phát hiện dò Admin Token liên tiếp trên web!', cfg.telegramSend);
            }
          }
          return sendJson(res, 401, { error: 'Unauthorized admin token' });
        }
        if (token && safeEqual(token, cfg.adminToken)) store.clearLoginFailures(admRlKey);

        if (req.method === 'POST' && pathname === '/api/admin/maintenance') {
          const body = await readJsonBody(req);
          const maintenance = store.setMaintenance({
            enabled: Boolean(body.enabled),
            message: body.message,
          });
          return sendJson(res, 200, { ok: true, maintenance });
        }

        if (req.method === 'POST' && pathname === '/api/admin/oauth-google') {
          const body = await readJsonBody(req);
          const googleOAuth = store.setGoogleOAuthConfig({
            clientId: body.clientId,
            clientSecret: body.clientSecret,
            redirectUri: body.redirectUri,
            adminEmails: body.adminEmails,
          });
          return sendJson(res, 200, { ok: true, googleOAuth });
        }

        if (req.method === 'POST' && pathname === '/api/admin/telegram') {
          const body = await readJsonBody(req);
          const savedTg = store.setTelegramConfig({
            botToken: body.botToken,
            chatId: body.chatId,
          });
          const mergedTg = resolveTelegram(cfg, store);
          let testResult = null;
          if (body.test && mergedTg.configured) {
            testResult = await sendTelegramAlert(mergedTg, '✅ Kết nối thông báo đơn hàng AutoShop Digital thành công!', cfg.telegramSend);
          }
          return sendJson(res, 200, {
            ok: true,
            telegram: { configured: mergedTg.configured, hasBotToken: mergedTg.hasBotToken, chatId: mergedTg.chatId },
            testResult,
          });
        }

        if (req.method === 'GET' && pathname === '/api/admin/treasury') {
          const tr = store.getTreasury();
          const gCfg = resolveGoogleOAuth(cfg, store);
          const tgCfg = resolveTelegram(cfg, store);
          return sendJson(res, 200, {
            bankConfigured: Boolean(cfg.bankAccount),
            ...tr,
            googleOAuth: {
              configured: gCfg.configured,
              clientId: gCfg.clientId,
              hasClientSecret: gCfg.hasClientSecret,
              redirectUri: gCfg.redirectUri,
              adminEmails: gCfg.adminEmails,
            },
            telegram: {
              configured: tgCfg.configured,
              hasBotToken: tgCfg.hasBotToken,
              chatId: tgCfg.chatId,
            },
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
          sendTelegramAlert(
            resolveTelegram(cfg, store),
            `✅ ĐƠN ĐÃ DUYỆT (+${confirmed.amountVnd}đ): ${confirmed.orderCode}\nSản phẩm: ${confirmed.productName}`,
            cfg.telegramSend
          );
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
        if (authUser && authUser.role === 'admin') {
          res.writeHead(302, { Location: '/admin' });
          return res.end();
        }
        store.recordVisit('customer');
        return sendFile(res, path.join(cfg.publicDir, 'customer.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/login' || pathname === '/login.html' || pathname === '/register')) {
        if (authUser && url.searchParams.get('switch') !== '1') {
          res.writeHead(302, { Location: roleHome(authUser.role) });
          return res.end();
        }
        return sendFile(res, path.join(cfg.publicDir, 'login.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/admin' || pathname === '/admin.html')) {
        if (!authUser) {
          res.writeHead(302, { Location: '/login?next=/admin' });
          return res.end();
        }
        if (authUser.role !== 'admin') {
          res.writeHead(302, { Location: '/customer' });
          return res.end();
        }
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

      if (req.method === 'GET' && (pathname === '/tools/cod-fee-calculator' || pathname === '/tools/cod-fee-calculator.html')) {
        store.recordVisit('profitCalculator');
        return sendFile(res, path.join(cfg.publicDir, 'tools', 'cod-fee-calculator.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/tools/tiktok-shopee-caption' || pathname === '/tools/tiktok-shopee-caption.html')) {
        store.recordVisit('quickReply');
        return sendFile(res, path.join(cfg.publicDir, 'tools', 'tiktok-shopee-caption.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && (pathname === '/tools/break-even-roas' || pathname === '/tools/break-even-roas.html')) {
        store.recordVisit('profitCalculator');
        return sendFile(res, path.join(cfg.publicDir, 'tools', 'break-even-roas.html'), 'text/html; charset=utf-8');
      }

      if (req.method === 'GET' && pathname === '/robots.txt') {
        const txt = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${url.origin}/sitemap.xml\n`;
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(txt) });
        return res.end(txt);
      }

      if (req.method === 'GET' && pathname === '/sitemap.xml') {
        const paths = ['/', '/customer', '/tools/profit-calculator', '/tools/quick-reply', '/tools/vietqr-card', '/tools/cod-fee-calculator', '/tools/tiktok-shopee-caption', '/tools/break-even-roas', '/preview/shopee-tiktok-profit-excel', '/preview/seller-thankyou-scripts-kit', '/preview/vietqr-pos-kit', '/preview/shop-automation-pack', '/preview/mini-storefront-template', '/preview/ai-sales-prompts-pack', '/preview/inventory-tracker-kit'];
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
