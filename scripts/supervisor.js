const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { getConfig } = require('../src/config');
const { runMaintenance } = require('./maintenance');

const cfg = getConfig();
fs.mkdirSync(cfg.dataDir, { recursive: true });
const logPath = path.join(cfg.dataDir, 'supervisor.log');

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(logPath, line + '\n', 'utf8');
}

let child = null;
let stopping = false;

function startServer() {
  const serverPath = path.join(cfg.rootDir, 'src', 'server.js');
  child = spawn(process.execPath, [serverPath], {
    cwd: cfg.rootDir,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (d) => process.stdout.write(d));
  child.stderr.on('data', (d) => {
    process.stderr.write(d);
    fs.appendFileSync(logPath, d.toString('utf8'), 'utf8');
  });

  child.on('exit', (code, signal) => {
    if (stopping) return;
    log(`Server exited (code=${code}, signal=${signal}). Restarting in 2s...`);
    setTimeout(startServer, 2000);
  });
}

async function periodicCheck() {
  try {
    const res = runMaintenance();
    const healthRes = await fetch(`http://127.0.0.1:${cfg.port}/api/health`);
    const health = healthRes.ok ? await healthRes.json() : { status: 'UNHEALTHY' };
    log(`Maintenance OK | health=${health.status} | expired=${res.expired} | netProfit=${res.treasury.netProfitVnd} VND`);
  } catch (err) {
    log(`Periodic check warning: ${err.message}`);
  }
}

log('Starting AutoShop Autonomous Supervisor...');
runMaintenance();
startServer();

const interval = setInterval(periodicCheck, 15 * 60 * 1000);

function shutdown() {
  stopping = true;
  clearInterval(interval);
  if (child) child.kill();
  log('Supervisor stopped cleanly.');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
