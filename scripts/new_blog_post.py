#!/usr/bin/env python3
"""
niDar Tools — Easy New Blog Post Creator
========================================
नवीन तंत्रज्ञान / शोध (Invention) किंवा हार्डवेअर लेख काही सेकंदांत तयार करा.

उदाहरण (Termux / Terminal मध्ये):
  python3 scripts/new_blog_post.py \
    --slug sodium-ion-battery-guide \
    --title "सोडियम-आयन बॅटरी म्हणजे काय? भविष्यातील सुरक्षित ऊर्जा" \
    --desc "सोडियम-आयन बॅटरी, फायदे, मर्यादा आणि भारतातील संधी सोप्या मराठीत." \
    --category inventions \
    --tag "🚀 नवीन तंत्रज्ञान व शोध" \
    --budget "ज्ञान व जागरूकता • Global" \
    --author "तुमचे नाव किंवा पाहुणे लेखक"

त्यानंतर तयार झालेली hardware-blog/<slug>/index.html फाइल एडिट करा,
आणि `python3 scripts/sync_site.py && python3 scripts/audit_site.py` चालवा.
"""

import argparse
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOG_DIR = ROOT / "hardware-blog"
BASE_URL = "https://nidartools.com"


def slugify(raw: str) -> str:
    s = re.sub(r"[^a-z0-9-]+", "-", raw.lower().strip()).strip("-")
    if not s:
        raise ValueError("Slug रिकामे असू शकत नाही (फक्त इंग्रजी अक्षरे, अंक व - वापरा).")
    return s


def build_html(slug: str, title: str, desc: str, tag: str, budget: str, author: str, lang: str) -> str:
    t = html.escape(title, quote=True)
    d = html.escape(desc, quote=True)
    tag_e = html.escape(tag, quote=True)
    bud_e = html.escape(budget, quote=True)
    auth_e = html.escape(author, quote=True)
    url = f"{BASE_URL}/hardware-blog/{slug}/"

    schema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                "headline": title,
                "description": desc,
                "url": url,
                "image": f"{BASE_URL}/assets/images/nidar-logo.png",
                "inLanguage": lang,
                "author": {"@type": "Person", "name": author},
                "publisher": {"@type": "Organization", "name": "niDar Tools", "url": f"{BASE_URL}/"},
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{BASE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": "Tech & Hardware Blog", "item": f"{BASE_URL}/hardware-blog/"},
                    {"@type": "ListItem", "position": 3, "name": title, "item": url},
                ],
            },
        ],
    }
    schema_str = json.dumps(schema, ensure_ascii=False, indent=2).replace("</", "<\\/")

    return f"""<!DOCTYPE html>
<html lang="{html.escape(lang, quote=True)}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" href="/assets/favicon/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/assets/favicon/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.json">

    <title>{t} | niDar Tech Blog</title>
    <meta name="description" content="{d}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="{url}">

    <link rel="stylesheet" href="/assets/css/common.min.css?v=20261231b" data-nidar-common-css="true">
    <link rel="stylesheet" href="/hardware-blog/hardware-blog.css?v=20270102">

    <meta property="og:type" content="article">
    <meta property="og:site_name" content="niDar Tools">
    <meta property="og:title" content="{t}">
    <meta property="og:description" content="{d}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{BASE_URL}/assets/images/nidar-logo.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{t}">
    <meta name="twitter:description" content="{d}">
    <meta name="twitter:image" content="{BASE_URL}/assets/images/nidar-logo.png">

    <script type="application/ld+json">
{schema_str}
    </script>
</head>
<body>
    <div id="site-header"></div>

    <main class="nidar-hw-page">
        <article class="hw-article-wrap">
            <nav class="hw-breadcrumb" aria-label="Breadcrumb">
                <a href="/">Home</a><span>›</span>
                <a href="/hardware-blog/">Tech &amp; Hardware Blog</a><span>›</span>
                <span>{t}</span>
            </nav>

            <header class="hw-article-header">
                <div class="hw-article-meta">
                    <span class="hw-tag">{tag_e}</span>
                    <span class="hw-budget">{bud_e}</span>
                    <span class="hw-mini-chip">✍️ लेखक: {auth_e}</span>
                </div>
                <h1>{t}</h1>
                <p class="hw-article-lead">{d}</p>
                <div class="hw-share-row">
                    <a href="#" class="hw-btn hw-btn-whatsapp" data-hw-whatsapp-share data-share-title="{t}">💬 WhatsApp वर शेअर करा</a>
                    <a href="/hardware-blog/write-for-us/" class="hw-btn hw-btn-secondary" style="width:auto;">✍️ Write for Us</a>
                </div>
            </header>

            <section class="hw-step-card">
                <div class="hw-step-header">
                    <span class="hw-step-num">१</span>
                    <h2>हे तंत्रज्ञान / शोध / हार्डवेअर कोणत्या कामासाठी आहे?</h2>
                </div>
                <p>येथे मुख्य माहिती सोप्या शब्दांत लिहा.</p>
            </section>

            <section class="hw-step-card">
                <div class="hw-step-header">
                    <span class="hw-step-num">२</span>
                    <h2>आजच्या तंत्रज्ञानानुसार आवश्यक गुणवत्ता / मानके / वैशिष्ट्ये</h2>
                </div>
                <ul>
                    <li>मुद्दा १</li>
                    <li>मुद्दा २</li>
                </ul>
            </section>

            <section class="hw-step-card">
                <div class="hw-step-header">
                    <span class="hw-step-num">३</span>
                    <h2>माहिती नसेल किंवा चुकीची निवड झाल्यास होणारे नुकसान / धोका</h2>
                </div>
                <p>येथे सुरक्षितता व जागरूकतेचे मुद्दे लिहा.</p>
            </section>

            <section class="hw-step-card">
                <div class="hw-step-header">
                    <span class="hw-step-num">४</span>
                    <h2>पुढील मार्गदर्शन व उपयुक्त पर्याय (ऐच्छिक)</h2>
                </div>
                <p>वाचकांसाठी पुढील पायऱ्या व अधिकृत संदर्भ लिंक्स येथे जोडा.</p>
            </section>

            <div class="hw-footer-nav">
                <a href="/hardware-blog/" class="hw-btn hw-btn-secondary">← सर्व लेख व गाईड्स</a>
                <a href="/hardware-blog/write-for-us/" class="hw-btn">✍️ तुमचा लेख पाठवा →</a>
            </div>
        </article>
    </main>

    <div id="site-footer"></div>
    <script src="/assets/js/common.js?v=20270102"></script>
    <script src="/hardware-blog/cuelinks-config.js?v=20270102"></script>
    <script src="/hardware-blog/hardware-blog.js?v=20270102"></script>
</body>
</html>
"""


def main():
    parser = argparse.ArgumentParser(description="Create a new niDar Tech & Hardware Blog article.")
    parser.add_argument("--slug", required=True, help="URL slug in English (e.g. sodium-ion-battery-guide)")
    parser.add_argument("--title", required=True, help="Article title (Marathi or English)")
    parser.add_argument("--desc", required=True, help="Short SEO description")
    parser.add_argument("--category", default="inventions", help="Category id from cuelinks-config.js")
    parser.add_argument("--tag", default="🚀 नवीन तंत्रज्ञान व शोध", help="Badge text")
    parser.add_argument("--budget", default="ज्ञान व जागरूकता • Global", help="Budget or label badge")
    parser.add_argument("--author", default="niDar Editorial Team", help="Author name (credit guest writers!)")
    parser.add_argument("--lang", default="mr", choices=["mr", "en"], help="HTML language")
    args = parser.parse_args()

    slug = slugify(args.slug)
    out_dir = BLOG_DIR / slug
    out_file = out_dir / "index.html"
    if out_file.exists():
        raise SystemExit(f"ERROR: {out_file} आधीपासूनच अस्तित्वात आहे.")

    out_dir.mkdir(parents=True, exist_ok=True)
    out_file.write_text(
        build_html(slug, args.title, args.desc, args.tag, args.budget, args.author, args.lang),
        encoding="utf-8",
    )
    print(f"OK: created {out_file.relative_to(ROOT)}")

    entry = {
        "slug": slug,
        "url": f"/hardware-blog/{slug}/",
        "category": args.category,
        "tag": args.tag,
        "budget": args.budget,
        "title": args.title,
        "summary": args.desc,
        "keywords": f"{slug.replace('-', ' ')} {args.title}",
        "readTime": "5 मिनिटे वाचन",
        "criteria": ["Awareness First", args.author],
    }
    print("\nआता hardware-blog/cuelinks-config.js मधील `articles: [` यादीत खालील ऑब्जेक्ट पेस्ट करा:")
    print(json.dumps(entry, ensure_ascii=False, indent=8) + ",")
    print("\nत्यानंतर चालवा:\n  python3 scripts/sync_site.py && python3 scripts/audit_site.py")


if __name__ == "__main__":
    main()
