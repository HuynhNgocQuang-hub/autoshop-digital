const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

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

const PROMO_CODES = {
  LAUNCH20: 20,
  SHOP10: 10,
  VIP30: 30,
};

function createStore(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const statePath = path.join(dataDir, 'state.json');

  function readState() {
    if (!fs.existsSync(statePath)) {
      const initial = {
        createdAt: new Date().toISOString(),
        orders: [],
        expenses: [],
        users: [],
        sessions: [],
        revokedTokens: [],
        adminTokenVersion: 1,
        loginAttempts: {},
        oauth: { google: { clientId: '', clientSecret: '', redirectUri: '', adminEmails: [] } },
        notifications: { telegram: { botToken: '', chatId: '' } },
        maintenance: { enabled: false, message: 'Hệ thống đang bảo trì nâng cấp, vui lòng quay lại sau ít phút.', updatedAt: null },
        analytics: { home: 0, customer: 0, profitCalculator: 0, quickReply: 0, vietqrCard: 0, previews: 0 },
        logs: [{ at: new Date().toISOString(), event: 'SYSTEM_BOOT', detail: 'Survival store initialized' }],
      };
      fs.writeFileSync(statePath, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const parsed = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    if (!Array.isArray(parsed.users)) parsed.users = [];
    if (!Array.isArray(parsed.sessions)) parsed.sessions = [];
    if (!Array.isArray(parsed.revokedTokens)) parsed.revokedTokens = [];
    if (!Number.isFinite(parsed.adminTokenVersion)) parsed.adminTokenVersion = 1;
    if (!parsed.loginAttempts || typeof parsed.loginAttempts !== 'object') parsed.loginAttempts = {};
    if (!parsed.oauth || typeof parsed.oauth !== 'object') parsed.oauth = { google: { clientId: '', clientSecret: '', redirectUri: '', adminEmails: [] } };
    if (!parsed.oauth.google || typeof parsed.oauth.google !== 'object') parsed.oauth.google = { clientId: '', clientSecret: '', redirectUri: '', adminEmails: [] };
    if (!parsed.notifications || typeof parsed.notifications !== 'object') parsed.notifications = { telegram: { botToken: '', chatId: '' } };
    if (!parsed.notifications.telegram || typeof parsed.notifications.telegram !== 'object') parsed.notifications.telegram = { botToken: '', chatId: '' };
    if (!parsed.maintenance || typeof parsed.maintenance !== 'object') {
      parsed.maintenance = { enabled: false, message: 'Hệ thống đang bảo trì nâng cấp, vui lòng quay lại sau ít phút.', updatedAt: null };
    }
    return parsed;
  }

  function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const hash = crypto.scryptSync(String(password || ''), salt, 64).toString('hex');
    return { salt, hash };
  }

  function verifyPassword(password, salt, expectedHash) {
    if (!salt || !expectedHash) return false;
    const derived = crypto.scryptSync(String(password || ''), salt, 64);
    const expected = Buffer.from(String(expectedHash), 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  function writeState(state) {
    const tmp = statePath + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmp, statePath);
  }

  function getProducts() {
    return CATALOG;
  }

  function getProductById(id) {
    return CATALOG.find((p) => p.id === id) || null;
  }

  function validatePromo(code) {
    const clean = String(code || '').trim().toUpperCase();
    const discountPct = PROMO_CODES[clean] || 0;
    return discountPct > 0 ? { valid: true, code: clean, discountPct } : { valid: false, code: clean, discountPct: 0 };
  }

  function sanitizeText(val, maxLen = 120) {
    return String(val || '').replace(/[<>]/g, '').trim().slice(0, maxLen);
  }

  function createOrder({ productId, customerEmail = '', paymentMethod = 'VIETQR', promoCode = '' }) {
    const product = getProductById(productId);
    if (!product) return null;

    const promo = validatePromo(promoCode);
    const discountVnd = promo.valid ? Math.round((product.priceVnd * promo.discountPct) / 100) : 0;
    const finalAmountVnd = Math.max(1000, product.priceVnd - discountVnd);

    const state = readState();
    const orderCode = 'AS' + Date.now().toString().slice(-6) + crypto.randomBytes(2).toString('hex').toUpperCase();
    const order = {
      orderCode,
      productId: product.id,
      productName: product.name,
      bundleFile: product.bundleFile,
      originalAmountVnd: product.priceVnd,
      discountVnd,
      promoCode: promo.valid ? promo.code : null,
      amountVnd: finalAmountVnd,
      customerEmail: sanitizeText(customerEmail, 120),
      paymentMethod,
      status: 'PENDING',
      licenseKey: null,
      downloadToken: null,
      downloadCount: 0,
      createdAt: new Date().toISOString(),
      paidAt: null,
    };

    state.orders.unshift(order);
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'ORDER_CREATED',
      detail: `${orderCode} (${product.id}) - ${finalAmountVnd} VND${promo.valid ? ' [' + promo.code + ']' : ''}`,
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return order;
  }

  function getOrder(orderCode) {
    const state = readState();
    return state.orders.find((o) => o.orderCode === orderCode) || null;
  }

  function getOrdersByEmail(email) {
    const clean = sanitizeText(email, 120).toLowerCase();
    if (!clean || !clean.includes('@') || !clean.includes('.')) return [];
    const state = readState();
    return state.orders
      .filter((o) => String(o.customerEmail || '').toLowerCase() === clean)
      .slice(0, 20);
  }

  function confirmOrder(orderCode, source = 'manual') {
    const state = readState();
    const order = state.orders.find((o) => o.orderCode === orderCode);
    if (!order) return null;
    if (order.status !== 'PAID') {
      order.status = 'PAID';
      order.paidAt = new Date().toISOString();
      order.licenseKey = 'KEY-' + crypto.randomBytes(6).toString('hex').toUpperCase();
      order.downloadToken = crypto.randomBytes(18).toString('hex');
      order.confirmedBy = source;
      state.logs.unshift({
        at: new Date().toISOString(),
        event: 'ORDER_PAID',
        detail: `${orderCode} confirmed via ${source} (+${order.amountVnd} VND)`,
      });
      state.logs = state.logs.slice(0, 100);
      writeState(state);
    }
    return order;
  }

  function findOrderByDownloadToken(token) {
    const state = readState();
    const order = state.orders.find((o) => o.downloadToken === token && o.status === 'PAID');
    if (!order) return null;
    order.downloadCount += 1;
    writeState(state);
    return order;
  }

  function cancelOrder(orderCode) {
    const state = readState();
    const order = state.orders.find((o) => o.orderCode === orderCode);
    if (!order) return null;
    if (order.status === 'PENDING') {
      order.status = 'CANCELLED';
      order.cancelledAt = new Date().toISOString();
      state.logs.unshift({
        at: new Date().toISOString(),
        event: 'ORDER_CANCELLED',
        detail: `${orderCode} cancelled by admin`,
      });
      state.logs = state.logs.slice(0, 100);
      writeState(state);
    }
    return order;
  }

  function notifyOrderPaid(orderCode, note = '') {
    const state = readState();
    const order = state.orders.find((o) => o.orderCode === orderCode);
    if (!order) return null;
    if (order.status !== 'PENDING') return { error: 'Đơn hàng không còn ở trạng thái chờ thanh toán.', order };
    const cleanNote = sanitizeText(note, 160);
    order.buyerNotifiedAt = new Date().toISOString();
    if (cleanNote) order.paymentNote = cleanNote;
    state.logs.unshift({
      at: order.buyerNotifiedAt,
      event: 'BUYER_REPORTED_PAID',
      detail: `${orderCode} buyer reported transfer${cleanNote ? ` (${cleanNote})` : ''}`,
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return { order };
  }

  function addExpense({ title, amountVnd, category = 'infra' }) {
    const state = readState();
    const expense = {
      id: 'EXP-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
      title: sanitizeText(title || 'Operational cost', 120) || 'Operational cost',
      amountVnd: Number(amountVnd || 0),
      category,
      at: new Date().toISOString(),
    };
    state.expenses.unshift(expense);
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'EXPENSE_LOGGED',
      detail: `${expense.title} (-${expense.amountVnd} VND)`,
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return expense;
  }

  function recordVisit(key) {
    const allowed = ['home', 'customer', 'profitCalculator', 'quickReply', 'vietqrCard', 'previews'];
    if (!allowed.includes(key)) return;
    const state = readState();
    state.analytics = {
      home: 0,
      customer: 0,
      profitCalculator: 0,
      quickReply: 0,
      vietqrCard: 0,
      previews: 0,
      ...(state.analytics || {}),
    };
    state.analytics[key] += 1;
    writeState(state);
  }

  function expireStaleOrders(maxAgeHours = 24) {
    const state = readState();
    const cutoff = Date.now() - maxAgeHours * 3600 * 1000;
    let expiredCount = 0;
    for (const order of state.orders) {
      if (order.status === 'PENDING' && new Date(order.createdAt).getTime() < cutoff) {
        order.status = 'EXPIRED';
        expiredCount += 1;
      }
    }
    if (expiredCount > 0) {
      state.logs.unshift({
        at: new Date().toISOString(),
        event: 'ORDERS_EXPIRED',
        detail: `Marked ${expiredCount} stale pending orders as EXPIRED`,
      });
      state.logs = state.logs.slice(0, 100);
      writeState(state);
    }
    return expiredCount;
  }

  function getTreasury() {
    const state = readState();
    const paidOrders = state.orders.filter((o) => o.status === 'PAID');
    const pendingOrders = state.orders.filter((o) => o.status === 'PENDING');
    const totalRevenueVnd = paidOrders.reduce((sum, o) => sum + Number(o.amountVnd || 0), 0);
    const totalExpensesVnd = state.expenses.reduce((sum, e) => sum + Number(e.amountVnd || 0), 0);
    const netProfitVnd = totalRevenueVnd - totalExpensesVnd;
    const byProduct = {};
    for (const o of paidOrders) {
      if (!byProduct[o.productId]) {
        byProduct[o.productId] = { productId: o.productId, productName: o.productName, soldCount: 0, revenueVnd: 0 };
      }
      byProduct[o.productId].soldCount += 1;
      byProduct[o.productId].revenueVnd += Number(o.amountVnd || 0);
    }
    const productBreakdown = Object.values(byProduct).sort((a, b) => b.revenueVnd - a.revenueVnd);
    const analytics = {
      home: 0,
      customer: 0,
      profitCalculator: 0,
      quickReply: 0,
      vietqrCard: 0,
      previews: 0,
      ...(state.analytics || {}),
    };
    const totalVisits = Object.values(analytics).reduce((s, n) => s + Number(n || 0), 0);
    return {
      totalOrders: state.orders.length,
      paidOrdersCount: paidOrders.length,
      pendingOrdersCount: pendingOrders.length,
      totalRevenueVnd,
      totalExpensesVnd,
      netProfitVnd,
      analytics: { ...analytics, totalVisits },
      maintenance: getMaintenance(),
      googleOAuth: summarizeGoogleOAuth(state.oauth?.google),
      productBreakdown,
      orders: state.orders.slice(0, 50),
      expenses: state.expenses.slice(0, 50),
      logs: state.logs.slice(0, 30),
    };
  }

  function registerUser({ name, email, password }) {
    const cleanEmail = sanitizeText(email, 120).toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { error: 'Vui lòng nhập email hợp lệ.' };
    }
    if (cleanEmail === 'admin' || cleanEmail === 'admin@autoshop.local') {
      return { error: 'Email này không được phép sử dụng.' };
    }
    const rawPassword = String(password || '');
    if (rawPassword.length < 6) {
      return { error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
    }
    const cleanName = sanitizeText(name, 80) || cleanEmail.split('@')[0];
    const state = readState();
    if (state.users.some((u) => u.email === cleanEmail)) {
      return { error: 'Email này đã được đăng ký.' };
    }
    const { salt, hash } = hashPassword(rawPassword);
    const user = {
      id: 'USR-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
      name: cleanName,
      email: cleanEmail,
      role: 'customer',
      tokenVersion: 1,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    state.users.unshift(user);
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'USER_REGISTERED',
      detail: `${user.id} (${cleanEmail})`,
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return { user: { id: user.id, name: user.name, email: user.email, role: user.role, tokenVersion: 1 } };
  }

  function authenticateCustomer({ email, password }) {
    const cleanEmail = sanitizeText(email, 120).toLowerCase();
    if (!cleanEmail) return null;
    const state = readState();
    const user = state.users.find((u) => u.email === cleanEmail);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      return null;
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'customer',
      tokenVersion: Number(user.tokenVersion || 1),
    };
  }

  function createSession(user, ttlDays = 7) {
    const state = readState();
    const now = Date.now();
    state.sessions = state.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
    const session = {
      token: crypto.randomBytes(24).toString('hex'),
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + ttlDays * 86400 * 1000).toISOString(),
    };
    state.sessions.unshift(session);
    state.sessions = state.sessions.slice(0, 200);
    writeState(state);
    return session;
  }

  function getSession(token) {
    if (!token) return null;
    const state = readState();
    const now = Date.now();
    const sess = state.sessions.find((s) => s.token === token && new Date(s.expiresAt).getTime() > now);
    return sess || null;
  }

  function deleteSession(token) {
    if (!token) return false;
    const state = readState();
    const before = state.sessions.length;
    state.sessions = state.sessions.filter((s) => s.token !== token);
    if (state.sessions.length !== before) {
      writeState(state);
      return true;
    }
    return false;
  }

  function revokeJwt(jti, expSec) {
    if (!jti) return;
    const state = readState();
    const nowSec = Math.floor(Date.now() / 1000);
    state.revokedTokens = state.revokedTokens.filter((t) => Number(t.exp || 0) > nowSec);
    if (!state.revokedTokens.some((t) => t.jti === jti)) {
      state.revokedTokens.unshift({ jti, exp: Number(expSec || nowSec + 86400) });
      state.revokedTokens = state.revokedTokens.slice(0, 500);
      writeState(state);
    }
  }

  function isJwtRevoked(jti) {
    if (!jti) return false;
    const state = readState();
    return state.revokedTokens.some((t) => t.jti === jti);
  }

  function upsertOAuthUser({ provider = 'google', providerId = '', email, name = '', avatar = '' }) {
    const cleanEmail = sanitizeText(email, 120).toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) return null;
    const cleanName = sanitizeText(name, 80) || cleanEmail.split('@')[0];
    const cleanProviderId = sanitizeText(providerId, 120);
    const cleanAvatar = sanitizeText(avatar, 300);

    const state = readState();
    let user = state.users.find((u) => u.email === cleanEmail);
    if (user) {
      user.provider = provider;
      if (cleanProviderId) user.providerId = cleanProviderId;
      if (cleanAvatar) user.avatar = cleanAvatar;
      if (!user.name && cleanName) user.name = cleanName;
    } else {
      user = {
        id: 'USR-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
        name: cleanName,
        email: cleanEmail,
        role: 'customer',
        tokenVersion: 1,
        provider,
        providerId: cleanProviderId,
        avatar: cleanAvatar,
        createdAt: new Date().toISOString(),
      };
      state.users.unshift(user);
    }
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'USER_OAUTH_LOGIN',
      detail: `${user.id} (${cleanEmail}) via ${provider}`,
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'customer',
      tokenVersion: Number(user.tokenVersion || 1),
      provider: user.provider || provider,
      avatar: user.avatar || '',
    };
  }

  function getUserTokenVersion(userId, role) {
    const state = readState();
    if (role === 'admin') return Number(state.adminTokenVersion || 1);
    const u = state.users.find((x) => x.id === userId);
    return u ? Number(u.tokenVersion || 1) : null;
  }

  function bumpTokenVersion(userId, role) {
    const state = readState();
    let nextVer = 1;
    if (role === 'admin') {
      nextVer = Number(state.adminTokenVersion || 1) + 1;
      state.adminTokenVersion = nextVer;
    } else {
      const u = state.users.find((x) => x.id === userId);
      if (!u) return null;
      nextVer = Number(u.tokenVersion || 1) + 1;
      u.tokenVersion = nextVer;
    }
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'AUTH_LOGOUT_ALL',
      detail: `${userId} (${role}) invalidated prior sessions (v${nextVer})`,
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return nextVer;
  }

  function changeCustomerPassword({ userId, currentPassword, newPassword }) {
    const rawNew = String(newPassword || '');
    if (rawNew.length < 6) {
      return { error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' };
    }
    const state = readState();
    const user = state.users.find((x) => x.id === userId);
    if (!user) return { error: 'Không tìm thấy tài khoản.' };
    if (user.passwordHash && !verifyPassword(currentPassword, user.passwordSalt, user.passwordHash)) {
      return { error: 'Mật khẩu hiện tại không đúng.' };
    }
    const { salt, hash } = hashPassword(rawNew);
    user.passwordSalt = salt;
    user.passwordHash = hash;
    user.tokenVersion = Number(user.tokenVersion || 1) + 1;
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'PASSWORD_CHANGED',
      detail: `${user.id} (${user.email})`,
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return {
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'customer',
        provider: user.provider || 'local',
        tokenVersion: user.tokenVersion,
      },
    };
  }

  function checkLoginRateLimit(identifier) {
    const key = sanitizeText(identifier, 120).toLowerCase();
    if (!key) return { allowed: true };
    const state = readState();
    const rec = state.loginAttempts[key];
    if (!rec) return { allowed: true };
    const now = Date.now();
    if (rec.lockedUntil && rec.lockedUntil > now) {
      return { allowed: false, retryAfterSec: Math.ceil((rec.lockedUntil - now) / 1000) };
    }
    return { allowed: true };
  }

  function recordLoginFailure(identifier) {
    const key = sanitizeText(identifier, 120).toLowerCase();
    if (!key) return;
    const state = readState();
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const prev = state.loginAttempts[key];
    const inWindow = prev && prev.firstAt && now - prev.firstAt <= windowMs;
    const count = inWindow ? Number(prev.count || 0) + 1 : 1;
    const firstAt = inWindow ? prev.firstAt : now;
    const lockedUntil = count >= 5 ? now + 5 * 60 * 1000 : 0;
    state.loginAttempts[key] = { count, firstAt, lockedUntil };
    writeState(state);
  }

  function clearLoginFailures(identifier) {
    const key = sanitizeText(identifier, 120).toLowerCase();
    if (!key) return;
    const state = readState();
    if (state.loginAttempts[key]) {
      delete state.loginAttempts[key];
      writeState(state);
    }
  }

  function summarizeGoogleOAuth(g) {
    const x = g || {};
    return {
      configured: Boolean(x.clientId && x.clientSecret),
      clientId: x.clientId || '',
      hasClientSecret: Boolean(x.clientSecret),
      redirectUri: x.redirectUri || '',
      adminEmails: Array.isArray(x.adminEmails) ? x.adminEmails : [],
    };
  }

  function getGoogleOAuthConfig() {
    const state = readState();
    const g = (state.oauth && state.oauth.google) || {};
    return {
      clientId: g.clientId || '',
      clientSecret: g.clientSecret || '',
      redirectUri: g.redirectUri || '',
      adminEmails: Array.isArray(g.adminEmails) ? g.adminEmails : [],
    };
  }

  function setGoogleOAuthConfig({ clientId, clientSecret, redirectUri, adminEmails }) {
    const state = readState();
    const prev = (state.oauth && state.oauth.google) || {};
    const cleanId = clientId !== undefined ? sanitizeText(clientId, 200) : (prev.clientId || '');
    const cleanSecret = clientSecret !== undefined && String(clientSecret).trim() !== ''
      ? String(clientSecret).trim().slice(0, 200)
      : (cleanId ? (prev.clientSecret || '') : '');
    const cleanRedirect = redirectUri !== undefined ? sanitizeText(redirectUri, 300) : (prev.redirectUri || '');
    const emailsArr = Array.isArray(adminEmails)
      ? adminEmails
      : String(adminEmails !== undefined ? adminEmails : (prev.adminEmails || []).join(',')).split(',');
    const cleanEmails = emailsArr.map((s) => sanitizeText(s, 120).toLowerCase()).filter(Boolean);

    state.oauth = state.oauth || {};
    state.oauth.google = {
      clientId: cleanId,
      clientSecret: cleanSecret,
      redirectUri: cleanRedirect,
      adminEmails: cleanEmails,
    };
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'OAUTH_GOOGLE_UPDATED',
      detail: cleanId ? `Google OAuth configured (${cleanId.slice(0, 16)}...)` : 'Google OAuth cleared',
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return summarizeGoogleOAuth(state.oauth.google);
  }

  function summarizeTelegram(tg) {
    const t = tg || {};
    return {
      configured: Boolean(t.botToken && t.chatId),
      hasBotToken: Boolean(t.botToken),
      chatId: t.chatId || '',
    };
  }

  function getTelegramConfig() {
    const state = readState();
    const t = (state.notifications && state.notifications.telegram) || {};
    return {
      botToken: t.botToken || '',
      chatId: t.chatId || '',
      ...summarizeTelegram(t),
    };
  }

  function setTelegramConfig({ botToken, chatId }) {
    const state = readState();
    const prev = (state.notifications && state.notifications.telegram) || {};
    const cleanChat = chatId !== undefined ? sanitizeText(chatId, 80) : (prev.chatId || '');
    const cleanToken = botToken !== undefined && String(botToken).trim() !== ''
      ? String(botToken).trim().slice(0, 200)
      : (cleanChat ? (prev.botToken || '') : '');
    state.notifications = state.notifications || {};
    state.notifications.telegram = { botToken: cleanToken, chatId: cleanChat };
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'TELEGRAM_UPDATED',
      detail: cleanToken && cleanChat ? `Telegram alerts enabled (chat ${cleanChat})` : 'Telegram alerts cleared/incomplete',
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return summarizeTelegram(state.notifications.telegram);
  }

  function logEvent(event, detail) {
    const state = readState();
    state.logs.unshift({
      at: new Date().toISOString(),
      event: sanitizeText(event, 60) || 'INFO',
      detail: sanitizeText(detail, 240),
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
  }

  function getMaintenance() {
    const state = readState();
    const m = state.maintenance || {};
    return {
      enabled: Boolean(m.enabled),
      message: m.message || 'Hệ thống đang bảo trì nâng cấp, vui lòng quay lại sau ít phút.',
      updatedAt: m.updatedAt || null,
    };
  }

  function setMaintenance({ enabled, message }) {
    const state = readState();
    const prev = state.maintenance || {};
    const cleanMsg = message !== undefined ? sanitizeText(message, 240) : prev.message;
    state.maintenance = {
      enabled: Boolean(enabled),
      message: cleanMsg || 'Hệ thống đang bảo trì nâng cấp, vui lòng quay lại sau ít phút.',
      updatedAt: new Date().toISOString(),
    };
    state.logs.unshift({
      at: new Date().toISOString(),
      event: 'MAINTENANCE_MODE',
      detail: state.maintenance.enabled ? `ON — ${state.maintenance.message}` : 'OFF — Website reopened',
    });
    state.logs = state.logs.slice(0, 100);
    writeState(state);
    return state.maintenance;
  }

  return {
    getProducts,
    getProductById,
    validatePromo,
    createOrder,
    getOrder,
    getOrdersByEmail,
    confirmOrder,
    cancelOrder,
    notifyOrderPaid,
    findOrderByDownloadToken,
    addExpense,
    recordVisit,
    expireStaleOrders,
    getTreasury,
    registerUser,
    authenticateCustomer,
    createSession,
    getSession,
    deleteSession,
    revokeJwt,
    isJwtRevoked,
    upsertOAuthUser,
    getUserTokenVersion,
    bumpTokenVersion,
    changeCustomerPassword,
    checkLoginRateLimit,
    recordLoginFailure,
    clearLoginFailures,
    getGoogleOAuthConfig,
    setGoogleOAuthConfig,
    getTelegramConfig,
    setTelegramConfig,
    logEvent,
    getMaintenance,
    setMaintenance,
  };
}

module.exports = { createStore, CATALOG };
