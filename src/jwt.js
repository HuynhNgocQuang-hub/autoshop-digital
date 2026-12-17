const crypto = require('node:crypto');

function encodeJson(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function signJwt(payload, secret, expiresInSec = 7 * 86400) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = encodeJson({ alg: 'HS256', typ: 'JWT' });
  const body = encodeJson({
    ...payload,
    jti: crypto.randomBytes(16).toString('hex'),
    iat: nowSec,
    exp: nowSec + Number(expiresInSec || 3600),
  });
  const signingInput = `${header}.${body}`;
  const sig = crypto.createHmac('sha256', String(secret)).update(signingInput).digest('base64url');
  return `${signingInput}.${sig}`;
}

function verifyJwt(token, secret) {
  try {
    if (typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;

    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (!header || header.alg !== 'HS256') return null;

    const expectedSig = crypto
      .createHmac('sha256', String(secret))
      .update(`${parts[0]}.${parts[1]}`)
      .digest('base64url');

    const sigBuf = Buffer.from(parts[2], 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= nowSec) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

module.exports = { signJwt, verifyJwt };
