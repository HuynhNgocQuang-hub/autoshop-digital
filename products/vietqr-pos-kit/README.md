# VietQR POS & Sổ Đơn Hàng Mini

Công cụ quản lý đơn hàng và tạo mã VietQR động chạy hoàn toàn trên trình duyệt (offline-first, lưu dữ liệu bằng `localStorage`), hỗ trợ cả **Ngân hàng (MB, VCB, VietinBank, BIDV, Techcombank, TPBank, VPBank)** và **Ví MoMo (`971025`)**.

## Cách sử dụng
1. Mở trực tiếp file `index.html` bằng Chrome, Edge hoặc Safari.
2. Chọn Ngân hàng / Ví MoMo và nhập số tài khoản (hệ thống tự lưu cấu hình trên máy).
3. Nhập tên khách/sản phẩm, số tiền và lợi nhuận ước tính rồi bấm **Tạo Mã VietQR & Lưu Đơn**.
4. Khi khách chuyển khoản xong, bấm vào trạng thái `PENDING` để đổi sang `PAID` — thống kê doanh thu và lợi nhuận ròng tự cập nhật ngay.
5. Bấm **Xuất Sổ Đơn CSV** để tải file `so-don-hang.csv` (tương thích trực tiếp với bộ script `Shop Automation Pack` để xuất hóa đơn HTML hàng loạt và báo cáo tổng hợp).
