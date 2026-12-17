const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { getConfig } = require('../src/config');
const { createStore } = require('../src/store');

function ensureBundles(cfg, store) {
  const missing = store.getProducts().some((p) => !fs.existsSync(path.join(cfg.bundlesDir, p.bundleFile)));
  if (missing) {
    const scriptPath = path.join(cfg.rootDir, 'scripts', 'build_bundles.py');
    try {
      execFileSync('python', [scriptPath], { cwd: cfg.rootDir, stdio: 'inherit' });
    } catch {
      execFileSync('python3', [scriptPath], { cwd: cfg.rootDir, stdio: 'inherit' });
    }
    return true;
  }
  return false;
}

function backupState(cfg) {
  const statePath = path.join(cfg.dataDir, 'state.json');
  if (!fs.existsSync(statePath)) return null;
  const backupsDir = path.join(cfg.dataDir, 'backups');
  fs.mkdirSync(backupsDir, { recursive: true });
  const day = new Date().toISOString().slice(0, 10);
  const dest = path.join(backupsDir, `state-${day}.json`);
  fs.copyFileSync(statePath, dest);

  const files = fs.readdirSync(backupsDir).filter((f) => f.startsWith('state-') && f.endsWith('.json')).sort();
  while (files.length > 14) {
    const oldest = files.shift();
    fs.rmSync(path.join(backupsDir, oldest), { force: true });
  }
  return dest;
}

function writeSurvivalReport(cfg, treasury) {
  const reportsDir = path.join(cfg.dataDir, 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const conversion = treasury.totalOrders > 0
    ? ((treasury.paidOrdersCount / treasury.totalOrders) * 100).toFixed(1)
    : '0.0';

  const a = treasury.analytics || {};
  const md = `# AutoShop Digital — Daily Survival Report
- **Updated:** ${new Date().toISOString()}
- **Bank Mode:** ${cfg.bankAccount ? 'VietQR Live (' + cfg.bankAccount + ')' : 'Sandbox (No Bank Account)'}
- **Traffic Funnel:** ${a.totalVisits || 0} visits (Home: ${a.home || 0}, ProfitCalc: ${a.profitCalculator || 0}, QuickReply: ${a.quickReply || 0}, VietQRCard: ${a.vietqrCard || 0}, Previews: ${a.previews || 0}) → ${treasury.totalOrders} orders → ${treasury.paidOrdersCount} paid
- **Total Orders:** ${treasury.totalOrders} (Paid: ${treasury.paidOrdersCount}, Pending: ${treasury.pendingOrdersCount})
- **Conversion Rate:** ${conversion}%
- **Total Revenue:** ${treasury.totalRevenueVnd.toLocaleString('en-US')} VND
- **Total Expenses:** ${treasury.totalExpensesVnd.toLocaleString('en-US')} VND
- **Net Profit:** ${treasury.netProfitVnd.toLocaleString('en-US')} VND
`;
  const reportPath = path.join(reportsDir, 'latest-report.md');
  fs.writeFileSync(reportPath, md, 'utf8');
  return reportPath;
}

function runMaintenance(customConfig = {}) {
  const cfg = { ...getConfig(), ...customConfig };
  const store = createStore(cfg.dataDir);
  const rebuilt = ensureBundles(cfg, store);
  const expired = store.expireStaleOrders(24);
  const treasury = store.getTreasury();
  const backupPath = backupState(cfg);
  const reportPath = writeSurvivalReport(cfg, treasury);
  return { rebuilt, expired, backupPath, reportPath, treasury };
}

if (require.main === module) {
  const res = runMaintenance();
  console.log(`[MAINTENANCE] rebuilt=${res.rebuilt} expired=${res.expired} netProfit=${res.treasury.netProfitVnd} VND`);
}

module.exports = { runMaintenance };
