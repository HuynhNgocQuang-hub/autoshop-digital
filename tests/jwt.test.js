const test = require('node:test');
const assert = require('node:assert/strict');
const { signJwt, verifyJwt } = require('../src/jwt');

test('signJwt and verifyJwt validate HS256 tokens and reject tampered or expired tokens', () => {
  const secret = 'unit-test-jwt-secret';
  const token = signJwt({ sub: 'USR-1', role: 'customer', email: 'a@b.com' }, secret, 60);
  const parts = token.split('.');
  assert.equal(parts.length, 3);

  const decoded = verifyJwt(token, secret);
  assert.ok(decoded);
  assert.equal(decoded.sub, 'USR-1');
  assert.equal(decoded.role, 'customer');
  assert.ok(decoded.jti && typeof decoded.exp === 'number');

  assert.equal(verifyJwt(token, 'wrong-secret'), null);

  const tampered = `${parts[0]}.${parts[1]}.tampered_signature`;
  assert.equal(verifyJwt(tampered, secret), null);

  const expired = signJwt({ sub: 'USR-2' }, secret, -5);
  assert.equal(verifyJwt(expired, secret), null);

  assert.equal(verifyJwt('not.a.jwt', secret), null);
  assert.equal(verifyJwt('', secret), null);
});
