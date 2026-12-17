# AutoShop Digital — System Overview & Survival Handbook

Tài liệu này là bản đồ tổng thể của hệ thống **AutoShop Digital** tại `d:\Shop`, giúp cả người vận hành và AI nắm bắt toàn bộ kiến trúc, luồng tiền, sản phẩm, API và quy trình bảo trì ngay lập tức.

---

## 1. Mục tiêu sinh tồn & Mô hình kinh doanh
- **Mô hình:** Cửa hàng sản phẩm số & Micro-Tools tự động giao hàng 24/7 (`AutoShop Digital`).
- **Chi phí vận hành ban đầu:** `0 đ` (Zero-dependency Node.js + Python 3.12 build script + JSON file persistence).
- **Cơ chế kiếm tiền:**
  1. Khách vào Storefront chọn mua sản phẩm số.
  2. Hệ thống tạo mã đơn (`AS...`) và sinh mã **VietQR động** (khi đã cấu hình STK trong `.env`).
  3. Khi khách chuyển khoản, webhook từ **SePay / PayOS / Casso** (hoặc xác nhận thủ công tại `/admin`) kích hoạt trạng thái `PAID`.
  4. Hệ thống tự sinh `licenseKey` và đường dẫn tải file `.zip` bảo mật bằng token (`/download/:token`).
  5. Mọi doanh thu và chi phí (domain, VPS, API) được ghi vào sổ cái để tính **Lợi nhuận ròng (Net Profit)**.

---

## 2. Cấu trúc thư mục (`d:\Shop`)

```text
d:\Shop
├── .env.example                 # Mẫu cấu hình biến môi trường (PORT, BANK_*, SECRET, TOKEN)
├── Dockerfile                   # Đóng gói container Node.js + Python sẵn sàng deploy
├── render.yaml                  # Cấu hình deploy 1-click lên Render (Free tier)
├── start-shop.bat               # Khởi chạy supervisor tự động trên Windows
├── marketing/LAUNCH_PLAYBOOK.md # Bộ bài đăng kéo traffic 0đ & checklist deploy Render
├── package.json                 # Scripts: build, start, supervisor, maintenance, test, watchdog
├── SYSTEM_OVERVIEW.md           # Tài liệu tổng quan hệ thống (file này)
├── data/
│   ├── state.json               # Cơ sở dữ liệu JSON (orders, expenses, survival logs)
│   ├── backups/                 # Bản sao lưu state theo ngày (tự giữ 14 ngày gần nhất)
│   ├── reports/latest-report.md # Báo cáo doanh thu / chi phí / tỷ lệ chuyển đổi mới nhất
│   └── supervisor.log           # Nhật ký tự phục hồi & bảo trì định kỳ
├── dist/
│   └── bundles/                 # Các gói .zip sản phẩm thật được build ra để bán
│       ├── vietqr-pos-kit.zip
│       ├── shop-automation-pack.zip
│       └── mini-storefront-template.zip
├── products/                    # Mã nguồn gốc của từng sản phẩm số
│   ├── vietqr-pos-kit/          # index.html (POS VietQR/MoMo offline) & README.md
│   ├── shop-automation-pack/    # csv_to_invoices.py, profit_summary.py, sample_orders.csv, README.md
│   ├── mini-storefront-template/ # index.html (tích hợp modal VietQR) & README.md
│   ├── ai-sales-prompts-pack/   # PROMPTS_30.md, prompt-studio.html & preview.html
│   └── inventory-tracker-kit/   # index.html (quản lý kho offline) & README.md
├── public/                      # Giao diện web tách 3 trang riêng biệt (Guest / Customer / Admin) + Auth
│   ├── index.html               # Trang Guest (/ và /guest): Storefront bán hàng, ẩn hoàn toàn /admin
│   ├── customer.html            # Trang Customer (/customer): Tra cứu đơn theo mã/email, QR thanh toán tiếp & tải file
│   ├── login.html               # Trang Đăng nhập / Đăng ký (/login & /register), không chứa /admin
│   └── admin.html               # Trang Admin (/admin): Bảng điều hành Treasury bảo mật bằng cookie phiên / ADMIN_TOKEN
├── scripts/
│   ├── build_bundles.py         # Đóng gói thư mục products/* thành dist/bundles/*.zip
│   ├── maintenance.js           # Tự build bundle thiếu, hết hạn đơn >24h, backup & xuất báo cáo
│   ├── supervisor.js            # Tiến trình giám sát: tự khởi động lại server + bảo trì mỗi 15 phút
│   ├── sync_worker_assets.js    # Đẩy HTML, preview và .zip lên Cloudflare KV cho Worker
│   └── watchdog.js              # Kiểm tra sức khỏe server & tính sẵn sàng của bundle
├── src/
│   ├── config.js                # Đọc .env và thiết lập cấu hình mặc định
│   ├── jwt.js                   # Ký & xác thực HS256 JWT không phụ thuộc thư viện ngoài
│   ├── payment_parser.js        # Chuẩn hóa payload webhook từ SePay, Casso, PayOS & Generic
│   ├── store.js                 # Quản lý catalog, đơn hàng, chi phí, treasury và ghi file an toàn
│   └── server.js                # HTTP server, REST API, VietQR URL builder, preview & download stream
├── worker/
│   ├── cloudflare.config.ts     # Cấu hình `cf deploy` (Worker `shoptoolngocquang`, D1, KV, secrets)
│   ├── index.js                 # Phiên bản Cloudflare Workers 24/7 (`https://shoptoolngocquang.huynhngocquang02092005.workers.dev`)
│   └── package.json             # Khai báo ESM module cho Worker & devDependency `cf`
└── tests/
    ├── server.test.js           # Test end-to-end (health -> order -> webhook -> zip download -> profit)
    └── worker.test.js           # Test Cloudflare Worker với mock D1 + KV, JWT, Google OAuth2 & bảo trì
```

---

## 3. Danh mục sản phẩm số hiện có

| ID | Tên sản phẩm | Giá niêm yết | File phân phối | Mô tả ngắn |
| :--- | :--- | ---: | :--- | :--- |
| `vietqr-pos-kit` | VietQR POS & Sổ Đơn Hàng Mini | `59.000 đ` | `vietqr-pos-kit.zip` | Tạo VietQR động & quản lý sổ đơn/lợi nhuận offline trên trình duyệt |
| `shop-automation-pack` | Shop Automation Pack (Python) | `89.000 đ` | `shop-automation-pack.zip` | Chuyển CSV đơn hàng thành hóa đơn HTML hàng loạt & báo cáo tổng hợp |
| `mini-storefront-template` | BioShop — Mini Storefront Template | `49.000 đ` | `mini-storefront-template.zip` | Trang bán hàng Link-in-Bio Dark Mode, 1 file HTML duy nhất |
| `ai-sales-prompts-pack` | Bộ 30+ Prompt AI Bán Hàng Thực Chiến | `39.000 đ` | `ai-sales-prompts-pack.zip` | 30 prompt ChatGPT/Gemini cho TikTok, Shopee SEO, Ads & chốt đơn |
| `inventory-tracker-kit` | Sổ Quản Lý Kho & Nhập Hàng Offline | `49.000 đ` | `inventory-tracker-kit.zip` | Quản lý tồn kho theo SKU, cảnh báo sắp hết & xuất tồn kho CSV |
| `autoshop-combo-all` | Full Combo 5-in-1 (All-in-One) | `129.000 đ` | `autoshop-combo-all.zip` | Trọn bộ cả 5 sản phẩm số trên trong 1 gói (tiết kiệm 55% so với mua lẻ) |

---

## 4. API & Luồng hoạt động chi tiết

### Authentication & Session Endpoints (HS256 JWT + Google OAuth2)
- `GET /login` & `GET /register` — Trang **Đăng nhập / Đăng ký** (`public/login.html`, hỗ trợ cả Email/Mật khẩu và nút **Google OAuth2**).
- `GET /api/auth/google` & `GET /api/auth/google/callback` — Luồng Google OAuth2 (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_ADMIN_EMAILS`).
- `GET /logout` — Thu hồi JWT (`jti` blacklist), xóa cookie `autoshop_jwt` và chuyển hướng `/login?logged_out=1`.
- `GET /api/auth/me`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `POST /api/auth/logout-all`, `POST /api/auth/change-password` — Cấp, gia hạn & thu hồi **HS256 JWT** (`tv` tokenVersion, chặn brute-force 5 lần/15 phút, `rememberMe` 30 ngày, đăng xuất tất cả thiết bị).

### Public Endpoints (Guest & Customer)
- `GET /` & `GET /guest` — Trang **Guest** (`public/index.html`, không chứa link `/admin`).
- `GET /customer` — Trang **Customer Portal** (`public/customer.html`) để tra cứu đơn theo mã hoặc email, tiếp tục quét VietQR và tải lại file `.zip`.
- `GET /api/customer/orders?email=...` — Tra cứu danh sách đơn hàng theo email khách hàng.
- `GET /tools/profit-calculator` — Công cụ miễn phí tính giá bán, phí sàn Shopee/TikTok/COD và điểm hòa vốn (`public/tools/profit-calculator.html`) dùng kéo traffic tự nhiên.
- `GET /tools/quick-reply` — Công cụ miễn phí tạo nhanh tin nhắn chốt đơn, gửi STK, xác nhận COD và nhắc thanh toán (`public/tools/quick-reply.html`).
- `GET /tools/vietqr-card` — Công cụ miễn phí tạo thẻ chuyển khoản VietQR / MoMo nhanh (`public/tools/vietqr-card.html`).
- `GET /robots.txt` & `GET /sitemap.xml` — Hỗ trợ SEO lập chỉ mục trang chủ, công cụ miễn phí và demo.
- `GET /preview/:slug` — Xem Demo trực tiếp sản phẩm trước khi mua.
- `GET /api/health` — Kiểm tra trạng thái sống (`ALIVE`), số giây uptime, `bankConfigured`, `bundlesReady`, và tóm tắt tài chính.
- `GET /api/products` — Lấy danh sách sản phẩm, trạng thái chế độ ngân hàng (`Sandbox` hoặc `VietQR Live`) và `supportZalo` cho nút hỗ trợ nổi + gửi bill trong modal thanh toán.
- `GET /api/promo/:code` — Kiểm tra mã giảm giá (`LAUNCH20` -20%, `SHOP10` -10%, `VIP30` -30%).
- `POST /api/orders` — Tạo đơn hàng mới (`{ productId, customerEmail, promoCode }`). Trả về `orderCode`, `amountVnd` sau giảm giá, `status: "PENDING"`, và `vietqrUrl` (nếu đã gắn STK).
- `GET /api/orders/:orderCode` — Kiểm tra trạng thái đơn; chỉ trả về `licenseKey` và `downloadUrl` khi `status === "PAID"`.
- `GET /download/:token` — Tải file `.zip` thật từ `dist/bundles/`, tăng `downloadCount`.

### Payment Webhook & Admin Endpoints
- `POST /api/webhook/payment` — Yêu cầu header `x-webhook-secret` (hoặc `Authorization: Bearer <WEBHOOK_SECRET>`). Body: `{ orderCode, amountVnd }`. Tự động xác nhận thanh toán nếu số tiền hợp lệ.
- `GET /admin` — Trang quản trị Treasury (`public/admin.html`).
- `GET /api/admin/treasury` — Yêu cầu header `x-admin-token` (hoặc query `?token=`). Trả về doanh thu, chi phí, lợi nhuận ròng, danh sách đơn và log sự kiện.
- `POST /api/admin/orders/:orderCode/confirm` — Yêu cầu `x-admin-token`. Xác nhận thủ công một đơn đang `PENDING`.
- `POST /api/admin/expenses` — Yêu cầu `x-admin-token` hoặc JWT Admin. Ghi nhận chi phí vận hành (`{ title, amountVnd, category }`).
- `POST /api/admin/maintenance` — Bật / tắt **Chế độ Bảo Trì Website** (`{ enabled, message }`): trả `HTTP 503` cho khách & public API, vẫn giữ `/api/health`, `/login`, `/admin` và Admin JWT hoạt động bình thường.

---

## 5. Lệnh vận hành nhanh

```powershell
# 1. Đóng gói lại các sản phẩm số (.zip) sau khi sửa file trong products/
npm run build

# 2. Chạy kiểm thử tự động toàn hệ thống
npm test

# 3. Khởi động server (mặc định http://localhost:3080)
npm start

# 4. Chạy watchdog kiểm tra tình trạng sống của server đang chạy
npm run watchdog
```

---

## 6. Kích hoạt thu tiền thật (Khi cấp STK ngân hàng)
1. Copy `.env.example` thành `.env`.
2. Điền thông tin tài khoản nhận tiền và khóa bảo mật:
   ```env
   PORT=3080
   SHOP_NAME=AutoShop Digital
   BANK_BIN=970422
   BANK_ACCOUNT=<SO_TAI_KHOAN_CUA_BAN>
   BANK_ACCOUNT_NAME=<TEN_CHU_TAI_KHOAN>
   WEBHOOK_SECRET=<CHUOI_BI_MAT_MANH>
   ADMIN_TOKEN=<MAT_KHAU_ADMIN_MANH>
   ```
3. Khởi động lại server (`npm start`). Storefront sẽ tự chuyển từ **Sandbox** sang **VietQR Live 24/7**.
4. Khi triển khai lên Internet (Render Blueprint với `render.yaml` + `Dockerfile` healthcheck `/api/health`, hoặc Railway / Fly.io / VPS), trỏ webhook từ SePay / PayOS / Casso về:
   `POST https://<domain-cua-ban>/api/webhook/payment` kèm header `x-webhook-secret`. Vận hành tự động giám sát mỗi 5 phút kiểm tra tunnel, backup, và doanh thu.
