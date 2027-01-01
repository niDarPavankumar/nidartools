# niDar Tech & Hardware Blog — सोपी अपडेट गाईड (मराठी)

हा ब्लॉग संपूर्ण भारत व जगभरातील वाचकांसाठी **नवीन तंत्रज्ञान, शोध (Inventions), जागरूकता आणि हार्डवेअर मार्गदर्शनासाठी** तयार केला आहे. खरेदी पूर्णपणे ऐच्छिक आहे.

---

## १. नवीन तंत्रज्ञान किंवा शोधाचा (Invention) लेख कसा जोडायचा?

1. Termux / Terminal मध्ये खालील कमांड चालवा:

       python3 scripts/new_blog_post.py --slug "sodium-ion-battery-guide" --title "सोडियम-आयन बॅटरी म्हणजे काय?" --desc "सुरक्षित व स्वस्त भविष्यातील बॅटरी तंत्रज्ञानाची सोपी माहिती." --category inventions --author "लेखकाचे नाव"

2. तयार झालेली `hardware-blog/<slug>/index.html` फाइल उघडून तुमचा पूर्ण लेख भरा.
3. कमांडने दिलेला JSON ऑब्जेक्ट `hardware-blog/cuelinks-config.js` मधील `articles: [` यादीत पेस्ट करा.
4. SEO आणि sitemap अपडेट करण्यासाठी चालवा:

       python3 scripts/sync_site.py
       python3 scripts/audit_site.py

(पाहुण्या लेखकाने `/hardware-blog/write-for-us/` वरून पाठवलेला लेख तपासून तुम्ही याच पद्धतीने `--author "त्यांचे नाव"` देऊन प्रसिद्ध करू शकता!)

---

## २. कॅटेगरीनुसार Cuelinks लिंक्स तयार झाल्यावर काय करायचे?

सध्या सर्व ६ स्टोअर्स (boAt, Croma, Amazon India, Flipkart, Reliance Digital, Dell India) `hardware-blog/cuelinks-config.js` मध्ये placeholder स्वरूपात आहेत:

1. Cuelinks Dashboard → **Link Kit / Deeplink Generator** मधून प्रत्येक कॅटेगरी किंवा प्रॉडक्टसाठी खरी लिंक तयार करा.
2. `hardware-blog/cuelinks-config.js` मध्ये `recommendations` खाली संबंधित प्रॉडक्टच्या `customUrl: ""` मध्ये ती खरी लिंक पेस्ट करा.
3. `stores` मधील त्या स्टोअरचे `isPlaceholder: false` करा.
4. सगळ्या लिंक्स तयार झाल्यावर वरचे `cuelinksReady: false` बदलून **`cuelinksReady: true`** करा.

सर्व पेजेसवर आपोआप `rel="noopener noreferrer nofollow sponsored"` आणि `#ad` डिस्क्लोजर चालूच राहील!

---

## ३. कमेंट्स (Comments) कसे व्यवस्थापित करायचे?

### पर्याय A — आता लगेच चालू असलेला (Zero-Setup, Zero-Spam)
प्रत्येक लेखाखाली सुरक्षित **Comment Form** आपोआप दिसतो. वाचक Email किंवा WhatsApp वरून कमेंट पाठवू शकतात. तुम्ही ती तपासून `hardware-blog/cuelinks-config.js` मधील `approvedComments` मध्ये जोडू शकता:

    approvedComments: {
        "new-tech-inventions-awareness-guide": [
            { author: "नाव", location: "Pune, India", date: "2027-01-05", text: "उपयुक्त माहिती!" }
        ]
    }

### पर्याय B — लाइव्ह ग्लोबल कमेंट्स (Giscus — $0, GitHub Discussions)
जेव्हा तुम्हाला **रिअल-टाइम स्वयंचलित कमेंट्स** हव्या असतील तेव्हा:
1. GitHub वर `niDarPavankumar/nidartools` → **Settings → Features → Discussions** चालू करा.
2. `https://giscus.app` वर जाऊन `niDarPavankumar/nidartools` निवडा व मिळालेले `repoId` आणि `categoryId` कॉपी करा.
3. `hardware-blog/cuelinks-config.js` मध्ये:
   - `comments.giscus.enabled: true`
   - `repoId` आणि `categoryId` पेस्ट करा.
4. `_headers` मध्ये `https://giscus.app` आधीपासूनच allow केलेले आहे!
