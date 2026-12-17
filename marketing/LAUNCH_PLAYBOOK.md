# AutoShop Digital — Launch & Traffic Playbook (0đ Quảng Cáo)

Tài liệu triển khai bán hàng thực tế cho hệ thống **AutoShop Digital** (Ví MoMo nhận tiền: `0899755721`).

---

## 1. Đưa web lên Internet miễn phí (Render Free Tier)
1. Push thư mục `d:\Shop` lên một repo GitHub (file `.env` và `data/` đã được chặn bởi `.gitignore`).
2. Vào Render → **New +** → **Blueprint** → chọn repo vừa tạo (tự động đọc `render.yaml`).
3. Điền các biến môi trường bí mật:
   - `BANK_BIN`: `971025`
   - `BANK_LABEL`: `Ví điện tử MoMo`
   - `BANK_ACCOUNT`: `0899755721`
   - `BANK_ACCOUNT_NAME`: `<TEN_CHU_VI_IN_HOA_KHONG_DAU>`
4. Sau khi deploy xong, kiểm tra `https://<domain-cua-ban>/api/health` trả về `"status": "ALIVE"`.

### Cách thay thế siêu nhanh (Test công khai ngay từ máy Windows)
Nếu chưa kịp đưa lên GitHub/Render, bạn có thể cài Cloudflare Tunnel (`cloudflared`) và chạy:
```powershell
cloudflared tunnel --url http://localhost:3080
```
Lệnh này cấp ngay một đường link `https://...trycloudflare.com` trỏ thẳng vào shop đang chạy trên máy bạn (có sẵn Ví MoMo `0899755721`).

---

## 2. Bộ bài đăng kéo khách miễn phí (Copy & Đăng ngay)

### Bài 1 — Hội nhóm Chủ Shop Shopee / TikTok / Bán hàng Online (Lead Magnet)
> Mình mới làm miễn phí một trang **Tính Giá Bán & Lãi Ròng Sàn TMĐT** để anh chị em đỡ bán lỗ ngầm do phí sàn, phí thanh toán và tỷ lệ hoàn đơn.
> Không cần đăng nhập, không thu phí, nhập giá vốn + % phí là ra ngay giá hòa vốn và biên lãi thật:
> 👉 `https://<domain-cua-ban>/tools/profit-calculator`
> Anh chị em nào cần bộ tạo VietQR + Sổ đơn offline & xuất hóa đơn tự động dùng trọn đời thì xem thêm ở trang chủ nhé (nhập mã **`LAUNCH20`** giảm 20%).

### Bài 2 — Threads / Facebook cá nhân (Link tự động áp mã giảm 20%)
> Dành cho shop nhỏ ngán đóng phí phần mềm hàng tháng:
> - Tạo mã VietQR động + sổ đơn offline trên trình duyệt (`99k`)
> - Script Python xuất hóa đơn hàng loạt + tổng hợp lãi lỗ (`149k`)
> - Trang BioShop bán hàng tích hợp VietQR (`79k`)
> Lấy trọn bộ Combo 3 món hoặc mua lẻ bằng link ưu đãi giảm thêm 20%:
> 👉 `https://<domain-cua-ban>/?promo=LAUNCH20`

### Bài 3 — Kịch bản Video ngắn 30s (TikTok / Reels / Shorts)
- **0–5s (Hook):** *"Bán 100 đơn Shopee/TikTok mà cuối tháng vẫn âm tiền? Coi chừng bạn đang tính sai giá hòa vốn!"*
- **5–20s (Demo):** Quay màn hình dùng `/tools/profit-calculator` nhập giá vốn `80k`, phí sàn `11%`, quảng cáo `15k`, hoàn đơn `4%` → chỉ rõ mức giá hòa vốn.
- **20–30s (CTA):** *"Link công cụ miễn phí mình để ở Bio. Bạn nào muốn tải bộ Sổ Đơn + VietQR dùng vĩnh viễn không phí tháng thì dùng mã `LAUNCH20` giảm 20% nhé!"*
