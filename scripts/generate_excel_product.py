"""Generate a clean, formula-ready .xlsx workbook for Shopee/TikTok/Lazada sellers using Python stdlib."""
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

OUT_XLSX = (
    Path(__file__).resolve().parent.parent
    / "products"
    / "shopee-tiktok-profit-excel"
    / "So_Doi_Soat_Lai_Lo_Shopee_TikTok.xlsx"
)

CONTENT_TYPES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>"""

RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"""

WORKBOOK_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""

WORKBOOK_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="1_So_Don_Hang" sheetId="1" r:id="rId1"/>
    <sheet name="2_Tong_Hop_Thang" sheetId="2" r:id="rId2"/>
    <sheet name="3_Bang_Phi_San" sheetId="3" r:id="rId3"/>
  </sheets>
</workbook>"""

STYLES_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="#,##0&quot; đ&quot;"/>
    <numFmt numFmtId="165" formatCode="0.0%"/>
  </numFmts>
  <fonts count="3">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="12"/><color rgb="FF065F46"/><name val="Calibri"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF166534"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD1D5DB"/></left>
      <right style="thin"><color rgb="FFD1D5DB"/></right>
      <top style="thin"><color rgb="FFD1D5DB"/></top>
      <bottom style="thin"><color rgb="FFD1D5DB"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="6">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
  </cellXfs>
</styleSheet>"""


def col_letter(idx: int) -> str:
    res = ""
    while idx > 0:
        idx, rem = divmod(idx - 1, 26)
        res = chr(65 + rem) + res
    return res


def build_sheet(rows: list[list[tuple[str, object, int]]], col_widths: list[int]) -> str:
    cols_xml = "".join(
        f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>'
        for i, w in enumerate(col_widths, start=1)
    )
    row_xmls = []
    for r_idx, row in enumerate(rows, start=1):
        cells = []
        for c_idx, (kind, val, style) in enumerate(row, start=1):
            ref = f"{col_letter(c_idx)}{r_idx}"
            if kind == "s":
                cells.append(f'<c r="{ref}" t="inlineStr" s="{style}"><is><t>{escape(str(val))}</t></is></c>')
            elif kind == "n":
                cells.append(f'<c r="{ref}" s="{style}"><v>{val}</v></c>')
            elif kind == "f":
                cells.append(f'<c r="{ref}" s="{style}"><f>{escape(str(val))}</f></c>')
        row_xmls.append(f'<row r="{r_idx}">{"".join(cells)}</row>')
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        f"<cols>{cols_xml}</cols>"
        f'<sheetData>{"".join(row_xmls)}</sheetData>'
        "</worksheet>"
    )


def generate() -> None:
    headers1 = [
        ("s", h, 1)
        for h in [
            "Ngày",
            "Sàn",
            "Mã đơn",
            "Tên sản phẩm",
            "SL",
            "Giá bán",
            "Giá vốn",
            "Phí sàn (%)",
            "Chi phí Ads",
            "Đóng gói + Ship hoàn",
            "Trạng thái",
            "Doanh thu",
            "Phí sàn (đ)",
            "Lãi ròng (đ)",
            "Biên lãi %",
        ]
    ]
    sample_orders = [
        ("2026-12-18", "Shopee", "SP261201", "Áo thun cotton 250g", 1, 159000, 72000, 0.115, 18000, 4000, "Hoàn thành"),
        ("2026-12-18", "TikTok Shop", "TT261202", "Quần jean ống rộng", 1, 249000, 118000, 0.095, 25000, 5000, "Hoàn thành"),
        ("2026-12-18", "Shopee", "SP261203", "Set bộ mặc nhà", 2, 135000, 62000, 0.115, 15000, 4000, "Hoàn thành"),
        ("2026-12-18", "TikTok Shop", "TT261204", "Áo khoác dù", 1, 199000, 95000, 0.095, 22000, 18000, "Hoàn đơn"),
        ("2026-12-18", "Lazada", "LZ261205", "Túi đeo chéo mini", 1, 145000, 58000, 0.105, 12000, 4000, "Hoàn thành"),
    ]
    rows1: list[list[tuple[str, object, int]]] = [headers1]
    for idx, o in enumerate(sample_orders, start=2):
        rows1.append([
            ("s", o[0], 0),
            ("s", o[1], 0),
            ("s", o[2], 0),
            ("s", o[3], 0),
            ("n", o[4], 0),
            ("n", o[5], 2),
            ("n", o[6], 2),
            ("n", o[7], 4),
            ("n", o[8], 2),
            ("n", o[9], 2),
            ("s", o[10], 0),
            ("f", f'IF(K{idx}="Hoàn đơn",0,E{idx}*F{idx})', 2),
            ("f", f'IF(K{idx}="Hoàn đơn",0,L{idx}*H{idx})', 2),
            ("f", f'IF(K{idx}="Hoàn đơn",-I{idx}-J{idx},L{idx}-(E{idx}*G{idx})-M{idx}-I{idx}-J{idx})', 3),
            ("f", f"IF(L{idx}=0,0,N{idx}/L{idx})", 4),
        ])

    # Pre-fill 25 blank formula rows so sellers can type straight into rows 7..31
    for idx in range(7, 32):
        rows1.append([
            ("s", "", 0),
            ("s", "", 0),
            ("s", "", 0),
            ("s", "", 0),
            ("n", 0, 0),
            ("n", 0, 2),
            ("n", 0, 2),
            ("n", 0.11, 4),
            ("n", 0, 2),
            ("n", 0, 2),
            ("s", "Hoàn thành", 0),
            ("f", f'IF(OR(E{idx}=0,K{idx}="Hoàn đơn"),0,E{idx}*F{idx})', 2),
            ("f", f'IF(L{idx}=0,0,L{idx}*H{idx})', 2),
            ("f", f'IF(E{idx}=0,0,IF(K{idx}="Hoàn đơn",-I{idx}-J{idx},L{idx}-(E{idx}*G{idx})-M{idx}-I{idx}-J{idx}))', 3),
            ("f", f"IF(L{idx}=0,0,N{idx}/L{idx})", 4),
        ])

    sheet1_xml = build_sheet(rows1, [12, 13, 12, 24, 6, 13, 13, 11, 13, 18, 13, 14, 14, 15, 11])

    rows2 = [
        [("s", "CHỈ SỐ TỔNG HỢP THÁNG", 1), ("s", "GIÁ TRỊ TỰ ĐỘNG", 1), ("s", "GHI CHÚ", 1)],
        [("s", "Tổng doanh thu thực nhận", 0), ("f", "SUM('1_So_Don_Hang'!L2:L31)", 3), ("s", "Đã tự động trừ đơn hoàn = 0đ", 0)],
        [("s", "Tổng phí sàn đã trừ", 0), ("f", "SUM('1_So_Don_Hang'!M2:M31)", 2), ("s", "Phí cố định + Freeship + Voucher", 0)],
        [("s", "Tổng chi phí Ads", 0), ("f", "SUM('1_So_Don_Hang'!I2:I31)", 2), ("s", "Tiền chạy quảng cáo", 0)],
        [("s", "Tổng đóng gói + ship hoàn", 0), ("f", "SUM('1_So_Don_Hang'!J2:J31)", 2), ("s", "Bao gồm chi phí đơn bị hoàn", 0)],
        [("s", "LÃI RÒNG CUỐI THÁNG", 5), ("f", "SUM('1_So_Don_Hang'!N2:N31)", 3), ("s", "Tiền lãi thật bỏ túi sau mọi chi phí", 5)],
        [("s", "Biên lợi nhuận ròng (%)", 0), ("f", "IF(B2=0,0,B6/B2)", 4), ("s", "Mục tiêu khỏe: >= 15%", 0)],
        [("s", "Số đơn hoàn / bom", 0), ("f", "COUNTIF('1_So_Don_Hang'!K2:K31,\"Hoàn đơn\")", 0), ("s", "Cảnh báo nếu > 8% tổng đơn", 0)],
        [("s", "Lãi ròng Shopee", 0), ("f", "SUMIF('1_So_Don_Hang'!B2:B31,\"Shopee\",'1_So_Don_Hang'!N2:N31)", 2), ("s", "Tự lọc theo cột Sàn", 0)],
        [("s", "Lãi ròng TikTok Shop", 0), ("f", "SUMIF('1_So_Don_Hang'!B2:B31,\"TikTok Shop\",'1_So_Don_Hang'!N2:N31)", 2), ("s", "Tự lọc theo cột Sàn", 0)],
        [("s", "Lãi ròng Lazada", 0), ("f", "SUMIF('1_So_Don_Hang'!B2:B31,\"Lazada\",'1_So_Don_Hang'!N2:N31)", 2), ("s", "Tự lọc theo cột Sàn", 0)],
    ]
    sheet2_xml = build_sheet(rows2, [28, 22, 38])

    rows3 = [
        [("s", "Sàn TMĐT", 1), ("s", "Phí thanh toán + cố định", 1), ("s", "Freeship / Voucher Xtra", 1), ("s", "Tổng % khuyến nghị nhập", 1)],
        [("s", "Shopee (Shop thường)", 0), ("n", 0.04, 4), ("n", 0.075, 4), ("n", 0.115, 4)],
        [("s", "Shopee Mall", 0), ("n", 0.07, 4), ("n", 0.075, 4), ("n", 0.145, 4)],
        [("s", "TikTok Shop", 0), ("n", 0.04, 4), ("n", 0.055, 4), ("n", 0.095, 4)],
        [("s", "Lazada", 0), ("n", 0.045, 4), ("n", 0.06, 4), ("n", 0.105, 4)],
    ]
    sheet3_xml = build_sheet(rows3, [24, 24, 24, 24])

    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT_XLSX, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", CONTENT_TYPES)
        zf.writestr("_rels/.rels", RELS)
        zf.writestr("xl/workbook.xml", WORKBOOK_XML)
        zf.writestr("xl/_rels/workbook.xml.rels", WORKBOOK_RELS)
        zf.writestr("xl/styles.xml", STYLES_XML)
        zf.writestr("xl/worksheets/sheet1.xml", sheet1_xml)
        zf.writestr("xl/worksheets/sheet2.xml", sheet2_xml)
        zf.writestr("xl/worksheets/sheet3.xml", sheet3_xml)
    print(f"Generated {OUT_XLSX} ({OUT_XLSX.stat().st_size} bytes)")


if __name__ == "__main__":
    generate()
