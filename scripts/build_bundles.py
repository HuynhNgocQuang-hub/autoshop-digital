"""Package each product directory into a downloadable .zip bundle."""
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS_DIR = ROOT / "products"
BUNDLES_DIR = ROOT / "dist" / "bundles"
SINGLE_PRODUCTS = ["shopee-tiktok-profit-excel", "seller-thankyou-scripts-kit", "vietqr-pos-kit", "shop-automation-pack", "mini-storefront-template", "ai-sales-prompts-pack", "inventory-tracker-kit"]


def build() -> None:
    BUNDLES_DIR.mkdir(parents=True, exist_ok=True)
    for product_dir in sorted(PRODUCTS_DIR.iterdir()):
        if not product_dir.is_dir() or product_dir.name == "autoshop-combo-all":
            continue
        zip_path = BUNDLES_DIR / f"{product_dir.name}.zip"
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for file_path in sorted(product_dir.rglob("*")):
                if file_path.is_file() and file_path.name != "preview.html":
                    zf.write(file_path, arcname=file_path.relative_to(product_dir))
        print(f"Built {zip_path.name} ({zip_path.stat().st_size} bytes)")

    # Build All-in-One Combo bundle containing all single products + combo README
    combo_zip = BUNDLES_DIR / "autoshop-combo-all.zip"
    combo_dir = PRODUCTS_DIR / "autoshop-combo-all"
    with zipfile.ZipFile(combo_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        if combo_dir.is_dir():
            for file_path in sorted(combo_dir.rglob("*")):
                if file_path.is_file():
                    zf.write(file_path, arcname=file_path.relative_to(combo_dir))
        for slug in SINGLE_PRODUCTS:
            pdir = PRODUCTS_DIR / slug
            if pdir.is_dir():
                for file_path in sorted(pdir.rglob("*")):
                    if file_path.is_file() and file_path.name != "preview.html":
                        zf.write(file_path, arcname=f"{slug}/{file_path.relative_to(pdir)}")
    print(f"Built {combo_zip.name} ({combo_zip.stat().st_size} bytes)")


if __name__ == "__main__":
    build()
