(function () {

    const base = '/';

    function loadComponent(id, file, callback) {
        const element = document.getElementById(id);

        if (!element) return;

        fetch(base + file)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load ' + file);
                }

                return response.text();
            })
            .then(html => {
                element.innerHTML = html;

                if (typeof callback === 'function') {
                    callback(element);
                }
            })
            .catch(error => {
                console.error(error);
            });
    }

    function loadCommonCSS() {
        if (document.querySelector('link[data-nidar-common-css], link[href*="common.min.css"], link[href*="common.css"]')) {
            return;
        }

        const link = document.createElement('link');

        link.rel = 'stylesheet';
        link.href = '/assets/css/common.min.css?v=20261226';
        link.dataset.nidarCommonCss = 'true';

        document.head.appendChild(link);
    }

    /* ---------- Trustpilot ---------- */

    function loadTrustpilot() {

        if (window.Trustpilot) {
            initializeTrustpilotWidgets();
            return;
        }

        if (document.querySelector('script[data-nidar-trustpilot]')) {
            return;
        }

        const script = document.createElement('script');

        script.type = 'text/javascript';
        script.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
        script.async = true;
        script.dataset.nidarTrustpilot = 'true';

        script.onload = function () {
            initializeTrustpilotWidgets();
        };

        document.head.appendChild(script);
    }

    function initializeTrustpilotWidgets() {

        if (!window.Trustpilot) return;

        document.querySelectorAll('.trustpilot-widget').forEach(function (element) {

            if (element.dataset.trustpilotInitialized === 'true') {
                return;
            }

            window.Trustpilot.loadFromElement(element, true);
            element.dataset.trustpilotInitialized = 'true';

        });
    }

    /* ---------- Theme System (Single Clean Light Theme) ---------- */

    function initTheme() {
        document.documentElement.setAttribute('data-theme', 'light');
        document.documentElement.classList.remove('dark', 'dark-mode', 'senior-theme');
        if (document.body) {
            document.body.classList.remove('dark', 'dark-mode', 'senior-theme');
        }
        try {
            localStorage.setItem('nidar_theme', 'light');
            localStorage.setItem('theme', 'light');
        } catch (e) {}

        if (!document.getElementById('nidar-force-light-theme')) {
            const st = document.createElement('style');
            st.id = 'nidar-force-light-theme';
            st.textContent = `
                html, body {
                    background: linear-gradient(180deg, #e6f7f1 0%, #f4fbf8 38%, #f8fafc 100%) !important;
                    color: #0f172a !important;
                }
                main h1, .tool-hero h1, .hero h1, .pro-hero h1, .page-header h1, .container > h1,
                main h2, .section-heading h2, .how-section h2,
                main > p, .tool-hero p, .hero p, .pro-hero p, .section-heading p, .subtitle, .tool-subtitle {
                    color: #0f172a !important;
                }
                .workspace-card, .tool-card, .calculator-card, .card, .box,
                .step-card, .feature-card, .info-card, .result-card, .stat-card,
                .seo-guide-card, .guide-card, .content-card {
                    background: #ffffff !important;
                    color: #0f172a !important;
                    border: 1px solid #d1fae5 !important;
                    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05) !important;
                }
                .workspace-card h2, .workspace-card h3, .workspace-card h4,
                .workspace-card p, .workspace-card span, .workspace-card label, .workspace-card strong,
                .tool-card h2, .tool-card h3, .tool-card p, .tool-card label, .tool-card span,
                .calculator-card h2, .calculator-card h3, .calculator-card p, .calculator-card label, .calculator-card span,
                .step-card h3, .step-card h4, .step-card p, .step-card span,
                .feature-card h3, .feature-card h4, .feature-card p, .feature-card span,
                .info-card h3, .info-card h4, .info-card p, .info-card span,
                .result-card h2, .result-card h3, .result-card p, .result-card span, .result-card strong,
                .stat-card h3, .stat-card p, .stat-card span,
                .seo-guide-card h2, .seo-guide-card h3, .seo-guide-card p, .seo-guide-card li {
                    color: #0f172a !important;
                }
                input:not([type="range"]):not([type="color"]):not([type="checkbox"]):not([type="radio"]),
                select, textarea {
                    background: #ffffff !important;
                    color: #0f172a !important;
                    border: 1px solid #cbd5e1 !important;
                }
                button.secondary-btn, button.btn-secondary, button.reset-btn, button.clear-btn,
                .btn-outline, .btn-light, a.btn-secondary {
                    background: #f1f5f9 !important;
                    color: #0f172a !important;
                    border: 1px solid #cbd5e1 !important;
                }
                button.primary-btn, button.btn-primary, button.select-btn, button.download-btn,
                button.calculate-btn, button.generate-btn, button.convert-btn, .btn-success {
                    color: #ffffff !important;
                }
            `;
            document.head.appendChild(st);
        }
    }

    /* ---------- Mobile Menu ---------- */

    function initMobileMenu() {

        const menuButton =
            document.getElementById('nidarMenuToggle');

        const nav =
            document.getElementById('nidarNav');

        if (!menuButton || !nav) return;

        menuButton.addEventListener('click', function () {

            const isOpen =
                nav.classList.toggle('is-open');

            menuButton.setAttribute(
                'aria-expanded',
                String(isOpen)
            );

            menuButton.setAttribute(
                'aria-label',
                isOpen
                    ? 'Close navigation menu'
                    : 'Open navigation menu'
            );
        });

        nav.querySelectorAll('a').forEach(function (link) {

            link.addEventListener('click', function () {

                nav.classList.remove('is-open');

                menuButton.setAttribute(
                    'aria-expanded',
                    'false'
                );
            });
        });
    }

    /* ---------- Tool Search ---------- */

    function initSearch() {

        const searchButton =
            document.getElementById('nidarSearchBtn');

        const searchPanel =
            document.getElementById('nidarSearchPanel');

        const searchInput =
            document.getElementById('nidarSearchInput');

        const results =
            document.getElementById('nidarSearchResults');

        if (
            !searchButton ||
            !searchPanel ||
            !searchInput ||
            !results
        ) {
            return;
        }

        const tools = [
            ["Compound Interest & FIRE", "/compound-interest-calculator/"],
            ["SIP Return Calculator", "/sip-calculator/"],
            ["Advanced Mortgage Calculator", "/mortgage-calculator/"],
            ["Pro Word Counter", "/pro-word-counter/"],
            ["Pro Word to PDF", "/pro-word-to-pdf/"],
            ["Unit Converter", "/unit-converter/"],

['Pro PDF Editor', '/pro-pdf-editor/'],
            ['Pro Image Watermark', '/image-watermark/'],
            ['Image Resizer', '/image-resizer/'],
            ['Image Compressor', '/image-compressor/'],
            ['Image Converter', '/image-converter/'],
            ['Background Remover', '/background-remover/'],
            ['Icon/Favicon Tools', '/icon-kit-generator/'],
            ['Image to PDF', '/image-to-pdf/'],
            ['Word to PDF', '/word-to-pdf/'],
            ['PDF to Word', '/pdf-to-word/'],
            ['PDF Merger & Splitter', '/pdf-merger-splitter/'],
            ['QR Generator', '/qr-generator/'],
            ['Word Counter', '/word-counter/'],
            ['Age Calculator', '/age-calculator/'],
            ['Percentage Calculator', '/percentage-calculator/'],
            ['EMI Calculator', '/emi-calculator/'],
            ['GST Calculator', '/gst-calculator/'],
            ['Construction Cost Estimator', '/construction-cost-estimator/'],
            ['JSON Formatter', '/json-formatter/'],
            ['Base64 Encoder/Decoder', '/base64-encoder-decoder/'],
            ['Password Generator', '/password-generator/'],
            ['ATS Resume Checker', '/ats-checker/'],
            ['NamoCrux – AI Name Generator', '/namocrux/']
        ];

        function showResults(query) {

            results.innerHTML = '';

            const text = query.trim().toLowerCase();

            if (!text) {
                return;
            }

            const matches = tools.filter(function (tool) {

                return tool[0]
                    .toLowerCase()
                    .includes(text);
            });

            if (matches.length === 0) {

                results.innerHTML =
                    '<div class="nidar-search-empty">No tools found.</div>';

                return;
            }

            matches.forEach(function (tool) {

                const link =
                    document.createElement('a');

                link.href = tool[1];
                link.textContent = tool[0];
                link.className = 'nidar-search-result';

                results.appendChild(link);
            });
        }

        searchButton.addEventListener('click', function () {

            const isHidden =
                searchPanel.hasAttribute('hidden');

            if (isHidden) {

                searchPanel.removeAttribute('hidden');

                setTimeout(function () {
                    searchInput.focus();
                }, 50);

            } else {

                searchPanel.setAttribute('hidden', '');

                searchInput.value = '';
                results.innerHTML = '';
            }
        });

        searchInput.addEventListener(
            'input',
            function () {
                showResults(searchInput.value);
            }
        );

        searchInput.addEventListener(
            'keydown',
            function (event) {

                if (event.key === 'Escape') {

                    searchPanel.setAttribute(
                        'hidden',
                        ''
                    );

                    searchInput.value = '';
                    results.innerHTML = '';
                }
            }
        );
    }

    /* ---------- Scroll To Top ---------- */

    function createScrollTopButton() {

        if (document.querySelector('.nidar-scroll-top')) {
            return;
        }

        const button =
            document.createElement('button');

        button.className = 'nidar-scroll-top';
        button.type = 'button';

        button.setAttribute(
            'aria-label',
            'Scroll to top'
        );

        button.title = 'Back to top';
        button.innerHTML = '↑';

        document.body.appendChild(button);

        window.addEventListener(
            'scroll',
            function () {

                if (window.scrollY > 300) {
                    button.classList.add('is-visible');
                } else {
                    button.classList.remove('is-visible');
                }

            },
            { passive: true }
        );

        button.addEventListener(
            'click',
            function () {

                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });

            }
        );
    }

    /* ---------- Start Common System ---------- */

    document.addEventListener(
        'DOMContentLoaded',
        function () {

            loadCommonCSS();

            loadComponent(
                'site-header',
                'header',
                function () {

                    initTheme();
                    initMobileMenu();
                    initSearch();

                }
            );

            loadComponent(
                'site-footer',
                'footer',
                function () {
                    setTimeout(loadTrustpilot, 3500);
                }
            );

            createScrollTopButton();
        }
    );

})();

// --- SMART HASH FILTERING ---
function applyHashFilter() {
    let hash = window.location.hash.toLowerCase();
    if (hash) {
        let target = hash.substring(1); 
        let mapping = {
            "image": "image",
            "pdf": "pdf",
            "calculators": "calculator",
            "calculator": "calculator",
            "text": "text",
            "developer": "developer",
            "ai": "ai"
        };
        let keyword = mapping[target] || target;
        
        let buttons = document.querySelectorAll('.nidar-filter-btn'); 
        if (buttons.length === 0) {
            // जर क्लासने सापडले नाही, तर सर्व बटणे तपासा
            buttons = document.querySelectorAll('button');
        }
        
        for(let btn of buttons) {
            if(btn.innerText.toLowerCase().includes(keyword)) {
                btn.click(); // क्लिक करा
                
                // स्मूथ स्क्रोल
                setTimeout(() => {
                    const toolsSection = document.querySelector('.nidar-tools-grid') || document.querySelector('.hero').nextElementSibling;
                    if(toolsSection) {
                        toolsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        window.scrollBy(0, -100); // हेडरसाठी थोडी जागा सोडा
                    }
                }, 200);
                break;
            }
        }
    }
}

// पेज लोड झाल्यावर रन करा
document.addEventListener("DOMContentLoaded", applyHashFilter);

// जेव्हा URL मधील हॅश (उदा. #pdf) बदलेल तेव्हाही रन करा!
window.addEventListener("hashchange", applyHashFilter);
