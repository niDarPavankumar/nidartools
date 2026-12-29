import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

CATEGORY_HUBS = [
    "/image-tools/",
    "/pdf-tools/",
    "/calculators/",
    "/text-tools/",
    "/developer-tools/",
    "/ai-career-tools/",
]


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore")


def main():
    print("\n" + "=" * 62)
    print(" niDar Tools - Unified Site Audit")
    print("=" * 62)

    # 1. Root Python script check
    root_py = sorted(p.name for p in ROOT.glob("*.py"))
    print(f"\n[1] Root .py scripts (should be 0): {len(root_py)}")
    if root_py:
        print("    WARNING:", ", ".join(root_py[:5]), ("..." if len(root_py) > 5 else ""))

    # 2. Discover pages (excluding content/ assets/ functions/ scripts/)
    pages = {}
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(
            d for d in dirnames
            if d not in {".git", "content", "assets", "functions", "scripts", "archive"}
        )
        if "index.html" in filenames:
            p = Path(dirpath) / "index.html"
            rel = p.parent.relative_to(ROOT).as_posix()
            route = "/" if rel == "." else f"/{rel}/"
            pages[route] = p

    print(f"\n[2] Total index.html pages found: {len(pages)}")

    # 3. Footer category links check
    footer_path = ROOT / "footer.html"
    if footer_path.exists():
        footer = read_text(footer_path)
        found_cats = [c for c in CATEGORY_HUBS if c in footer]
        missing_cats = [c for c in CATEGORY_HUBS if c not in footer]
        print(f"\n[3] Footer category links: {len(found_cats)}/{len(CATEGORY_HUBS)}")
        if missing_cats:
            print("    MISSING:", missing_cats)
    else:
        print("\n[3] footer.html missing!")

    # 4. SEO & CSS double-load checks across all pages
    missing_canonical = []
    missing_og = []
    missing_jsonld = []
    double_css_risk = []

    for route, path in sorted(pages.items()):
        html = read_text(path)
        low = html.lower()
        if not re.search(r'<link\b[^>]*rel=["\']canonical["\']', low):
            missing_canonical.append(route)
        if 'property="og:title"' not in low and "property='og:title'" not in low:
            missing_og.append(route)
        if "application/ld+json" not in low:
            missing_jsonld.append(route)
        if "common.min.css" in low and "data-nidar-common-css" not in low:
            double_css_risk.append(route)

    print(f"\n[4] SEO & Performance Audit ({len(pages)} pages)")
    print(f"    Missing canonical : {len(missing_canonical)}")
    if missing_canonical:
        print("      ->", ", ".join(missing_canonical))
    print(f"    Missing og:title  : {len(missing_og)}")
    print(f"    Missing JSON-LD   : {len(missing_jsonld)}")
    print(f"    Double-CSS risk   : {len(double_css_risk)} (missing data-nidar-common-css)")

    # 5. Sitemap sync
    sitemap_path = ROOT / "sitemap.xml"
    if sitemap_path.exists():
        sm = set(re.findall(r"<loc>https://nidartools\.com(/[^<]*)</loc>", read_text(sitemap_path)))
        not_in_sm = sorted(set(pages.keys()) - sm)
        stale_in_sm = sorted(sm - set(pages.keys()))
        print(f"\n[5] Sitemap URLs: {len(sm)}")
        print(f"    Pages NOT in sitemap : {len(not_in_sm)} -> {not_in_sm}")
        print(f"    Stale sitemap URLs   : {len(stale_in_sm)} -> {stale_in_sm}")

    # 6. Large assets (>= 200 KB)
    large_assets = []
    for p in ROOT.rglob("*"):
        if ".git" in p.parts or not p.is_file():
            continue
        if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}:
            kb = p.stat().st_size / 1024
            if kb >= 200:
                large_assets.append((kb, p.relative_to(ROOT).as_posix()))
    large_assets.sort(reverse=True)
    print(f"\n[6] Large images (>= 200 KB): {len(large_assets)}")
    for kb, rel in large_assets:
        print(f"    {kb:7.1f} KB  {rel}")

    print("\n" + "=" * 62 + "\n")


if __name__ == "__main__":
    main()
