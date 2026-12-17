const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const CATALOG = [
  {
    id: 'vietqr-pos-kit',
    slug: 'vietqr-pos-kit',
    name: 'VietQR POS & Sổ Đơn Hàng Mini',
    tagline: 'Tạo mã VietQR động + quản lý đơn hàng & lợi nhuận offline ngay trên trình duyệt.',
    priceVnd: 59000,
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
    priceVnd: 89000,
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
    priceVnd: 49000,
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
    priceVnd: 39000,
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
    priceVnd: 49000,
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
    id: 'autoshop-combo-all',
    slug: 'autoshop-combo-all',
    name: 'Full Combo 5-in-1 (All-in-One)',
    badge: 'BEST VALUE • TIẾT KIỆM 55%',
    tagline: 'Trọn bộ cả 5 công cụ (VietQR POS + Automation Pack + BioShop + 30+ AI Prompts + Quản Lý Kho) trong 1 gói.',
    priceVnd: 129000,
    compareAtVnd: 285000,
    priceUsd: 5,
    bundleFile: 'autoshop-combo-all.zip',
    deliverables: ['5 thư mục công cụ', 'README.txt All-in-One'],
    features: [
      'Bao gồm trọn bộ 5 sản phẩm số đang bán trên AutoShop',
      'Tiết kiệm 156.000 đ so với mua lẻ từng bộ',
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
        analytics: { home: 0, profitCalculator: 0, quickReply: 0, vietqrCard: 0, previews: 0 },
        logs: [{ at: new Date().toISOString(), event: 'SYSTEM_BOOT', detail: 'Survival store initialized' }],
      };
      fs.writeFileSync(statePath, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    return JSON.parse(fs.readFileSync(statePath, 'utf8'));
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
      productBreakdown,
      orders: state.orders.slice(0, 50),
      expenses: state.expenses.slice(0, 50),
      logs: state.logs.slice(0, 30),
    };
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
    findOrderByDownloadToken,
    addExpense,
    recordVisit,
    expireStaleOrders,
    getTreasury,
  };
}

module.exports = { createStore, CATALOG };
