/**
 * niDar Tools — Hardware Blog Interactive Script
 * Safe DOM rendering (no untrusted innerHTML), direct Cuelinks links only
 * (rel="noopener noreferrer nofollow sponsored"), Marathi+English search,
 * category filter tabs, localStorage checklist, and WhatsApp sharing.
 */
(function () {
    "use strict";

    var cfg = window.NIDAR_CUELINKS_CONFIG || {};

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
                resultMeta.textContent = "दाखवत आहोत: " + filtered.length + " / " + articles.length + " हार्डवेअर गाईड्स";
            }

            if (filtered.length === 0) {
                var empty = el("div", "hw-empty");
                empty.appendChild(el("strong", "", "कोणताही गाईड सापडला नाही."));
                empty.appendChild(el("p", "", "दुसरे मराठी किंवा इंग्रजी शब्द वापरून शोधा (उदा. laptop, charger, SSD, UPS, कॅमेरा)."));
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

                var cta = el("a", "hw-btn", "संपूर्ण 4-टप्पा गाईड वाचा →");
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
                var url = appendSubId(store.baseUrl, (cfg.defaultSubId || "nidar_hw_blog") + "_store_" + key);
                var a = el("a", "hw-store-card");
                a.href = url || "#";
                a.target = "_blank";
                a.rel = "noopener noreferrer nofollow sponsored";

                a.appendChild(el("span", "hw-store-name", store.name));
                a.appendChild(el("span", "hw-store-badge", store.badge));
                a.appendChild(el("span", "hw-store-link-hint", "अधिकृत स्टोअर तपासा (#ad) ↗"));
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
     * 2. Article Page: Cuelinks Buy Buttons from Central Config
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
                var finalUrl = appendSubId(rawLink, item.subId || cfg.defaultSubId || "nidar_hw_blog");

                var box = el("div", "hw-reco-item");
                var topInfo = el("div");

                var head = el("div", "hw-reco-item-head");
                head.appendChild(el("span", "hw-reco-badge", item.badge || "शिफारस"));
                head.appendChild(el("span", "hw-ad-tag", "#ad"));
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
                    var btn = el("a", "hw-btn", storeName + " वर किंमत व रिव्ह्यू तपासा ↗");
                    btn.href = finalUrl;
                    btn.target = "_blank";
                    btn.rel = "noopener noreferrer nofollow sponsored";
                    btnWrap.appendChild(btn);
                }
                btnWrap.appendChild(el("span", "hw-store-note", "4.0★+ रेटिंग व वॉरंटी तपासूनच खरेदी करा (#affiliatelink)"));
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
            var msg = shareTitle + "\n\nसंपूर्ण मराठी खरेदी मार्गदर्शक (चेकलिस्ट आणि तुलना तक्त्यासह):\n" + shareUrl;
            btn.href = "https://wa.me/?text=" + encodeURIComponent(msg);
            btn.target = "_blank";
            btn.rel = "noopener noreferrer";
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initHub();
        initRecommendations();
        initChecklists();
        initShareButtons();
    });
})();
