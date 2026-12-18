# Hướng Dẫn Chống Hack & Khôi Phục Hệ Thống Khi Bị Tấn Công (`AutoShop Digital`)

## 1. Các lớp chống hack đang bảo vệ hệ thống
- **Chống dò mật khẩu & brute-force:**
  - `/api/auth/login`: khóa 5 phút (`HTTP 429`) sau **5 lần sai** trong 15 phút.
  - `/api/admin/*` & `/api/webhook/payment`: khóa 5 phút (`HTTP 429`) sau **10 lần sai** `ADMIN_TOKEN` / `WEBHOOK_SECRET`, đồng thời bắn **cảnh báo khẩn về Telegram `@autoshop_ngocquang_bot`**.
- **Chống đánh cắp phiên & giả mạo:**
  - **HS256 JWT** lưu trong cookie `HttpOnly; SameSite=Lax; Secure` (không đọc được từ JS), hỗ trợ thu hồi ngay bằng `jti` blacklist (`/api/auth/logout`) và `tokenVersion` (`/api/auth/logout-all`).
  - **So sánh khóa bí mật an toàn thời gian (`safeEqual` / `timingSafeEqual`)** chống dò từng ký tự.
  - **Google OAuth2 dùng chuẩn PKCE (`S256`) + `state` CSRF JWT**.
- **Chống XSS, Clickjacking & rò rỉ dữ liệu:**
  - HTTP Security Headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cache-Control: no-store` cho file tải về.
  - `escHtml()` cho mọi dữ liệu người dùng; trang Guest/Customer/Login không bao giờ chứa đường dẫn `/admin`.
  - `.env`, `data/`, `dist/` bị chặn bởi `.gitignore`, không bao giờ đẩy lên GitHub.

---

## 2. Quy trình khôi phục ngay lập tức nếu nghi ngờ bị hack

### Bước 1: Đóng cửa tạm thời để ngăn thiệt hại (30 giây)
1. Vào `/admin` → bấm **🛠 Bật chế độ bảo trì** (`POST /api/admin/maintenance` trả `HTTP 503` toàn bộ trang khách, nhưng bạn vẫn giữ quyền Admin).
2. Xuất ngay danh sách đơn hiện tại (**⬇ Xuất CSV**) để lưu bằng chứng đối soát.

### Bước 2: Đá toàn bộ kẻ tấn công ra & xoay vòng toàn bộ khóa bí mật (2 phút)
1. Bấm **🔒 Đăng xuất tất cả thiết bị** trên `/admin` (vô hiệu hóa mọi phiên JWT đang đăng nhập).
2. Mở file [.env](.env), thay **toàn bộ** 3 khóa dưới đây bằng chuỗi ngẫu nhiên dài (tối thiểu 24 ký tự):
   - `ADMIN_TOKEN=<MAT_KHAU_ADMIN_MOI_MANH>`
   - `JWT_SECRET=<CHUOI_KY_JWT_MOI>` *(đổi khóa này sẽ tự hủy 100% cookie đăng nhập cũ của mọi người)*
   - `WEBHOOK_SECRET=<CHUOI_WEBHOOK_MOI>`
3. Deploy lại ngay lên Cloudflare Workers để ghi đè Secrets:
   ```powershell
   Set-Location d:\Shop\worker
   cf deploy --secrets-file ../.env --force
   ```

### Bước 3: Xoay vòng khóa tích hợp ngoài (nếu nghi lộ)
- **Telegram Bot:** Mở `@BotFather` → gửi `/revoke` → chọn `@autoshop_ngocquang_bot` để lấy Token mới → cập nhật vào `.env` và `/admin`.
- **Google OAuth2:** Mở Google Cloud Console → **Credentials** → **Reset Secret** cho `AutoShop Web` → cập nhật Client Secret mới vào `.env` và `/admin`.
- **Tài khoản Cloudflare & GitHub:** Đổi mật khẩu ngay và bật **2FA (xác thực 2 bước)**.

### Bước 4: Khôi phục mã nguồn & dữ liệu sạch
- Kiểm tra mã nguồn: chạy `git status` và `git diff` xem có file lạ bị sửa không; nếu có, khôi phục về commit sạch (`git checkout -- <file>`).
- Đồng bộ lại toàn bộ HTML & `.zip` sạch lên Cloudflare KV:
  ```powershell
  npm run build
  node scripts/sync_worker_assets.js https://shoptoolngocquang.shopnq.workers.dev
  ```
- Dữ liệu local có bản sao lưu tự động 14 ngày gần nhất trong `data/backups/state-YYYY-MM-DD.json`.
- Sau khi kiểm tra xong, vào `/admin` → bấm **✅ Tắt bảo trì (Mở lại web)**.
