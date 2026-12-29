import re, os
S = "https://nidartools.com"

# 1) Sitemap
sm = open("sitemap.xml", encoding="utf-8").read()
for bad in ("content/favicon-generator/", "content/sip-calculator/"):
    sm, n = re.subn(r"\s*<url>\s*<loc>" + re.escape(S + "/" + bad) + r"</loc>.*?</url>", "", sm, flags=re.S)
    print("sitemap removed", bad, n)
add = ""
for p, pr in (("content/icon-kit-generator/", "0.85"), ("pro-pdf-editor/", "0.90")):
    if S + "/" + p not in sm:
        add += f"<url>\n<loc>{S}/{p}</loc>\n<priority>{pr}</priority>\n</url>\n"
        print("sitemap added", p)
sm = sm.replace("</urlset>", add + "</urlset>")
open("sitemap.xml", "w", encoding="utf-8").write(sm)

# 2) 404.html
if not os.path.exists("404.html"):
    open("404.html", "w", encoding="utf-8").write(
'''<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>Page not found | niDar Tools</title>
<style>body{font-family:system-ui,sans-serif;text-align:center;padding:4rem 1rem;background:#f0fdf9;color:#0f172a}
a{display:inline-block;margin-top:1rem;padding:.7rem 1.4rem;background:#059669;color:#fff;border-radius:8px;text-decoration:none;font-weight:600}</style>
</head><body><h1>404</h1><p>This page could not be found.</p><a href="/">Go to niDar Tools</a></body></html>
''')
    print("404.html created")

# 3) Homepage cards
html = open("index.html", encoding="utf-8").read()
filters = set(re.findall(r'data-filter="([^"]*)"', html))
print("filters found:", sorted(filters))
dev = "developer" if "developer" in filters else "utility"
car = "career" if "career" in filters else "utility"
cards = [
 ("ats-checker", car, "📋", "ATS Resume Checker", "Check how well your resume matches a job description and ATS filters."),
 ("background-remover", "image", "🪄", "Background Remover", "Remove image backgrounds quickly, right in your browser."),
 ("base64-encoder-decoder", dev, "🔐", "Base64 Encoder / Decoder", "Encode and decode Base64 text and data instantly."),
 ("construction-cost-estimator", "calculator", "🏗️", "Construction Cost Estimator", "Estimate building and construction costs with clear breakdowns."),
 ("gst-calculator", "calculator", "🧾", "GST Calculator", "Add or remove GST and see the exact tax amount."),
 ("icon-kit-generator", "image", "🎯", "Icon Kit & Favicon Generator", "Generate favicons and app icon sets from one image."),
 ("json-formatter", dev, "🧩", "JSON Formatter", "Format, validate and minify JSON easily."),
 ("mortgage-calculator", "calculator", "🏠", "Mortgage Calculator", "Estimate monthly home loan payments and total interest."),
 ("password-generator", "utility", "🔑", "Password Generator", "Create strong, random passwords securely."),
 ("pdf-to-word", "pdf", "📝", "PDF to Word", "Convert PDF files into editable Word documents."),
 ("percentage-calculator", "calculator", "➗", "Percentage Calculator", "Work out percentages, increases and discounts quickly."),
 ("sip-calculator", "calculator", "📊", "SIP Calculator", "Estimate returns on monthly SIP investments."),
 ("unit-converter", "utility", "📏", "Unit Converter", "Convert length, weight, temperature and more."),
]
new = ""
for slug, cat, ico, title, desc in cards:
    if f'href="/{slug}/"' in html:
        print("skip (exists):", slug); continue
    new += f'''

                <a href="/{slug}/" class="nidar-tool-card" data-category="{cat}">
                    <div class="nidar-tool-icon">{ico}</div>
                    <div class="nidar-tool-card-content">
                        <h3>{title}</h3>
                        <p>{desc}</p>
                    </div>
                </a>'''
    print("card added:", slug)
i = html.index('href="/emi-calculator/"')
j = html.index("</a>", i) + 4
html = html[:j] + new + html[j:]
open("index.html", "w", encoding="utf-8").write(html)
