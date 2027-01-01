/**
 * niDar Tools — Global Tech, Inventions & Hardware Blog Script
 * Safe DOM rendering (no untrusted innerHTML), optional direct Cuelinks links
 * (rel="noopener noreferrer nofollow sponsored"), Marathi+English search,
 * category tabs, localStorage checklist, WhatsApp sharing, Comments
 * (Giscus OR instant moderated Email/WhatsApp form), and Write-for-Us builder.
 */
(function () {
    "use strict";

    var cfg = window.NIDAR_CUELINKS_CONFIG || {};
    var contact = cfg.contact || {};
    var OWNER_EMAIL = contact.email || "nidarmarketingandservices@gmail.com";
    var OWNER_WA = contact.whatsappNumber || "918956681474";

    function safeHttpsUrl(rawUrl) {
        if (!rawUrl || typeof rawUrl !== "string") {
            return "";
        }
        try {
            var u = new URL(rawUrl, window.location.origin);
            if (u.protocol === "https:") {
                return u.toString();
            }
        } catch (err) {
            return "";
        }
        return "";
    }

    function appendSubId(rawUrl, subId) {
        var clean = safeHttpsUrl(rawUrl);
        if (!clean) {
            return "";
        }
        try {
            var u = new URL(clean);
            if (
                subId &&
                u.hostname.toLowerCase().indexOf("linksredirect.com") !== -1 &&
                !u.searchParams.get("subid")
            ) {
                u.searchParams.set("subid", subId);
            }
            return u.toString();
        } catch (err) {
            return clean;
        }
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) {
            node.className = className;
        }
        if (typeof text === "string") {
            node.textContent = text;
        }
        return node;
    }

    function getCurrentSlug() {
        var parts = window.location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
        if (parts.length >= 2 && parts[0] === "hardware-blog") {
            return parts[1];
        }
        return "";
    }

    /* ----------------------------------------------------------
     * 1. Hub Page: Search, Category Tabs, Article Cards & Stores
     * ---------------------------------------------------------- */
    function initHub() {
        var grid = document.getElementById("hwArticleGrid");
        var tabsWrap = document.getElementById("hwCategoryTabs");
        var searchInput = document.getElementById("hwSearchInput");
        var resultMeta = document.getElementById("hwResultMeta");
        var storesGrid = document.getElementById("hwStoresGrid");

        if (!grid) {
            return;
        }

        var articles = Array.isArray(cfg.articles) ? cfg.articles : [];
        var categories = Array.isArray(cfg.categories) ? cfg.categories : [];
        var activeCat = "all";

        function renderTabs() {
            if (!tabsWrap) {
                return;
            }
            tabsWrap.textContent = "";
            categories.forEach(function (cat) {
                var btn = el("button", "hw-tab" + (cat.id === activeCat ? " is-active" : ""), cat.label);
                btn.type = "button";
                btn.setAttribute("data-cat", cat.id);
                btn.setAttribute("aria-pressed", cat.id === activeCat ? "true" : "false");
                btn.addEventListener("click", function () {
                    activeCat = cat.id;
                    renderTabs();
                    renderArticles();
                });
                tabsWrap.appendChild(btn);
            });
        }

        function renderArticles() {
            var q = (searchInput ? searchInput.value : "").trim().toLowerCase();
            var filtered = articles.filter(function (item) {
                var catMatch = activeCat === "all" || item.category === activeCat;
                if (!catMatch) {
                    return false;
                }
                if (!q) {
                    return true;
                }
                var haystack = [
                    item.title,
                    item.summary,
                    item.tag,
                    item.budget,
                    item.keywords
                ].join(" ").toLowerCase();
                return haystack.indexOf(q) !== -1;
            });

            grid.textContent = "";

            if (resultMeta) {
                resultMeta.textContent = "दाखवत आहोत: " + filtered.length + " / " + articles.length + " लेख व गाईड्स";
            }

            if (filtered.length === 0) {
                var empty = el("div", "hw-empty");
                empty.appendChild(el("strong", "", "कोणताही लेख सापडला नाही."));
                empty.appendChild(el("p", "", "दुसरे मराठी किंवा इंग्रजी शब्द वापरून शोधा (उदा. AI, invention, शोध, laptop, charger, SSD, UPS, कॅमेरा)."));
                grid.appendChild(empty);
                return;
            }

            filtered.forEach(function (item) {
                var card = el("article", "hw-card");
                var body = el("div");

                var top = el("div", "hw-card-top");
                top.appendChild(el("span", "hw-tag", item.tag));
                top.appendChild(el("span", "hw-budget", item.budget));
                body.appendChild(top);

                var h2 = el("h2");
                var titleLink = el("a", "", item.title);
                titleLink.href = item.url;
                h2.appendChild(titleLink);
                body.appendChild(h2);

                body.appendChild(el("p", "", item.summary));

                if (Array.isArray(item.criteria) && item.criteria.length > 0) {
                    var chips = el("div", "hw-mini-chips");
                    item.criteria.forEach(function (c) {
                        chips.appendChild(el("span", "hw-mini-chip", "✓ " + c));
                    });
                    body.appendChild(chips);
                }

                card.appendChild(body);

                var ctaLabel = item.category === "inventions"
                    ? "संपूर्ण तंत्रज्ञान व शोध लेख वाचा →"
                    : "संपूर्ण 4-टप्पा गाईड वाचा →";
                var cta = el("a", "hw-btn", ctaLabel);
                cta.href = item.url;
                card.appendChild(cta);

                grid.appendChild(card);
            });
        }

        function renderStores() {
            if (!storesGrid || !cfg.stores) {
                return;
            }
            storesGrid.textContent = "";
            Object.keys(cfg.stores).forEach(function (key) {
                var store = cfg.stores[key];
                var url = appendSubId(store.baseUrl, (cfg.defaultSubId || "nidar_tech_blog") + "_store_" + key);
                var a = el("a", "hw-store-card");
                a.href = url || "#";
                a.target = "_blank";
                a.rel = "noopener noreferrer nofollow sponsored";

                a.appendChild(el("span", "hw-store-name", store.name));
                a.appendChild(el("span", "hw-store-badge", store.badge));
                var hint = cfg.cuelinksReady
                    ? "अधिकृत स्टोअर तपासा (#ad) ↗"
                    : "पर्यायी संदर्भ स्टोअर (#ad) ↗";
                a.appendChild(el("span", "hw-store-link-hint", hint));
                storesGrid.appendChild(a);
            });
        }

        renderTabs();
        renderArticles();
        renderStores();

        if (searchInput) {
            searchInput.addEventListener("input", renderArticles);
        }
    }

    /* ----------------------------------------------------------
     * 2. Article Page: Optional Cuelinks Reference Buy Buttons
     * ---------------------------------------------------------- */
    function initRecommendations() {
        var wraps = document.querySelectorAll("[data-hw-reco-slug]");
        wraps.forEach(function (wrap) {
            var slug = wrap.getAttribute("data-hw-reco-slug");
            var list = (cfg.recommendations && cfg.recommendations[slug]) || [];
            if (!list.length) {
                return;
            }
            wrap.textContent = "";
            list.forEach(function (item) {
                var store = (cfg.stores && cfg.stores[item.storeKey]) || null;
                var storeName = store ? store.name : "Store";
                var rawLink = (item.customUrl && item.customUrl.trim()) || (store ? store.baseUrl : "");
                var finalUrl = appendSubId(rawLink, item.subId || cfg.defaultSubId || "nidar_tech_blog");

                var box = el("div", "hw-reco-item");
                var topInfo = el("div");

                var head = el("div", "hw-reco-item-head");
                head.appendChild(el("span", "hw-reco-badge", item.badge || "संदर्भ"));
                head.appendChild(el("span", "hw-ad-tag", "#ad • पर्यायी"));
                topInfo.appendChild(head);

                topInfo.appendChild(el("h3", "", item.title));
                topInfo.appendChild(el("p", "hw-reco-spec", item.spec));

                var priceRow = el("div", "hw-reco-price-row");
                priceRow.appendChild(el("span", "", "अंदाजे बजेट: " + item.priceRange));
                priceRow.appendChild(el("span", "hw-reco-rating", "★ " + item.rating));
                topInfo.appendChild(priceRow);

                box.appendChild(topInfo);

                var btnWrap = el("div");
                if (finalUrl) {
                    var label = cfg.cuelinksReady
                        ? storeName + " वर किंमत व रिव्ह्यू तपासा ↗"
                        : storeName + " वर माहिती पहा (पर्यायी) ↗";
                    var btn = el("a", "hw-btn", label);
                    btn.href = finalUrl;
                    btn.target = "_blank";
                    btn.rel = "noopener noreferrer nofollow sponsored";
                    btnWrap.appendChild(btn);
                }
                btnWrap.appendChild(el("span", "hw-store-note", "खरेदी पूर्णपणे ऐच्छिक • 4.0★+ व वॉरंटी तपासा (#affiliatelink)"));
                box.appendChild(btnWrap);

                wrap.appendChild(box);
            });
        });
    }

    /* ----------------------------------------------------------
     * 3. Interactive Checklist (with localStorage persistence)
     * ---------------------------------------------------------- */
    function initChecklists() {
        var containers = document.querySelectorAll("[data-hw-checklist]");
        containers.forEach(function (box) {
            var key = "nidar_hw_check_" + box.getAttribute("data-hw-checklist");
            var checkboxes = box.querySelectorAll("input[type='checkbox']");
            var bar = box.querySelector(".hw-checklist-bar");
            var status = box.querySelector(".hw-checklist-status");
            var resetBtn = box.querySelector(".hw-reset-btn");

            var saved = {};
            try {
                saved = JSON.parse(localStorage.getItem(key) || "{}") || {};
            } catch (err) {
                saved = {};
            }

            function updateProgress() {
                var total = checkboxes.length;
                var done = 0;
                var state = {};
                checkboxes.forEach(function (cb, idx) {
                    var label = cb.closest(".hw-check-label");
                    if (cb.checked) {
                        done += 1;
                        state[idx] = true;
                        if (label) {
                            label.classList.add("is-checked");
                        }
                    } else if (label) {
                        label.classList.remove("is-checked");
                    }
                });
                var pct = total > 0 ? Math.round((done / total) * 100) : 0;
                if (bar) {
                    bar.style.width = pct + "%";
                }
                if (status) {
                    status.textContent = done + " / " + total + " मुद्दे तपासले (" + pct + "%)";
                }
                try {
                    localStorage.setItem(key, JSON.stringify(state));
                } catch (err) {
                    /* ignore storage errors in private mode */
                }
            }

            checkboxes.forEach(function (cb, idx) {
                if (saved[idx]) {
                    cb.checked = true;
                }
                cb.addEventListener("change", updateProgress);
            });

            if (resetBtn) {
                resetBtn.addEventListener("click", function () {
                    checkboxes.forEach(function (cb) {
                        cb.checked = false;
                    });
                    updateProgress();
                });
            }

            updateProgress();
        });
    }

    /* ----------------------------------------------------------
     * 4. WhatsApp Share Button
     * ---------------------------------------------------------- */
    function initShareButtons() {
        var btns = document.querySelectorAll("[data-hw-whatsapp-share]");
        btns.forEach(function (btn) {
            var shareTitle = btn.getAttribute("data-share-title") || document.title;
            var canonical = document.querySelector('link[rel="canonical"]');
            var shareUrl = canonical ? canonical.href : window.location.href;
            var msg = shareTitle + "\n\nniDar Tech & Hardware Blog (जागरूकतेसाठी संपूर्ण मराठी/जागतिक लेख):\n" + shareUrl;
            btn.href = "https://wa.me/?text=" + encodeURIComponent(msg);
            btn.target = "_blank";
            btn.rel = "noopener noreferrer";
        });
    }

    /* ----------------------------------------------------------
     * 5. Auto Comments & Contributor Box on Every Blog Article
     *    - Supports live Giscus (GitHub Discussions) when enabled
     *    - Otherwise renders Approved Comments + instant moderated
     *      Email / WhatsApp comment submission form ($0, zero spam)
     * ---------------------------------------------------------- */
    function initArticleComments() {
        var articleWrap = document.querySelector("article.hw-article-wrap");
        if (!articleWrap) {
            return;
        }
        var slug = getCurrentSlug();
        if (!slug || slug === "write-for-us") {
            return;
        }
        if (document.getElementById("hwCommentsSection")) {
            return;
        }

        var sec = el("section", "hw-comments-card");
        sec.id = "hwCommentsSection";
        sec.setAttribute("aria-label", "Comments and discussion");

        sec.appendChild(el("h2", "", "💬 टिप्पणी व चर्चा करा (Comments & Questions)"));
        sec.appendChild(el("p", "hw-comments-sub", "हा लेख उपयोगी वाटला का? तुमचा अनुभव, प्रश्न किंवा नवीन तंत्रज्ञानाची माहिती मराठी/इंग्रजीमध्ये येथे पाठवा. स्पॅम टाळण्यासाठी सर्व कमेंट्स तपासून प्रसिद्ध केल्या जातात."));

        var giscusCfg = cfg.comments && cfg.comments.giscus;
        if (giscusCfg && giscusCfg.enabled && giscusCfg.repo && giscusCfg.repoId && giscusCfg.categoryId) {
            var gWrap = el("div", "hw-giscus-wrap");
            var script = document.createElement("script");
            script.src = "https://giscus.app/client.js";
            script.setAttribute("data-repo", giscusCfg.repo);
            script.setAttribute("data-repo-id", giscusCfg.repoId);
            script.setAttribute("data-category", giscusCfg.category || "General");
            script.setAttribute("data-category-id", giscusCfg.categoryId);
            script.setAttribute("data-mapping", giscusCfg.mapping || "pathname");
            script.setAttribute("data-strict", "0");
            script.setAttribute("data-reactions-enabled", "1");
            script.setAttribute("data-emit-metadata", "0");
            script.setAttribute("data-input-position", "top");
            script.setAttribute("data-theme", giscusCfg.theme || "light");
            script.setAttribute("data-lang", giscusCfg.lang || "en");
            script.setAttribute("crossorigin", "anonymous");
            script.async = true;
            gWrap.appendChild(script);
            sec.appendChild(gWrap);
        } else {
            /* Show approved comments from central config */
            var approved = (cfg.approvedComments && cfg.approvedComments[slug]) || [];
            if (approved.length > 0) {
                var list = el("div", "hw-comment-list");
                approved.forEach(function (c) {
                    var item = el("div", "hw-comment-item");
                    var meta = el("div", "hw-comment-meta");
                    meta.appendChild(el("strong", "", c.author || "Reader"));
                    if (c.location) {
                        meta.appendChild(el("span", "", "• " + c.location));
                    }
                    if (c.date) {
                        meta.appendChild(el("span", "", "• " + c.date));
                    }
                    item.appendChild(meta);
                    item.appendChild(el("p", "", c.text || ""));
                    list.appendChild(item);
                });
                sec.appendChild(list);
            }

            /* Instant moderated submission form */
            var form = el("form", "hw-comment-form");
            form.setAttribute("novalidate", "novalidate");

            var row = el("div", "hw-form-grid");
            var fName = el("div", "hw-field");
            var lName = el("label", "", "तुमचे नाव (Name) *");
            lName.setAttribute("for", "hwCommentName");
            var iName = el("input");
            iName.id = "hwCommentName";
            iName.type = "text";
            iName.placeholder = "उदा. Rahul / प्रिया";
            fName.appendChild(lName);
            fName.appendChild(iName);

            var fLoc = el("div", "hw-field");
            var lLoc = el("label", "", "शहर / देश (ऐच्छिक)");
            lLoc.setAttribute("for", "hwCommentLoc");
            var iLoc = el("input");
            iLoc.id = "hwCommentLoc";
            iLoc.type = "text";
            iLoc.placeholder = "उदा. Pune, India";
            fLoc.appendChild(lLoc);
            fLoc.appendChild(iLoc);

            row.appendChild(fName);
            row.appendChild(fLoc);
            form.appendChild(row);

            var fMsg = el("div", "hw-field");
            var lMsg = el("label", "", "तुमची कमेंट / प्रश्न / अनुभव *");
            lMsg.setAttribute("for", "hwCommentBody");
            var tMsg = el("textarea");
            tMsg.id = "hwCommentBody";
            tMsg.rows = 3;
            tMsg.placeholder = "मराठी किंवा English मध्ये तुमचा प्रश्न किंवा अनुभव लिहा...";
            fMsg.appendChild(lMsg);
            fMsg.appendChild(tMsg);
            form.appendChild(fMsg);

            var actions = el("div", "hw-form-actions");
            var btnWa = el("button", "hw-btn hw-btn-whatsapp", "💬 WhatsApp वर कमेंट पाठवा");
            btnWa.type = "button";
            var btnMail = el("button", "hw-btn hw-btn-secondary", "✉️ Email वर कमेंट पाठवा");
            btnMail.type = "button";
            actions.appendChild(btnWa);
            actions.appendChild(btnMail);
            form.appendChild(actions);

            var status = el("div");
            status.style.display = "none";
            form.appendChild(status);

            function buildCommentText() {
                var name = iName.value.trim();
                var loc = iLoc.value.trim() || "Unspecified";
                var body = tMsg.value.trim();
                if (!name || body.length < 5) {
                    status.style.display = "block";
                    status.className = "hw-status-msg is-err";
                    status.textContent = "कृपया तुमचे नाव आणि किमान 5 अक्षरांची कमेंट लिहा.";
                    return null;
                }
                status.style.display = "block";
                status.className = "hw-status-msg is-ok";
                status.textContent = "कमेंट तयार आहे! पाठवण्यासाठी उघडलेल्या विंडोमधून सबमिट करा. मंजुरीनंतर ती येथे प्रसिद्ध केली जाईल.";
                var canonical = document.querySelector('link[rel="canonical"]');
                var url = canonical ? canonical.href : window.location.href;
                return (
                    "New Comment for niDar Tech Blog\n" +
                    "Article: " + document.title + "\n" +
                    "URL: " + url + "\n" +
                    "Name: " + name + "\n" +
                    "Location: " + loc + "\n" +
                    "Comment:\n" + body
                );
            }

            btnWa.addEventListener("click", function () {
                var text = buildCommentText();
                if (text) {
                    window.open("https://wa.me/" + OWNER_WA + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
                }
            });

            btnMail.addEventListener("click", function () {
                var text = buildCommentText();
                if (text) {
                    var subject = "Blog Comment: " + slug;
                    window.location.href = "mailto:" + OWNER_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
                }
            });

            sec.appendChild(form);
        }

        /* Invite experts to contribute */
        var contrib = el("div", "hw-contrib-box");
        var cText = el("div");
        cText.appendChild(el("strong", "", "✍️ तुम्ही या विषयात जाणकार आहात का? "));
        cText.appendChild(document.createTextNode("नवीन तंत्रज्ञान किंवा शोधाबद्दल तुमचा लेख पाठवून जगभरातील वाचकांना जागरूक करण्यात मदत करा."));
        var cBtn = el("a", "hw-btn hw-btn-secondary", "लेख पाठवा (Write for Us) →");
        cBtn.href = "/hardware-blog/write-for-us/";
        cBtn.style.width = "auto";
        contrib.appendChild(cText);
        contrib.appendChild(cBtn);
        sec.appendChild(contrib);

        var footerNav = articleWrap.querySelector(".hw-footer-nav");
        if (footerNav) {
            articleWrap.insertBefore(sec, footerNav);
        } else {
            articleWrap.appendChild(sec);
        }
    }

    /* ----------------------------------------------------------
     * 6. Write for Us — Contributor Submission Builder
     * ---------------------------------------------------------- */
    function initContributorForm() {
        var form = document.getElementById("hwContributorForm");
        if (!form) {
            return;
        }
        var preview = document.getElementById("hwDraftPreview");
        var status = document.getElementById("hwContribStatus");
        var btnCopy = document.getElementById("hwContribCopy");
        var btnEmail = document.getElementById("hwContribEmail");
        var btnWa = document.getElementById("hwContribWa");

        function buildDraft() {
            var name = document.getElementById("cName").value.trim();
            var expertise = document.getElementById("cExpertise").value.trim();
            var location = document.getElementById("cLocation").value.trim();
            var email = document.getElementById("cEmail").value.trim();
            var lang = document.getElementById("cLang").value;
            var cat = document.getElementById("cCategory").value;
            var title = document.getElementById("cTitle").value.trim();
            var body = document.getElementById("cBody").value.trim();
            var refs = document.getElementById("cRefs").value.trim();
            var original = document.getElementById("cOriginal").checked;

            if (!name || !title || body.length < 40) {
                status.style.display = "block";
                status.className = "hw-status-msg is-err";
                status.textContent = "कृपया नाव, लेखाचे शीर्षक आणि किमान 40 अक्षरांचा मूळ लेख/सारांश लिहा.";
                return null;
            }
            if (!original) {
                status.style.display = "block";
                status.className = "hw-status-msg is-err";
                status.textContent = "कृपया हा लेख मूळ (Original) असल्याची पुष्टी करण्यासाठी चेकबॉक्स टिक करा.";
                return null;
            }

            var draft = [
                "=== niDar Tech & Hardware Blog — Guest Article Submission ===",
                "Author: " + name,
                "Expertise / Role: " + (expertise || "Community Contributor"),
                "Location: " + (location || "India / Global"),
                "Contact Email: " + (email || "Not provided"),
                "Language: " + lang,
                "Category: " + cat,
                "Title: " + title,
                "",
                "--- Article Draft ---",
                body,
                "",
                "--- References / Official Sources ---",
                refs || "None provided",
                "",
                "Originality confirmed: Yes"
            ].join("\n");

            preview.style.display = "block";
            preview.textContent = draft;
            status.style.display = "block";
            status.className = "hw-status-msg is-ok";
            status.textContent = "तुमच्या लेखाचा ड्राफ्ट तयार आहे! आता तो Email, WhatsApp वर पाठवा किंवा कॉपी करा.";
            return { title: title, draft: draft };
        }

        if (btnCopy) {
            btnCopy.addEventListener("click", function () {
                var data = buildDraft();
                if (!data) {
                    return;
                }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(data.draft).then(function () {
                        status.textContent = "ड्राफ्ट क्लिपबोर्डवर कॉपी झाला! तो ईमेल किंवा WhatsApp वर पेस्ट करून पाठवू शकता.";
                    }).catch(function () {
                        status.textContent = "कृपया खालील बॉक्समधून ड्राफ्ट मॅन्युअली कॉपी करा.";
                    });
                }
            });
        }

        if (btnEmail) {
            btnEmail.addEventListener("click", function () {
                var data = buildDraft();
                if (!data) {
                    return;
                }
                var subj = "Guest Article Submission: " + data.title;
                window.location.href = "mailto:" + OWNER_EMAIL + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(data.draft);
            });
        }

        if (btnWa) {
            btnWa.addEventListener("click", function () {
                var data = buildDraft();
                if (!data) {
                    return;
                }
                var shortWa = data.draft.length > 3200
                    ? data.draft.slice(0, 3200) + "\n\n... (पूर्ण लेख Email वर पाठवावा)"
                    : data.draft;
                window.open("https://wa.me/" + OWNER_WA + "?text=" + encodeURIComponent(shortWa), "_blank", "noopener,noreferrer");
            });
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        initHub();
        initRecommendations();
        initChecklists();
        initShareButtons();
        initArticleComments();
        initContributorForm();
    });
})();
