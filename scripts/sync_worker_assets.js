const fs = require('node:fs');
const path = require('node:path');
const { getConfig } = require('../src/config');
const { CATALOG } = require('../src/store');

function collectAssetsPayload(rootDir) {
  const htmlFiles = {
    index: path.join(rootDir, 'public', 'index.html'),
    customer: path.join(rootDir, 'public', 'customer.html'),
    login: path.join(rootDir, 'public', 'login.html'),
    admin: path.join(rootDir, 'public', 'admin.html'),
    'tools/profit-calculator': path.join(rootDir, 'public', 'tools', 'profit-calculator.html'),
    'tools/quick-reply': path.join(rootDir, 'public', 'tools', 'quick-reply.html'),
    'tools/vietqr-card': path.join(rootDir, 'public', 'tools', 'vietqr-card.html'),
    'tools/cod-fee-calculator': path.join(rootDir, 'public', 'tools', 'cod-fee-calculator.html'),
    'tools/tiktok-shopee-caption': path.join(rootDir, 'public', 'tools', 'tiktok-shopee-caption.html'),
    'tools/break-even-roas': path.join(rootDir, 'public', 'tools', 'break-even-roas.html'),
  };
  const html = {};
  for (const [key, filePath] of Object.entries(htmlFiles)) {
    html[key] = fs.readFileSync(filePath, 'utf8');
  }

  const previews = {};
  for (const product of CATALOG) {
    if (product.slug === 'autoshop-combo-all') continue;
    const customPreview = path.join(rootDir, 'products', product.slug, 'preview.html');
    const htmlPreview = path.join(rootDir, 'products', product.slug, 'index.html');
    const pyPreview = path.join(rootDir, 'products', product.slug, 'csv_to_invoices.py');
    if (fs.existsSync(customPreview)) {
      previews[product.slug] = { contentType: 'text/html; charset=utf-8', body: fs.readFileSync(customPreview, 'utf8') };
    } else if (fs.existsSync(htmlPreview)) {
      previews[product.slug] = { contentType: 'text/html; charset=utf-8', body: fs.readFileSync(htmlPreview, 'utf8') };
    } else if (fs.existsSync(pyPreview)) {
      previews[product.slug] = { contentType: 'text/plain; charset=utf-8', body: fs.readFileSync(pyPreview, 'utf8') };
    }
  }

  const bundles = {};
  for (const product of CATALOG) {
    const zipPath = path.join(rootDir, 'dist', 'bundles', product.bundleFile);
    bundles[product.bundleFile] = fs.readFileSync(zipPath).toString('base64');
  }

  return { html, previews, bundles };
}

async function main() {
  const baseUrl = String(process.argv[2] || '').replace(/\/+$/, '');
  if (!baseUrl) {
    console.error('Usage: node scripts/sync_worker_assets.js <WORKER_BASE_URL>');
    process.exit(1);
  }
  const cfg = getConfig();
  const payload = collectAssetsPayload(cfg.rootDir);
  const res = await fetch(`${baseUrl}/api/admin/sync-assets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-token': cfg.adminToken,
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`Asset sync failed (${res.status}): ${text}`);
    process.exit(1);
  }
  console.log(`[SYNC] ${text}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { collectAssetsPayload };
