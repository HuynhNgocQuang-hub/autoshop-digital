# AutoShop Digital — System Overview & Survival Handbook

Tài liệu tóm tắt nhanh dành cho vận hành hệ thống **AutoShop Digital** (`d:\Shop`). Để xem tài liệu đầy đủ chi tiết từng file, toàn bộ REST API và hướng dẫn triển khai, xem thêm [README.md](README.md).

---

## 1. Mục tiêu sinh tồn & Mô hình kinh doanh
- **Mô hình:** Cửa hàng sản phẩm số & Micro-Tools tự động giao hàng 24/7 (`AutoShop Digital`).
- **Live 24/7:** `https://shoptoolngocquang.huynhngocquang02092005.workers.dev` (Cloudflare Workers + D1 + KV, `0 đ` free tier).
- **Cổng thanh toán thực tế:** Ví MoMo (`BANK_BIN=971025`, STK `0899755721`, Zalo hỗ trợ `0899755721`).
- **Cơ chế kiếm tiền:**
  1. Khách vào Storefront chọn sản phẩm số (có hỗ trợ mã giảm giá `LAUNCH20`, `SHOP10`, `VIP30`).
  2. Hệ thống tạo mã đơn (`AS...`) và sinh mã **VietQR động**.
  3. Khi khách chuyển khoản, webhook từ **SePay / PayOS / Casso** (hoặc xác nhận thủ công tại `/admin`) kích hoạt trạng thái `PAID`.
  4. Hệ thống tự sinh `licenseKey` và đường dẫn tải file `.zip` bảo mật bằng token (`/download/:token`).
  5. Mọi doanh thu và chi phí được ghi vào sổ cái để tính **Lợi nhuận ròng (Net Profit)**.

---

## 2. Cấu trúc thư mục (`d:\Shop`)

```text
d:\Shop
├── README.md                    # Tài liệu chi tiết toàn bộ dự án
├── SYSTEM_OVERVIEW.md           # Sổ tay vận hành nhanh (file này)
├── .env.example                 # Mẫu biến môi trường (PORT, BANK_*, SECRET, TOKEN, GOOGLE_*)
├── Dockerfile                   # Container Node.js 22 + Python 3 + HEALTHCHECK /api/health
├── render.yaml                  # Cấu hình deploy 1-click lên Render (Free tier)
├── start-shop.bat               # Khởi chạy supervisor tự động trên Windows
├── package.json                 # Scripts: build, start, supervisor, maintenance, test, watchdog
├── marketing/                   # LAUNCH_PLAYBOOK.md & READY_TO_POST.md
├── data/                        # state.json, backups/ (14 ngày), reports/latest-report.md, supervisor.log (gitignored)
├── dist/bundles/                # 6 gói .zip sản phẩm thật được build ra để bán (gitignored)
├── products/                    # vietqr-pos-kit, shop-automation-pack, mini-storefront-template, ai-sales-prompts-pack, inventory-tracker-kit, autoshop-combo-all
├── public/                      # Tách trang theo vai trò + 3 tools SEO (/tools/profit-calculator, quick-reply, vietqr-card)
│   ├── index.html               # Guest (/ và /guest): Storefront bán hàng, ẩn hoàn toàn /admin
│   ├── customer.html            # Customer (/customer): Tra cứu đơn theo mã/email, QR thanh toán tiếp, tải .zip & mục tài khoản JWT
│   ├── login.html               # Đăng nhập / Đăng ký (/login, /register): Email/Password + Google OAuth2, ẩn /admin
│   └── admin.html               # Admin (/admin): Treasury, đơn hàng, chi phí, CSV, Chế độ Bảo Trì 503, cấu hình Google OAuth2
├── scripts/                     # build_bundles.py, sync_worker_assets.js, maintenance.js, supervisor.js, watchdog.js, start_tunnel.bat
├── src/                         # config.js, jwt.js, payment_parser.js, store.js, server.js
├── worker/                      # index.js, cloudflare.config.ts, vite.config.ts, package.json
└── tests/                       # assets_integrity.test.js, jwt.test.js, payment_parser.test.js, server.test.js, worker.test.js
```

---

## 3. Danh mục 6 sản phẩm số hiện có

| ID | Tên sản phẩm | Giá niêm yết | File phân phối |
| :--- | :--- | ---: | :--- |
| `vietqr-pos-kit` | VietQR POS & Sổ Đơn Hàng Mini | `59.000 đ` | `vietqr-pos-kit.zip` |
| `shop-automation-pack` | Shop Automation Pack (Python) | `89.000 đ` | `shop-automation-pack.zip` |
| `mini-storefront-template` | BioShop — Mini Storefront Template | `49.000 đ` | `mini-storefront-template.zip` |
| `ai-sales-prompts-pack` | Bộ 30+ Prompt AI Bán Hàng Thực Chiến | `39.000 đ` | `ai-sales-prompts-pack.zip` |
| `inventory-tracker-kit` | Sổ Quản Lý Kho & Nhập Hàng Offline | `49.000 đ` | `inventory-tracker-kit.zip` |
| `autoshop-combo-all` | Full Combo 5-in-1 (All-in-One) | `129.000 đ` | `autoshop-combo-all.zip` |

---

## 4. Phân quyền & API cốt lõi

- **Tách trang theo vai trò JWT (`roleHome` / `roleDest`):**
  - Chưa đăng nhập vào `/admin` → `302 /login?next=/admin`.
  - Khách (`customer`) vào `/admin` → `302 /customer`.
  - Quản trị viên (`admin`) vào `/customer` hoặc `/login` → `302 /admin`.
- **Auth (HS256 JWT + Google OAuth2 PKCE `S256`):** `/login`, `/register`, `/logout`, `/api/auth/{me,register,login,refresh,logout,logout-all,change-password,google,google/callback}`.
- **Public & Order:** `/`, `/customer`, `/tools/{profit-calculator,quick-reply,vietqr-card}`, `/preview/:slug`, `/api/health`, `/api/products`, `/api/promo/:code`, `/api/orders`, `/api/orders/:orderCode`, `/api/customer/orders`, `/download/:token`.
- **Webhook & Admin:** `POST /api/webhook/payment`, `GET /api/admin/treasury`, `GET /api/admin/orders.csv`, `POST /api/admin/orders/:orderCode/{confirm,cancel}`, `POST /api/admin/expenses`, `POST /api/admin/maintenance`, `POST /api/admin/oauth-google`, `POST /api/admin/sync-assets` (Worker).

---

## 5. Lệnh vận hành nhanh

```powershell
npm run build         # Đóng gói 6 file .zip trong dist/bundles/
npm test              # Chạy toàn bộ 11 test tự động
npm start             # Chạy server Node cục bộ (http://localhost:3080)
npm run supervisor    # Chạy supervisor + bảo trì mỗi 15 phút
npm run watchdog      # Kiểm tra /api/health & tính sẵn sàng bundle
```

Để deploy lên Cloudflare Workers 24/7: chạy `npm run build` ở gốc, sau đó vào `worker/` chạy `cf deploy --secrets-file ../.env --force` rồi chạy `node scripts/sync_worker_assets.js <LIVE_URL>` ở thư mục gốc.
