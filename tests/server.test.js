const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../src/server');
const { runMaintenance } = require('../scripts/maintenance');

test('AutoShop end-to-end survival flow', async (t) => {
  const tempData = fs.mkdtempSync(path.join(os.tmpdir(), 'autoshop-test-'));
  const { server } = createApp({
    dataDir: tempData,
    webhookSecret: 'test-webhook-secret',
    adminToken: 'test-admin-token',
    bankAccount: '0123456789',
    supportZalo: '0123456789',
    bankBin: '970422',
  });

  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    server.close();
    fs.rmSync(tempData, { recursive: true, force: true });
  });

  // 1. Health check
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.status, 'ALIVE');
  assert.equal(health.bundlesReady, true);
  assert.equal(health.bankConfigured, true);

  // 1b. Products catalog & supportZalo fallback
  const prodRes = await fetch(`${baseUrl}/api/products`);
  assert.equal(prodRes.status, 200);
  const prodData = await prodRes.json();
  assert.equal(prodData.products.length, 6);
  assert.equal(prodData.supportZalo, '0123456789');

  // 2. Create order
  const orderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 'vietqr-pos-kit', customerEmail: 'buyer@example.com' }),
  });
  assert.equal(orderRes.status, 201);
  const order = await orderRes.json();
  assert.equal(order.status, 'PENDING');
  assert.ok(order.vietqrUrl.includes('img.vietqr.io'));

  // 3. Reject unauthorized webhook
  const badHook = await fetch(`${baseUrl}/api/webhook/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-secret': 'wrong' },
    body: JSON.stringify({ orderCode: order.orderCode, amountVnd: order.amountVnd }),
  });
  assert.equal(badHook.status, 401);

  // 4. Confirm via webhook & download real zip
  const goodHook = await fetch(`${baseUrl}/api/webhook/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-secret': 'test-webhook-secret' },
    body: JSON.stringify({ orderCode: order.orderCode, amountVnd: order.amountVnd }),
  });
  assert.equal(goodHook.status, 200);
  const paid = await goodHook.json();
  assert.equal(paid.status, 'PAID');
  assert.ok(paid.licenseKey.startsWith('KEY-'));

  const dlRes = await fetch(`${baseUrl}${paid.downloadUrl}`);
  assert.equal(dlRes.status, 200);
  assert.equal(dlRes.headers.get('content-type'), 'application/zip');
  const buf = Buffer.from(await dlRes.arrayBuffer());
  assert.equal(buf.slice(0, 2).toString(), 'PK');

  // 5. Log expense & verify net profit
  const expRes = await fetch(`${baseUrl}/api/admin/expenses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': 'test-admin-token' },
    body: JSON.stringify({ title: 'Domain test', amountVnd: 20000 }),
  });
  assert.equal(expRes.status, 201);

  const treasuryRes = await fetch(`${baseUrl}/api/admin/treasury`, {
    headers: { 'x-admin-token': 'test-admin-token' },
  });
  assert.equal(treasuryRes.status, 200);
  const treasury = await treasuryRes.json();
  assert.equal(treasury.totalRevenueVnd, 59000);
  assert.equal(treasury.totalExpensesVnd, 20000);
  assert.equal(treasury.netProfitVnd, 39000);

  // 6. SePay webhook format + live preview + maintenance backup/report
  const order2Res = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 'mini-storefront-template' }),
  });
  const order2 = await order2Res.json();
  const sepayHook = await fetch(`${baseUrl}/api/webhook/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-secret': 'test-webhook-secret' },
    body: JSON.stringify({
      transferType: 'in',
      transferAmount: 49000,
      content: `CHUYEN KHOAN ${order2.orderCode} CAM ON`,
    }),
  });
  assert.equal(sepayHook.status, 200);
  const sepayPaid = await sepayHook.json();
  assert.equal(sepayPaid.status, 'PAID');

  const previewRes = await fetch(`${baseUrl}/preview/vietqr-pos-kit`);
  assert.equal(previewRes.status, 200);

  const calcToolRes = await fetch(`${baseUrl}/tools/profit-calculator`);
  assert.equal(calcToolRes.status, 200);

  const replyToolRes = await fetch(`${baseUrl}/tools/quick-reply`);
  assert.equal(replyToolRes.status, 200);

  const qrCardRes = await fetch(`${baseUrl}/tools/vietqr-card`);
  assert.equal(qrCardRes.status, 200);

  // 7. Combo 3-in-1 bundle order & download
  const comboOrderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 'autoshop-combo-all', customerEmail: 'vip@example.com' }),
  });
  assert.equal(comboOrderRes.status, 201);
  const comboOrder = await comboOrderRes.json();
  assert.equal(comboOrder.amountVnd, 129000);
  const notifyRes = await fetch(`${baseUrl}/api/orders/${comboOrder.orderCode}/notify-paid`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note: 'MoMo 5721' }),
  });
  assert.equal(notifyRes.status, 200);
  const notifyJson = await notifyRes.json();
  assert.equal(notifyJson.status, 'PENDING');
  assert.ok(notifyJson.buyerNotifiedAt);
  const comboStatusBefore = await (await fetch(`${baseUrl}/api/orders/${comboOrder.orderCode}`)).json();
  assert.equal(comboStatusBefore.status, 'PENDING');
  assert.equal(comboStatusBefore.downloadUrl, null);
  assert.equal(comboStatusBefore.paymentNote, 'MoMo 5721');
  const comboConfirm = await fetch(`${baseUrl}/api/admin/orders/${comboOrder.orderCode}/confirm`, {
    method: 'POST',
    headers: { 'x-admin-token': 'test-admin-token' },
  });
  assert.equal(comboConfirm.status, 200);
  const comboPaid = await comboConfirm.json();
  const comboDl = await fetch(`${baseUrl}${comboPaid.downloadUrl}`);
  assert.equal(comboDl.status, 200);
  const comboBuf = Buffer.from(await comboDl.arrayBuffer());
  assert.equal(comboBuf.slice(0, 2).toString(), 'PK');

  // 8. Promo code validation & discounted VietQR order
  const promoRes = await fetch(`${baseUrl}/api/promo/LAUNCH20`);
  assert.equal(promoRes.status, 200);
  const promo = await promoRes.json();
  assert.equal(promo.valid, true);
  assert.equal(promo.discountPct, 20);

  const discOrderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 'vietqr-pos-kit', promoCode: 'LAUNCH20' }),
  });
  assert.equal(discOrderRes.status, 201);
  const discOrder = await discOrderRes.json();
  assert.equal(discOrder.originalAmountVnd, 59000);
  assert.equal(discOrder.discountVnd, 11800);
  assert.equal(discOrder.amountVnd, 47200);
  assert.ok(discOrder.vietqrUrl.includes('amount=47200'));

  // 9. SEO endpoints & Admin CSV export
  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  assert.ok((await robotsRes.text()).includes('Sitemap:'));

  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  assert.ok((await sitemapRes.text()).includes('/tools/profit-calculator'));

  const csvRes = await fetch(`${baseUrl}/api/admin/orders.csv`, {
    headers: { 'x-admin-token': 'test-admin-token' },
  });
  assert.equal(csvRes.status, 200);
  assert.ok((await csvRes.text()).includes('OrderCode,Product,CustomerEmail'));

  // 10. Cancel pending order & product revenue breakdown
  const cancelRes = await fetch(`${baseUrl}/api/admin/orders/${discOrder.orderCode}/cancel`, {
    method: 'POST',
    headers: { 'x-admin-token': 'test-admin-token' },
  });
  assert.equal(cancelRes.status, 200);
  assert.equal((await cancelRes.json()).status, 'CANCELLED');

  const tr2 = await (await fetch(`${baseUrl}/api/admin/treasury`, { headers: { 'x-admin-token': 'test-admin-token' } })).json();
  assert.ok(Array.isArray(tr2.productBreakdown) && tr2.productBreakdown.length >= 2);

  // 11. XSS input sanitization on customerEmail
  const xssRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 'vietqr-pos-kit', customerEmail: '<script>alert(1)</script>user@test.com' }),
  });
  assert.equal(xssRes.status, 201);
  const xssOrder = await xssRes.json();
  const tr3 = await (await fetch(`${baseUrl}/api/admin/treasury`, { headers: { 'x-admin-token': 'test-admin-token' } })).json();
  const saved = tr3.orders.find((o) => o.orderCode === xssOrder.orderCode);
  assert.ok(saved && !saved.customerEmail.includes('<') && !saved.customerEmail.includes('>'));
  assert.ok(tr3.analytics && tr3.analytics.profitCalculator >= 1 && tr3.analytics.vietqrCard >= 1 && tr3.analytics.previews >= 1);

  // 12. AI Sales Prompts Pack preview & catalog count
  const promptsPreview = await fetch(`${baseUrl}/preview/ai-sales-prompts-pack`);
  assert.equal(promptsPreview.status, 200);
  const invPreview = await fetch(`${baseUrl}/preview/inventory-tracker-kit`);
  assert.equal(invPreview.status, 200);
  const catalogData = await (await fetch(`${baseUrl}/api/products`)).json();
  assert.equal(catalogData.products.length, 6);

  // 13. Three-page separation (Guest / Customer / Admin) & customer email lookup
  const guestRes = await fetch(`${baseUrl}/guest`);
  assert.equal(guestRes.status, 200);
  const guestHtml = await guestRes.text();
  assert.ok(guestHtml.includes('/customer'));
  assert.equal(guestHtml.includes('/admin'), false);

  const customerRes = await fetch(`${baseUrl}/customer`);
  assert.equal(customerRes.status, 200);
  const customerHtml = await customerRes.text();
  assert.equal(customerHtml.includes('/admin'), false);

  const custOrdersRes = await fetch(`${baseUrl}/api/customer/orders?email=buyer%40example.com`);
  assert.equal(custOrdersRes.status, 200);
  const custOrders = await custOrdersRes.json();
  assert.equal(custOrders.orders.length, 1);
  assert.equal(custOrders.orders[0].status, 'PAID');
  assert.ok(custOrders.orders[0].licenseKey && custOrders.orders[0].downloadUrl);

  const badEmailRes = await fetch(`${baseUrl}/api/customer/orders?email=notanemail`);
  assert.equal(badEmailRes.status, 400);

  // 14. Login, Register, Logout & HS256 JWT (Cookie + Bearer) + Maintenance toggle
  const loginPageRes = await fetch(`${baseUrl}/login`);
  assert.equal(loginPageRes.status, 200);
  assert.equal((await loginPageRes.text()).includes('/admin'), false);

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Khách Mới', email: 'newbuyer@example.com', password: 'secret123' }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.ok(regData.accessToken && regData.accessToken.split('.').length === 3);
  const custCookie = (regRes.headers.get('set-cookie') || '').split(';')[0];
  assert.ok(custCookie.startsWith('autoshop_jwt='));

  const meCust = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { cookie: custCookie } })).json();
  assert.equal(meCust.authenticated, true);
  assert.equal(meCust.authType, 'JWT');
  assert.equal(meCust.user.role, 'customer');

  const meBearer = await (await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${regData.accessToken}` },
  })).json();
  assert.equal(meBearer.authenticated, true);
  assert.equal(meBearer.user.email, 'newbuyer@example.com');

  const custLogoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { cookie: custCookie },
  });
  assert.equal(custLogoutRes.status, 200);
  const meAfterLogout = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { cookie: custCookie } })).json();
  assert.equal(meAfterLogout.authenticated, false);
  const bearerAfterLogout = await (await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${regData.accessToken}` },
  })).json();
  assert.equal(bearerAfterLogout.authenticated, false);

  const wrongLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'newbuyer@example.com', password: 'wrong' }),
  });
  assert.equal(wrongLogin.status, 401);

  const rightCustLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'newbuyer@example.com', password: 'secret123', rememberMe: true }),
  });
  assert.equal(rightCustLogin.status, 200);
  const { accessToken: custTok1 } = await rightCustLogin.json();

  // Refresh JWT issues a new token and invalidates old token
  const refreshRes = await fetch(`${baseUrl}/api/auth/refresh`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${custTok1}` },
  });
  assert.equal(refreshRes.status, 200);
  const { accessToken: custTok2 } = await refreshRes.json();
  assert.ok(custTok2 && custTok2 !== custTok1);
  assert.equal((await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${custTok1}` } })).json()).authenticated, false);
  assert.equal((await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${custTok2}` } })).json()).authenticated, true);

  // Concurrent session + Change password bumps tokenVersion & logs out prior sessions
  const secondLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'newbuyer@example.com', password: 'secret123' }),
  });
  const { accessToken: concurrentTok } = await secondLoginRes.json();

  const badChgPw = await fetch(`${baseUrl}/api/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${custTok2}` },
    body: JSON.stringify({ currentPassword: 'wrong', newPassword: 'newsecret456' }),
  });
  assert.equal(badChgPw.status, 400);

  const okChgPw = await fetch(`${baseUrl}/api/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${custTok2}` },
    body: JSON.stringify({ currentPassword: 'secret123', newPassword: 'newsecret456' }),
  });
  assert.equal(okChgPw.status, 200);
  const { accessToken: custTok3 } = await okChgPw.json();
  assert.equal((await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${concurrentTok}` } })).json()).authenticated, false);
  assert.equal((await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${custTok3}` } })).json()).authenticated, true);

  // Logout-all invalidates all sessions for that user
  const logoutAllRes = await fetch(`${baseUrl}/api/auth/logout-all`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${custTok3}` },
  });
  assert.equal(logoutAllRes.status, 200);
  assert.equal((await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${custTok3}` } })).json()).authenticated, false);

  // Brute-force lockout after 5 failures returns 429
  for (let i = 0; i < 5; i++) {
    const f = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'locktest@example.com', password: 'bad' }),
    });
    assert.equal(f.status, 401);
  }
  const lockedRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'locktest@example.com', password: 'bad' }),
  });
  assert.equal(lockedRes.status, 429);

  const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin', password: 'test-admin-token' }),
  });
  assert.equal(adminLoginRes.status, 200);
  const adminLoginData = await adminLoginRes.json();
  assert.equal(adminLoginData.redirectTo, '/admin');
  assert.ok(adminLoginData.accessToken && adminLoginData.accessToken.split('.').length === 3);
  const adminCookie = (adminLoginRes.headers.get('set-cookie') || '').split(';')[0];
  assert.ok(adminCookie.startsWith('autoshop_jwt='));

  const adminViaCookie = await fetch(`${baseUrl}/api/admin/treasury`, {
    headers: { cookie: adminCookie },
  });
  assert.equal(adminViaCookie.status, 200);

  // Role-based page separation checks
  const anonAdminRes = await fetch(`${baseUrl}/admin`, { redirect: 'manual' });
  assert.equal(anonAdminRes.status, 302);
  assert.equal(anonAdminRes.headers.get('location'), '/login?next=/admin');
  assert.equal((await fetch(`${baseUrl}/admin`, { headers: { cookie: adminCookie }, redirect: 'manual' })).status, 200);
  const adminOnCustRes = await fetch(`${baseUrl}/customer`, { headers: { cookie: adminCookie }, redirect: 'manual' });
  assert.equal(adminOnCustRes.status, 302);
  assert.equal(adminOnCustRes.headers.get('location'), '/admin');
  const adminOnLoginRes = await fetch(`${baseUrl}/login`, { headers: { cookie: adminCookie }, redirect: 'manual' });
  assert.equal(adminOnLoginRes.status, 302);
  assert.equal(adminOnLoginRes.headers.get('location'), '/admin');

  // 15. Admin Maintenance Mode Toggle (503 for Guests, 200 for Admin & Health)
  const maintOnRes = await fetch(`${baseUrl}/api/admin/maintenance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ enabled: true, message: 'Đang bảo trì hệ thống' }),
  });
  assert.equal(maintOnRes.status, 200);
  assert.equal((await maintOnRes.json()).maintenance.enabled, true);

  const guestMaintRes = await fetch(`${baseUrl}/`);
  assert.equal(guestMaintRes.status, 503);
  const guestMaintHtml = await guestMaintRes.text();
  assert.ok(guestMaintHtml.includes('Đang bảo trì hệ thống'));
  assert.equal(guestMaintHtml.includes('/admin'), false);

  const apiMaintRes = await fetch(`${baseUrl}/api/products`);
  assert.equal(apiMaintRes.status, 503);

  const healthDuringMaint = await (await fetch(`${baseUrl}/api/health`)).json();
  assert.equal(healthDuringMaint.status, 'ALIVE');
  assert.equal(healthDuringMaint.maintenanceMode, true);

  const adminGuestView = await fetch(`${baseUrl}/`, { headers: { cookie: adminCookie } });
  assert.equal(adminGuestView.status, 200);

  const maintOffRes = await fetch(`${baseUrl}/api/admin/maintenance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ enabled: false }),
  });
  assert.equal(maintOffRes.status, 200);
  assert.equal((await fetch(`${baseUrl}/`)).status, 200);

  const getLogoutRes = await fetch(`${baseUrl}/logout`, {
    headers: { cookie: adminCookie },
    redirect: 'manual',
  });
  assert.equal(getLogoutRes.status, 302);
  assert.equal(getLogoutRes.headers.get('location'), '/login?logged_out=1');

  const adminAfterLogout = await fetch(`${baseUrl}/api/admin/treasury`, {
    headers: { cookie: adminCookie },
  });
  assert.equal(adminAfterLogout.status, 401);

  const maint = runMaintenance({ dataDir: tempData, bankAccount: '0123456789' });
  assert.ok(fs.existsSync(maint.backupPath));
  assert.ok(fs.existsSync(maint.reportPath));
});

test('Google OAuth2 login flow uses PKCE S256, Admin dynamic config, and rejects invalid state', async (t) => {
  const tempData = fs.mkdtempSync(path.join(os.tmpdir(), 'autoshop-oauth-'));
  let capturedVerifier = '';
  const tgAlerts = [];
  const { server } = createApp({
    dataDir: tempData,
    adminToken: 'oauth-admin-tok',
    jwtSecret: 'oauth-test-secret',
    googleClientId: '',
    googleClientSecret: '',
    googleRedirectUri: '',
    googleAdminEmails: [],
    telegramSend: async (msg) => {
      tgAlerts.push(msg);
    },
    googleOAuthExchange: async ({ code, codeVerifier }) => {
      capturedVerifier = codeVerifier || '';
      if (code === 'bad-code') throw new Error('Invalid code');
      return {
        sub: 'google-sub-12345',
        email: 'googleuser@gmail.com',
        email_verified: true,
        name: 'Google Buyer',
        picture: 'https://example.com/avatar.png',
      };
    },
  });

  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  t.after(() => {
    server.close();
    fs.rmSync(tempData, { recursive: true, force: true });
  });

  assert.equal((await (await fetch(`${baseUrl}/api/auth/me`)).json()).googleEnabled, false);

  const saveG = await fetch(`${baseUrl}/api/admin/oauth-google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': 'oauth-admin-tok' },
    body: JSON.stringify({
      clientId: 'dyn-client-id.apps.googleusercontent.com',
      clientSecret: 'super-secret-value',
      adminEmails: 'boss@gmail.com',
    }),
  });
  assert.equal(saveG.status, 200);
  const saveJson = await saveG.json();
  assert.equal(saveJson.googleOAuth.configured, true);
  assert.equal(saveJson.googleOAuth.hasClientSecret, true);
  assert.equal(JSON.stringify(saveJson).includes('super-secret-value'), false);

  assert.equal((await (await fetch(`${baseUrl}/api/auth/me`)).json()).googleEnabled, true);

  const startRes = await fetch(`${baseUrl}/api/auth/google?next=/customer`, { redirect: 'manual' });
  assert.equal(startRes.status, 302);
  const locationUrl = new URL(startRes.headers.get('location'));
  assert.equal(locationUrl.hostname, 'accounts.google.com');
  assert.equal(locationUrl.searchParams.get('client_id'), 'dyn-client-id.apps.googleusercontent.com');
  assert.equal(locationUrl.searchParams.get('code_challenge_method'), 'S256');
  assert.ok((locationUrl.searchParams.get('code_challenge') || '').length > 20);
  const stateParam = locationUrl.searchParams.get('state');
  const stateCookie = (startRes.headers.get('set-cookie') || '').split(';')[0];
  assert.ok(stateCookie.startsWith('autoshop_oauth_state='));

  const badStateRes = await fetch(`${baseUrl}/api/auth/google/callback?code=ok&state=${encodeURIComponent(stateParam)}`, {
    headers: { cookie: 'autoshop_oauth_state=wrong-nonce' },
    redirect: 'manual',
  });
  assert.equal(badStateRes.status, 302);
  assert.equal(badStateRes.headers.get('location'), '/login?error=google_state_invalid');

  const okCallback = await fetch(`${baseUrl}/api/auth/google/callback?code=good-code&state=${encodeURIComponent(stateParam)}`, {
    headers: { cookie: stateCookie },
    redirect: 'manual',
  });
  assert.equal(okCallback.status, 302);
  assert.equal(okCallback.headers.get('location'), '/customer');
  assert.ok(capturedVerifier.length > 20);
  const rawSetCookies = okCallback.headers.getSetCookie ? okCallback.headers.getSetCookie() : [okCallback.headers.get('set-cookie') || ''];
  const jwtCookieLine = rawSetCookies.find((c) => c.startsWith('autoshop_jwt='));
  assert.ok(jwtCookieLine);
  const jwtCookie = jwtCookieLine.split(';')[0];

  const meRes = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { cookie: jwtCookie } })).json();
  assert.equal(meRes.authenticated, true);
  assert.equal(meRes.user.email, 'googleuser@gmail.com');
  assert.equal(meRes.user.provider, 'google');
  assert.equal(meRes.user.role, 'customer');

  const custOnAdminPage = await fetch(`${baseUrl}/admin`, { headers: { cookie: jwtCookie }, redirect: 'manual' });
  assert.equal(custOnAdminPage.status, 302);
  assert.equal(custOnAdminPage.headers.get('location'), '/customer');
  assert.equal((await fetch(`${baseUrl}/customer`, { headers: { cookie: jwtCookie }, redirect: 'manual' })).status, 200);

  const tgRes = await fetch(`${baseUrl}/api/admin/telegram`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': 'oauth-admin-tok' },
    body: JSON.stringify({ botToken: '123456:TEST-TG-TOKEN', chatId: '5455096779', test: true }),
  });
  assert.equal(tgRes.status, 200);
  const tgJson = await tgRes.json();
  assert.equal(tgJson.telegram.configured, true);
  assert.equal(tgJson.telegram.chatId, '5455096779');
  assert.equal(JSON.stringify(tgJson).includes('TEST-TG-TOKEN'), false);
  assert.equal(tgAlerts.length, 1);
  assert.ok(tgAlerts[0].text.includes('AutoShop Digital'));
});
