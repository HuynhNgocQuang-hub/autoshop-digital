const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parsePaymentWebhook, extractOrderCode } = require('../src/payment_parser');
const { createStore } = require('../src/store');

test('extractOrderCode extracts AS order codes case-insensitively', () => {
  assert.equal(extractOrderCode('CK thanh toan as123456abcd cho shop'), 'AS123456ABCD');
  assert.equal(extractOrderCode('khong co ma don'), '');
});

test('parsePaymentWebhook handles Casso, PayOS, SePay in/out, and generic formats', () => {
  const casso = parsePaymentWebhook({
    error: 0,
    data: [
      { description: 'MOMO AS112233AABB', amount: 99000 },
      { description: 'No code tx', amount: 50000 },
    ],
  });
  assert.equal(casso.length, 1);
  assert.equal(casso[0].provider, 'casso');
  assert.equal(casso[0].orderCode, 'AS112233AABB');
  assert.equal(casso[0].amountVnd, 99000);

  const payos = parsePaymentWebhook({
    data: { orderCode: 123, amount: 149000, description: 'Thanh toan AS998877CCDD' },
  });
  assert.equal(payos.length, 1);
  assert.equal(payos[0].provider, 'payos');
  assert.equal(payos[0].orderCode, 'AS998877CCDD');

  const sepayOut = parsePaymentWebhook({
    transferType: 'out',
    transferAmount: 50000,
    content: 'AS112233AABB',
  });
  assert.equal(sepayOut.length, 0);

  const sepayIn = parsePaymentWebhook({
    transferType: 'in',
    transferAmount: 219000,
    content: 'CHUYEN TIEN AS445566EEFF',
  });
  assert.equal(sepayIn.length, 1);
  assert.equal(sepayIn[0].provider, 'sepay');
  assert.equal(sepayIn[0].orderCode, 'AS445566EEFF');
});

test('expireStaleOrders marks only old PENDING orders as EXPIRED', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'autoshop-expire-'));
  try {
    const store = createStore(tempDir);
    const o1 = store.createOrder({ productId: 'vietqr-pos-kit' });
    const o2 = store.createOrder({ productId: 'shop-automation-pack' });

    const statePath = path.join(tempDir, 'state.json');
    const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    const oldDate = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
    state.orders.find((o) => o.orderCode === o1.orderCode).createdAt = oldDate;
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf8');

    const expiredCount = store.expireStaleOrders(24);
    assert.equal(expiredCount, 1);
    assert.equal(store.getOrder(o1.orderCode).status, 'EXPIRED');
    assert.equal(store.getOrder(o2.orderCode).status, 'PENDING');
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
