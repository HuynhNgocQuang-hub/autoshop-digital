import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "shoptoolngocquang",
    entrypoint: "./index.js",
    compatibilityDate: "2026-12-17",
    observability: {
      enabled: true,
      traces: { enabled: true },
    },
    env: {
      SHOP_DB: bindings.d1({ name: "shoptoolngocquang-db" }),
      SHOP_ASSETS_KV: bindings.kv(),
      SHOP_NAME: bindings.text("AutoShop Digital"),
      BANK_BIN: bindings.text("971025"),
      BANK_LABEL: bindings.text("Ví điện tử MoMo"),
      BANK_ACCOUNT: bindings.text("0899755721"),
      SUPPORT_ZALO: bindings.text(""),
      SUPPORT_TELEGRAM: bindings.text("https://t.me/autoshop_ngocquang_bot"),
      ADMIN_USERNAME: bindings.text("admin"),
      WEBHOOK_SECRET: bindings.secret(),
      ADMIN_TOKEN: bindings.secret(),
      JWT_SECRET: bindings.secret(),
    },
  },
});
