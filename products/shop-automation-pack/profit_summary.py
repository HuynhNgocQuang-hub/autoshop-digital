"""
CSV Order Analytics & Product Profit Summary Generator
Part of Shop Automation Pack
Usage: python profit_summary.py sample_orders.csv
"""
import csv
import re
import sys
from collections import defaultdict
from pathlib import Path


def parse_number(raw) -> float:
    cleaned = re.sub(r"[^0-9.-]", "", str(raw or "").replace(",", ""))
    try:
        return float(cleaned) if cleaned else 0.0
    except ValueError:
        return 0.0


def summarize(csv_path: str, out_file: str = "profit_report.md") -> str:
    src = Path(csv_path)
    if not src.exists():
        raise FileNotFoundError(f"Missing CSV file: {csv_path}")

    by_item = defaultdict(lambda: {"count": 0, "revenue": 0.0, "profit": 0.0})
    total_orders = 0
    paid_orders = 0
    unpaid_orders = 0
    total_revenue = 0.0
    total_profit = 0.0

    with src.open("r", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            total_orders += 1
            status = (row.get("Status") or "").strip().upper()
            if status and status != "PAID":
                unpaid_orders += 1
                continue
            paid_orders += 1
            item = (row.get("Item") or "Khác").strip()
            amount = parse_number(row.get("Amount", 0))
            profit = parse_number(row.get("Profit", 0))
            total_revenue += amount
            total_profit += profit
            by_item[item]["count"] += 1
            by_item[item]["revenue"] += amount
            by_item[item]["profit"] += profit

    ranked = sorted(by_item.items(), key=lambda kv: kv[1]["revenue"], reverse=True)
    margin = (total_profit / total_revenue * 100) if total_revenue > 0 else 0.0

    lines = [
        "# Báo Cáo Tổng Hợp Doanh Thu & Lợi Nhuận",
        f"- Tổng số đơn: **{total_orders}** (Đã thanh toán: **{paid_orders}**, Chưa thanh toán/Hủy: **{unpaid_orders}**)",
        f"- Tổng doanh thu thực nhận: **{total_revenue:,.0f} VND**",
        f"- Tổng lợi nhuận ròng: **{total_profit:,.0f} VND** (Biên lãi: {margin:.1f}%)",
        "",
        "## Xếp hạng theo sản phẩm",
        "| Sản phẩm | Số đơn | Doanh thu (VND) | Lợi nhuận (VND) |",
        "| :--- | ---: | ---: | ---: |",
    ]
    for item, stats in ranked:
        safe_item = item.replace("|", "\\|")
        lines.append(
            f"| {safe_item} | {stats['count']} | {stats['revenue']:,.0f} | {stats['profit']:,.0f} |"
        )

    report = "\n".join(lines) + "\n"
    Path(out_file).write_text(report, encoding="utf-8")
    print(report)
    return report


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python profit_summary.py orders.csv [out_file.md]")
        sys.exit(1)
    out = sys.argv[2] if len(sys.argv) > 2 else "profit_report.md"
    summarize(sys.argv[1], out)
