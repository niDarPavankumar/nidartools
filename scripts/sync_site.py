import json
import os
import re
from html import escape, unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://nidartools.com"
OG_IMAGE = f"{BASE_URL}/assets/images/nidar-logo.png"

SKIP_DIRS = {".git", "content", "assets", "functions", "scripts", "archive"}
NON_INDEXABLE = {"/calculators/under-construction/"}
CATEGORY_HUBS = {
    "/image-tools/",
    "/pdf-tools/",
    "/calculators/",
    "/text-tools/",
    "/developer-tools/",
    "/ai-career-tools/",
}
INFO_PAGES = {
    "/",
    "/about/",
    "/contact/",
    "/faq/",
    "/privacy-policy/",
    "/support/",
    "/terms/",
    "/user-guide/",
    "/blog/",
    "/hardware-blog/",
}


def extract_title(html: str) -> str:
    m = re.search(r"<title\b[^>]*>(.*?)</title>", html, re.I | re.S)
    return re.sub(r"\s+", " ", unescape(m.group(1))).strip() if m else "niDar Tools"


def extract_desc(html: str) -> str:
    for m in re.finditer(r"<meta\b[^>]*>", html, re.I):
        tag = m.group(0)
        if re.search(r'\bname\s*=\s*["\']description["\']', tag, re.I):
            cm = re.search(r'\bcontent\s*=\s*["\']([^"\']*)["\']', tag, re.I)
            if cm:
                return re.sub(r"\s+", " ", unescape(cm.group(1))).strip()
    return "Free online browser-based utility tools by niDar Tools."


def build_json_ld(route: str, title: str, desc: str) -> str:
    page_url = f"{BASE_URL}{route}"
    crumbs = [{"@type": "ListItem", "position": 1, "name": "Home", "item": f"{BASE_URL}/"}]
    parts = [p for p in route.strip("/").split("/") if p]
    acc = ""
    for i, part in enumerate(parts, start=2):
        acc += f"/{part}"
        label = part.replace("-", " ").title()
        crumbs.append({"@type": "ListItem", "position": i, "name": label, "item": f"{BASE_URL}{acc}/"})

    if route in CATEGORY_HUBS or route in {"/blog/", "/hardware-blog/"}:
        main_node = {
            "@type": "CollectionPage",
            "name": title,
            "description": desc,
            "url": page_url,
            "isPartOf": {"@type": "WebSite", "name": "niDar Tools", "url": f"{BASE_URL}/"},
        }
    elif route.startswith("/blog/") or route.startswith("/hardware-blog/"):
        main_node = {
            "@type": "BlogPosting",
            "headline": title,
            "description": desc,
            "url": page_url,
            "image": OG_IMAGE,
            "publisher": {"@type": "Organization", "name": "niDar Tools", "url": f"{BASE_URL}/"},
        }
    elif route in INFO_PAGES:
        main_node = {
            "@type": "WebPage",
            "name": title,
            "description": desc,
            "url": page_url,
        }
    else:
        main_node = {
            "@type": "WebApplication",
            "name": title,
            "description": desc,
            "url": page_url,
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "All",
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
            "publisher": {"@type": "Organization", "name": "niDar Tools", "url": f"{BASE_URL}/"},
        }

    graph = {
        "@context": "https://schema.org",
        "@graph": [
            main_node,
            {"@type": "BreadcrumbList", "itemListElement": crumbs},
        ],
    }
    raw_json = json.dumps(graph, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return f'    <!-- Structured Data (auto-synced) -->\n    <script type="application/ld+json">\n{raw_json}\n    </script>'


def main():
    pages = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS)
        if "index.html" in filenames:
            p = Path(dirpath) / "index.html"
            rel = p.parent.relative_to(ROOT).as_posix()
            route = "/" if rel == "." else f"/{rel}/"
            if route not in NON_INDEXABLE:
                pages.append((route, p))

    pages.sort(key=lambda x: x[0])
    added_can = added_og = added_ld = 0
    tool_entries = []
    hub_entries = []

    for route, path in pages:
        html = path.read_text(encoding="utf-8", errors="ignore")
        low = html.lower()
        title = extract_title(html)
        desc = extract_desc(html)
        page_url = f"{BASE_URL}{route}"
        snippets = []

        if not re.search(r'<link\b[^>]*rel=["\']canonical["\']', low):
            snippets.append(f'    <link rel="canonical" href="{escape(page_url, quote=True)}">')
            added_can += 1

        if 'property="og:title"' not in low and "property='og:title'" not in low:
            t_esc = escape(title, quote=True)
            d_esc = escape(desc, quote=True)
            u_esc = escape(page_url, quote=True)
            og_type = "article" if (route.startswith("/blog/") and route != "/blog/") or (route.startswith("/hardware-blog/") and route != "/hardware-blog/") else "website"
            snippets.append(
                "    <!-- Open Graph & Twitter Card (auto-synced) -->\n"
                f'    <meta property="og:type" content="{og_type}">\n'
                '    <meta property="og:site_name" content="niDar Tools">\n'
                f'    <meta property="og:title" content="{t_esc}">\n'
                f'    <meta property="og:description" content="{d_esc}">\n'
                f'    <meta property="og:url" content="{u_esc}">\n'
                f'    <meta property="og:image" content="{OG_IMAGE}">\n'
                '    <meta name="twitter:card" content="summary_large_image">\n'
                f'    <meta name="twitter:title" content="{t_esc}">\n'
                f'    <meta name="twitter:description" content="{d_esc}">\n'
                f'    <meta name="twitter:image" content="{OG_IMAGE}">'
            )
            added_og += 1

        if "application/ld+json" not in low:
            snippets.append(build_json_ld(route, title, desc))
            added_ld += 1

        if snippets:
            block = "\n" + "\n".join(snippets) + "\n"
            new_html, n = re.subn(r"</head>", block + "</head>", html, count=1, flags=re.I)
            if n:
                path.write_text(new_html, encoding="utf-8")

        if route in CATEGORY_HUBS:
            hub_entries.append((title.split("|")[0].split("-")[0].strip(), page_url))
        elif route not in INFO_PAGES and not route.startswith("/blog/") and not route.startswith("/hardware-blog/"):
            tool_entries.append((title.split("|")[0].split("–")[0].strip(), page_url))

    # Update sitemap.xml (add missing active pages, keep existing intact)
    sm_path = ROOT / "sitemap.xml"
    sm_text = sm_path.read_text(encoding="utf-8")
    existing = set(re.findall(r"<loc>https://nidartools\.com(/[^<]*)</loc>", sm_text))
    missing_sm = [route for route, _ in pages if route not in existing]
    if missing_sm:
        add_lines = ["  <!-- Category Hubs (auto-synced) -->"]
        for r in missing_sm:
            prio = "0.85" if r in CATEGORY_HUBS else "0.80"
            add_lines.append(f"  <url><loc>{BASE_URL}{r}</loc><priority>{prio}</priority></url>")
        sm_text = re.sub(r"</urlset>", "\n" + "\n".join(add_lines) + "\n</urlset>", sm_text, count=1)
        sm_path.write_text(sm_text, encoding="utf-8")

    # Regenerate llms.txt
    llms_lines = [
        "# niDar Tools",
        "",
        "A suite of free, fast, privacy-focused online utility tools for images, PDFs, calculators, text, developer tasks, and career prep.",
        "",
        "## Category Hubs",
    ]
    for name, url in hub_entries:
        llms_lines.append(f"- [{name}]({url})")
    llms_lines.extend(["", "## Available Tools"])
    for name, url in tool_entries:
        llms_lines.append(f"- [{name}]({url})")
    llms_lines.extend(["", "## Guides & Info", f"- [User Guide]({BASE_URL}/user-guide/)", f"- [Finance Blog]({BASE_URL}/blog/)", f"- [Hardware Blog]({BASE_URL}/hardware-blog/)", f"- [FAQ]({BASE_URL}/faq/)", f"- [Privacy Policy]({BASE_URL}/privacy-policy/)"])
    (ROOT / "llms.txt").write_text("\n".join(llms_lines) + "\n", encoding="utf-8")

    # Ensure robots.txt blocks /scripts/ and /archive/
    rob_path = ROOT / "robots.txt"
    rob = rob_path.read_text(encoding="utf-8")
    add_rules = [rule for rule in ("Disallow: /scripts/", "Disallow: /archive/") if rule not in rob]
    if add_rules:
        rob = rob.replace("Disallow: /api/", "Disallow: /api/\n" + "\n".join(add_rules), 1)
        rob_path.write_text(rob, encoding="utf-8")

    print(f"OK: synced {len(pages)} active pages")
    print(f"    Added canonical : {added_can}")
    print(f"    Added OG/Twitter: {added_og}")
    print(f"    Added JSON-LD   : {added_ld}")
    print(f"    Added to sitemap: {len(missing_sm)} -> {missing_sm}")
    print(f"    Updated llms.txt: {len(hub_entries)} hubs, {len(tool_entries)} tools")


if __name__ == "__main__":
    main()
