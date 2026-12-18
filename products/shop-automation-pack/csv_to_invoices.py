"""
CSV to HTML Invoices & Daily Profit Summary Generator
Part of Shop Automation Pack
Usage: python csv_to_invoices.py orders.csv
"""
import csv
import html
import re
import sys
from pathlib import Path


def parse_number(raw) -> float:
    cleaned = re.sub(r"[^0-9.-]", "", str(raw or "").replace(",", ""))
    try:
        return float(cleaned) if cleaned else 0.0
    except ValueError:
        return 0.0


def generate_invoices(csv_path: str, out_dir: str = "invoices_out") -> None:
    src = Path(csv_path)
    if not src.exists():
        raise FileNotFoundError(f"Missing CSV file: {csv_path}")

    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)

    total_rev = 0.0
    count = 0

    with src.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            count += 1
            raw_code = (row.get("Code") or f"ORD-{count}").strip()
            code = html.escape(raw_code)
            safe_file_code = re.sub(r"[^A-Za-z0-9_-]+", "_", raw_code) or f"ORD-{count}"
            customer = html.escape((row.get("Customer") or "Khách lẻ").strip())
            item = html.escape((row.get("Item") or "Sản phẩm").strip())
            status = html.escape((row.get("Status") or "PAID").strip().upper())
            amount = parse_number(row.get("Amount", 0))
            if status == "PAID":
                total_rev += amount

            doc = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>Hóa đơn {code}</title>
<style>body{{font-family:sans-serif;max-width:520px;margin:40px auto;padding:24px;border:1px solid #ddd;border-radius:10px}}
h2{{margin-top:0}}.row{{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}}
@media print{{.no-print{{display:none}}}}</style>
</head><body>
<h2>HÓA ĐƠN BÁN HÀNG #{code}</h2>
<div class="row"><span>Khách hàng</span><strong>{customer}</strong></div>
<div class="row"><span>Sản phẩm</span><strong>{item}</strong></div>
<div class="row"><span>Trạng thái</span><strong>{status}</strong></div>
<div class="row"><span>Tổng thanh toán</span><strong>{amount:,.0f} VND</strong></div>
<button class="no-print" onclick="window.print()" style="margin-top:16px;padding:8px 14px;cursor:pointer">In / Lưu PDF</button>
</body></html>"""
            (out / f"invoice_{safe_file_code}.html").write_text(doc, encoding="utf-8")

    summary = f"Total orders: {count}\nPaid revenue: {total_rev:,.0f} VND\n"
    (out / "summary.txt").write_text(summary, encoding="utf-8")
    print(summary)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python csv_to_invoices.py orders.csv [out_dir]")
        sys.exit(1)
    out_dir = sys.argv[2] if len(sys.argv) > 2 else "invoices_out"
    generate_invoices(sys.argv[1], out_dir)
