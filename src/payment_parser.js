/**
 * Normalize payment webhook payloads from multiple providers:
 * - Generic: { orderCode, amountVnd }
 * - SePay:   { content, transferAmount, transferType }
 * - Casso:   { data: [{ description, amount }] }
 * - PayOS:   { data: { orderCode, amount, description } }
 */
function extractOrderCode(text) {
  if (!text) return '';
  const match = String(text).toUpperCase().match(/\bAS[0-9A-F]{8,14}\b/);
  return match ? match[0] : '';
}

function parsePaymentWebhook(body) {
  if (!body || typeof body !== 'object') return [];

  // Casso format: { error: 0, data: [ { description, amount } ] }
  if (Array.isArray(body.data)) {
    return body.data
      .map((tx) => ({
        orderCode: extractOrderCode(tx.description || tx.orderCode),
        amountVnd: Number(tx.amount || 0),
        provider: 'casso',
      }))
      .filter((tx) => tx.orderCode && tx.amountVnd > 0);
  }

  // PayOS format: { data: { orderCode, amount, description } }
  if (body.data && typeof body.data === 'object') {
    const d = body.data;
    const code = extractOrderCode(d.description) || String(d.orderCode || '').trim();
    const amount = Number(d.amount || 0);
    return code ? [{ orderCode: code, amountVnd: amount, provider: 'payos' }] : [];
  }

  // SePay format: { transferType: 'in', transferAmount, content }
  if ('transferAmount' in body || 'content' in body) {
    if (body.transferType && body.transferType !== 'in') return [];
    const code = extractOrderCode(body.content);
    const amount = Number(body.transferAmount || 0);
    return code ? [{ orderCode: code, amountVnd: amount, provider: 'sepay' }] : [];
  }

  // Generic format
  const code = String(body.orderCode || '').trim() || extractOrderCode(body.description || body.note);
  const amount = Number(body.amountVnd || body.amount || 0);
  return code ? [{ orderCode: code, amountVnd: amount, provider: 'generic' }] : [];
}

module.exports = { parsePaymentWebhook, extractOrderCode };
