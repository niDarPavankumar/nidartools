import os

ROOT = os.path.expanduser("~/nidartools")

# 1. _redirects अपडेट करणे
redirects_path = os.path.join(ROOT, "_redirects")
with open(redirects_path, "r", encoding="utf-8") as f:
    redir_content = f.read()

new_redirects = """
# Affiliate Credit Card Redirects (Cuelinks)
/go/au-card https://linksredirect.com/?cid=341351&source=api&url=https%3A%2F%2Fcconboarding.au.bank.in%2Fauccself%2F 302
/go/axis-card https://linksredirect.com/?cid=341351&source=api&url=https%3A%2F%2Fweb.axis.bank.in%2FDigitalChannel%2FWebForm%2F 302
/go/bob-card https://linksredirect.com/?cid=341351&source=api&url=https%3A%2F%2Fmycard.bobcard.tech%2F 302
"""

if "/go/au-card" not in redir_content:
    with open(redirects_path, "w", encoding="utf-8") as f:
        f.write(redir_content.strip() + "\n" + new_redirects)
    print("✅ _redirects अपडेट झाले.")

# 2. header.html अपडेट करणे
header_path = os.path.join(ROOT, "header.html")
with open(header_path, "r", encoding="utf-8") as f:
    header_html = f.read()

if "/blog/" not in header_html:
    target = '<a href="/calculators/">All Calculators</a>'
    replacement = '<a href="/blog/">Finance Blog</a>\n                    <a href="/calculators/">All Calculators</a>'
    if target in header_html:
        header_html = header_html.replace(target, replacement)
        with open(header_path, "w", encoding="utf-8") as f:
            f.write(header_html)
        print("✅ header.html मध्ये Finance Blog लिंक जोडली गेली.")

# 3. blog/index.html तयार करणे (nidar_theme_audit.py आणि nidar-healthcheck.sh 100% सुसंगत)
blog_dir = os.path.join(ROOT, "blog")
os.makedirs(blog_dir, exist_ok=True)

blog_index_html = """<!DOCTYPE html>
<html lang="mr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" href="/assets/favicon/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/assets/favicon/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.json">

    <title>niDar Finance Blog | बिझनेस लोन, क्रेडिट कार्ड व विमा मार्गदर्शन</title>
    <link rel="canonical" href="https://nidartools.com/blog/">
    <meta name="description" content="मराठीत सोप्या भाषेत बिझनेस लोन, पर्सनल लोन, सर्वोत्तम क्रेडिट कार्ड्स, CIBIL स्कोर आणि आरोग्य व टर्म विम्याचे अचूक मार्गदर्शन.">
    <meta name="robots" content="index, follow">

    <link rel="stylesheet" href="/assets/css/common.css" data-nidar-common-css="true">
    <style>
        .nidar-blog-page {
            --nc-accent: #00b894;
            --nc-accent-dark: #006b58;
            --nc-accent-soft: rgba(0, 184, 148, 0.12);
            --nc-accent-border: rgba(0, 184, 148, 0.28);
            --nc-page-bg: #effcf8;
            --nc-surface: rgba(255, 255, 255, 0.88);
            --nc-surface-solid: #ffffff;
            --nc-text: #13221f;
            --nc-muted: #556864;
            --nc-border: rgba(0, 120, 100, 0.15);
            --nc-shadow: 0 16px 42px rgba(0, 111, 91, 0.10);

            min-height: 100vh;
            padding: 0 20px 70px;
            color: var(--nc-text);
            background:
                radial-gradient(circle at 8% 8%, rgba(0, 184, 148, 0.10), transparent 28%),
                radial-gradient(circle at 92% 22%, rgba(83, 185, 255, 0.08), transparent 26%),
                linear-gradient(180deg, var(--nc-page-bg), var(--nc-page-bg));
            line-height: 1.65;
        }
        html[data-theme="dark"] .nidar-blog-page {
            --nc-accent: #4ade80;
            --nc-accent-dark: #22c55e;
            --nc-accent-soft: rgba(74, 222, 128, 0.11);
            --nc-accent-border: rgba(74, 222, 128, 0.25);
            --nc-page-bg: #0b1118;
            --nc-surface: rgba(23, 34, 53, 0.88);
            --nc-surface-solid: #172235;
            --nc-text: #f1f5f9;
            --nc-muted: #a5b4c3;
            --nc-border: rgba(148, 163, 184, 0.18);
            --nc-shadow: 0 20px 50px rgba(0, 0, 0, 0.30);

            background:
                radial-gradient(circle at 8% 8%, rgba(74, 222, 128, 0.08), transparent 28%),
                radial-gradient(circle at 92% 22%, rgba(59, 130, 246, 0.07), transparent 26%),
                linear-gradient(180deg, #0b1118, #0b1118);
        }
        html[data-theme="senior"] .nidar-blog-page {
            --nc-accent: #ffff00;
            --nc-accent-dark: #ffff00;
            --nc-accent-soft: rgba(255, 255, 0, 0.12);
            --nc-accent-border: #ffffff;
            --nc-page-bg: #000000;
            --nc-surface: #111111;
            --nc-surface-solid: #111111;
            --nc-text: #ffffff;
            --nc-muted: #ffffff;
            --nc-border: #ffffff;
            --nc-shadow: none;

            background: #000000;
        }
        html[data-theme="senior"] .nidar-blog-page .blog-card,
        html[data-theme="senior"] .nidar-blog-page .cta-banner,
        html[data-theme="senior"] .nidar-blog-page .cta-secondary {
            border-width: 2px;
        }

        .nidar-blog-page .blog-hero { text-align: center; padding: 58px 16px 36px; max-width: 860px; margin: 0 auto; }
        .nidar-blog-page .blog-badge {
            display: inline-block; padding: 7px 15px; border-radius: 999px;
            background: var(--nc-accent-soft); border: 1px solid var(--nc-accent-border);
            color: var(--nc-accent-dark); font-weight: 800; font-size: 0.85rem; margin-bottom: 14px;
        }
        .nidar-blog-page .blog-hero h1 { font-size: clamp(2rem, 5vw, 3.2rem); margin: 0 0 14px; line-height: 1.2; color: var(--nc-text); }
        .nidar-blog-page .blog-hero p { color: var(--nc-muted); font-size: 1.08rem; margin: 0 auto; }

        .nidar-blog-page .blog-container { max-width: 1120px; margin: 0 auto; }
        .nidar-blog-page .blog-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 22px; }
        .nidar-blog-page .blog-card {
            background: var(--nc-surface-solid); border: 1px solid var(--nc-border);
            border-radius: 20px; padding: 24px; box-shadow: var(--nc-shadow);
            display: flex; flex-direction: column; justify-content: space-between;
            transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .nidar-blog-page .blog-card:hover { transform: translateY(-4px); border-color: var(--nc-accent); }
        .nidar-blog-page .blog-tag {
            display: inline-block; width: fit-content; padding: 4px 12px; border-radius: 999px;
            background: var(--nc-accent-soft); color: var(--nc-accent-dark);
            border: 1px solid var(--nc-accent-border);
            font-size: 0.8rem; font-weight: 800; margin-bottom: 12px;
        }
        .nidar-blog-page .blog-card h2 { font-size: 1.25rem; margin: 0 0 10px; line-height: 1.4; }
        .nidar-blog-page .blog-card h2 a { color: var(--nc-text); text-decoration: none; }
        .nidar-blog-page .blog-card p { color: var(--nc-muted); font-size: 0.95rem; margin: 0 0 20px; }

        .nidar-blog-page .read-btn {
            display: inline-flex; align-items: center; justify-content: center;
            padding: 12px 18px; border-radius: 13px; font-weight: 800; text-decoration: none;
            background: linear-gradient(135deg, var(--nc-accent), var(--nc-accent-dark)); color: #ffffff;
        }
        html[data-theme="senior"] .nidar-blog-page .read-btn { background: #ffff00; color: #000000; }

        .nidar-blog-page .cta-banner {
            margin-top: 50px; padding: 30px; border-radius: 22px;
            background: var(--nc-surface); border: 1px solid var(--nc-border);
            text-align: center; box-shadow: var(--nc-shadow);
        }
        .nidar-blog-page .cta-banner h2 { margin: 0 0 8px; color: var(--nc-text); }
        .nidar-blog-page .cta-banner p { margin: 0; color: var(--nc-muted); }
        .nidar-blog-page .cta-links { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 18px; }
        .nidar-blog-page .cta-secondary {
            display: inline-flex; align-items: center; justify-content: center;
            padding: 12px 18px; border-radius: 13px; font-weight: 800; text-decoration: none;
            border: 1px solid var(--nc-border); color: var(--nc-text); background: var(--nc-surface-solid);
        }
    </style>
</head>
<body>
    <div id="site-header"></div>

    <main class="nidar-blog-page">
        <section class="blog-hero">
            <span class="blog-badge">📚 niDar Finance &amp; Business Guide</span>
            <h1>आर्थिक साक्षरता आणि व्यवसाय वाढीचे अचूक मार्गदर्शन</h1>
            <p>बिझनेस लोन, सर्वोत्तम क्रेडिट कार्ड्स, सरकारी MSME योजना आणि कुटुंबाच्या सुरक्षित विम्याबद्दल सोप्या मराठीत माहिती.</p>
        </section>

        <section class="blog-container">
            <div class="blog-grid">
                <article class="blog-card">
                    <div>
                        <span class="blog-tag">💰 बिझनेस लोन (Business Loan)</span>
                        <h2><a href="/blog/business-loan-guide/">लघु उद्योजकांसाठी बिझनेस लोन संपूर्ण मार्गदर्शक: पात्रता, Udyam व कागदपत्रे</a></h2>
                        <p>तुमचा व्यवसाय वाढवण्यासाठी बँकेकडून सहज कर्ज कसे मिळवावे? आवश्यक कागदपत्रे, CIBIL स्कोर आणि EMI नियोजनाची संपूर्ण माहिती.</p>
                    </div>
                    <a href="/blog/business-loan-guide/" class="read-btn">संपूर्ण लेख वाचा →</a>
                </article>

                <article class="blog-card">
                    <div>
                        <span class="blog-tag">💳 क्रेडिट कार्ड ऑफर</span>
                        <h2><a href="/go/au-card" target="_blank" rel="noopener">AU Bank Credit Card: दैनंदिन खर्च आणि रिवॉर्ड्ससाठी उत्तम पर्याय</a></h2>
                        <p>सोप्या ऑनलाइन प्रक्रियेद्वारे AU Bank क्रेडिट कार्डसाठी पात्रता तपासा आणि थेट अधिकृत पोर्टलवरून अर्ज करा.</p>
                    </div>
                    <a href="/go/au-card" target="_blank" rel="noopener" class="read-btn">पात्रता तपासा व अर्ज करा ↗</a>
                </article>

                <article class="blog-card">
                    <div>
                        <span class="blog-tag">🧮 मोफत आर्थिक टूल्स</span>
                        <h2><a href="/emi-calculator/">कर्ज घेण्यापूर्वी मासिक हप्ता (EMI) आणि व्याज तपासा</a></h2>
                        <p>कोणत्याही कर्जाचा अर्ज करण्यापूर्वी तुमच्या बजेटनुसार मासिक हप्ता किती येईल हे आमच्या मोफत EMI कॅल्क्युलेटरवर तपासा.</p>
                    </div>
                    <a href="/emi-calculator/" class="read-btn">EMI कॅल्क्युलेटर उघडा →</a>
                </article>
            </div>

            <div class="cta-banner">
                <h2>वैयक्तिक कर्ज, विमा किंवा डिजिटल सेवेसाठी मदत हवी आहे?</h2>
                <p>आमच्या <b>niDar AI Assistant</b> शी बोला किंवा थेट WhatsApp वर संपर्क साधा.</p>
                <div class="cta-links">
                    <a href="https://t.me/niDar_Deals_Bot" target="_blank" rel="noopener" class="read-btn">🤖 Telegram AI सल्लागार</a>
                    <a href="https://wa.me/918956681474" target="_blank" rel="noopener" class="cta-secondary">💬 WhatsApp वर विचारा</a>
                </div>
            </div>
        </section>
    </main>

    <div id="site-footer"></div>
    <script src="/assets/js/common.js"></script>
</body>
</html>
"""

with open(os.path.join(blog_dir, "index.html"), "w", encoding="utf-8") as f:
    f.write(blog_index_html)
print("✅ blog/index.html तयार झाले.")

# 4. पहिला SEO लेख: blog/business-loan-guide/index.html
article_dir = os.path.join(blog_dir, "business-loan-guide")
os.makedirs(article_dir, exist_ok=True)

article_html = """<!DOCTYPE html>
<html lang="mr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" href="/assets/favicon/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/assets/favicon/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.json">

    <title>लघु उद्योजकांसाठी बिझनेस लोन संपूर्ण मार्गदर्शक: पात्रता व कागदपत्रे | niDar Blog</title>
    <link rel="canonical" href="https://nidartools.com/blog/business-loan-guide/">
    <meta name="description" content="बिझनेस लोनसाठी बँका कोणती पात्रता पाहतात? Udyam नोंदणी, GST, ITR, CIBIL स्कोर आणि आवश्यक कागदपत्रांची संपूर्ण मराठी माहिती.">
    <meta name="robots" content="index, follow">

    <link rel="stylesheet" href="/assets/css/common.css" data-nidar-common-css="true">
    <style>
        .nidar-blog-page {
            --nc-accent: #00b894;
            --nc-accent-dark: #006b58;
            --nc-accent-soft: rgba(0, 184, 148, 0.12);
            --nc-page-bg: #effcf8;
            --nc-surface-solid: #ffffff;
            --nc-text: #13221f;
            --nc-muted: #4a5d59;
            --nc-border: rgba(0, 120, 100, 0.16);
            --nc-shadow: 0 16px 42px rgba(0, 111, 91, 0.08);

            min-height: 100vh;
            padding: 32px 16px 70px;
            color: var(--nc-text);
            background: var(--nc-page-bg);
            line-height: 1.75;
        }
        html[data-theme="dark"] .nidar-blog-page {
            --nc-accent: #4ade80;
            --nc-accent-dark: #22c55e;
            --nc-accent-soft: rgba(74, 222, 128, 0.11);
            --nc-page-bg: #0b1118;
            --nc-surface-solid: #172235;
            --nc-text: #f1f5f9;
            --nc-muted: #cbd5e1;
            --nc-border: rgba(148, 163, 184, 0.2);
            --nc-shadow: 0 20px 50px rgba(0, 0, 0, 0.30);
        }
        html[data-theme="senior"] .nidar-blog-page {
            --nc-accent: #ffff00;
            --nc-accent-dark: #ffff00;
            --nc-accent-soft: rgba(255, 255, 0, 0.12);
            --nc-page-bg: #000000;
            --nc-surface-solid: #111111;
            --nc-text: #ffffff;
            --nc-muted: #ffffff;
            --nc-border: #ffffff;
            --nc-shadow: none;
        }
        html[data-theme="senior"] .nidar-blog-page .article-wrap,
        html[data-theme="senior"] .nidar-blog-page .info-box,
        html[data-theme="senior"] .nidar-blog-page .btn-outline {
            border-width: 2px;
        }

        .nidar-blog-page .article-wrap {
            max-width: 820px; margin: 0 auto; padding: 32px 26px;
            background: var(--nc-surface-solid); border: 1px solid var(--nc-border);
            border-radius: 22px; box-shadow: var(--nc-shadow);
        }
        .nidar-blog-page .breadcrumb { font-size: 0.9rem; color: var(--nc-muted); margin-bottom: 16px; }
        .nidar-blog-page .breadcrumb a { color: var(--nc-accent-dark); text-decoration: none; font-weight: 700; }
        .nidar-blog-page h1 { font-size: clamp(1.75rem, 4vw, 2.5rem); line-height: 1.25; margin: 0 0 16px; color: var(--nc-text); }
        .nidar-blog-page h2 { font-size: 1.4rem; margin: 30px 0 12px; color: var(--nc-accent-dark); }
        .nidar-blog-page ul { padding-left: 20px; }
        .nidar-blog-page li { margin-bottom: 10px; }
        .nidar-blog-page .info-box {
            padding: 20px; border-radius: 16px; background: var(--nc-accent-soft);
            border: 1px solid var(--nc-border); margin: 26px 0;
        }
        .nidar-blog-page .action-row { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 14px; }
        .nidar-blog-page .btn-primary {
            padding: 12px 20px; border-radius: 12px; font-weight: 800; text-decoration: none;
            background: linear-gradient(135deg, var(--nc-accent), var(--nc-accent-dark)); color: #ffffff;
        }
        html[data-theme="senior"] .nidar-blog-page .btn-primary { background: #ffff00; color: #000000; }
        .nidar-blog-page .btn-outline {
            padding: 12px 20px; border-radius: 12px; font-weight: 800; text-decoration: none;
            border: 1px solid var(--nc-border); color: var(--nc-text); background: var(--nc-surface-solid);
        }
    </style>
</head>
<body>
    <div id="site-header"></div>

    <main class="nidar-blog-page">
        <article class="article-wrap">
            <div class="breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/blog/">Finance Blog</a> &rsaquo; Business Loan Guide</div>

            <h1>लघु उद्योजकांसाठी बिझनेस लोन (Business Loan) संपूर्ण मार्गदर्शक: पात्रता, Udyam व कागदपत्रे</h1>
            <p>व्यवसाय वाढवण्यासाठी, नवीन माल भरण्यासाठी किंवा आधुनिक यंत्रसामग्री खरेदी करण्यासाठी अनेकदा खेळत्या भांडवलाची (Working Capital) गरज भासते. बँक किंवा NBFC कडून बिझनेस लोन घेण्यापूर्वी तुमची पात्रता आणि कागदपत्रे तयार असतील, तर कर्ज मंजूर होण्याची शक्यता खूप वाढते.</p>

            <h2>१. बँका बिझनेस लोन देताना कोणते निकष तपासतात?</h2>
            <ul>
                <li><strong>व्यवसायाचा कालावधी (Business Vintage):</strong> तुमचे दुकान किंवा व्यवसाय किमान १ ते ३ वर्षांपासून सातत्याने सुरू असणे आवश्यक असते.</li>
                <li><strong>बँक व्यवहार (Banking Turnover):</strong> तुमच्या चालू खात्यातील (Current Account) किंवा बचत खात्यातील मासिक उलाढाल नियमित असावी.</li>
                <li><strong>CIBIL स्कोर:</strong> तुमचा वैयक्तिक CIBIL स्कोर साधारणपणे ७०० किंवा त्यापेक्षा जास्त असल्यास कमी व्याजदरात कर्ज मिळणे सोपे जाते.</li>
            </ul>

            <h2>२. आवश्यक कागदपत्रांची यादी</h2>
            <ul>
                <li><strong>KYC कागदपत्रे:</strong> अर्जदाराचे आधार कार्ड, पॅन कार्ड आणि पासपोर्ट आकाराचा फोटो.</li>
                <li><strong>व्यवसायाचा पुरावा:</strong> Udyam (MSME) नोंदणी प्रमाणपत्र, Shop Act (गुमास्ता) लायसन्स किंवा GST प्रमाणपत्र.</li>
                <li><strong>आर्थिक पुरावे:</strong> मागील ६ ते १२ महिन्यांचे बँक स्टेटमेंट आणि उपलब्ध असल्यास मागील २ वर्षांचे ITR (Income Tax Return).</li>
            </ul>

            <div class="info-box">
                <strong>💡 महत्त्वाचा सल्ला:</strong> कर्ज घेण्यापूर्वी तुमच्या व्यवसायाच्या उत्पन्नानुसार मासिक हप्ता (EMI) परवडेल का ते नक्की तपासा.
                <div class="action-row">
                    <a href="/emi-calculator/" class="btn-primary">🧮 मोफत EMI कॅल्क्युलेटर वापरा</a>
                    <a href="https://t.me/niDar_Deals_Bot" target="_blank" rel="noopener" class="btn-outline">🤖 कर्ज पात्रता तपासा (Telegram AI)</a>
                </div>
            </div>

            <h2>३. दैनंदिन व्यवसाय खर्चासाठी क्रेडिट कार्डचा पर्याय</h2>
            <p>जर तुम्हाला लहान रकमेच्या खेळत्या भांडवलाची गरज असेल, तर क्रेडिट कार्डवरील ४५ ते ५० दिवसांचा बिनव्याजी कालावधी (Interest-Free Period) व्यावसायिकांसाठी खूप उपयुक्त ठरतो.</p>
            <div class="action-row">
                <a href="/go/au-card" target="_blank" rel="noopener" class="btn-primary">💳 AU Bank Credit Card पात्रता तपासा ↗</a>
                <a href="https://wa.me/918956681474" target="_blank" rel="noopener" class="btn-outline">💬 WhatsApp वर सल्ला घ्या</a>
            </div>
        </article>
    </main>

    <div id="site-footer"></div>
    <script src="/assets/js/common.js"></script>
</body>
</html>
"""

with open(os.path.join(article_dir, "index.html"), "w", encoding="utf-8") as f:
    f.write(article_html)
print("✅ blog/business-loan-guide/index.html तयार झाले.")

# 5. nidar_audit.py आणि nidar-healthcheck.sh मध्ये 'blog' ला SITE_PAGES / NON_TOOLS मध्ये नोंदवणे
audit_py = os.path.join(ROOT, "nidar_audit.py")
if os.path.exists(audit_py):
    txt = open(audit_py, encoding="utf-8").read()
    if '"blog"' not in txt and '"about",' in txt:
        txt = txt.replace('"about",', '"about","blog",', 1)
        open(audit_py, "w", encoding="utf-8").write(txt)
        print("✅ nidar_audit.py मध्ये 'blog' सुरक्षितपणे नोंदवले गेले.")

health_sh = os.path.join(ROOT, "nidar-healthcheck.sh")
if os.path.exists(health_sh):
    txt = open(health_sh, encoding="utf-8").read()
    if "about|blog|" not in txt and "about|contact|" in txt:
        txt = txt.replace("about|contact|", "about|blog|contact|", 1)
        open(health_sh, "w", encoding="utf-8").write(txt)
        print("✅ nidar-healthcheck.sh मध्ये 'blog' सुरक्षितपणे नोंदवले गेले.")

# 6. sitemap.xml अपडेट करणे
sitemap_path = os.path.join(ROOT, "sitemap.xml")
with open(sitemap_path, "r", encoding="utf-8") as f:
    sitemap_xml = f.read()

blog_urls = """  <!-- Finance Blog Pages -->
  <url><loc>https://nidartools.com/blog/</loc><priority>0.85</priority></url>
  <url><loc>https://nidartools.com/blog/business-loan-guide/</loc><priority>0.80</priority></url>
</urlset>"""

if "https://nidartools.com/blog/" not in sitemap_xml:
    sitemap_xml = sitemap_xml.replace("</urlset>", blog_urls)
    with open(sitemap_path, "w", encoding="utf-8") as f:
        f.write(sitemap_xml)
    print("✅ sitemap.xml मध्ये ब्लॉग पेजेस जोडले गेले.")
