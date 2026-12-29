#!/usr/bin/env python3
import os, re, glob
os.chdir(os.path.expanduser("~/nidartools"))
NAMO = {"light": ("#effcf8", "#13221f", "#00b894"),
        "dark": ("#0b1118", "#f1f5f9", "#4ade80"),
        "senior": ("#000000", "#ffffff", "#ffff00")}
THEMES = ["light", "dark", "senior"]

def read(p):
    try: return open(p, encoding="utf-8", errors="ignore").read()
    except Exception: return ""

def parse(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    return [(m.group(1).strip(), m.group(2)) for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css)
            if not m.group(1).strip().startswith("@")]

common = parse(read("assets/css/common.css"))
VB, VT = {}, {t: {} for t in THEMES}
for sel, body in common:
    decl = dict(re.findall(r"(--[\w-]+)\s*:\s*([^;]+)", body))
    if not decl: continue
    for part in sel.split(","):
        p = part.strip()
        if p in (":root", "html"): VB.update(decl)
        m = re.fullmatch(r'(?:html)?\[data-theme="(\w+)"\]', p)
        if m and m.group(1) in VT: VT[m.group(1)].update(decl)

def resolve(v, th, d=0):
    if v is None: return None
    v = v.replace("!important", "").strip()
    m = re.fullmatch(r"var\((--[\w-]+)(?:\s*,\s*(.+))?\)", v)
    if m and d < 6:
        nv = VT[th].get(m.group(1)) or VB.get(m.group(1)) or m.group(2)
        return resolve(nv, th, d + 1)
    return v

def rgb(v):
    if not v: return None
    m = re.search(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", v)
    if m:
        h = m.group(1); h = "".join(c * 2 for c in h) if len(h) == 3 else h
        return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
    m = re.search(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)", v)
    if m: return tuple(int(x) for x in m.groups())
    if re.search(r"\bwhite\b", v): return (255, 255, 255)
    if re.search(r"\bblack\b", v): return (0, 0, 0)
    return None

def lum(c):
    f = lambda x: (x / 255 / 12.92) if x / 255 <= 0.03928 else ((x / 255 + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])

def contrast(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

def ptheme(p):
    m = re.search(r'data-theme="(\w+)"', p)
    if m: return m.group(1)
    return "dark" if "dark-mode" in p else None

PROPS = {"color": r"(?<![-\w])color\s*:\s*([^;]+)",
         "bg": r"(?<![-\w])background(?:-color)?\s*:\s*([^;]+)",
         "size": r"(?<![-\w])font-size\s*:\s*([^;]+)"}

def eff(rules, tok, prop, th):
    spec = base = None
    for sel, body in rules:
        for part in sel.split(","):
            p = part.strip()
            if re.search(r":(hover|focus|active|before|after)", p): continue
            if not re.search(tok, p): continue
            pt = ptheme(p)
            if pt not in (None, th): continue
            m = re.search(PROPS[prop], body)
            if not m: continue
            if pt == th: spec = m.group(1)
            else: base = m.group(1)
    v = spec or base
    return resolve(v, th) if v else None

fh = read("footer.html")
m = re.search(r'<footer[^>]*class="([^"]+)"', fh)
fcls = m.group(1).split()[0] if m else "nidar-footer"
ELEMS = [("हेडर बॅकग्राउंड", r"\.nidar-header$", "bg"),
         ("मेनू लिंक रंग", r"\.nidar-nav\s*(>\s*)?a$", "color"),
         ("Tools बटण रंग", r"\.nidar-dropdown-btn$", "color"),
         (f"फूटर (.{fcls}) बॅकग्राउंड", rf"\.{re.escape(fcls)}$", "bg"),
         (f"फूटर (.{fcls}) रंग", rf"\.{re.escape(fcls)}$", "color"),
         ("h1 रंग", r"(^|[\s>])h1$", "color"),
         ("h2 रंग", r"(^|[\s>])h2$", "color"),
         ("h1 साइज", r"(^|[\s>])h1$", "size")]

print("== common.css: तीन थीमचे प्रभावी रंग ==")
problems = []
for th in THEMES:
    nb, nt, na = NAMO[th]
    print(f"\n--- {th.upper()} (NamoCrux: bg {nb}, text {nt}, accent {na})")
    got = {}
    for label, tok, prop in ELEMS:
        v = eff(common, tok, prop, th)
        got[label] = v
        print(f"  {label}: {v if v else '❌ नियम नाही'}")
    hb, nc = rgb(got["हेडर बॅकग्राउंड"]), rgb(got["मेनू लिंक रंग"])
    if not got["हेडर बॅकग्राउंड"]: problems.append(f"{th}: हेडरला background नाही")
    if hb and nc:
        c = contrast(hb, nc)
        ok = "✅" if c >= 4.5 else "❌"
        print(f"  {ok} मेनू contrast: {c:.1f}:1 (किमान 4.5)")
        if c < 4.5: problems.append(f"{th}: मेनू वाचता येत नाही ({c:.1f}:1)")
    fb, ft = rgb(got[f"फूटर (.{fcls}) बॅकग्राउंड"]), rgb(got[f"फूटर (.{fcls}) रंग"])
    if fb and ft:
        c = contrast(fb, ft)
        print(f"  {'✅' if c >= 4.5 else '❌'} फूटर contrast: {c:.1f}:1")
        if c < 4.5: problems.append(f"{th}: फूटर contrast {c:.1f}:1")
    if hb:
        d = sum(abs(a - b) for a, b in zip(hb, rgb(nb)))
        print(f"  हेडर bg आणि NamoCrux bg मधील फरक: {d} {'(जवळ)' if d < 60 else '(वेगळा)'}")

print("\n== पेज-स्तरावर साइट-शेलचे रंग बदलणारे नियम ==")
LEAK = re.compile(r"^(html|body|header|footer|nav|h1|h2|h3|\*)$|\.nidar-(header|nav|footer|logo|dropdown)")
files = [f for f in glob.glob("**/*.css", recursive=True)
         if not re.search(r"backups|\.bak|before-|archive|node_modules", f) and f != "assets/css/common.css"]
inl = [f for f in glob.glob("**/index.html", recursive=True) if not re.search(r"backups|archive", f)]
leaks = 0
for f in files + inl:
    txt = read(f)
    if f.endswith(".html"):
        txt = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", txt, re.S))
    for sel, body in parse(txt):
        if not re.search(r"(?<![-\w])(color|background(-color)?|font-size)\s*:", body): continue
        for part in sel.split(","):
            p = part.strip()
            if "namocrux-page" in p: continue
            if re.fullmatch(r"(html\[data-theme=\"\w+\"\]\s+)?(html|body|header|footer|nav|h1|h2|h3|\*)", p) or re.search(r"\.nidar-(header|nav|footer|logo|dropdown)", p):
                leaks += 1; print(f"⚠️ {f}: {p}")
if not leaks: print("✅ काही नाही")

print("\n== थीम नियम (dark/senior) नसलेल्या पेज CSS फाइल्स ==")
nz = 0
for f in files:
    t = read(f)
    d, s = t.count('data-theme="dark"') + t.count("dark-mode"), t.count('data-theme="senior"')
    if d == 0 or s == 0:
        nz += 1; print(f"⚠️ {f}: dark={d}, senior={s}")
if not nz: print("✅ सर्व फाइल्समध्ये दोन्ही आहेत")

print("\n== सारांश ==")
for p in problems: print("❌", p)
print("✅ common.css मध्ये समस्या नाही" if not problems else f"-> {len(problems)} समस्या")
