#!/usr/bin/env python3
import os, re, hashlib, collections
os.chdir(os.path.expanduser("~/nidartools"))
SKIP = {"backups", "archive", "node_modules", ".git", "assets", "functions"}

def norm(s):
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r'\s*(aria-current="[^"]*"|aria-expanded="[^"]*")', "", s)
    s = re.sub(r'\bactive\b|\bis-active\b|\bcurrent\b', "", s)
    s = re.sub(r"https://nidartools\.com", "", s)
    return re.sub(r"\s+", " ", s).strip()

def h(s): return hashlib.md5(s.encode()).hexdigest()[:6]

def block(html, tag):
    m = re.search(rf"<{tag}\b.*?</{tag}>", html, re.S | re.I)
    return norm(m.group(0)) if m else None

def read(p):
    try: return open(p, encoding="utf-8", errors="ignore").read()
    except Exception: return ""

ref_h = norm(read("header.html")) if os.path.isfile("header.html") else None
ref_f = norm(read("footer.html")) if os.path.isfile("footer.html") else None
print("header.html:", "आहे" if ref_h else "नाही", "| footer.html:", "आहे" if ref_f else "नाही")

pages = []
for root, dirs, files in os.walk("."):
    dirs[:] = [d for d in dirs if d not in SKIP and not d.startswith(".")]
    if "index.html" in files:
        pages.append(os.path.join(root, "index.html")[2:])
pages.sort()
print("एकूण पेजेस:", len(pages), "\n")

hdr_groups = collections.defaultdict(list); ftr_groups = collections.defaultdict(list)
css_sets = {}; theme_js = {}
inj_h, inj_f = [], []
for p in pages:
    html = read(p)
    hb, fb = block(html, "header"), block(html, "footer")
    if hb is None:
        m = re.search(r"<nav\b.*?</nav>", html, re.S | re.I); hb = norm(m.group(0)) if m else None
    if hb: hdr_groups[h(hb)].append(p)
    else:
        (inj_h if re.search(r"header\.html|header-placeholder|id=\"(site-)?header\"", html) else hdr_groups["NONE"]).append(p) if False else None
        if re.search(r"header\.html|header-placeholder|id=\"(site-)?header\"", html): inj_h.append(p)
        else: hdr_groups["NONE"].append(p)
    if fb: ftr_groups[h(fb)].append(p)
    else:
        if re.search(r"footer\.html|footer-placeholder|id=\"(site-)?footer\"", html): inj_f.append(p)
        else: ftr_groups["NONE"].append(p)
    css_sets[p] = tuple(sorted(re.findall(r'href="([^"]+\.css)[^"]*"', html)))
    theme_js[p] = bool(re.search(r"data-theme|localStorage", html))

def report(name, groups, ref, inj):
    print(f"== {name} ==")
    if inj: print(f"JS ने लोड होतो (placeholder): {len(inj)} पेजेस")
    for k, v in sorted(groups.items(), key=lambda x: -len(x[1])):
        tag = "❌ हेडर/फूटर आढळला नाही" if k == "NONE" else f"व्हर्जन {k}"
        print(f"- {tag}: {len(v)} पेजेस")
        for p in v[:6]: print("    ", p)
        if len(v) > 6: print("     ...")
    if ref:
        print("मूळ फाइलशी जुळणारे:", sum(len(v) for k, v in groups.items() if k == h(ref)))
    print()

report("HEADER", hdr_groups, ref_h, inj_h)
report("FOOTER", ftr_groups, ref_f, inj_f)

print("== CSS (कोणती पेजेस style.css वापरत नाहीत) ==")
no_main = [p for p, c in css_sets.items() if not any(x.endswith("style.css") and ("/" == x[0] or x.count("..") >= 0) for x in c) or not c]
for p in no_main[:20]: print("⚠️", p, css_sets[p])
print("✅ सर्व" if not no_main else f"-> {len(no_main)} पेजेस")

print("\n== थीम स्क्रिप्ट नसलेली पेजेस ==")
nt = [p for p, v in theme_js.items() if not v]
for p in nt[:20]: print("⚠️", p)
print("✅ सर्व" if not nt else f"-> {len(nt)} पेजेस")

print("\n== नेव्ह लिंक्स (हेडरमधील लिंकची संख्या) ==")
cnt = collections.Counter()
for p in pages:
    m = re.search(r"<(header|nav)\b.*?</\1>", read(p), re.S | re.I)
    cnt[len(re.findall(r"<a\b", m.group(0))) if m else 0] += 1
for k, v in sorted(cnt.items()): print(f"{k} लिंक्स: {v} पेजेस")
