/**
 * niDar Tools — Interactive Kinetic Homepage Script
 * Powers:
 * 1) Live search (Ctrl+K / Escape) + empty state
 * 2) Category filter with smooth animated sliding pill indicator
 * 3) Pointer-tracking frosted spotlight + subtle 3D micro-tilt on desktop cards
 * 4) Subtle mouse parallax on floating hero satellites
 * 5) Scroll-reveal choreography (IntersectionObserver)
 * Respects prefers-reduced-motion automatically.
 */
(function () {
    "use strict";

    var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var hasFinePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    document.addEventListener("DOMContentLoaded", function () {
        var searchInput = document.getElementById("homeToolSearch");
        var filtersWrap = document.querySelector(".nidar-tool-filters");
        var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".nidar-filter-btn"));
        var grid = document.querySelector(".nidar-tools-grid");
        var toolCards = Array.prototype.slice.call(document.querySelectorAll(".nidar-tool-card, .featured-tool"));
        var activeFilter = "all";

        /* -------------------------------------------------------
         * 1. Animated Sliding Pill Indicator on Category Filters
         * ------------------------------------------------------- */
        var indicator = null;
        if (filtersWrap && filterButtons.length) {
            indicator = document.createElement("span");
            indicator.className = "hs-tab-indicator";
            indicator.setAttribute("aria-hidden", "true");
            filtersWrap.insertBefore(indicator, filtersWrap.firstChild);
            filtersWrap.classList.add("has-indicator");
        }

        function moveIndicator(activeBtn) {
            if (!indicator || !activeBtn || !filtersWrap) {
                return;
            }
            var left = activeBtn.offsetLeft - 6;
            var top = activeBtn.offsetTop - 6;
            var width = activeBtn.offsetWidth;
            var height = activeBtn.offsetHeight;
            indicator.style.opacity = "1";
            indicator.style.width = width + "px";
            indicator.style.height = height + "px";
            indicator.style.transform = "translate3d(" + left + "px, " + top + "px, 0)";
        }

        var initialActive = filtersWrap ? filtersWrap.querySelector(".nidar-filter-btn.active") : null;
        if (initialActive) {
            window.requestAnimationFrame(function () {
                moveIndicator(initialActive);
            });
            window.addEventListener("resize", function () {
                var current = filtersWrap.querySelector(".nidar-filter-btn.active");
                moveIndicator(current);
            });
        }

        /* -------------------------------------------------------
         * 2. Search + Category Filtering with Staggered Reveal
         * ------------------------------------------------------- */
        var emptyState = null;

        function ensureEmptyState() {
            if (!emptyState && grid) {
                emptyState = document.createElement("div");
                emptyState.className = "hs-empty-state";
                emptyState.hidden = true;
                var strong = document.createElement("strong");
                strong.textContent = "No matching tools found.";
                var p = document.createElement("p");
                p.textContent = "Try another keyword like PDF, Image, EMI, SEO, Exam, or JSON.";
                emptyState.appendChild(strong);
                emptyState.appendChild(p);
                grid.appendChild(emptyState);
            }
            return emptyState;
        }

        function updateTools(animateMatches) {
            var query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : "";
            var shownGridCount = 0;
            var stagger = 0;

            toolCards.forEach(function (card) {
                var category = card.getAttribute("data-category") || "";
                var searchableText = card.textContent.toLocaleLowerCase();
                var matchesCategory = activeFilter === "all" || category === activeFilter;
                var matchesQuery = !query || searchableText.includes(query);
                var shouldShow = matchesCategory && matchesQuery;
                var wasHidden = card.hidden;
                card.hidden = !shouldShow;

                if (shouldShow && card.classList.contains("nidar-tool-card")) {
                    shownGridCount += 1;
                }

                if (!shouldShow) {
                    card.classList.remove("nt-filter-enter");
                    card.style.animationDelay = "";
                } else if (animateMatches && wasHidden && !prefersReduced) {
                    card.classList.remove("nt-filter-enter");
                    void card.offsetWidth;
                    card.style.animationDelay = Math.min(stagger * 28, 220) + "ms";
                    card.classList.add("nt-filter-enter");
                    stagger += 1;
                    window.setTimeout(function () {
                        card.classList.remove("nt-filter-enter");
                        card.style.animationDelay = "";
                    }, 680);
                }
            });

            var empty = ensureEmptyState();
            if (empty) {
                empty.hidden = shownGridCount > 0 || !query;
            }
        }

        filterButtons.forEach(function (button) {
            button.addEventListener("click", function () {
                activeFilter = button.getAttribute("data-filter") || "all";
                filterButtons.forEach(function (candidate) {
                    var isActive = candidate === button;
                    candidate.classList.toggle("active", isActive);
                    candidate.setAttribute("aria-pressed", String(isActive));
                });
                moveIndicator(button);
                updateTools(true);
            });
        });

        if (searchInput) {
            searchInput.addEventListener("input", function () {
                updateTools(false);
            });
            document.addEventListener("keydown", function (event) {
                if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                    event.preventDefault();
                    searchInput.focus();
                    searchInput.select();
                }
                if (event.key === "Escape" && document.activeElement === searchInput) {
                    searchInput.value = "";
                    updateTools(false);
                    searchInput.blur();
                }
            });
        }

        /* -------------------------------------------------------
         * 3. Pointer-Tracking Glass Spotlight + Gentle 3D Micro-Tilt
         * ------------------------------------------------------- */
        if (hasFinePointer && !prefersReduced) {
            toolCards.forEach(function (card) {
                card.addEventListener("pointermove", function (e) {
                    var rect = card.getBoundingClientRect();
                    var x = e.clientX - rect.left;
                    var y = e.clientY - rect.top;
                    card.style.setProperty("--mx", x.toFixed(1) + "px");
                    card.style.setProperty("--my", y.toFixed(1) + "px");

                    var px = (x / rect.width) - 0.5;
                    var py = (y / rect.height) - 0.5;
                    var maxTilt = card.classList.contains("featured-tool") ? 4.5 : 5.5;
                    card.style.transform =
                        "perspective(900px) translateY(-6px) rotateX(" +
                        (-py * maxTilt).toFixed(2) + "deg) rotateY(" +
                        (px * maxTilt).toFixed(2) + "deg)";
                });

                card.addEventListener("pointerleave", function () {
                    card.style.transform = "";
                });
            });

            /* Subtle parallax on floating hero satellites */
            var hero = document.querySelector(".hs-hero");
            var sats = Array.prototype.slice.call(document.querySelectorAll(".hs-sat"));
            if (hero && sats.length) {
                hero.addEventListener("pointermove", function (e) {
                    var rect = hero.getBoundingClientRect();
                    var dx = (e.clientX - rect.left) / rect.width - 0.5;
                    var dy = (e.clientY - rect.top) / rect.height - 0.5;
                    sats.forEach(function (sat, idx) {
                        var depth = (idx % 2 === 0 ? 16 : 24);
                        sat.style.marginLeft = (dx * depth).toFixed(1) + "px";
                        sat.style.marginTop = (dy * depth * 0.7).toFixed(1) + "px";
                    });
                });
            }
        }

        /* -------------------------------------------------------
         * 4. Smooth Scroll-Reveal Choreography
         * ------------------------------------------------------- */
        var revealNodes = Array.prototype.slice.call(document.querySelectorAll(".hs-reveal"));
        if ("IntersectionObserver" in window && !prefersReduced && revealNodes.length) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

            revealNodes.forEach(function (node) {
                io.observe(node);
            });
        } else {
            revealNodes.forEach(function (node) {
                node.classList.add("is-visible");
            });
        }
    });
}());
