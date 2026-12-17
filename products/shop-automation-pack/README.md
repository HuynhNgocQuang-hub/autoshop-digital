# Shop Automation Pack (Python 3)

Bộ script chạy offline bằng Python 3 (không cần cài thêm thư viện ngoài):

## 1. Xuất hóa đơn HTML hàng loạt
```bash
python csv_to_invoices.py sample_orders.csv
```
Kết quả lưu trong thư mục `invoices_out/` gồm từng file `invoice_<Code>.html` (mở trình duyệt để in hoặc lưu PDF) và `summary.txt`.

## 2. Phân tích doanh thu & xếp hạng lợi nhuận sản phẩm
```bash
python profit_summary.py sample_orders.csv
```
Tự động xuất báo cáo `profit_report.md` xếp hạng sản phẩm bán chạy, tổng doanh thu, tổng lợi nhuận và biên lãi ròng.
