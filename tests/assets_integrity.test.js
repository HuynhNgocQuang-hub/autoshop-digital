const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { CATALOG } = require('../src/store');

const ROOT = path.resolve(__dirname, '..');

test('all storefront and product HTML pages have valid inline JavaScript syntax', () => {
  const htmlFiles = [
    'public/index.html',
    'public/customer.html',
    'public/login.html',
    'public/admin.html',
    'public/tools/profit-calculator.html',
    'public/tools/quick-reply.html',
    'public/tools/vietqr-card.html',
    'public/tools/cod-fee-calculator.html',
    'public/tools/tiktok-shopee-caption.html',
    'public/tools/break-even-roas.html',
    'products/vietqr-pos-kit/index.html',
    'products/vietqr-pos-kit/preview.html',
    'products/shop-automation-pack/preview.html',
    'products/mini-storefront-template/index.html',
    'products/mini-storefront-template/preview.html',
    'products/ai-sales-prompts-pack/prompt-studio.html',
    'products/inventory-tracker-kit/index.html',
    'products/inventory-tracker-kit/preview.html',
  ];

  for (const rel of htmlFiles) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing HTML file: ${rel}`);
    const content = fs.readFileSync(full, 'utf8');
    const matches = [...content.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(matches.length > 0, `Expected <script> tag in ${rel}`);
    for (const m of matches) {
      assert.doesNotThrow(() => new Function(m[1]), `Invalid JS syntax in ${rel}`);
    }
  }
});

test('public guest, customer, and login pages never expose /admin links', () => {
  for (const rel of [
    'public/index.html',
    'public/customer.html',
    'public/login.html',
    'public/tools/profit-calculator.html',
    'public/tools/quick-reply.html',
    'public/tools/vietqr-card.html',
    'public/tools/cod-fee-calculator.html',
    'public/tools/tiktok-shopee-caption.html',
    'public/tools/break-even-roas.html',
    'products/vietqr-pos-kit/preview.html',
    'products/shop-automation-pack/preview.html',
    'products/mini-storefront-template/preview.html',
    'products/ai-sales-prompts-pack/preview.html',
    'products/inventory-tracker-kit/preview.html',
  ]) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(content.includes('/admin'), false, `${rel} must not expose /admin`);
  }
});

test('all catalog product zip bundles exist and have valid PK headers', () => {
  for (const product of CATALOG) {
    const zipPath = path.join(ROOT, 'dist', 'bundles', product.bundleFile);
    assert.ok(fs.existsSync(zipPath), `Missing bundle zip: ${product.bundleFile}`);
    const stat = fs.statSync(zipPath);
    assert.ok(stat.size > 500, `Bundle zip unexpectedly small: ${product.bundleFile}`);
    const fd = fs.openSync(zipPath, 'r');
    const buf = Buffer.alloc(2);
    fs.readSync(fd, buf, 0, 2, 0);
    fs.closeSync(fd);
    assert.equal(buf.toString(), 'PK', `Invalid zip header in ${product.bundleFile}`);
  }
});

test('all Python automation scripts pass Python 3 AST syntax verification', () => {
  const pyCode = [
    "import ast, pathlib",
    "files = ['scripts/build_bundles.py', 'products/shop-automation-pack/csv_to_invoices.py', 'products/shop-automation-pack/profit_summary.py']",
    "[ast.parse(pathlib.Path(f).read_text(encoding='utf-8'), filename=f) for f in files]",
  ].join('\n');
  assert.doesNotThrow(() => execFileSync('python', ['-c', pyCode], { cwd: ROOT }));
});
