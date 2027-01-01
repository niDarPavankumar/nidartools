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

        /* -------------------------------------------------------
         * 5. Mobile Normal-Mode Auto-Sliding Cards (with Smart Pause)
         * ------------------------------------------------------- */
        function setupMobileAutoSlide(trackSelector, intervalMs, showDots) {
            var track = document.querySelector(trackSelector);
            if (!track || prefersReduced) {
                return;
            }
            var userPaused = false;
            var tempPausedUntil = 0;
            var dotsWrap = null;
            var dots = [];
            var toggleBtn = null;

            function getVisibleSlides() {
                return Array.prototype.slice.call(track.children).filter(function (el) {
                    return el.matches("a") && !el.hidden;
                });
            }

            if (showDots) {
                var bar = document.createElement("div");
                bar.className = "hs-autoslide-bar";
                dotsWrap = document.createElement("div");
                dotsWrap.className = "hs-slide-dots";
                toggleBtn = document.createElement("button");
                toggleBtn.type = "button";
                toggleBtn.className = "hs-slide-toggle";
                toggleBtn.textContent = "⏸ Auto";
                toggleBtn.setAttribute("aria-label", "Pause auto-sliding cards");
                toggleBtn.addEventListener("click", function () {
                    userPaused = !userPaused;
                    toggleBtn.textContent = userPaused ? "▶ Play" : "⏸ Auto";
                    toggleBtn.setAttribute("aria-label", userPaused ? "Resume auto-sliding cards" : "Pause auto-sliding cards");
                });
                bar.appendChild(dotsWrap);
                bar.appendChild(toggleBtn);
                track.parentNode.insertBefore(bar, track.nextSibling);
            }

            function renderDots() {
                if (!dotsWrap) return;
                dotsWrap.textContent = "";
                dots = [];
                var slides = getVisibleSlides();
                slides.forEach(function (slide, idx) {
                    var d = document.createElement("button");
                    d.type = "button";
                    d.className = "hs-slide-dot" + (idx === 0 ? " is-active" : "");
                    d.setAttribute("aria-label", "Go to slide " + (idx + 1));
                    d.addEventListener("click", function () {
                        tempPausedUntil = Date.now() + 6000;
                        track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: "smooth" });
                    });
                    dotsWrap.appendChild(d);
                    dots.push(d);
                });
            }

            function syncActiveDot() {
                if (!dots.length) return;
                var slides = getVisibleSlides();
                var center = track.scrollLeft + track.clientWidth * 0.5;
                var best = 0;
                var bestDist = Infinity;
                slides.forEach(function (s, idx) {
                    var sc = (s.offsetLeft - track.offsetLeft) + s.offsetWidth * 0.5;
                    var dist = Math.abs(sc - center);
                    if (dist < bestDist) {
                        bestDist = dist;
                        best = idx;
                    }
                });
                dots.forEach(function (d, idx) {
                    d.classList.toggle("is-active", idx === best);
                });
            }

            function pauseTemporarily() {
                tempPausedUntil = Date.now() + 5500;
            }

            track.addEventListener("touchstart", pauseTemporarily, { passive: true });
            track.addEventListener("pointerdown", pauseTemporarily, { passive: true });
            track.addEventListener("wheel", pauseTemporarily, { passive: true });
            track.addEventListener("scroll", syncActiveDot, { passive: true });

            renderDots();

            window.setInterval(function () {
                if (window.innerWidth > 640 || document.hidden || userPaused || Date.now() < tempPausedUntil) {
                    return;
                }
                if (searchInput && document.activeElement === searchInput) {
                    return;
                }
                var slides = getVisibleSlides();
                if (slides.length < 2 || track.scrollWidth <= track.clientWidth + 8) {
                    return;
                }
                var maxScroll = track.scrollWidth - track.clientWidth;
                var step = slides[0].offsetWidth + 14;
                var nextLeft = track.scrollLeft + step;
                if (nextLeft >= maxScroll - 8 && track.scrollLeft >= maxScroll - 24) {
                    track.scrollTo({ left: 0, behavior: "smooth" });
                } else {
                    track.scrollTo({ left: Math.min(nextLeft, maxScroll), behavior: "smooth" });
                }
            }, intervalMs);
        }

        setupMobileAutoSlide(".featured-row", 3200, true);
        setupMobileAutoSlide(".nidar-tools-grid", 3800, false);
    });
}());
