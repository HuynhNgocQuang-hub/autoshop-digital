# BioShop — Mini Storefront Template

Trang bán hàng Link-in-Bio chỉ gồm **1 file HTML duy nhất** (`index.html`), tích hợp sẵn hộp thoại thanh toán **VietQR** (ngân hàng & MoMo).

## Cách sử dụng trong 2 phút
1. Mở `index.html` bằng trình soạn thảo bất kỳ (VS Code, Notepad...).
2. Tìm mục `SHOP_CONFIG` ở phần `<script>` và điền:
   - `shopName`, `bio`, `socials`
   - `bankBin` (`970422` MB, `971025` MoMo, `970436` VCB...)
   - `bankAccount` và `accountName` (in hoa không dấu)
   - Danh sách `products` của bạn.
3. Đưa file `index.html` lên **Netlify Drop**, **GitHub Pages** hoặc **Cloudflare Pages** hoàn toàn miễn phí để gắn link vào bio TikTok / Facebook / Zalo.
