(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        const searchInput = document.getElementById("homeToolSearch");
        const filterButtons = Array.from(document.querySelectorAll(".nidar-filter-btn"));
        const toolCards = Array.from(document.querySelectorAll(".nidar-tool-card, .featured-tool"));
        let activeFilter = "all";

        function updateTools(animateMatches) {
            const query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : "";
            toolCards.forEach(function (card) {
                const category = card.getAttribute("data-category") || "";
                const searchableText = card.textContent.toLocaleLowerCase();
                const matchesCategory = activeFilter === "all" || category === activeFilter;
                const matchesQuery = !query || searchableText.includes(query);
                const shouldShow = matchesCategory && matchesQuery;
                const wasHidden = card.hidden;
                card.hidden = !shouldShow;

                if (!shouldShow) {
                    card.classList.remove("nt-filter-enter");
                } else if (animateMatches && wasHidden) {
                    card.classList.remove("nt-filter-enter");
                    void card.offsetWidth;
                    card.classList.add("nt-filter-enter");
                    window.setTimeout(function () { card.classList.remove("nt-filter-enter"); }, 420);
                }
            });
        }

        filterButtons.forEach(function (button) {
            button.addEventListener("click", function () {
                activeFilter = button.getAttribute("data-filter") || "all";
                filterButtons.forEach(function (candidate) {
                    const isActive = candidate === button;
                    candidate.classList.toggle("active", isActive);
                    candidate.setAttribute("aria-pressed", String(isActive));
                });
                updateTools(true);
            });
        });

        if (searchInput) {
            searchInput.addEventListener("input", function () { updateTools(false); });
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
    });
}());
