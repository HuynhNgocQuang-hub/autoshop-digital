const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { collectAssetsPayload } = require('../scripts/sync_worker_assets');

function createMockD1() {
  const table = new Map();
  return {
    prepare(sql) {
      let args = [];
      return {
        bind(...params) {
          args = params;
          return this;
        },
        async run() {
          if (sql.startsWith('INSERT OR REPLACE')) {
            table.set(args[0], args[1]);
          }
          return { success: true };
        },
        async first() {
          if (sql.startsWith('SELECT v FROM app_state')) {
            const v = table.get(args[0]);
            return v ? { v } : null;
          }
          return null;
        },
      };
    },
  };
}

function createMockKv() {
  const kv = new Map();
  return {
    async get(k) {
      return kv.has(k) ? kv.get(k) : null;
    },
    async put(k, v) {
      kv.set(k, v);
    },
  };
}

test('Cloudflare Worker serves storefront, JWT + Google OAuth2 auth, payments, zip downloads, and maintenance toggle', async () => {
  const workerMod = await import(pathToFileURL(path.resolve(__dirname, '..', 'worker', 'index.js')).href);
  const worker = workerMod.default;

  const env = {
    SHOP_DB: createMockD1(),
    SHOP_ASSETS_KV: createMockKv(),
    SHOP_NAME: 'AutoShop Digital',
    BANK_BIN: '971025',
    BANK_LABEL: 'Ví điện tử MoMo',
    BANK_ACCOUNT: '0899755721',
    SUPPORT_ZALO: '0899755721',
    WEBHOOK_SECRET: 'worker-webhook-secret',
    ADMIN_TOKEN: 'worker-admin-token',
    JWT_SECRET: 'worker-jwt-secret',
    GOOGLE_CLIENT_ID: 'mock-client-id',
    GOOGLE_CLIENT_SECRET: 'mock-client-secret',
    __telegramLogs: [],
    __telegramSend: async (msg) => {
      env.__telegramLogs.push(msg);
    },
    __googleOAuthExchange: async () => ({
      sub: 'g-999',
      email: 'quang@gmail.com',
      email_verified: true,
      name: 'Quang Google',
    }),
  };

  const call = (pathStr, init = {}) => worker.fetch(new Request(`https://shoptoolngocquang.workers.dev${pathStr}`, init), env);

  // 1. Sync HTML, previews, and zip bundles into KV
  const assets = collectAssetsPayload(path.resolve(__dirname, '..'));
  const syncRes = await call('/api/admin/sync-assets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': 'worker-admin-token' },
    body: JSON.stringify(assets),
  });
  assert.equal(syncRes.status, 200);
  const syncJson = await syncRes.json();
  assert.equal(syncJson.counts.bundles, 8);

  // 2. Health & 3-page checks
  const health = await (await call('/api/health')).json();
  assert.equal(health.status, 'ALIVE');
  assert.equal(health.runtime, 'cloudflare-workers');
  assert.equal(health.bundlesReady, true);
  assert.equal(health.bankConfigured, true);

  const guestHtml = await (await call('/')).text();
  assert.equal(guestHtml.includes('/admin'), false);
  const customerHtml = await (await call('/customer')).text();
  assert.equal(customerHtml.includes('/admin'), false);
  const loginHtml = await (await call('/login')).text();
  assert.equal(loginHtml.includes('/admin'), false);

  // 3. Order -> SePay Webhook -> PK Zip Download
  const order = await (await call('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 'vietqr-pos-kit', promoCode: 'LAUNCH20', customerEmail: 'quang@gmail.com' }),
  })).json();
  assert.equal(order.amountVnd, 12000);
  assert.ok(order.vietqrUrl.includes('0899755721'));

  const notifyRes = await call(`/api/orders/${order.orderCode}/notify-paid`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note: 'MoMo 9999' }),
  });
  assert.equal(notifyRes.status, 200);
  const notifyJson = await notifyRes.json();
  assert.equal(notifyJson.status, 'PENDING');
  assert.ok(notifyJson.buyerNotifiedAt);
  const pendingCheck = await (await call(`/api/orders/${order.orderCode}`)).json();
  assert.equal(pendingCheck.status, 'PENDING');
  assert.equal(pendingCheck.downloadUrl, null);
  assert.equal(pendingCheck.paymentNote, 'MoMo 9999');

  const hook = await (await call('/api/webhook/payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', authorization: 'Apikey worker-webhook-secret' },
    body: JSON.stringify({ transferType: 'in', transferAmount: 12000, content: `MOMO ${order.orderCode}` }),
  })).json();
  assert.equal(hook.status, 'PAID');

  const dlRes = await call(hook.downloadUrl);
  assert.equal(dlRes.status, 200);
  const dlBuf = Buffer.from(await dlRes.arrayBuffer());
  assert.equal(dlBuf.slice(0, 2).toString(), 'PK');

  // 4. Google OAuth2 callback (PKCE S256 + dynamic Admin config) & Admin JWT maintenance toggle
  const gStart = await call('/api/auth/google?next=/customer');
  assert.equal(gStart.status, 302);
  const gUrl = new URL(gStart.headers.get('location'));
  assert.equal(gUrl.searchParams.get('code_challenge_method'), 'S256');
  assert.ok((gUrl.searchParams.get('code_challenge') || '').length > 20);
  const stateParam = gUrl.searchParams.get('state');
  const stateCookie = (gStart.headers.get('set-cookie') || '').split(';')[0];

  const gCb = await call(`/api/auth/google/callback?code=ok&state=${encodeURIComponent(stateParam)}`, {
    headers: { cookie: stateCookie },
  });
  assert.equal(gCb.status, 302);
  assert.equal(gCb.headers.get('location'), '/customer');
  const rawSetCookies = gCb.headers.getSetCookie ? gCb.headers.getSetCookie() : [gCb.headers.get('set-cookie') || ''];
  const custJwtCookie = rawSetCookies.find((c) => c.startsWith('autoshop_jwt=')).split(';')[0];
  const meCust = await (await call('/api/auth/me', { headers: { cookie: custJwtCookie } })).json();
  assert.equal(meCust.authenticated, true);
  assert.equal(meCust.user.email, 'quang@gmail.com');

  const adminLogin = await call('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin', password: 'worker-admin-token' }),
  });
  assert.equal(adminLogin.status, 200);
  const { accessToken: adminJwt } = await adminLogin.json();

  // Role-based page separation checks (while both adminJwt and custJwtCookie are valid)
  const anonAdmin = await call('/admin');
  assert.equal(anonAdmin.status, 302);
  assert.equal(anonAdmin.headers.get('location'), '/login?next=/admin');
  assert.equal((await call('/admin', { headers: { authorization: `Bearer ${adminJwt}` } })).status, 200);
  const custOnAdmin = await call('/admin', { headers: { cookie: custJwtCookie } });
  assert.equal(custOnAdmin.status, 302);
  assert.equal(custOnAdmin.headers.get('location'), '/customer');
  const adminOnCust = await call('/customer', { headers: { authorization: `Bearer ${adminJwt}` } });
  assert.equal(adminOnCust.status, 302);
  assert.equal(adminOnCust.headers.get('location'), '/admin');
  assert.equal((await call('/customer')).status, 200);
  const custOnLogin = await call('/login', { headers: { cookie: custJwtCookie } });
  assert.equal(custOnLogin.status, 302);
  assert.equal(custOnLogin.headers.get('location'), '/customer');

  const maintOn = await call('/api/admin/maintenance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminJwt}` },
    body: JSON.stringify({ enabled: true, message: 'Bảo trì Cloudflare Worker' }),
  });
  assert.equal(maintOn.status, 200);

  const guestMaint = await call('/');
  assert.equal(guestMaint.status, 503);
  assert.ok((await guestMaint.text()).includes('Bảo trì Cloudflare Worker'));
  assert.equal((await call('/', { headers: { Authorization: `Bearer ${adminJwt}` } })).status, 200);

  await call('/api/admin/maintenance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminJwt}` },
    body: JSON.stringify({ enabled: false }),
  });
  assert.equal((await call('/')).status, 200);

  // Refresh, Change-password (Google user sets initial password), Logout-all, and Rate Limit
  const refRes = await call('/api/auth/refresh', { method: 'POST', headers: { cookie: custJwtCookie } });
  assert.equal(refRes.status, 200);
  const { accessToken: refreshedCustJwt } = await refRes.json();

  const chgPw = await call('/api/auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${refreshedCustJwt}` },
    body: JSON.stringify({ newPassword: 'workerpass99' }),
  });
  assert.equal(chgPw.status, 200);
  const { accessToken: updatedCustJwt } = await chgPw.json();
  assert.equal((await (await call('/api/auth/me', { headers: { Authorization: `Bearer ${refreshedCustJwt}` } })).json()).authenticated, false);

  const logoutAll = await call('/api/auth/logout-all', { method: 'POST', headers: { Authorization: `Bearer ${updatedCustJwt}` } });
  assert.equal(logoutAll.status, 200);
  assert.equal((await (await call('/api/auth/me', { headers: { Authorization: `Bearer ${updatedCustJwt}` } })).json()).authenticated, false);

  for (let i = 0; i < 5; i++) {
    assert.equal((await call('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'brute@example.com', password: 'wrong' }),
    })).status, 401);
  }
  assert.equal((await call('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'brute@example.com', password: 'wrong' }),
  })).status, 429);

  // Dynamic Telegram alerts config & non-leak check
  const tgRes = await call('/api/admin/telegram', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminJwt}` },
    body: JSON.stringify({ botToken: '999:WORKER-SECRET-TG', chatId: '5455096779', test: true }),
  });
  assert.equal(tgRes.status, 200);
  const tgJson = await tgRes.json();
  assert.equal(tgJson.telegram.configured, true);
  assert.equal(JSON.stringify(tgJson).includes('WORKER-SECRET-TG'), false);
  assert.equal(env.__telegramLogs.length, 1);

  // Logout revokes JWT
  await call('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${adminJwt}` } });
  const meAfter = await (await call('/api/auth/me', { headers: { Authorization: `Bearer ${adminJwt}` } })).json();
  assert.equal(meAfter.authenticated, false);
});
