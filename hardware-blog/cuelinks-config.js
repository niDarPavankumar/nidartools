/**
 * niDar Tools — Global Tech, Inventions & Hardware Blog Configuration
 * ====================================================================
 * एकाच मध्यवर्ती फाइलमधून खालील सर्व गोष्टी सहज अपडेट करा:
 * 1) नवीन तंत्रज्ञान / इनोव्हेशन / हार्डवेअर ब्लॉग लेख (articles)
 * 2) Cuelinks अ‍ॅफिलिएट स्टोअर व प्रॉडक्ट लिंक्स (cuelinksReady, stores, recommendations)
 * 3) कमेंट्स सेटिंग्ज — Giscus (GitHub Discussions) किंवा Moderated Email/WhatsApp फॉर्म
 * 4) मंजूर केलेल्या वाचकांच्या कमेंट्स (approvedComments)
 *
 * महत्त्वाचे:
 * - खरेदी बंधनकारक नाही; हा ब्लॉग संपूर्ण भारत व जगभरातील वाचकांच्या जागरूकतेसाठी आहे.
 * - कॅटेगरीनुसार Cuelinks लिंक्स तयार झाल्यावर `customUrl` मध्ये पेस्ट करा आणि `isPlaceholder: false` करा.
 * - लिंक क्लोकिंग किंवा अनोळखी शॉर्टनर्स वापरू नका — थेट Cuelinks लिंक्स वापरा.
 */

window.NIDAR_CUELINKS_CONFIG = {
    publisherId: "341351",
    defaultSubId: "nidar_tech_blog",
    cuelinksReady: false, // कॅटेगरीनुसार खऱ्या Link Kit लिंक्स टाकल्यावर true करा

    contact: {
        email: "nidarmarketingandservices@gmail.com",
        whatsappNumber: "918956681474",
        siteName: "niDar Tech & Hardware Blog"
    },

    disclosureShort: "#ad • #affiliatelink — या ब्लॉगचे मुख्य उद्दिष्ट तंत्रज्ञान जागरूकता आहे; खरेदी पूर्णपणे ऐच्छिक आहे. काही संदर्भ लिंक्स Cuelinks अ‍ॅफिलिएट आहेत ज्यावरून तुम्हाला कोणताही अतिरिक्त खर्च न येता वेबसाइटच्या विकासास मदत होऊ शकते.",

    /* कमेंट्स व्यवस्था (Comments):
     * Giscus सुरू करण्यासाठी GitHub रिपोमध्ये Discussions Enable करा,
     * giscus.app वरून repoId व categoryId घ्या आणि खालील enabled: true करा.
     * तोपर्यंत वाचकांना सुरक्षित Moderated Comment Form (Email / WhatsApp) दिसेल.
     */
    comments: {
        giscus: {
            enabled: false,
            repo: "niDarPavankumar/nidartools",
            repoId: "",
            category: "General",
            categoryId: "",
            mapping: "pathname",
            theme: "light",
            lang: "en"
        }
    },

    /* रिव्ह्यू करून मंजूर केलेल्या कमेंट्स येथे जोडा (slug नुसार) — बनावट कमेंट्स टाकू नका */
    approvedComments: {
        // उदाहरण:
        // "new-tech-inventions-awareness-guide": [
        //     { author: "नाव", location: "शहर/देश", date: "2027-01-05", text: "वाचकाचा खरा अभिप्राय..." }
        // ]
    },

    /* सर्व 6 Cuelinks कॅम्पेन स्टोअर्स (अंदाजे कमिशन दर — डॅशबोर्डनुसार बदलू शकतात) */
    stores: {
        boat: {
            name: "boAt",
            badge: "केबल्स / चार्जर्स",
            commissionNote: "~7.2% (अंदाजे)",
            baseUrl: "https://linksredirect.com/?cid=341351&source=linkkit&url=https%3A%2F%2Fwww.boat-lifestyle.com%2F",
            isPlaceholder: true
        },
        croma: {
            name: "Croma",
            badge: "लॅपटॉप / कॅमेरा / अ‍ॅक्सेसरीज",
            commissionNote: "~4.05% (अंदाजे)",
            baseUrl: "https://linksredirect.com/?cid=341351&source=linkkit&url=https%3A%2F%2Fwww.croma.com%2F",
            isPlaceholder: true
        },
        amazon: {
            name: "Amazon India",
            badge: "सर्व इलेक्ट्रॉनिक्स",
            commissionNote: "~3.8% (अंदाजे)",
            baseUrl: "https://linksredirect.com/?cid=341351&source=linkkit&url=https%3A%2F%2Fwww.amazon.in%2F",
            isPlaceholder: true
        },
        flipkart: {
            name: "Flipkart",
            badge: "बजेट व सेल ऑफर्स",
            commissionNote: "कॅटेगरीनुसार 12% पर्यंत (अंदाजे)",
            baseUrl: "https://linksredirect.com/?cid=341351&source=linkkit&url=https%3A%2F%2Fwww.flipkart.com%2F",
            isPlaceholder: true
        },
        reliance: {
            name: "Reliance Digital",
            badge: "लॅपटॉप / कॅमेरा",
            commissionNote: "~2.84% (अंदाजे)",
            baseUrl: "https://linksredirect.com/?cid=341351&source=linkkit&url=https%3A%2F%2Fwww.reliancedigital.in%2F",
            isPlaceholder: true
        },
        dell: {
            name: "Dell India",
            badge: "ऑफिस / स्टुडंट लॅपटॉप व कीबोर्ड",
            commissionNote: "~2.7% (अंदाजे)",
            baseUrl: "https://linksredirect.com/?cid=341351&source=linkkit&url=https%3A%2F%2Fwww.dell.com%2Fen-in",
            isPlaceholder: true
        }
    },

    /* कॅटेगरी फिल्टर टॅब्स */
    categories: [
        { id: "all", label: "सर्व लेख (All)" },
        { id: "inventions", label: "🚀 नवीन तंत्रज्ञान व शोध" },
        { id: "laptop", label: "💻 लॅपटॉप" },
        { id: "power-cable", label: "🔌 USB-C व चार्जर" },
        { id: "keyboard-mouse", label: "⌨️ कीबोर्ड व माऊस" },
        { id: "camera-cctv", label: "📷 कॅमेरा व CCTV" },
        { id: "storage-ram", label: "⚡ SSD व RAM" },
        { id: "ups-surge", label: "🛡️ UPS व सर्ज प्रोटेक्टर" }
    ],

    /* हब पेजवरील लेखांची यादी — नवीन लेख जोडताना येथे किंवा `scripts/new_blog_post.py` वापरून 1 ऑब्जेक्ट जोडा */
    articles: [
        {
            slug: "new-tech-inventions-awareness-guide",
            url: "/hardware-blog/new-tech-inventions-awareness-guide/",
            category: "inventions",
            tag: "🚀 नवीन तंत्रज्ञान व शोध",
            budget: "ज्ञान व जागरूकता • Global",
            title: "नवीन तंत्रज्ञान व शोध (2026–27): AI, क्लीन एनर्जी, सुरक्षित चार्जिंग व भारतातील डिजिटल संधी",
            summary: "GaN पॉवर, ऑन-डिव्हाइस AI, राइट-टू-रिपेअर, UPI/डिजिटल सुरक्षा आणि जागतिक स्तरावरील नवे शोध सोप्या भाषेत (Marathi + English Summary). खरेदी नव्हे तर जागरूकतेसाठी विशेष लेख.",
            keywords: "new technology invention innovation शोध नवीन तंत्रज्ञान ai gan clean energy solar repair right to repair india global awareness future tech",
            readTime: "6 मिनिटे वाचन",
            criteria: ["Awareness First", "MR + EN Summary", "Global Topic"]
        },
        {
            slug: "best-budget-laptop-guide",
            url: "/hardware-blog/best-budget-laptop-guide/",
            category: "laptop",
            tag: "💻 लॅपटॉप गाईड",
            budget: "₹35,000 – ₹55,000",
            title: "अभ्यास, ऑफिस, Tally आणि कोडिंगसाठी सर्वोत्तम बजेट लॅपटॉप कसा निवडावा?",
            summary: "8GB/16GB RAM, NVMe SSD, IPS स्क्रीन, वॉरंटी आणि ₹35,000 ते ₹55,000 बजेटमध्ये विश्वसनीय लॅपटॉप निवडीचा 4-टप्प्यांचा मराठी गाईड.",
            keywords: "laptop लॅपटॉप budget coding tally office student dell hp lenovo asus acer i3 i5 ryzen 5 512gb ssd emi",
            readTime: "7 मिनिटे वाचन",
            criteria: ["4.0★+", "1 Yr Warranty", "SSD + 8/16GB RAM"]
        },
        {
            slug: "usb-c-cable-fast-charger-guide",
            url: "/hardware-blog/usb-c-cable-fast-charger-guide/",
            category: "power-cable",
            tag: "🔌 USB-C व GaN चार्जर",
            budget: "₹250 – ₹1,800",
            title: "USB-C केबल आणि GaN / PD फास्ट चार्जर खरेदी गाईड (BIS सर्टिफिकेशनसह)",
            summary: "तुमचा फोन, लॅपटॉप आणि बॅटरी सुरक्षित ठेवण्यासाठी BIS प्रमाणित चार्जर, योग्य Wattage, Braided केबल आणि डेटा-ट्रान्सफर स्पीड कसे ओळखावेत?",
            keywords: "usb c type-c cable fast charger gan pd 20w 33w 65w bis boat anker spigen portronics ugreen केबल चार्जर",
            readTime: "6 मिनिटे वाचन",
            criteria: ["4.0★+", "BIS Certified", "6–12 Months Warranty"]
        },
        {
            slug: "keyboard-mouse-buying-guide",
            url: "/hardware-blog/keyboard-mouse-buying-guide/",
            category: "keyboard-mouse",
            tag: "⌨️ कीबोर्ड व माऊस",
            budget: "₹500 – ₹2,500",
            title: "कीबोर्ड आणि माऊस खरेदी मार्गदर्शक: Wired vs Wireless, DPI आणि Ergonomics",
            summary: "टायपिंग, Excel, Tally, फोटो एडिटिंग आणि ऑफिस कामासाठी मनगटावर ताण न येणारे टिकाऊ कीबोर्ड-माऊस कॉम्बो कसे निवडावेत?",
            keywords: "keyboard mouse कीबोर्ड माऊस wireless wired combo dpi ergonomics logitech dell hp lenovo zebronics portronics",
            readTime: "6 मिनिटे वाचन",
            criteria: ["4.0★+", "Ergonomic Fit", "1 Yr Warranty"]
        },
        {
            slug: "camera-webcam-cctv-guide",
            url: "/hardware-blog/camera-webcam-cctv-guide/",
            category: "camera-cctv",
            tag: "📷 कॅमेरा, वेबकॅम व CCTV",
            budget: "₹1,200 – ₹45,000+",
            title: "कॅमेरा, HD वेबकॅम आणि CCTV सिक्युरिटी कॅमेरा संपूर्ण खरेदी गाईड",
            summary: "ऑनलाइन मीटिंग्ज, YouTube, डॉक्युमेंट फोटो किंवा घर/दुकान सुरक्षेसाठी 1080p वेबकॅम, Wi-Fi CCTV आणि बजेट कॅमेऱ्यांमधील फरक समजून घ्या.",
            keywords: "camera webcam cctv कॅमेरा वेबकॅम सीसीटीव्ही security 1080p 2k night vision logitech tp-link tapo cp plus ezviz canon sony",
            readTime: "7 मिनिटे वाचन",
            criteria: ["4.0★+", "Full HD / Night Vision", "1 Yr+ Warranty"]
        },
        {
            slug: "ssd-ram-upgrade-guide",
            url: "/hardware-blog/ssd-ram-upgrade-guide/",
            category: "storage-ram",
            tag: "⚡ SSD व RAM अपग्रेड",
            budget: "₹1,500 – ₹6,500",
            title: "जुना कॉम्प्युटर किंवा लॅपटॉप 5 पट फास्ट करा: SSD आणि RAM अपग्रेड गाईड",
            summary: "नवीन लॅपटॉप घेण्यापूर्वी ₹1,500 ते ₹6,500 मध्ये SATA/NVMe SSD आणि DDR4/DDR5 RAM अपग्रेड करून जुन्या सिस्टीमला नवीन वेग कसा द्यावा?",
            keywords: "ssd ram upgrade अपग्रेड nvme sata ddr4 ddr5 crucial samsung wd kingston slow laptop pc desktop fast जुना कॉम्प्युटर",
            readTime: "6 मिनिटे वाचन",
            criteria: ["4.0★+", "3–5 Yr Warranty", "Genuine Brand"]
        },
        {
            slug: "surge-protector-ups-guide",
            url: "/hardware-blog/surge-protector-ups-guide/",
            category: "ups-surge",
            tag: "🛡️ UPS व सर्ज प्रोटेक्टर",
            budget: "₹450 – ₹5,500",
            title: "सर्ज प्रोटेक्टर (Spike Guard) आणि UPS बॅकअप गाईड: वीज गेली तरी डेटा सुरक्षित",
            summary: "पावसाळ्यातील व्होल्टेज फ्लक्चुएशन, वीज जाणे आणि पॉवर सर्जपासून डेस्कटॉप, लॅपटॉप, राउटर आणि CCTV चे रक्षण कसे करावे?",
            keywords: "ups surge protector spike guard सर्ज प्रोटेक्टर यूपीएस वीज बॅकअप apc microtek cyberpower belkin honeywell gm power strip",
            readTime: "6 मिनिटे वाचन",
            criteria: ["4.0★+", "BIS / Surge Rating", "1–2 Yr Warranty"]
        }
    ],

    /* पर्यायी संदर्भ लिंक्स (Cuelinks Link Kit मधून तयार झाल्यावर customUrl येथे टाका) */
    recommendations: {
        "best-budget-laptop-guide": [
            {
                title: "Dell Inspiron / Vostro ऑफिस व स्टुडंट लॅपटॉप",
                spec: "Core i3/i5 किंवा Ryzen 5 • 8/16GB RAM • 512GB NVMe SSD • 1 Yr Onsite",
                priceRange: "₹36,000 – ₹52,000",
                rating: "4.2★+ अपेक्षित",
                badge: "विश्वसनीय ब्रँड",
                storeKey: "dell",
                subId: "hw_laptop_dell",
                customUrl: ""
            },
            {
                title: "बजेट कोडिंग व Tally लॅपटॉप (HP / Lenovo / Asus)",
                spec: "15.6\" FHD IPS • 16GB RAM / अपग्रेडेबल • Windows 11 + MS Office",
                priceRange: "₹38,000 – ₹54,000",
                rating: "4.1★+ अपेक्षित",
                badge: "बेस्ट व्हॅल्यू",
                storeKey: "croma",
                subId: "hw_laptop_croma",
                customUrl: ""
            },
            {
                title: "ऑनलाइन सेलमधील स्टुडंट लॅपटॉप्स (बँक/EMI ऑफर)",
                spec: "Core i5 / Ryzen 5 • 512GB SSD • किमान 4.0★+ रिव्ह्यूज",
                priceRange: "₹35,000 – ₹55,000",
                rating: "4.0★+ अपेक्षित",
                badge: "सेल ऑफर्स",
                storeKey: "flipkart",
                subId: "hw_laptop_flipkart",
                customUrl: ""
            },
            {
                title: "Reliance Digital लॅपटॉप व एक्सचेंज डील",
                spec: "FHD डिस्प्ले • जलद SSD • 1 वर्ष अधिकृत वॉरंटी",
                priceRange: "₹36,000 – ₹55,000",
                rating: "4.1★+ अपेक्षित",
                badge: "स्टोअर सपोर्ट",
                storeKey: "reliance",
                subId: "hw_laptop_reliance",
                customUrl: ""
            }
        ],
        "usb-c-cable-fast-charger-guide": [
            {
                title: "boAt BIS प्रमाणित फास्ट चार्जर व Braided USB-C केबल",
                spec: "20W–65W PD • Nylon Braided • 1–2 वर्ष वॉरंटी",
                priceRange: "₹299 – ₹1,499",
                rating: "4.1★+ अपेक्षित",
                badge: "सर्वोत्तम बजेट",
                storeKey: "boat",
                subId: "hw_charger_boat",
                customUrl: ""
            },
            {
                title: "GaN / PD 33W–65W मल्टी-पोर्ट चार्जर (BIS)",
                spec: "USB-C + USB-A • ओव्हर-व्होल्टेज प्रोटेक्शन • फोन व लॅपटॉपसाठी",
                priceRange: "₹899 – ₹1,800",
                rating: "4.2★+ अपेक्षित",
                badge: "GaN टेक्नॉलॉजी",
                storeKey: "amazon",
                subId: "hw_charger_amazon",
                customUrl: ""
            },
            {
                title: "60W / 100W E-Marker Braided USB-C केबल",
                spec: "PD फास्ट चार्जिंग + 480Mbps डेटा • मजबूत कॉनेक्टर",
                priceRange: "₹250 – ₹799",
                rating: "4.2★+ अपेक्षित",
                badge: "टिकाऊ केबल",
                storeKey: "croma",
                subId: "hw_cable_croma",
                customUrl: ""
            },
            {
                title: "कॅम्पेन ऑफर्समधील ब्रँडेड चार्जर कॉम्बो",
                spec: "BIS मार्क तपासा • किमान 6–12 महिने वॉरंटी",
                priceRange: "₹349 – ₹1,699",
                rating: "4.0★+ अपेक्षित",
                badge: "कॉम्बो डील",
                storeKey: "flipkart",
                subId: "hw_charger_flipkart",
                customUrl: ""
            }
        ],
        "keyboard-mouse-buying-guide": [
            {
                title: "Dell KM3322W / Wired ऑफिस कीबोर्ड-माऊस कॉम्बो",
                spec: "Spill-resistant • 1000 DPI माऊस • 1–3 वर्ष वॉरंटी",
                priceRange: "₹699 – ₹1,699",
                rating: "4.3★+ अपेक्षित",
                badge: "ऑफिस फेव्हरेट",
                storeKey: "dell",
                subId: "hw_kb_dell",
                customUrl: ""
            },
            {
                title: "Logitech / HP सायलेंट वायरलेस कीबोर्ड-माऊस",
                spec: "2.4GHz USB डोंगल किंवा Bluetooth • Ergonomic डिझाइन",
                priceRange: "₹1,199 – ₹2,499",
                rating: "4.2★+ अपेक्षित",
                badge: "आरामदायी टायपिंग",
                storeKey: "amazon",
                subId: "hw_kb_amazon",
                customUrl: ""
            },
            {
                title: "बजेट Wired कीबोर्ड व 1600+ DPI माऊस",
                spec: "Tally/Excel साठी Numpad सह • तात्काळ Plug & Play",
                priceRange: "₹500 – ₹1,100",
                rating: "4.0★+ अपेक्षित",
                badge: "बजेट कॉम्बो",
                storeKey: "flipkart",
                subId: "hw_kb_flipkart",
                customUrl: ""
            },
            {
                title: "Croma अ‍ॅक्सेसरीज विभागात कीबोर्ड व माऊस",
                spec: "वायरलेस/वायर्ड पर्याय • ब्रँडेड वॉरंटी सपोर्ट",
                priceRange: "₹599 – ₹2,499",
                rating: "4.1★+ अपेक्षित",
                badge: "विश्वसनीय स्टोअर",
                storeKey: "croma",
                subId: "hw_kb_croma",
                customUrl: ""
            }
        ],
        "camera-webcam-cctv-guide": [
            {
                title: "1080p Full HD वेबकॅम (मीटिंग व क्लासेससाठी)",
                spec: "Dual Mic • Auto Light Correction • Privacy Shutter",
                priceRange: "₹1,200 – ₹4,500",
                rating: "4.2★+ अपेक्षित",
                badge: "ऑनलाइन मीटिंग",
                storeKey: "amazon",
                subId: "hw_webcam_amazon",
                customUrl: ""
            },
            {
                title: "Wi-Fi स्मार्ट CCTV कॅमेरा (घर व दुकानासाठी)",
                spec: "1080p/2K • 360° Pan-Tilt • Night Vision • 2-Way Audio",
                priceRange: "₹1,699 – ₹3,999",
                rating: "4.3★+ अपेक्षित",
                badge: "सुरक्षा विशेष",
                storeKey: "flipkart",
                subId: "hw_cctv_flipkart",
                customUrl: ""
            },
            {
                title: "क्रिएटर व YouTube बजेट कॅमेरा (Mirrorless / DSLR)",
                spec: "Full HD/4K व्हिडिओ • Mic Input • एक्सचेंज व EMI उपलब्ध",
                priceRange: "₹28,000 – ₹45,000+",
                rating: "4.4★+ अपेक्षित",
                badge: "प्रो क्रिएटर",
                storeKey: "croma",
                subId: "hw_camera_croma",
                customUrl: ""
            },
            {
                title: "Reliance Digital कॅमेरा व CCTV कलेक्शन",
                spec: "अधिकृत ब्रँड वॉरंटी • EMI पर्यायांची सुविधा",
                priceRange: "₹1,500 – ₹45,000+",
                rating: "4.1★+ अपेक्षित",
                badge: "ऑथराइज्ड डीलर",
                storeKey: "reliance",
                subId: "hw_camera_reliance",
                customUrl: ""
            }
        ],
        "ssd-ram-upgrade-guide": [
            {
                title: "256GB / 512GB / 1TB SATA व NVMe SSD",
                spec: "500MB/s–3500MB/s+ वेग • 3–5 वर्ष ब्रँड वॉरंटी",
                priceRange: "₹1,600 – ₹5,500",
                rating: "4.3★+ अपेक्षित",
                badge: "5× जास्त वेग",
                storeKey: "amazon",
                subId: "hw_ssd_amazon",
                customUrl: ""
            },
            {
                title: "DDR4 / DDR5 लॅपटॉप व डेस्कटॉप RAM स्टिक",
                spec: "8GB किंवा 16GB • 2666/3200MHz+ • ओरिजिनल वॉरंटी",
                priceRange: "₹1,500 – ₹4,200",
                rating: "4.3★+ अपेक्षित",
                badge: "स्मूथ मल्टीटास्किंग",
                storeKey: "flipkart",
                subId: "hw_ram_flipkart",
                customUrl: ""
            },
            {
                title: "Croma SSD / स्टोरेज व अपग्रेड अ‍ॅक्सेसरीज",
                spec: "External व Internal SSD • 100% जेन्युइन स्टोअर",
                priceRange: "₹1,800 – ₹6,500",
                rating: "4.2★+ अपेक्षित",
                badge: "जेन्युइन प्रॉडक्ट",
                storeKey: "croma",
                subId: "hw_ssd_croma",
                customUrl: ""
            },
            {
                title: "Reliance Digital कॉम्प्युटर स्टोरेज पर्याय",
                spec: "SATA/NVMe SSD आणि USB-C एन्क्लोजर",
                priceRange: "₹1,700 – ₹6,500",
                rating: "4.1★+ अपेक्षित",
                badge: "स्टोअर वॉरंटी",
                storeKey: "reliance",
                subId: "hw_ssd_reliance",
                customUrl: ""
            }
        ],
        "surge-protector-ups-guide": [
            {
                title: "6-सॉकेट BIS सर्ज प्रोटेक्टर (Spike Guard)",
                spec: "Heavy-duty कॉपर वायर • Master/Individual Switch • ओव्हरलोड प्रोटेक्शन",
                priceRange: "₹450 – ₹1,499",
                rating: "4.2★+ अपेक्षित",
                badge: "अत्यावश्यक सुरक्षा",
                storeKey: "amazon",
                subId: "hw_surge_amazon",
                customUrl: ""
            },
            {
                title: "600VA / 1100VA डेस्कटॉप UPS बॅकअप",
                spec: "AVR व्होल्टेज रेग्युलेटर • 15–30 मिनिटे सुरक्षित बॅकअप • 2 वर्ष वॉरंटी",
                priceRange: "₹2,400 – ₹5,500",
                rating: "4.2★+ अपेक्षित",
                badge: "डेटा सेव्हर",
                storeKey: "flipkart",
                subId: "hw_ups_flipkart",
                customUrl: ""
            },
            {
                title: "Croma UPS, Power Strip व पॉवर अ‍ॅक्सेसरीज",
                spec: "PC, राउटर आणि CCTV बॅकअपसाठी विश्वसनीय पर्याय",
                priceRange: "₹599 – ₹5,500",
                rating: "4.1★+ अपेक्षित",
                badge: "ऑथेंटिक स्टोअर",
                storeKey: "croma",
                subId: "hw_ups_croma",
                customUrl: ""
            },
            {
                title: "Reliance Digital सर्ज प्रोटेक्टर व बॅकअप",
                spec: "BIS प्रमाणित पॉवर स्ट्रिप्स • ब्रँडेड वॉरंटी",
                priceRange: "₹499 – ₹5,200",
                rating: "4.1★+ अपेक्षित",
                badge: "व्होल्टेज सेफ्टी",
                storeKey: "reliance",
                subId: "hw_ups_reliance",
                customUrl: ""
            }
        ]
    }
};
