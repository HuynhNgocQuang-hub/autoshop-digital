const { getConfig } = require('../src/config');

async function check() {
  const cfg = getConfig();
  const url = `http://localhost:${cfg.port}/api/health`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`[WATCHDOG] Unhealthy HTTP ${res.status}`);
      process.exit(1);
    }
    const data = await res.json();
    console.log(`[WATCHDOG] Status=${data.status} | Bundles=${data.bundlesReady} | Bank=${data.bankConfigured ? 'LIVE' : 'SANDBOX'} | NetProfit=${data.treasury.netProfitVnd} VND`);
    if (!data.bundlesReady) {
      console.error('[WATCHDOG] Missing product zip bundles! Run: npm run build');
      process.exit(1);
    }
  } catch (err) {
    console.error(`[WATCHDOG] Server unreachable at ${url}: ${err.message}`);
    process.exit(1);
  }
}

check();
