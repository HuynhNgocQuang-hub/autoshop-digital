const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    out[key] = val;
  }
  return out;
}

function getConfig() {
  const fileEnv = loadEnvFile(path.join(ROOT_DIR, '.env'));
  const env = { ...fileEnv, ...process.env };
  return {
    rootDir: ROOT_DIR,
    port: Number(env.PORT || 3080),
    shopName: env.SHOP_NAME || 'AutoShop Digital',
    bankBin: env.BANK_BIN || '970422',
    bankLabel: env.BANK_LABEL || ((env.BANK_BIN === '971025' || String(env.BANK_BIN).toLowerCase() === 'momo') ? 'Ví điện tử MoMo' : 'Ngân hàng / VietQR'),
    bankAccount: env.BANK_ACCOUNT || '',
    bankAccountName: env.BANK_ACCOUNT_NAME || '',
    supportZalo: env.SUPPORT_ZALO || '',
    supportTelegram: env.SUPPORT_TELEGRAM || '',
    webhookSecret: env.WEBHOOK_SECRET || 'change-me-webhook-secret',
    adminToken: env.ADMIN_TOKEN || 'autoshop-admin-local',
    adminUsername: env.ADMIN_USERNAME || 'admin',
    adminPassword: env.ADMIN_PASSWORD || '',
    jwtSecret: env.JWT_SECRET || '',
    googleClientId: env.GOOGLE_CLIENT_ID || '',
    googleClientSecret: env.GOOGLE_CLIENT_SECRET || '',
    googleRedirectUri: env.GOOGLE_REDIRECT_URI || '',
    googleAdminEmails: String(env.GOOGLE_ADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
    telegramBotToken: env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: env.TELEGRAM_CHAT_ID || '',
    dataDir: env.DATA_DIR || path.join(ROOT_DIR, 'data'),
    bundlesDir: path.join(ROOT_DIR, 'dist', 'bundles'),
    publicDir: path.join(ROOT_DIR, 'public'),
  };
}

module.exports = { getConfig };
