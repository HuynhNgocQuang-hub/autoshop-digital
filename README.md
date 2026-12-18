# AutoShop Digital (`shoptoolngocquang`) — Tài Liệu Toàn Bộ Dự Án

Cửa hàng sản phẩm số & Micro-Tools tự động bán hàng, tạo mã **VietQR MoMo**, đối soát webhook ngân hàng, cấp License Key và giao gói `.zip` tự động **24/7** với chi phí vận hành hạ tầng `0 đ`.

- **Live Production (Cloudflare Workers 24/7):** `https://shoptoolngocquang.huynhngocquang02092005.workers.dev`
- **Local Development / Docker:** `http://localhost:3080`
- **Cổng thanh toán & Hỗ trợ:** Ví điện tử **MoMo** (`BANK_BIN=971025`, `BANK_ACCOUNT=0899755721`, `SUPPORT_ZALO=0899755721`)

---

## 1. Kiến Trúc Tổng Thể (Dual-Runtime Parity)

Dự án chạy song song trên **2 runtime** có cùng logic API, xác thực JWT, Google OAuth2 và phân quyền:

| Thành phần | Production (Cloudflare Workers) | Local / Docker / Render (Node.js) |
| :--- | :--- | :--- |
| **Entrypoint** | `worker/index.js` (ESM + Web Crypto) | `src/server.js` (Zero-dependency `node:http` + `node:crypto`) |
| **Cơ sở dữ liệu** | Cloudflare **D1** (`SHOP_DB` — `shoptoolngocquang-db`) | File JSON `data/state.json` (`src/store.js`) |
| **Lưu trữ tĩnh & `.zip`** | Cloudflare **KV** (`SHOP_ASSETS_KV`, đồng bộ qua `scripts/sync_worker_assets.js`) | Đọc trực tiếp `public/`, `products/`, `dist/bundles/*.zip` |
| **Triển khai** | `cf deploy` (`worker/cloudflare.config.ts` + `worker/vite.config.ts`) | `npm start` / `scripts/supervisor.js` / `Dockerfile` / `render.yaml` |
| **Tự động giám sát** | Cloudflare Observability (`enabled: true`, traces enabled) | `scripts/supervisor.js` + `scripts/maintenance.js` + `scripts/watchdog.js` + `scripts/start_tunnel.bat` |

---

## 2. Cấu Trúc Thư Mục (`d:\Shop`)

```text
d:\Shop
├── README.md                        # Tài liệu tổng quan toàn bộ dự án (file này)
├── SYSTEM_OVERVIEW.md               # Sổ tay kiến trúc & vận hành nhanh
├── package.json                     # Scripts: build, start, supervisor, maintenance, test, watchdog
├── .env.example                     # Mẫu biến môi trường (copy thành .env, không commit .env)
├── .gitignore                       # Chặn .env, data/, dist/, node_modules/, worker/.cloudflare/
├── Dockerfile                       # Container Node 22 + Python3 + HEALTHCHECK /api/health
├── render.yaml                      # Cấu hình deploy 1-click lên Render (free plan)
├── start-shop.bat                   # Khởi động nhanh supervisor trên Windows
│
├── public/                          # Giao diện HTML tách biệt theo vai trò & công cụ SEO
│   ├── index.html                   # Trang Guest (/ và /guest): Storefront, modal VietQR, nút Zalo (ẩn /admin)
│   ├── customer.html                # Trang Customer (/customer): Tra cứu mã/email, QR thanh toán tiếp, tải .zip, đổi mật khẩu/JWT
│   ├── login.html                   # Trang Login/Register (/login, /register): Email/Mật khẩu + Google OAuth2 (ẩn /admin)
│   ├── admin.html                   # Trang Admin (/admin): Treasury KPI, đơn hàng, chi phí, CSV, Chế độ Bảo Trì, OAuth Google
│   └── tools/                       # 3 micro-tools miễn phí kéo traffic tự nhiên
│       ├── profit-calculator.html   # /tools/profit-calculator — Tính giá bán, phí sàn Shopee/TikTok/COD & hòa vốn
│       ├── quick-reply.html         # /tools/quick-reply — Mẫu tin nhắn chốt đơn, gửi STK, nhắc thanh toán
│       └── vietqr-card.html         # /tools/vietqr-card — Tạo thẻ chuyển khoản VietQR / MoMo nhanh
│
├── products/                        # Mã nguồn gốc của 6 gói sản phẩm số
│   ├── vietqr-pos-kit/              # index.html, README.md
│   ├── shop-automation-pack/        # csv_to_invoices.py, profit_summary.py, sample_orders.csv, README.md
│   ├── mini-storefront-template/    # index.html, README.md
│   ├── ai-sales-prompts-pack/       # prompt-studio.html, PROMPTS_30.md, preview.html
│   ├── inventory-tracker-kit/       # index.html, README.md
│   └── autoshop-combo-all/          # README.txt (gói All-in-One gộp cả 5 bộ trên)
│
├── src/                             # Backend Node.js (zero-dependency)
│   ├── config.js                    # Đọc .env + process.env, chuẩn hóa cấu hình
│   ├── jwt.js                       # Ký & xác thực HS256 JWT (RFC 7519) bằng crypto.createHmac
│   ├── payment_parser.js            # Chuẩn hóa webhook SePay, Casso, PayOS & Generic
│   ├── store.js                     # Catalog, đơn hàng, người dùng, JWT revocation, chi phí, OAuth config, analytics
│   └── server.js                    # HTTP server, routing theo vai trò, REST API, Google OAuth2 PKCE, stream .zip
│
├── worker/                          # Phiên bản Cloudflare Workers 24/7
│   ├── index.js                     # Worker fetch handler (Web Crypto JWT, PKCE S256, D1 state, KV assets)
│   ├── cloudflare.config.ts         # Định nghĩa Worker `shoptoolngocquang`, D1 `SHOP_DB`, KV `SHOP_ASSETS_KV`, bindings/secrets
│   ├── vite.config.ts               # Tích hợp @cloudflare/vite-plugin cho `cf deploy`
│   ├── package.json                 # `"type": "module"`, devDeps: cf, vite, @cloudflare/vite-plugin
│   └── .cloudflare/                 # Cache build & URL đã deploy (`deployed-url.txt`, gitignored)
│
├── scripts/                         # Công cụ build, vận hành & đồng bộ
│   ├── build_bundles.py             # Đóng gói 6 bộ sản phẩm trong products/ ra dist/bundles/*.zip
│   ├── sync_worker_assets.js        # Đóng gói HTML (7), preview (5), .zip (6) đẩy lên Worker KV qua POST /api/admin/sync-assets
│   ├── maintenance.js               # Tự build bundle nếu thiếu, hết hạn đơn >24h, backup 14 ngày, xuất báo cáo Markdown
│   ├── supervisor.js                # Khởi chạy & giữ server sống, tự động chạy maintenance định kỳ mỗi 15 phút
│   ├── watchdog.js                  # Kiểm tra /api/health & tính sẵn sàng bundle
│   └── start_tunnel.bat             # Mở Cloudflare Quick Tunnel (hoặc localhost.run fallback) tới cổng 3080
│
├── marketing/                       # Tài liệu tăng trưởng & bài đăng kéo traffic 0đ
│   ├── LAUNCH_PLAYBOOK.md           # Kịch bản phân phối & tăng tỷ lệ chuyển đổi
│   └── READY_TO_POST.md             # Bộ nội dung sẵn sàng đăng Facebook/TikTok/Zalo trỏ về link live 24/7
│
├── tests/                           # Bộ kiểm thử Node test runner (`npm test`)
│   ├── assets_integrity.test.js     # Kiểm tra cú pháp JS trong HTML, cấm rò rỉ `/admin` ở trang công khai, kiểm tra header PK .zip & AST Python
│   ├── jwt.test.js                  # Kiểm tra HS256 JWT ký/xác thực/từ chối token giả mạo hoặc hết hạn
│   ├── payment_parser.test.js       # Kiểm tra extractOrderCode & parser webhook SePay/Casso/PayOS/Generic
│   ├── server.test.js               # Test E2E Node server: đơn hàng, webhook, tải .zip, bảo trì 503, JWT, Google OAuth2 PKCE, tách trang
│   └── worker.test.js               # Test Cloudflare Worker (mock D1 + KV): sync-assets, E2E đơn hàng, PKCE, bảo trì 503, tách trang
│
├── dist/bundles/                    # Thư mục output sau `npm run build` (gitignored)
└── data/                            # Dữ liệu runtime local: state.json, backups/, reports/latest-report.md (gitignored)
```

---

## 3. Phân Tách Trang & Phân Quyền (JWT + Google OAuth2 PKCE)

Hệ thống chia **4 nhóm màn hình** tách biệt và bắt buộc phân quyền ở phía server (`worker/index.js` và `src/server.js`):

1. **Guest (`/` và `/guest`):** Trang bán hàng công khai, hiển thị 6 sản phẩm, máy tính mã giảm giá, hộp thoại thanh toán **VietQR MoMo**, và nút **Zalo hỗ trợ / gửi bill** (`0899755721`). Tuyệt đối không chứa đường dẫn `/admin`.
2. **Customer Portal (`/customer`):**
   - Cho phép khách chưa đăng nhập tra cứu theo **Mã đơn (`AS...`)** hoặc **Email**, tiếp tục quét QR đơn `PENDING`, và tải lại `.zip` khi đã `PAID`.
   - Khi đăng nhập vai trò `customer`: hiển thị thêm mục **Tài khoản & Bảo mật (JWT)** để xem thời hạn phiên, gia hạn token (`/api/auth/refresh`), đổi mật khẩu (`/api/auth/change-password`), đăng xuất 1 thiết bị hoặc tất cả thiết bị (`/api/auth/logout-all`).
3. **Login / Register (`/login`, `/register`):**
   - Hỗ trợ đăng nhập / đăng ký **Email + Mật khẩu** (hash PBKDF2/scrypt + salt) và **Tiếp tục với Google**.
   - Cookie phiên `autoshop_jwt` (`HttpOnly; SameSite=Lax`, kèm `Secure` khi chạy HTTPS), hỗ trợ `rememberMe` (30 ngày / 7 ngày mặc định / 1 ngày) và khóa tạm 5 phút (`HTTP 429`) sau 5 lần sai trong 15 phút.
   - Cơ chế thu hồi phiên gồm **blacklist `jti`** (đăng xuất phiên hiện tại) và **`tokenVersion` (`tv`)** (đăng xuất toàn bộ thiết bị / đổi mật khẩu).
4. **Google OAuth2 (RFC 7636 PKCE `S256`):**
   - Sinh `code_verifier` + `code_challenge` (`S256`) và `state` JWT + cookie CSRF `autoshop_oauth_state`.
   - Cấu hình Client ID / Client Secret / Redirect URI / `adminEmails` linh hoạt từ biến môi trường (`.env` / Worker Secrets) hoặc lưu trực tiếp trên giao diện **Admin** (`POST /api/admin/oauth-google`) mà không cần deploy lại.
   - Nếu email Google nằm trong `GOOGLE_ADMIN_EMAILS` (hoặc cấu hình `adminEmails`), tài khoản được cấp vai trò `admin`.
5. **Admin (`/admin`):**
   - Giao diện quản trị Treasury: doanh thu, chi phí, lợi nhuận ròng, lọc & tìm đơn, xác nhận thủ công / hủy đơn `PENDING`, thêm chi phí, xuất CSV, bật/tắt **Chế độ Bảo Trì (`503`)**, và cấu hình **Google OAuth2**.

### Quy tắc điều hướng theo vai trò (Role-Based Routing)
- Khách chưa đăng nhập vào `/admin` → `302 /login?next=/admin`.
- Tài khoản `customer` vào `/admin` → `302 /customer`.
- Tài khoản `admin` vào `/customer` → `302 /admin`.
- Người dùng đã đăng nhập vào `/login` (trừ `?switch=1`) → `302 /admin` (nếu `admin`) hoặc `302 /customer` (nếu `customer`).
- Khi bật **Chế độ Bảo Trì** (`POST /api/admin/maintenance`), khách và public API nhận `HTTP 503` kèm thông báo bảo trì; `/api/health`, `/login`, `/admin`, `/api/webhook/payment` và phiên **Admin JWT / `x-admin-token`** vẫn hoạt động bình thường.

---

## 4. Danh Mục Sản Phẩm Số & Công Cụ Miễn Phí

### 6 Sản phẩm số thương mại (`dist/bundles/*.zip`)

| ID | Tên sản phẩm | Giá niêm yết | File `.zip` | Thành phần chính |
| :--- | :--- | ---: | :--- | :--- |
| `vietqr-pos-kit` | VietQR POS & Sổ Đơn Hàng Mini | `59.000 đ` | `vietqr-pos-kit.zip` | `index.html`, `README.md` |
| `shop-automation-pack` | Shop Automation Pack (Python) | `89.000 đ` | `shop-automation-pack.zip` | `csv_to_invoices.py`, `profit_summary.py`, `sample_orders.csv`, `README.md` |
| `mini-storefront-template` | BioShop — Mini Storefront Template | `49.000 đ` | `mini-storefront-template.zip` | `index.html`, `README.md` |
| `ai-sales-prompts-pack` | Bộ 30+ Prompt AI Bán Hàng Thực Chiến | `39.000 đ` | `ai-sales-prompts-pack.zip` | `prompt-studio.html`, `PROMPTS_30.md` |
| `inventory-tracker-kit` | Sổ Quản Lý Kho & Nhập Hàng Offline | `49.000 đ` | `inventory-tracker-kit.zip` | `index.html`, `README.md` |
| `autoshop-combo-all` | Full Combo 5-in-1 (All-in-One) | `129.000 đ` | `autoshop-combo-all.zip` | Gộp đủ 5 bộ công cụ trên + `README.txt` |

- **Mã giảm giá mặc định:** `LAUNCH20` (-20%), `SHOP10` (-10%), `VIP30` (-30%).

### 3 Công cụ miễn phí (SEO & Traffic Funnel)
- `/tools/profit-calculator` — Tính giá bán, phí sàn Shopee/TikTok/COD & điểm hòa vốn.
- `/tools/quick-reply` — Bộ mẫu tin nhắn chốt đơn, gửi STK, nhắc thanh toán 1 chạm.
- `/tools/vietqr-card` — Tạo thẻ chuyển khoản VietQR / MoMo nhanh.

---

## 5. Luồng Thanh Toán VietQR & Giao Hàng Tự Động

1. Khách chọn sản phẩm trên `/` (có thể nhập email và mã giảm giá) → `POST /api/orders`.
2. Hệ thống tạo mã đơn dạng `AS...`, tính `amountVnd` sau giảm giá, giữ trạng thái `PENDING` và trả về link ảnh **VietQR động** (`https://img.vietqr.io/image/<BANK_BIN>-<BANK_ACCOUNT>-compact2.png?...`) kèm nội dung chuyển khoản chứa mã đơn.
3. Khi nhận tiền, cổng **SePay / PayOS / Casso** gọi `POST /api/webhook/payment` kèm header `x-webhook-secret` (hoặc Admin bấm **Xác nhận** trong `/admin`).
4. `src/payment_parser.js` (và parser tương đương trong `worker/index.js`) tự bóc mã `AS...` không phân biệt hoa/thường và số tiền vào; nếu hợp lệ sẽ chuyển đơn sang `PAID`, cấp `licenseKey` + `downloadToken`.
5. Khách tải file qua `GET /download/:token` (trả về file `.zip` thật có header `PK`).

---

## 6. Danh Sách Endpoint Đầy Đủ

### Trang HTML & SEO
- `GET /`, `GET /index.html`, `GET /guest` — Trang Storefront (Guest).
- `GET /customer`, `GET /customer.html` — Cổng khách hàng (tự chuyển `/admin` nếu đang là Admin).
- `GET /login`, `GET /login.html`, `GET /register` — Đăng nhập / Đăng ký (tự chuyển về dashboard nếu đã đăng nhập, trừ `?switch=1`).
- `GET /admin`, `GET /admin.html` — Trang quản trị (yêu cầu JWT Admin).
- `GET /tools/profit-calculator`, `GET /tools/quick-reply`, `GET /tools/vietqr-card` — Công cụ miễn phí.
- `GET /preview/:slug` — Xem demo trực tiếp 5 sản phẩm đơn.
- `GET /robots.txt`, `GET /sitemap.xml` — Cấu hình SEO (chặn `/admin` và `/api/`).

### Xác thực (Auth JWT & OAuth2)
- `GET /api/auth/me` — Trạng thái đăng nhập, vai trò, `googleEnabled`, thời hạn token.
- `POST /api/auth/register` — Tạo tài khoản `customer` và cấp cookie + Bearer JWT.
- `POST /api/auth/login` — Đăng nhập `admin` hoặc `customer`, trả `redirectTo` theo vai trò.
- `POST /api/auth/refresh` — Cấp JWT mới và thu hồi `jti` cũ.
- `POST /api/auth/logout`, `GET /logout` — Thu hồi JWT hiện tại và xóa cookie.
- `POST /api/auth/logout-all` — Tăng `tokenVersion` để vô hiệu mọi phiên đang đăng nhập.
- `POST /api/auth/change-password` — Đổi (hoặc đặt mới) mật khẩu và tăng `tokenVersion`.
- `GET /api/auth/google`, `GET /api/auth/google/callback` — Khởi tạo & xử lý callback Google OAuth2 + PKCE `S256`.

### Cửa hàng, Đơn hàng & Webhook
- `GET /api/health` — Kiểm tra tình trạng `ALIVE`, runtime, `bundlesReady`, `bankConfigured`, `maintenanceMode`, tóm tắt tài chính.
- `GET /api/products` — Danh sách 6 sản phẩm, thông tin VietQR, `supportZalo`.
- `GET /api/promo/:code` — Kiểm tra % giảm giá của mã khuyến mãi.
- `POST /api/orders` — Tạo đơn hàng `PENDING` + URL VietQR.
- `GET /api/orders/:orderCode` — Trạng thái đơn (chỉ trả `licenseKey` và `downloadUrl` khi `PAID`).
- `GET /api/customer/orders?email=...` — Tra cứu lịch sử đơn theo email khách.
- `GET /download/:token` — Tải file `.zip` sau khi thanh toán.
- `POST /api/webhook/payment` — Webhook nhận biến động số dư (yêu cầu `x-webhook-secret` hoặc `Authorization: Bearer <WEBHOOK_SECRET>`).

### Quản trị (Yêu cầu Admin JWT hoặc `x-admin-token`)
- `GET /api/admin/treasury` — Toàn bộ KPI tài chính, danh sách đơn, chi phí, log hệ thống, trạng thái bảo trì & Google OAuth (đã che `clientSecret`).
- `GET /api/admin/orders.csv` — Xuất danh sách đơn hàng dạng CSV.
- `POST /api/admin/orders/:orderCode/confirm` — Xác nhận thủ công đơn `PENDING` thành `PAID`.
- `POST /api/admin/orders/:orderCode/cancel` — Hủy đơn `PENDING`.
- `POST /api/admin/expenses` — Ghi nhận khoản chi phí vào sổ cái.
- `POST /api/admin/maintenance` — Bật / tắt chế độ bảo trì (`{ enabled, message }`).
- `POST /api/admin/oauth-google` — Cập nhật động cấu hình Google OAuth2.
- `POST /api/admin/sync-assets` *(chỉ trên Cloudflare Worker)* — Đồng bộ HTML, preview và `.zip` base64 vào KV `SHOP_ASSETS_KV`.

---

## 7. Hướng Dẫn Chạy Local, Kiểm Thử & Deploy 24/7

### Biến môi trường (`.env`)
Sao chép `.env.example` thành `.env` và điền thông tin tài khoản nhận tiền + khóa bí mật mạnh (không dùng giá trị mặc định yếu khi lên production):

```env
PORT=3080
SHOP_NAME=AutoShop Digital
BANK_BIN=971025
BANK_LABEL=Ví điện tử MoMo
BANK_ACCOUNT=0899755721
BANK_ACCOUNT_NAME=
SUPPORT_ZALO=0899755721
WEBHOOK_SECRET=<CHUOI_BI_MAT_WEBHOOK>
ADMIN_TOKEN=<MAT_KHAU_ADMIN_MANH>
ADMIN_USERNAME=admin
JWT_SECRET=<CHUOI_KY_JWT_MANH>
GOOGLE_CLIENT_ID=<CLIENT_ID_TU_GOOGLE_CLOUD>
GOOGLE_CLIENT_SECRET=<CLIENT_SECRET_TU_GOOGLE_CLOUD>
GOOGLE_REDIRECT_URI=https://shoptoolngocquang.huynhngocquang02092005.workers.dev/api/auth/google/callback
GOOGLE_ADMIN_EMAILS=huynhngocquang02092005@gmail.com
```

### Lệnh vận hành thường dùng

```powershell
# 1. Đóng gói lại toàn bộ 6 file .zip trong dist/bundles/
npm run build

# 2. Chạy toàn bộ 11 test (Node server, JWT, webhook parser, assets & Cloudflare Worker)
npm test

# 3. Chạy server Node trực tiếp tại http://localhost:3080
npm start

# 4. Chạy supervisor tự phục hồi + bảo trì định kỳ 15 phút
npm run supervisor

# 5. Chạy bảo trì, backup state.json và xuất báo cáo data/reports/latest-report.md
npm run maintenance

# 6. Kiểm tra health & bundle
npm run watchdog
```

### Triển khai lên Cloudflare Workers (`cf` CLI)
Dự án dùng `worker/cloudflare.config.ts` và `worker/vite.config.ts` với `cf` CLI (không dùng Wrangler):

```powershell
# 1. Đăng nhập tài khoản Cloudflare
cf auth login

# 2. Build bundles mới nhất ở thư mục gốc
npm run build

# 3. Deploy Worker + nạp secrets từ .env (chạy trong worker/)
Set-Location d:\Shop\worker
cf deploy --secrets-file ../.env --force

# 4. Đồng bộ HTML, preview và 6 gói .zip lên KV của Worker live
Set-Location d:\Shop
node scripts/sync_worker_assets.js https://shoptoolngocquang.huynhngocquang02092005.workers.dev
```

---

## 8. Bảo Mật & Lưu Ý Git

- Tuyệt đối không commit `.env`, `data/`, `dist/`, `node_modules/`, `worker/node_modules/` hay `worker/.cloudflare/` (tất cả đã được chặn trong `.gitignore`).
- Luôn giữ bí mật `ADMIN_TOKEN`, `JWT_SECRET`, `WEBHOOK_SECRET` và `GOOGLE_CLIENT_SECRET`; trên Google Cloud Console phải khai báo chính xác cả **Authorized JavaScript origin** (`https://<domain>`) và **Authorized redirect URI** (`https://<domain>/api/auth/google/callback`).
