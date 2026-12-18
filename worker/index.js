const enc = new TextEncoder();
const dec = new TextDecoder();

const CATALOG = [
  {
    id: 'vietqr-pos-kit',
    slug: 'vietqr-pos-kit',
    name: 'VietQR POS & Sổ Đơn Hàng Mini',
    tagline: 'Tạo mã VietQR động + quản lý đơn hàng & lợi nhuận offline ngay trên trình duyệt.',
    priceVnd: 15000,
    priceUsd: 3,
    bundleFile: 'vietqr-pos-kit.zip',
    deliverables: ['index.html', 'README.md'],
    features: [
      'Không cần server, mở file HTML là chạy',
      'Tạo mã VietQR chuẩn Ngân hàng & Ví MoMo',
      'Xuất sổ đơn hàng CSV & đổi trạng thái 1 chạm',
    ],
  },
  {
    id: 'shop-automation-pack',
    slug: 'shop-automation-pack',
    name: 'Shop Automation Pack (Python)',
    tagline: 'Bộ script tự động xuất hóa đơn HTML hàng loạt từ file CSV và tổng hợp doanh thu.',
    priceVnd: 18000,
    priceUsd: 4,
    bundleFile: 'shop-automation-pack.zip',
    deliverables: ['csv_to_invoices.py', 'profit_summary.py', 'sample_orders.csv', 'README.md'],
    features: [
      'Chuyển CSV đơn hàng thành hóa đơn HTML sẵn in',
      'Tạo báo cáo doanh thu, lãi ròng & top sản phẩm',
      'Kèm dữ liệu mẫu & mã Python 3 dễ tùy biến',
    ],
  },
  {
    id: 'mini-storefront-template',
    slug: 'mini-storefront-template',
    name: 'BioShop — Mini Storefront Template',
    tagline: 'Trang bán hàng Link-in-Bio siêu nhẹ, tối ưu chuyển đổi cho TikTok / Facebook / Zalo.',
    priceVnd: 12000,
    priceUsd: 2,
    bundleFile: 'mini-storefront-template.zip',
    deliverables: ['index.html', 'README.md'],
    features: [
      'Giao diện Dark Mode hiện đại, chuẩn mobile',
      '1 file HTML duy nhất, host miễn phí mọi nơi',
      'Tích hợp sẵn hộp thoại thanh toán VietQR',
    ],
  },
  {
    id: 'ai-sales-prompts-pack',
    slug: 'ai-sales-prompts-pack',
    name: 'Bộ 30+ Prompt AI Bán Hàng Thực Chiến',
    tagline: '30 câu lệnh ChatGPT/Gemini viết hook TikTok, SEO Shopee, chạy Ads và xử lý từ chối khách hàng.',
    priceVnd: 10000,
    priceUsd: 2,
    bundleFile: 'ai-sales-prompts-pack.zip',
    deliverables: ['prompt-studio.html', 'PROMPTS_30.md'],
    features: [
      '4 nhóm thực chiến: TikTok, Shopee SEO, Ads, Chốt đơn',
      'Kèm web app Prompt Studio tự điền biến & copy 1 chạm',
      'Áp dụng cho mọi ngành hàng online tại Việt Nam',
    ],
  },
  {
    id: 'inventory-tracker-kit',
    slug: 'inventory-tracker-kit',
    name: 'Sổ Quản Lý Kho & Nhập Hàng Offline',
    tagline: 'Theo dõi tồn kho theo SKU, tổng vốn tồn kho, cảnh báo sắp hết và xuất file Excel CSV.',
    priceVnd: 12000,
    priceUsd: 2,
    bundleFile: 'inventory-tracker-kit.zip',
    deliverables: ['index.html', 'README.md'],
    features: [
      'Chạy trực tiếp trên trình duyệt, không cần mạng hay server',
      'Cộng/trừ tồn kho 1 chạm & cảnh báo đỏ hàng sắp hết',
      'Tính tổng vốn tồn kho & xuất báo cáo CSV chuẩn Excel',
    ],
  },
  {
    id: 'shopee-tiktok-profit-excel',
    slug: 'shopee-tiktok-profit-excel',
    name: 'Sổ Excel & Google Sheets Đối Soát Lãi Lỗ Sàn',
    badge: 'DỄ DÙNG NHẤT • KHÔNG CẦN CODE',
    tagline: 'Mở dùng ngay trên Excel hoặc Google Sheets: tự tính phí sàn Shopee/TikTok/Lazada, trừ Ads & hoàn đơn.',
    priceVnd: 15000,
    compareAtVnd: 79000,
    priceUsd: 2,
    bundleFile: 'shopee-tiktok-profit-excel.zip',
    deliverables: ['So_Doi_Soat_Lai_Lo_Shopee_TikTok.xlsx', 'README.txt'],
    features: [
      'Không cần biết code — mở dùng ngay trên Excel hoặc Google Sheets',
      'Tự động tính lãi ròng, % biên lãi và trừ đúng tiền đơn hoàn/bom',
      'Có sẵn sheet Tổng hợp tháng & Bảng % phí Shopee/TikTok/Lazada',
    ],
  },
  {
    id: 'seller-thankyou-scripts-kit',
    slug: 'seller-thankyou-scripts-kit',
    name: 'Bộ Thẻ Cảm Ơn In A4 & Kịch Bản Chốt Đơn',
    badge: 'MỞ DÙNG NGAY • KHÔNG CẦN CODE',
    tagline: 'Tạo & in ngay thẻ cảm ơn kẹp gói hàng xin 5 sao + 50+ mẫu tin nhắn chốt đơn, xử lý từ chối chép là dùng.',
    priceVnd: 12000,
    compareAtVnd: 39000,
    priceUsd: 1,
    bundleFile: 'seller-thankyou-scripts-kit.zip',
    deliverables: ['thank-you-cards-print.html', 'KICH_BAN_CHOT_DON_VA_XU_LY_TU_CHOI.txt', 'README.txt'],
    features: [
      'Điền tên shop rồi bấm In / Xuất PDF 4 thẻ/trang A4 ngay lập tức',
      'Kèm kịch bản chào khách, xử lý chê đắt, nhắc CK & xin đánh giá 5 sao',
      'Không cần biết code hay phần mềm thiết kế phức tạp',
    ],
  },
  {
    id: 'autoshop-combo-all',
    slug: 'autoshop-combo-all',
    name: 'Full Combo 7-in-1 (All-in-One)',
    badge: 'BEST VALUE • TIẾT KIỆM 79%',
    tagline: 'Trọn bộ cả 7 công cụ (Excel Lãi Lỗ + Thẻ Cảm Ơn & Kịch Bản + VietQR POS + Automation Pack + BioShop + 30+ AI Prompts + Quản Lý Kho) trong 1 gói.',
    priceVnd: 20000,
    compareAtVnd: 94000,
    priceUsd: 1,
    bundleFile: 'autoshop-combo-all.zip',
    deliverables: ['7 thư mục công cụ', 'README.txt All-in-One'],
    features: [
      'Bao gồm trọn bộ 7 sản phẩm số đang bán trên AutoShop',
      'Tiết kiệm 74.000 đ so với mua lẻ từng bộ',
      'Kèm hướng dẫn triển khai nhanh All-in-One',
    ],
  },
];

const PROMO_CODES = { LAUNCH20: 20, SHOP10: 10, VIP30: 30 };

function randHex(byteLen) {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function b64uEncode(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return base64ToBytes(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
}

function safeEqual(a, b) {
  const ba = enc.encode(String(a || ''));
  const bb = enc.encode(String(b || ''));
  const len = Math.max(ba.length, bb.length);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < len; i++) diff |= (ba[i] || 0) ^ (bb[i] || 0);
  return diff === 0;
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(String(secret)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function signJwt(payload, secret, expiresInSec = 7 * 86400) {
  const nowSec = Math.floor(Date.now() / 1000);
  const h = b64uEncode(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const b = b64uEncode(enc.encode(JSON.stringify({ ...payload, jti: randHex(16), iat: nowSec, exp: nowSec + expiresInSec })));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${h}.${b}`));
  return `${h}.${b}.${b64uEncode(new Uint8Array(sig))}`;
}

async function verifyJwt(token, secret) {
  try {
    if (typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
    const header = JSON.parse(dec.decode(b64uDecode(parts[0])));
    if (!header || header.alg !== 'HS256') return null;
    const key = await importHmacKey(secret);
    const sigBytes = b64uDecode(parts[2]);
    const ok = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(`${parts[0]}.${parts[1]}`));
    if (!ok) return null;
    const payload = JSON.parse(dec.decode(b64uDecode(parts[1])));
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

async function hashPassword(password, salt = randHex(16)) {
  const key = await crypto.subtle.importKey('raw', enc.encode(String(password || '')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256);
  const hash = Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
  return { salt, hash };
}

async function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const { hash } = await hashPassword(password, salt);
  return safeEqual(hash, expectedHash);
}

function sanitizeText(val, maxLen = 120) {
  return String(val || '').replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function makeCookie(name, value, req, maxAgeSec) {
  const isHttps = req.url.startsWith('https://') || String(req.headers.get('x-forwarded-proto') || '').includes('https');
  const secure = isHttps ? '; Secure' : '';
  if (!maxAgeSec || maxAgeSec <= 0) return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`;
}

function safeNextPath(raw, fallback) {
  const s = String(raw || '').trim();
  return !s || !s.startsWith('/') || s.startsWith('//') ? fallback : s;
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

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function jsonRes(status, data, headersObj = {}) {
  const h = new Headers({ 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS });
  for (const [k, v] of Object.entries(headersObj)) {
    if (Array.isArray(v)) v.forEach((item) => h.append(k, item));
    else h.set(k, v);
  }
  return new Response(JSON.stringify(data), { status, headers: h });
}

function redirectRes(location, setCookies = []) {
  const h = new Headers({ Location: location });
  for (const c of setCookies) h.append('Set-Cookie', c);
  return new Response(null, { status: 302, headers: h });
}

function extractOrderCode(text) {
  if (!text) return '';
  const m = String(text).toUpperCase().match(/\bAS[0-9A-F]{8,14}\b/);
  return m ? m[0] : '';
}

function parsePaymentWebhook(body) {
  if (!body || typeof body !== 'object') return [];
  if (Array.isArray(body.data)) {
    return body.data
      .map((tx) => ({ orderCode: extractOrderCode(tx.description || tx.orderCode), amountVnd: Number(tx.amount || 0), provider: 'casso' }))
      .filter((tx) => tx.orderCode && tx.amountVnd > 0);
  }
  if (body.data && typeof body.data === 'object') {
    const d = body.data;
    const code = extractOrderCode(d.description) || String(d.orderCode || '').trim();
    return code ? [{ orderCode: code, amountVnd: Number(d.amount || 0), provider: 'payos' }] : [];
  }
  if ('transferAmount' in body || 'content' in body) {
    if (body.transferType && body.transferType !== 'in') return [];
    const code = extractOrderCode(body.content);
    return code ? [{ orderCode: code, amountVnd: Number(body.transferAmount || 0), provider: 'sepay' }] : [];
  }
  const code = String(body.orderCode || '').trim() || extractOrderCode(body.description || body.note);
  return code ? [{ orderCode: code, amountVnd: Number(body.amountVnd || body.amount || 0), provider: 'generic' }] : [];
}

function buildVietQrUrl(cfg, order) {
  if (!cfg.bankAccount) return null;
  const params = new URLSearchParams({ amount: String(order.amountVnd), addInfo: order.orderCode });
  if (cfg.bankAccountName) params.set('accountName', cfg.bankAccountName);
  return `https://img.vietqr.io/image/${encodeURIComponent(cfg.bankBin)}-${encodeURIComponent(cfg.bankAccount)}-compact2.png?${params.toString()}`;
}

function defaultState() {
  return {
    createdAt: new Date().toISOString(),
    orders: [],
    expenses: [],
    users: [],
    revokedTokens: [],
    adminTokenVersion: 1,
    loginAttempts: {},
    oauth: { google: { clientId: '', clientSecret: '', redirectUri: '', adminEmails: [] } },
    maintenance: { enabled: false, message: 'Hệ thống đang bảo trì nâng cấp, vui lòng quay lại sau ít phút.', updatedAt: null },
    analytics: { home: 0, customer: 0, profitCalculator: 0, quickReply: 0, vietqrCard: 0, previews: 0 },
    logs: [{ at: new Date().toISOString(), event: 'SYSTEM_BOOT', detail: 'Cloudflare Workers store initialized' }],
  };
}

async function readState(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS app_state (k TEXT PRIMARY KEY, v TEXT NOT NULL)').run();
  const row = await db.prepare('SELECT v FROM app_state WHERE k = ?').bind('main').first();
  if (!row || !row.v) {
    const init = defaultState();
    await db.prepare('INSERT OR REPLACE INTO app_state (k, v) VALUES (?, ?)').bind('main', JSON.stringify(init)).run();
    return init;
  }
  const parsed = JSON.parse(row.v);
  if (!Array.isArray(parsed.orders)) parsed.orders = [];
  if (!Array.isArray(parsed.expenses)) parsed.expenses = [];
  if (!Array.isArray(parsed.users)) parsed.users = [];
  if (!Array.isArray(parsed.revokedTokens)) parsed.revokedTokens = [];
  if (!Number.isFinite(parsed.adminTokenVersion)) parsed.adminTokenVersion = 1;
  if (!parsed.loginAttempts || typeof parsed.loginAttempts !== 'object') parsed.loginAttempts = {};
  if (!parsed.oauth || typeof parsed.oauth !== 'object') parsed.oauth = { google: { clientId: '', clientSecret: '', redirectUri: '', adminEmails: [] } };
  if (!parsed.oauth.google || typeof parsed.oauth.google !== 'object') parsed.oauth.google = { clientId: '', clientSecret: '', redirectUri: '', adminEmails: [] };
  if (!Array.isArray(parsed.logs)) parsed.logs = [];
  if (!parsed.maintenance || typeof parsed.maintenance !== 'object') parsed.maintenance = defaultState().maintenance;
  parsed.analytics = { home: 0, customer: 0, profitCalculator: 0, quickReply: 0, vietqrCard: 0, previews: 0, ...(parsed.analytics || {}) };
  return parsed;
}

async function writeState(db, state) {
  state.logs = (state.logs || []).slice(0, 100);
  await db.prepare('INSERT OR REPLACE INTO app_state (k, v) VALUES (?, ?)').bind('main', JSON.stringify(state)).run();
}

function buildTreasury(state) {
  const paid = state.orders.filter((o) => o.status === 'PAID');
  const pending = state.orders.filter((o) => o.status === 'PENDING');
  const totalRevenueVnd = paid.reduce((s, o) => s + Number(o.amountVnd || 0), 0);
  const totalExpensesVnd = state.expenses.reduce((s, e) => s + Number(e.amountVnd || 0), 0);
  const byProduct = {};
  for (const o of paid) {
    if (!byProduct[o.productId]) byProduct[o.productId] = { productId: o.productId, productName: o.productName, soldCount: 0, revenueVnd: 0 };
    byProduct[o.productId].soldCount += 1;
    byProduct[o.productId].revenueVnd += Number(o.amountVnd || 0);
  }
  const analytics = { home: 0, customer: 0, profitCalculator: 0, quickReply: 0, vietqrCard: 0, previews: 0, ...(state.analytics || {}) };
  const totalVisits = Object.values(analytics).reduce((s, n) => s + Number(n || 0), 0);
  return {
    totalOrders: state.orders.length,
    paidOrdersCount: paid.length,
    pendingOrdersCount: pending.length,
    totalRevenueVnd,
    totalExpensesVnd,
    netProfitVnd: totalRevenueVnd - totalExpensesVnd,
    analytics: { ...analytics, totalVisits },
    maintenance: state.maintenance,
    productBreakdown: Object.values(byProduct).sort((a, b) => b.revenueVnd - a.revenueVnd),
    orders: state.orders.slice(0, 50),
    expenses: state.expenses.slice(0, 50),
    logs: state.logs.slice(0, 30),
  };
}

function confirmOrderInState(state, orderCode, source) {
  const order = state.orders.find((o) => o.orderCode === orderCode);
  if (!order) return null;
  if (order.status !== 'PAID') {
    order.status = 'PAID';
    order.paidAt = new Date().toISOString();
    order.licenseKey = 'KEY-' + randHex(6).toUpperCase();
    order.downloadToken = randHex(18);
    order.confirmedBy = source;
    state.logs.unshift({ at: new Date().toISOString(), event: 'ORDER_PAID', detail: `${orderCode} confirmed via ${source} (+${order.amountVnd} VND)` });
  }
  return order;
}

function renderMaintenanceHtml(shopName, message, supportZalo) {
  const digits = String(supportZalo || '').replace(/[^\d]/g, '');
  const zalo = digits ? `<a href="https://zalo.me/${digits}" target="_blank" rel="noopener" style="display:inline-block;margin-top:14px;background:#0068ff;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:700">💬 Liên hệ hỗ trợ Zalo</a>` : '';
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${escHtml(shopName)} — Đang bảo trì</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090d16;color:#f9fafb;font-family:system-ui,-apple-system,sans-serif;padding:20px"><div style="max-width:480px;width:100%;background:#111827;border:1px solid #374151;border-radius:16px;padding:28px;text-align:center"><div style="font-size:2.2rem;margin-bottom:10px">🛠️</div><h1 style="margin:0 0 10px;font-size:1.35rem">${escHtml(shopName)} đang bảo trì</h1><p style="margin:0;color:#cbd5e1;line-height:1.6">${escHtml(message)}</p>${zalo}<div style="margin-top:16px"><a href="/login" style="color:#94a3b8;font-size:0.84rem;text-decoration:none">Đăng nhập tài khoản →</a></div></div></body></html>`;
}

async function exchangeGoogleCode({ code, codeVerifier, clientId, clientSecret, redirectUri }) {
  const params = new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code' });
  if (codeVerifier) params.set('code_verifier', codeVerifier);
  const tRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const tData = await tRes.json();
  if (!tRes.ok || !tData.access_token) throw new Error('Google token exchange failed');
  const uRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${tData.access_token}` } });
  const profile = await uRes.json();
  if (!uRes.ok || !profile.email) throw new Error('Failed to load Google profile');
  return profile;
}

function getCfg(env) {
  const bankBin = env.BANK_BIN || '970422';
  return {
    shopName: env.SHOP_NAME || 'AutoShop Digital',
    bankBin,
    bankLabel: env.BANK_LABEL || ((bankBin === '971025' || String(bankBin).toLowerCase() === 'momo') ? 'Ví điện tử MoMo' : 'Ngân hàng / VietQR'),
    bankAccount: env.BANK_ACCOUNT || '',
    bankAccountName: env.BANK_ACCOUNT_NAME || '',
    supportZalo: env.SUPPORT_ZALO || '',
    supportTelegram: env.SUPPORT_TELEGRAM || '',
    webhookSecret: env.WEBHOOK_SECRET || '',
    adminToken: env.ADMIN_TOKEN || '',
    adminUsername: env.ADMIN_USERNAME || 'admin',
    adminPassword: env.ADMIN_PASSWORD || '',
    jwtSecret: env.JWT_SECRET || env.WEBHOOK_SECRET || 'autoshop-worker-jwt',
    googleClientId: env.GOOGLE_CLIENT_ID || '',
    googleClientSecret: env.GOOGLE_CLIENT_SECRET || '',
    googleRedirectUri: env.GOOGLE_REDIRECT_URI || '',
    googleAdminEmails: String(env.GOOGLE_ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
    telegramBotToken: env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: env.TELEGRAM_CHAT_ID || '',
  };
}

function resolveGoogleOAuth(cfg, state) {
  const saved = (state.oauth && state.oauth.google) || {};
  const clientId = cfg.googleClientId || saved.clientId || '';
  const clientSecret = cfg.googleClientSecret || saved.clientSecret || '';
  const redirectUri = cfg.googleRedirectUri || saved.redirectUri || '';
  const adminEmails = (cfg.googleAdminEmails && cfg.googleAdminEmails.length) ? cfg.googleAdminEmails : (Array.isArray(saved.adminEmails) ? saved.adminEmails : []);
  return { configured: Boolean(clientId && clientSecret), clientId, clientSecret, hasClientSecret: Boolean(clientSecret), redirectUri, adminEmails };
}

function resolveTelegram(cfg, state) {
  const saved = (state.notifications && state.notifications.telegram) || {};
  const botToken = cfg.telegramBotToken || saved.botToken || '';
  const chatId = cfg.telegramChatId || saved.chatId || '';
  return { configured: Boolean(botToken && chatId), botToken, hasBotToken: Boolean(botToken), chatId };
}

async function sendTelegramAlert(tgCfg, text, env) {
  if (!tgCfg || !tgCfg.configured) return { sent: false };
  try {
    if (env && typeof env.__telegramSend === 'function') {
      await env.__telegramSend({ botToken: tgCfg.botToken, chatId: tgCfg.chatId, text });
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

export default {
  async fetch(request, env, ctx) {
    try {
      const cfg = getCfg(env);
      const notifyAsync = (p) => { if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(p); };
      const url = new URL(request.url);
      const pathname = url.pathname;
      const method = request.method;
      const cookies = parseCookies(request);
      const state = await readState(env.SHOP_DB);

      const authHdr = request.headers.get('authorization') || '';
      const bearer = authHdr.match(/^Bearer\s+(.+)$/i);
      const rawJwt = bearer ? bearer[1].trim() : cookies.autoshop_jwt || '';
      const jwtPayload = rawJwt ? await verifyJwt(rawJwt, cfg.jwtSecret) : null;
      const isRevoked = jwtPayload && state.revokedTokens.some((t) => t.jti === jwtPayload.jti);
      const getTokenVer = (uid, role) => {
        if (role === 'admin') return Number(state.adminTokenVersion || 1);
        const found = state.users.find((x) => x.id === uid);
        return found ? Number(found.tokenVersion || 1) : null;
      };
      const curTv = jwtPayload ? getTokenVer(jwtPayload.sub, jwtPayload.role) : null;
      const tvMatch = jwtPayload && curTv !== null && Number(jwtPayload.tv || 1) === Number(curTv);
      const authUser = jwtPayload && tvMatch && !isRevoked ? { id: jwtPayload.sub, name: jwtPayload.name, email: jwtPayload.email, role: jwtPayload.role, provider: jwtPayload.provider || 'local', tokenVersion: Number(jwtPayload.tv || 1), jti: jwtPayload.jti, exp: jwtPayload.exp } : null;
      const gCfg = resolveGoogleOAuth(cfg, state);
      const googleEnabled = gCfg.configured;

      const issueJwt = (u, ttlSec = 7 * 86400) => signJwt({ sub: u.id, name: u.name, email: u.email, role: u.role, provider: u.provider || 'local', tv: Number(u.tokenVersion || 1) }, cfg.jwtSecret, ttlSec);
      const pushRevoked = (jti, expSec) => {
        if (!jti) return;
        const nowSec = Math.floor(Date.now() / 1000);
        state.revokedTokens = state.revokedTokens.filter((t) => Number(t.exp || 0) > nowSec);
        if (!state.revokedTokens.some((t) => t.jti === jti)) {
          state.revokedTokens.unshift({ jti, exp: Number(expSec || nowSec + 86400) });
          state.revokedTokens = state.revokedTokens.slice(0, 500);
        }
      };

      if (method === 'GET' && pathname === '/api/auth/me') {
        if (!authUser) return jsonRes(200, { authenticated: false, user: null, authType: 'JWT', googleEnabled });
        return jsonRes(200, { authenticated: true, authType: 'JWT', googleEnabled, expiresAt: new Date(authUser.exp * 1000).toISOString(), user: { id: authUser.id, name: authUser.name, email: authUser.email, role: authUser.role, provider: authUser.provider }, dashboardUrl: authUser.role === 'admin' ? '/admin' : '/customer' });
      }

      if (method === 'POST' && pathname === '/api/auth/register') {
        const body = await request.json().catch(() => ({}));
        const email = sanitizeText(body.email, 120).toLowerCase();
        const pw = String(body.password || '');
        if (!email || !email.includes('@') || !email.includes('.')) return jsonRes(400, { error: 'Vui lòng nhập email hợp lệ.' });
        if (email === 'admin' || email === 'admin@autoshop.local') return jsonRes(400, { error: 'Email này không được phép sử dụng.' });
        if (pw.length < 6) return jsonRes(400, { error: 'Mật khẩu phải có ít nhất 6 ký tự.' });
        if (state.users.some((u) => u.email === email)) return jsonRes(400, { error: 'Email này đã được đăng ký.' });
        const { salt, hash } = await hashPassword(pw);
        const user = { id: 'USR-' + randHex(4).toUpperCase(), name: sanitizeText(body.name, 80) || email.split('@')[0], email, role: 'customer', tokenVersion: 1, provider: 'local', passwordSalt: salt, passwordHash: hash, createdAt: new Date().toISOString() };
        state.users.unshift(user);
        state.logs.unshift({ at: new Date().toISOString(), event: 'USER_REGISTERED', detail: `${user.id} (${email})` });
        await writeState(env.SHOP_DB, state);
        const pub = { id: user.id, name: user.name, email: user.email, role: user.role, provider: 'local', tokenVersion: 1 };
        const token = await issueJwt(pub);
        return jsonRes(201, { ok: true, user: pub, accessToken: token, tokenType: 'Bearer', redirectTo: '/customer' }, { 'Set-Cookie': makeCookie('autoshop_jwt', token, request, 7 * 86400) });
      }

      if (method === 'POST' && pathname === '/api/auth/login') {
        const body = await request.json().catch(() => ({}));
        const id = String(body.identifier || body.email || '').trim().toLowerCase();
        const pw = String(body.password || '');
        if (!id || !pw) return jsonRes(400, { error: 'Vui lòng nhập tài khoản và mật khẩu.' });
        const now = Date.now();
        const rec = state.loginAttempts[id];
        if (rec && rec.lockedUntil && rec.lockedUntil > now) {
          const retryAfterSec = Math.ceil((rec.lockedUntil - now) / 1000);
          return jsonRes(429, { error: `Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau ${retryAfterSec} giây.`, retryAfterSec }, { 'Retry-After': String(retryAfterSec) });
        }
        const ttlSec = body.rememberMe === true ? 30 * 86400 : body.rememberMe === false ? 86400 : 7 * 86400;
        const recordFail = async () => {
          const prev = state.loginAttempts[id];
          const inWin = prev && prev.firstAt && now - prev.firstAt <= 15 * 60 * 1000;
          const count = inWin ? Number(prev.count || 0) + 1 : 1;
          state.loginAttempts[id] = { count, firstAt: inWin ? prev.firstAt : now, lockedUntil: count >= 5 ? now + 5 * 60 * 1000 : 0 };
          await writeState(env.SHOP_DB, state);
        };
        const adminPass = String(cfg.adminPassword || cfg.adminToken);
        if (adminPass && (id === cfg.adminUsername.toLowerCase() || id === 'admin@autoshop.local') && safeEqual(pw, adminPass)) {
          if (state.loginAttempts[id]) { delete state.loginAttempts[id]; await writeState(env.SHOP_DB, state); }
          const adminUser = { id: 'ADMIN', name: 'Quản trị viên', email: cfg.adminUsername, role: 'admin', provider: 'local', tokenVersion: Number(state.adminTokenVersion || 1) };
          const token = await issueJwt(adminUser, ttlSec);
          return jsonRes(200, { ok: true, user: adminUser, accessToken: token, tokenType: 'Bearer', redirectTo: roleDest('admin', body.next) }, { 'Set-Cookie': makeCookie('autoshop_jwt', token, request, ttlSec) });
        }
        const u = state.users.find((x) => x.email === id);
        if (!u || !(await verifyPassword(pw, u.passwordSalt, u.passwordHash))) {
          await recordFail();
          return jsonRes(401, { error: 'Sai tài khoản hoặc mật khẩu.' });
        }
        if (state.loginAttempts[id]) { delete state.loginAttempts[id]; await writeState(env.SHOP_DB, state); }
        const pub = { id: u.id, name: u.name, email: u.email, role: u.role || 'customer', provider: u.provider || 'local', tokenVersion: Number(u.tokenVersion || 1) };
        const token = await issueJwt(pub, ttlSec);
        return jsonRes(200, { ok: true, user: pub, accessToken: token, tokenType: 'Bearer', redirectTo: roleDest(pub.role, body.next) }, { 'Set-Cookie': makeCookie('autoshop_jwt', token, request, ttlSec) });
      }

      if (method === 'POST' && pathname === '/api/auth/refresh') {
        if (!authUser) return jsonRes(401, { error: 'Chưa đăng nhập.' });
        pushRevoked(authUser.jti, authUser.exp);
        await writeState(env.SHOP_DB, state);
        const ttlSec = 7 * 86400;
        const token = await issueJwt(authUser, ttlSec);
        return jsonRes(200, { ok: true, accessToken: token, tokenType: 'Bearer', expiresAt: new Date(Date.now() + ttlSec * 1000).toISOString() }, { 'Set-Cookie': makeCookie('autoshop_jwt', token, request, ttlSec) });
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        if (authUser && authUser.jti) { pushRevoked(authUser.jti, authUser.exp); await writeState(env.SHOP_DB, state); }
        return jsonRes(200, { ok: true, redirectTo: '/login?logged_out=1' }, { 'Set-Cookie': [makeCookie('autoshop_jwt', '', request, 0), makeCookie('autoshop_sid', '', request, 0)] });
      }

      if (method === 'POST' && pathname === '/api/auth/logout-all') {
        if (authUser) {
          pushRevoked(authUser.jti, authUser.exp);
          if (authUser.role === 'admin') state.adminTokenVersion = Number(state.adminTokenVersion || 1) + 1;
          else { const u = state.users.find((x) => x.id === authUser.id); if (u) u.tokenVersion = Number(u.tokenVersion || 1) + 1; }
          state.logs.unshift({ at: new Date().toISOString(), event: 'AUTH_LOGOUT_ALL', detail: `${authUser.id} (${authUser.role})` });
          await writeState(env.SHOP_DB, state);
        }
        return jsonRes(200, { ok: true, redirectTo: '/login?logged_out=all' }, { 'Set-Cookie': [makeCookie('autoshop_jwt', '', request, 0), makeCookie('autoshop_sid', '', request, 0)] });
      }

      if (method === 'POST' && pathname === '/api/auth/change-password') {
        if (!authUser || authUser.role !== 'customer') return jsonRes(401, { error: 'Vui lòng đăng nhập tài khoản khách hàng.' });
        const body = await request.json().catch(() => ({}));
        const rawNew = String(body.newPassword || '');
        if (rawNew.length < 6) return jsonRes(400, { error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
        const u = state.users.find((x) => x.id === authUser.id);
        if (!u) return jsonRes(400, { error: 'Không tìm thấy tài khoản.' });
        if (u.passwordHash && !(await verifyPassword(body.currentPassword, u.passwordSalt, u.passwordHash))) {
          return jsonRes(400, { error: 'Mật khẩu hiện tại không đúng.' });
        }
        const { salt, hash } = await hashPassword(rawNew);
        u.passwordSalt = salt;
        u.passwordHash = hash;
        u.tokenVersion = Number(u.tokenVersion || 1) + 1;
        pushRevoked(authUser.jti, authUser.exp);
        state.logs.unshift({ at: new Date().toISOString(), event: 'PASSWORD_CHANGED', detail: `${u.id} (${u.email})` });
        await writeState(env.SHOP_DB, state);
        const token = await issueJwt({ id: u.id, name: u.name, email: u.email, role: u.role || 'customer', provider: u.provider || 'local', tokenVersion: u.tokenVersion });
        return jsonRes(200, { ok: true, message: 'Đổi mật khẩu thành công. Các thiết bị khác đã được đăng xuất.', accessToken: token }, { 'Set-Cookie': makeCookie('autoshop_jwt', token, request, 7 * 86400) });
      }

      if (method === 'GET' && pathname === '/logout') {
        if (authUser && authUser.jti) { pushRevoked(authUser.jti, authUser.exp); await writeState(env.SHOP_DB, state); }
        return redirectRes('/login?logged_out=1', [makeCookie('autoshop_jwt', '', request, 0), makeCookie('autoshop_sid', '', request, 0)]);
      }

      if (method === 'GET' && pathname === '/api/auth/google') {
        if (!googleEnabled) return redirectRes('/login?error=google_not_configured');
        const nonce = randHex(16);
        const verifierBytes = new Uint8Array(32);
        crypto.getRandomValues(verifierBytes);
        const codeVerifier = b64uEncode(verifierBytes);
        const digest = await crypto.subtle.digest('SHA-256', enc.encode(codeVerifier));
        const codeChallenge = b64uEncode(new Uint8Array(digest));
        const stateJwt = await signJwt({ nonce, codeVerifier, next: safeNextPath(url.searchParams.get('next'), '') }, cfg.jwtSecret, 600);
        const redirectUri = gCfg.redirectUri || `${url.origin}/api/auth/google/callback`;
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
        return redirectRes(authUrl.toString(), [makeCookie('autoshop_oauth_state', nonce, request, 600)]);
      }

      if (method === 'GET' && pathname === '/api/auth/google/callback') {
        if (url.searchParams.get('error')) return redirectRes('/login?error=google_cancelled', [makeCookie('autoshop_oauth_state', '', request, 0)]);
        const code = url.searchParams.get('code') || '';
        const stateData = await verifyJwt(url.searchParams.get('state') || '', cfg.jwtSecret);
        if (!code || !stateData || !stateData.nonce || !safeEqual(stateData.nonce, cookies.autoshop_oauth_state || '')) {
          return redirectRes('/login?error=google_state_invalid', [makeCookie('autoshop_oauth_state', '', request, 0)]);
        }
        try {
          const redirectUri = gCfg.redirectUri || `${url.origin}/api/auth/google/callback`;
          const fn = typeof env.__googleOAuthExchange === 'function' ? env.__googleOAuthExchange : exchangeGoogleCode;
          const profile = await fn({ code, codeVerifier: stateData.codeVerifier || '', clientId: gCfg.clientId, clientSecret: gCfg.clientSecret, redirectUri });
          if (!profile || !profile.email || profile.email_verified === false) throw new Error('Unverified email');
          const email = sanitizeText(profile.email, 120).toLowerCase();
          let u = state.users.find((x) => x.email === email);
          if (u) {
            u.provider = 'google';
            u.providerId = sanitizeText(profile.sub, 120);
            if (!u.name && profile.name) u.name = sanitizeText(profile.name, 80);
          } else {
            u = { id: 'USR-' + randHex(4).toUpperCase(), name: sanitizeText(profile.name, 80) || email.split('@')[0], email, role: 'customer', tokenVersion: 1, provider: 'google', providerId: sanitizeText(profile.sub, 120), createdAt: new Date().toISOString() };
            state.users.unshift(u);
          }
          state.logs.unshift({ at: new Date().toISOString(), event: 'USER_OAUTH_LOGIN', detail: `${u.id} (${email}) via google` });
          await writeState(env.SHOP_DB, state);
          const role = gCfg.adminEmails.includes(email) ? 'admin' : (u.role || 'customer');
          const token = await issueJwt({ id: u.id, name: u.name, email, role, provider: 'google', tokenVersion: role === 'admin' ? Number(state.adminTokenVersion || 1) : Number(u.tokenVersion || 1) });
          return redirectRes(roleDest(role, stateData.next), [makeCookie('autoshop_jwt', token, request, 7 * 86400), makeCookie('autoshop_oauth_state', '', request, 0)]);
        } catch (err) {
          state.logs.unshift({ at: new Date().toISOString(), event: 'OAUTH_GOOGLE_ERROR', detail: sanitizeText(err?.message || 'OAuth exchange failed', 200) });
          await writeState(env.SHOP_DB, state);
          return redirectRes('/login?error=google_failed', [makeCookie('autoshop_oauth_state', '', request, 0)]);
        }
      }

      if (method === 'GET' && pathname === '/api/health') {
        const manifestRaw = await env.SHOP_ASSETS_KV.get('assets:manifest');
        const manifest = manifestRaw ? JSON.parse(manifestRaw) : null;
        const bundlesReady = Boolean(manifest && Array.isArray(manifest.bundles) && CATALOG.every((p) => manifest.bundles.includes(p.bundleFile)));
        const tr = buildTreasury(state);
        return jsonRes(200, {
          status: 'ALIVE',
          runtime: 'cloudflare-workers',
          shopName: cfg.shopName,
          bankConfigured: Boolean(cfg.bankAccount),
          bundlesReady,
          maintenanceMode: Boolean(state.maintenance && state.maintenance.enabled),
          treasury: { paidOrdersCount: tr.paidOrdersCount, totalRevenueVnd: tr.totalRevenueVnd, totalExpensesVnd: tr.totalExpensesVnd, netProfitVnd: tr.netProfitVnd },
        });
      }

      if (state.maintenance && state.maintenance.enabled && !(authUser && authUser.role === 'admin')) {
        if (pathname === '/api/products' || pathname.startsWith('/api/promo/') || pathname === '/api/orders' || pathname.startsWith('/api/orders/') || pathname.startsWith('/api/customer/') || pathname.startsWith('/download/')) {
          return jsonRes(503, { error: 'Hệ thống đang bảo trì', maintenance: true, message: state.maintenance.message });
        }
        if (pathname === '/' || pathname === '/index.html' || pathname === '/guest' || pathname === '/customer' || pathname === '/customer.html' || pathname.startsWith('/tools/') || pathname.startsWith('/preview/')) {
          return new Response(renderMaintenanceHtml(cfg.shopName, state.maintenance.message, cfg.supportZalo), { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Retry-After': '300' } });
        }
      }

      if (method === 'GET' && pathname === '/api/products') {
        return jsonRes(200, { shopName: cfg.shopName, bankConfigured: Boolean(cfg.bankAccount), supportZalo: cfg.supportZalo, supportTelegram: cfg.supportTelegram, products: CATALOG });
      }

      if (method === 'GET' && pathname.startsWith('/api/promo/')) {
        const clean = decodeURIComponent(pathname.slice('/api/promo/'.length)).trim().toUpperCase();
        const discountPct = PROMO_CODES[clean] || 0;
        return jsonRes(200, discountPct > 0 ? { valid: true, code: clean, discountPct } : { valid: false, code: clean, discountPct: 0 });
      }

      if (method === 'POST' && pathname === '/api/orders') {
        const body = await request.json().catch(() => ({}));
        const product = CATALOG.find((p) => p.id === body.productId);
        if (!product) return jsonRes(404, { error: 'Product not found' });
        const promoClean = String(body.promoCode || '').trim().toUpperCase();
        const pct = PROMO_CODES[promoClean] || 0;
        const discountVnd = pct > 0 ? Math.round((product.priceVnd * pct) / 100) : 0;
        const finalAmountVnd = Math.max(1000, product.priceVnd - discountVnd);
        const orderCode = 'AS' + String(Date.now()).slice(-6) + randHex(2).toUpperCase();
        const customerEmail = sanitizeText(body.customerEmail || (authUser && authUser.role === 'customer' ? authUser.email : ''), 120);
        const order = { orderCode, productId: product.id, productName: product.name, bundleFile: product.bundleFile, originalAmountVnd: product.priceVnd, discountVnd, promoCode: pct > 0 ? promoClean : null, amountVnd: finalAmountVnd, customerEmail, paymentMethod: cfg.bankAccount ? 'VIETQR' : 'SANDBOX_NO_BANK', status: 'PENDING', licenseKey: null, downloadToken: null, downloadCount: 0, createdAt: new Date().toISOString(), paidAt: null };
        state.orders.unshift(order);
        state.logs.unshift({ at: new Date().toISOString(), event: 'ORDER_CREATED', detail: `${orderCode} (${product.id}) - ${finalAmountVnd} VND` });
        await writeState(env.SHOP_DB, state);
        notifyAsync(sendTelegramAlert(resolveTelegram(cfg, state), `🛒 ĐƠN MỚI ${order.orderCode}\nSản phẩm: ${order.productName}\nSố tiền: ${order.amountVnd}đ\nEmail: ${order.customerEmail || 'Không có'}`, env));
        return jsonRes(201, { orderCode: order.orderCode, productId: order.productId, productName: order.productName, originalAmountVnd: order.originalAmountVnd, discountVnd: order.discountVnd, promoCode: order.promoCode, amountVnd: order.amountVnd, status: order.status, paymentMode: order.paymentMethod, vietqrUrl: buildVietQrUrl(cfg, order), bankInfo: cfg.bankAccount ? { bankBin: cfg.bankBin, bankLabel: cfg.bankLabel, bankAccount: cfg.bankAccount, accountName: cfg.bankAccountName } : null });
      }

      const notifyMatch = pathname.match(/^\/api\/orders\/([^/]+)\/notify-paid$/);
      if (method === 'POST' && notifyMatch) {
        const code = decodeURIComponent(notifyMatch[1]);
        const o = state.orders.find((x) => x.orderCode === code);
        if (!o) return jsonRes(404, { error: 'Order not found' });
        if (o.status !== 'PENDING') return jsonRes(400, { error: 'Đơn hàng không còn ở trạng thái chờ thanh toán.' });
        const body = await request.json().catch(() => ({}));
        const cleanNote = sanitizeText(body.note || '', 160);
        o.buyerNotifiedAt = new Date().toISOString();
        if (cleanNote) o.paymentNote = cleanNote;
        state.logs.unshift({ at: o.buyerNotifiedAt, event: 'BUYER_REPORTED_PAID', detail: `${code} buyer reported transfer${cleanNote ? ` (${cleanNote})` : ''}` });
        state.logs = state.logs.slice(0, 100);
        await writeState(env.SHOP_DB, state);
        notifyAsync(sendTelegramAlert(resolveTelegram(cfg, state), `🔔 KHÁCH BÁO ĐÃ CHUYỂN KHOẢN: ${o.orderCode}\nSản phẩm: ${o.productName}\nSố tiền: ${o.amountVnd}đ\nGhi chú: ${o.paymentNote || 'Không có'}`, env));
        return jsonRes(200, { ok: true, orderCode: o.orderCode, status: o.status, buyerNotifiedAt: o.buyerNotifiedAt, paymentNote: o.paymentNote || '' });
      }

      if (method === 'GET' && pathname.startsWith('/api/orders/')) {
        const code = decodeURIComponent(pathname.slice('/api/orders/'.length));
        const o = state.orders.find((x) => x.orderCode === code);
        if (!o) return jsonRes(404, { error: 'Order not found' });
        return jsonRes(200, { orderCode: o.orderCode, productName: o.productName, amountVnd: o.amountVnd, status: o.status, createdAt: o.createdAt, paidAt: o.paidAt, buyerNotifiedAt: o.buyerNotifiedAt || null, paymentNote: o.paymentNote || '', downloadCount: o.downloadCount || 0, licenseKey: o.status === 'PAID' ? o.licenseKey : null, downloadUrl: o.status === 'PAID' ? `/download/${o.downloadToken}` : null, vietqrUrl: o.status === 'PENDING' ? buildVietQrUrl(cfg, o) : null, bankInfo: o.status === 'PENDING' && cfg.bankAccount ? { bankBin: cfg.bankBin, bankLabel: cfg.bankLabel, bankAccount: cfg.bankAccount, accountName: cfg.bankAccountName } : null });
      }

      if (method === 'GET' && pathname === '/api/customer/orders') {
        const email = sanitizeText(url.searchParams.get('email') || '', 120).toLowerCase();
        if (!email || !email.includes('@') || !email.includes('.')) return jsonRes(400, { error: 'Vui lòng nhập email hợp lệ' });
        const orders = state.orders.filter((o) => String(o.customerEmail || '').toLowerCase() === email).slice(0, 20).map((o) => ({ orderCode: o.orderCode, productName: o.productName, amountVnd: o.amountVnd, status: o.status, createdAt: o.createdAt, paidAt: o.paidAt, downloadCount: o.downloadCount || 0, licenseKey: o.status === 'PAID' ? o.licenseKey : null, downloadUrl: o.status === 'PAID' ? `/download/${o.downloadToken}` : null, vietqrUrl: o.status === 'PENDING' ? buildVietQrUrl(cfg, o) : null }));
        return jsonRes(200, { email, orders });
      }

      if (method === 'POST' && pathname === '/api/webhook/payment') {
        const sec = request.headers.get('x-webhook-secret') || (request.headers.get('authorization') || '').replace(/^(Bearer|Apikey)\s+/i, '') || url.searchParams.get('secret') || '';
        const ip = request.headers.get('cf-connecting-ip') || 'ip';
        const rlKey = `webhook:${ip}`;
        const nowMs = Date.now();
        const rec = state.loginAttempts[rlKey];
        if (rec && rec.lockedUntil && rec.lockedUntil > nowMs) {
          return jsonRes(429, { error: 'Too many invalid webhook attempts', retryAfterSec: Math.ceil((rec.lockedUntil - nowMs) / 1000) });
        }
        if (!cfg.webhookSecret || !safeEqual(sec, cfg.webhookSecret)) {
          const inWin = rec && rec.firstAt && nowMs - rec.firstAt <= 15 * 60 * 1000;
          const count = inWin ? Number(rec.count || 0) + 1 : 1;
          state.loginAttempts[rlKey] = { count, firstAt: inWin ? rec.firstAt : nowMs, lockedUntil: count >= 10 ? nowMs + 5 * 60 * 1000 : 0 };
          await writeState(env.SHOP_DB, state);
          if (count >= 10) notifyAsync(sendTelegramAlert(resolveTelegram(cfg, state), `🚨 CẢNH BÁO BẢO MẬT: Phát hiện dò WEBHOOK_SECRET từ IP ${ip}!`, env));
          return jsonRes(401, { error: 'Invalid webhook secret' });
        }
        if (state.loginAttempts[rlKey]) { delete state.loginAttempts[rlKey]; await writeState(env.SHOP_DB, state); }
        const body = await request.json().catch(() => ({}));
        const txs = parsePaymentWebhook(body);
        if (txs.length === 0) return jsonRes(400, { error: 'No valid transaction found in payload' });
        const results = [];
        for (const tx of txs) {
          const ex = state.orders.find((x) => x.orderCode === tx.orderCode);
          if (!ex) { results.push({ orderCode: tx.orderCode, ok: false, reason: 'Order not found' }); continue; }
          if (tx.amountVnd > 0 && tx.amountVnd < ex.amountVnd) { results.push({ orderCode: tx.orderCode, ok: false, reason: 'Insufficient payment amount' }); continue; }
          const c = confirmOrderInState(state, tx.orderCode, `webhook:${tx.provider}`);
          notifyAsync(sendTelegramAlert(resolveTelegram(cfg, state), `✅ ĐƠN ĐÃ THANH TOÁN (+${c.amountVnd}đ): ${c.orderCode}\nSản phẩm: ${c.productName}\nNguồn: webhook:${tx.provider}`, env));
          results.push({ ok: true, orderCode: c.orderCode, status: c.status, licenseKey: c.licenseKey, downloadUrl: `/download/${c.downloadToken}` });
        }
        await writeState(env.SHOP_DB, state);
        if (results.length === 1 && !results[0].ok) return jsonRes(results[0].reason === 'Order not found' ? 404 : 400, { error: results[0].reason });
        return jsonRes(200, results.length === 1 ? results[0] : { ok: true, processed: results });
      }

      if (pathname.startsWith('/api/admin/')) {
        const tok = request.headers.get('x-admin-token') || url.searchParams.get('token') || '';
        const isTok = Boolean(cfg.adminToken && safeEqual(tok, cfg.adminToken));
        const isAdminJwt = Boolean(authUser && authUser.role === 'admin');
        const ip = request.headers.get('cf-connecting-ip') || 'ip';
        const admKey = `admin_tok:${ip}`;
        const nowMs = Date.now();
        const admRec = state.loginAttempts[admKey];
        if (!isAdminJwt && admRec && admRec.lockedUntil && admRec.lockedUntil > nowMs) {
          return jsonRes(429, { error: 'Quá nhiều lần thử sai Admin Token.', retryAfterSec: Math.ceil((admRec.lockedUntil - nowMs) / 1000) });
        }
        if (!isTok && !isAdminJwt) {
          if (tok) {
            const inWin = admRec && admRec.firstAt && nowMs - admRec.firstAt <= 15 * 60 * 1000;
            const count = inWin ? Number(admRec.count || 0) + 1 : 1;
            state.loginAttempts[admKey] = { count, firstAt: inWin ? admRec.firstAt : nowMs, lockedUntil: count >= 10 ? nowMs + 5 * 60 * 1000 : 0 };
            await writeState(env.SHOP_DB, state);
            if (count >= 10) notifyAsync(sendTelegramAlert(resolveTelegram(cfg, state), `🚨 CẢNH BÁO BẢO MẬT: Phát hiện dò Admin Token từ IP ${ip}!`, env));
          }
          return jsonRes(401, { error: 'Unauthorized admin token' });
        }
        if (isTok && state.loginAttempts[admKey]) { delete state.loginAttempts[admKey]; await writeState(env.SHOP_DB, state); }

        if (method === 'POST' && pathname === '/api/admin/sync-assets') {
          const body = await request.json().catch(() => ({}));
          const htmlMap = body.html || {};
          const prevMap = body.previews || {};
          const bundleMap = body.bundles || {};
          for (const [k, v] of Object.entries(htmlMap)) await env.SHOP_ASSETS_KV.put(`html:${k}`, String(v));
          for (const [k, v] of Object.entries(prevMap)) await env.SHOP_ASSETS_KV.put(`preview:${k}`, JSON.stringify(v));
          for (const [k, v] of Object.entries(bundleMap)) await env.SHOP_ASSETS_KV.put(`bundle:${k}`, String(v));
          await env.SHOP_ASSETS_KV.put('assets:manifest', JSON.stringify({ html: Object.keys(htmlMap), previews: Object.keys(prevMap), bundles: Object.keys(bundleMap), syncedAt: new Date().toISOString() }));
          return jsonRes(200, { ok: true, counts: { html: Object.keys(htmlMap).length, previews: Object.keys(prevMap).length, bundles: Object.keys(bundleMap).length } });
        }

        if (method === 'POST' && pathname === '/api/admin/maintenance') {
          const body = await request.json().catch(() => ({}));
          const msg = body.message !== undefined ? sanitizeText(body.message, 240) : state.maintenance.message;
          state.maintenance = { enabled: Boolean(body.enabled), message: msg || 'Hệ thống đang bảo trì nâng cấp, vui lòng quay lại sau ít phút.', updatedAt: new Date().toISOString() };
          state.logs.unshift({ at: new Date().toISOString(), event: 'MAINTENANCE_MODE', detail: state.maintenance.enabled ? `ON — ${state.maintenance.message}` : 'OFF — Website reopened' });
          await writeState(env.SHOP_DB, state);
          return jsonRes(200, { ok: true, maintenance: state.maintenance });
        }

        if (method === 'POST' && pathname === '/api/admin/oauth-google') {
          const body = await request.json().catch(() => ({}));
          const prev = (state.oauth && state.oauth.google) || {};
          const cleanId = body.clientId !== undefined ? sanitizeText(body.clientId, 200) : (prev.clientId || '');
          const cleanSecret = body.clientSecret !== undefined && String(body.clientSecret).trim() !== ''
            ? String(body.clientSecret).trim().slice(0, 200)
            : (cleanId ? (prev.clientSecret || '') : '');
          const cleanRedirect = body.redirectUri !== undefined ? sanitizeText(body.redirectUri, 300) : (prev.redirectUri || '');
          const emailsArr = Array.isArray(body.adminEmails)
            ? body.adminEmails
            : String(body.adminEmails !== undefined ? body.adminEmails : (prev.adminEmails || []).join(',')).split(',');
          const cleanEmails = emailsArr.map((s) => sanitizeText(s, 120).toLowerCase()).filter(Boolean);
          state.oauth = state.oauth || {};
          state.oauth.google = { clientId: cleanId, clientSecret: cleanSecret, redirectUri: cleanRedirect, adminEmails: cleanEmails };
          state.logs.unshift({ at: new Date().toISOString(), event: 'OAUTH_GOOGLE_UPDATED', detail: cleanId ? `Google OAuth configured (${cleanId.slice(0, 16)}...)` : 'Google OAuth cleared' });
          await writeState(env.SHOP_DB, state);
          const merged = resolveGoogleOAuth(cfg, state);
          return jsonRes(200, { ok: true, googleOAuth: { configured: merged.configured, clientId: merged.clientId, hasClientSecret: merged.hasClientSecret, redirectUri: merged.redirectUri, adminEmails: merged.adminEmails } });
        }

        if (method === 'POST' && pathname === '/api/admin/telegram') {
          const body = await request.json().catch(() => ({}));
          const prev = (state.notifications && state.notifications.telegram) || {};
          const cleanChat = body.chatId !== undefined ? sanitizeText(body.chatId, 80) : (prev.chatId || '');
          const cleanToken = body.botToken !== undefined && String(body.botToken).trim() !== ''
            ? String(body.botToken).trim().slice(0, 200)
            : (cleanChat ? (prev.botToken || '') : '');
          state.notifications = state.notifications || {};
          state.notifications.telegram = { botToken: cleanToken, chatId: cleanChat };
          state.logs.unshift({ at: new Date().toISOString(), event: 'TELEGRAM_UPDATED', detail: cleanToken && cleanChat ? `Telegram alerts enabled (chat ${cleanChat})` : 'Telegram alerts cleared/incomplete' });
          state.logs = state.logs.slice(0, 100);
          await writeState(env.SHOP_DB, state);
          const mergedTg = resolveTelegram(cfg, state);
          let testResult = null;
          if (body.test && mergedTg.configured) {
            testResult = await sendTelegramAlert(mergedTg, '✅ Kết nối thông báo đơn hàng AutoShop Digital thành công!', env);
          }
          return jsonRes(200, { ok: true, telegram: { configured: mergedTg.configured, hasBotToken: mergedTg.hasBotToken, chatId: mergedTg.chatId }, testResult });
        }

        if (method === 'GET' && pathname === '/api/admin/treasury') {
          const merged = resolveGoogleOAuth(cfg, state);
          const mergedTg = resolveTelegram(cfg, state);
          return jsonRes(200, { bankConfigured: Boolean(cfg.bankAccount), ...buildTreasury(state), googleOAuth: { configured: merged.configured, clientId: merged.clientId, hasClientSecret: merged.hasClientSecret, redirectUri: merged.redirectUri, adminEmails: merged.adminEmails }, telegram: { configured: mergedTg.configured, hasBotToken: mergedTg.hasBotToken, chatId: mergedTg.chatId } });
        }

        if (method === 'GET' && pathname === '/api/admin/orders.csv') {
          const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
          const header = ['OrderCode', 'Product', 'CustomerEmail', 'PromoCode', 'AmountVND', 'Status', 'CreatedAt', 'PaidAt', 'DownloadCount'];
          const rows = state.orders.slice(0, 50).map((o) => [o.orderCode, o.productName, o.customerEmail, o.promoCode || '', o.amountVnd, o.status, o.createdAt, o.paidAt || '', o.downloadCount || 0].map(esc).join(','));
          return new Response('\ufeff' + [header.join(','), ...rows].join('\n'), { status: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="autoshop-orders.csv"' } });
        }

        if (method === 'POST' && pathname === '/api/admin/expenses') {
          const body = await request.json().catch(() => ({}));
          if (!body.title || Number(body.amountVnd) <= 0) return jsonRes(400, { error: 'Valid title and positive amountVnd required' });
          const exp = { id: 'EXP-' + randHex(3).toUpperCase(), title: sanitizeText(body.title, 120) || 'Operational cost', amountVnd: Number(body.amountVnd), category: body.category || 'infra', at: new Date().toISOString() };
          state.expenses.unshift(exp);
          state.logs.unshift({ at: new Date().toISOString(), event: 'EXPENSE_LOGGED', detail: `${exp.title} (-${exp.amountVnd} VND)` });
          await writeState(env.SHOP_DB, state);
          return jsonRes(201, exp);
        }

        const cMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/confirm$/);
        if (method === 'POST' && cMatch) {
          const c = confirmOrderInState(state, decodeURIComponent(cMatch[1]), 'admin');
          if (!c) return jsonRes(404, { error: 'Order not found' });
          await writeState(env.SHOP_DB, state);
          notifyAsync(sendTelegramAlert(resolveTelegram(cfg, state), `✅ ĐƠN ĐÃ DUYỆT (+${c.amountVnd}đ): ${c.orderCode}\nSản phẩm: ${c.productName}`, env));
          return jsonRes(200, { ok: true, orderCode: c.orderCode, status: c.status, licenseKey: c.licenseKey, downloadUrl: `/download/${c.downloadToken}` });
        }

        const xMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/cancel$/);
        if (method === 'POST' && xMatch) {
          const o = state.orders.find((x) => x.orderCode === decodeURIComponent(xMatch[1]));
          if (!o) return jsonRes(404, { error: 'Order not found' });
          if (o.status === 'PENDING') { o.status = 'CANCELLED'; o.cancelledAt = new Date().toISOString(); state.logs.unshift({ at: new Date().toISOString(), event: 'ORDER_CANCELLED', detail: `${o.orderCode} cancelled by admin` }); await writeState(env.SHOP_DB, state); }
          return jsonRes(200, { ok: true, orderCode: o.orderCode, status: o.status });
        }
      }

      if (method === 'GET' && pathname.startsWith('/download/')) {
        const tok = decodeURIComponent(pathname.slice('/download/'.length));
        const o = state.orders.find((x) => x.downloadToken === tok && x.status === 'PAID');
        if (!o) return jsonRes(403, { error: 'Invalid or unpaid download token' });
        const b64 = await env.SHOP_ASSETS_KV.get(`bundle:${o.bundleFile}`);
        if (!b64) return jsonRes(404, { error: 'Bundle not synced' });
        o.downloadCount = Number(o.downloadCount || 0) + 1;
        await writeState(env.SHOP_DB, state);
        return new Response(base64ToBytes(b64), { status: 200, headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${o.bundleFile}"` } });
      }

      if (method === 'GET' && pathname.startsWith('/preview/')) {
        const slug = decodeURIComponent(pathname.slice('/preview/'.length)).replace(/[^a-z0-9-]/gi, '');
        const raw = await env.SHOP_ASSETS_KV.get(`preview:${slug}`);
        if (!raw) return jsonRes(404, { error: 'Preview not available' });
        state.analytics.previews += 1;
        await writeState(env.SHOP_DB, state);
        const p = JSON.parse(raw);
        return new Response(p.body, { status: 200, headers: { 'Content-Type': p.contentType || 'text/html; charset=utf-8' } });
      }

      const htmlRoutes = {
        '/': ['index', 'home'],
        '/index.html': ['index', 'home'],
        '/guest': ['index', 'home'],
        '/customer': ['customer', 'customer'],
        '/customer.html': ['customer', 'customer'],
        '/login': ['login', null],
        '/login.html': ['login', null],
        '/register': ['login', null],
        '/admin': ['admin', null],
        '/admin.html': ['admin', null],
        '/tools/profit-calculator': ['tools/profit-calculator', 'profitCalculator'],
        '/tools/profit-calculator.html': ['tools/profit-calculator', 'profitCalculator'],
        '/tools/quick-reply': ['tools/quick-reply', 'quickReply'],
        '/tools/quick-reply.html': ['tools/quick-reply', 'quickReply'],
        '/tools/vietqr-card': ['tools/vietqr-card', 'vietqrCard'],
        '/tools/vietqr-card.html': ['tools/vietqr-card', 'vietqrCard'],
        '/tools/cod-fee-calculator': ['tools/cod-fee-calculator', 'profitCalculator'],
        '/tools/cod-fee-calculator.html': ['tools/cod-fee-calculator', 'profitCalculator'],
        '/tools/tiktok-shopee-caption': ['tools/tiktok-shopee-caption', 'quickReply'],
        '/tools/tiktok-shopee-caption.html': ['tools/tiktok-shopee-caption', 'quickReply'],
        '/tools/break-even-roas': ['tools/break-even-roas', 'profitCalculator'],
        '/tools/break-even-roas.html': ['tools/break-even-roas', 'profitCalculator'],
      };
      if (method === 'GET' && htmlRoutes[pathname]) {
        const [assetKey, visitKey] = htmlRoutes[pathname];
        if (assetKey === 'admin') {
          if (!authUser) return redirectRes('/login?next=/admin');
          if (authUser.role !== 'admin') return redirectRes('/customer');
        }
        if (assetKey === 'customer' && authUser && authUser.role === 'admin') return redirectRes('/admin');
        if (assetKey === 'login' && authUser && url.searchParams.get('switch') !== '1') return redirectRes(roleHome(authUser.role));
        const html = await env.SHOP_ASSETS_KV.get(`html:${assetKey}`);
        if (!html) return new Response('Assets not synced yet. Run sync_worker_assets.js.', { status: 503 });
        if (visitKey) {
          state.analytics[visitKey] = Number(state.analytics[visitKey] || 0) + 1;
          await writeState(env.SHOP_DB, state);
        }
        return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }

      if (method === 'GET' && pathname === '/robots.txt') {
        return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${url.origin}/sitemap.xml\n`, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }

      if (method === 'GET' && pathname === '/sitemap.xml') {
        const paths = ['/', '/customer', '/tools/profit-calculator', '/tools/quick-reply', '/tools/vietqr-card', '/tools/cod-fee-calculator', '/tools/tiktok-shopee-caption', '/tools/break-even-roas', '/preview/shopee-tiktok-profit-excel', '/preview/seller-thankyou-scripts-kit', '/preview/vietqr-pos-kit', '/preview/shop-automation-pack', '/preview/mini-storefront-template', '/preview/ai-sales-prompts-pack', '/preview/inventory-tracker-kit'];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${url.origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
        return new Response(xml, { status: 200, headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
      }

      return jsonRes(404, { error: 'Not found' });
    } catch (err) {
      return jsonRes(500, { error: err?.message || 'Internal server error' });
    }
  },
};
