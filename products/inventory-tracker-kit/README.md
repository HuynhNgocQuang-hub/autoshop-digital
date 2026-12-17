# Sổ Quản Lý Kho & Nhập Hàng Offline (`inventory-tracker-kit`)

Công cụ kiểm soát tồn kho, vốn nhập hàng và cảnh báo hàng sắp hết chạy hoàn toàn trên trình duyệt (offline-first, lưu bằng `localStorage`).

## Cách sử dụng
1. Mở file `index.html` bằng Chrome, Edge hoặc Safari.
2. Nhập Mã SKU, Tên sản phẩm, Giá vốn nhập, Giá bán dự kiến, Số lượng tồn và Ngưỡng cảnh báo tồn thấp rồi bấm **+ Thêm vào kho** (nhập trùng SKU sẽ tự cộng dồn tồn kho).
3. Dùng nút `+` / `-` để cập nhật xuất nhập nhanh trong ngày — hệ thống tự gắn nhãn **Sắp hết** khi tồn kho xuống dưới ngưỡng cài đặt.
4. Bấm **⬇ Xuất Tồn Kho CSV** để tải file `ton-kho.csv` (UTF-8 BOM mở chuẩn bằng Excel).
