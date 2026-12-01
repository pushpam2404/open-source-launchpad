/**
 * FAQ page enhancements.
 *
 * 1. "Expand all" / "Collapse all" controls.
 * 2. Hash-based deep linking to individual questions.
 * 3. Live search/filter across both question and answer text.
 *
 * The search box is hidden by default (via the `hidden` attribute) so that
 * users without JavaScript see all questions without a non-functional input.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var items = document.querySelectorAll("details.faq-item");
    if (!items.length) {
      return;
    }

    /* ---- Expand / Collapse all ---- */

    var firstHeading = document.querySelector("main h2");
    if (!firstHeading) {
      return;
    }

    var controls = document.createElement("div");
    controls.className = "faq-controls btn-row";

    var expandBtn = document.createElement("button");
    expandBtn.type = "button";
    expandBtn.className = "btn";
    expandBtn.textContent = "Expand all";
    expandBtn.setAttribute("aria-label", "Expand all questions");

    var collapseBtn = document.createElement("button");
    collapseBtn.type = "button";
    collapseBtn.className = "btn";
    collapseBtn.textContent = "Collapse all";
    collapseBtn.setAttribute("aria-label", "Collapse all questions");

    controls.appendChild(expandBtn);
    controls.appendChild(collapseBtn);

    firstHeading.parentNode.insertBefore(controls, firstHeading);

    expandBtn.addEventListener("click", function () {
      Array.prototype.forEach.call(items, function (item) {
        if (!item.hidden) item.open = true;
      });
    });

    collapseBtn.addEventListener("click", function () {
      Array.prototype.forEach.call(items, function (item) {
        item.open = false;
      });
    });

    /* ---- Hash deep-linking ---- */

    function handleHash() {
      var hash = window.location.hash;
      if (!hash || hash.length <= 1) {
        return;
      }
      try {
        var target = document.querySelector(hash);
        if (target && target.tagName && target.tagName.toLowerCase() === "details") {
          target.open = true;
          target.scrollIntoView();
          var summary = target.querySelector("summary");
          if (summary) {
            summary.focus();
          } else {
            target.focus();
          }
        }
      } catch (e) {
        // Ignore invalid selectors
      }
    }

    handleHash();
    window.addEventListener("hashchange", handleHash);

    /* ---- Search / Filter ---- */

    var searchWrap = document.getElementById("faq-search-controls");
    var searchEl = document.getElementById("faq-search");
    var clearEl = document.getElementById("faq-clear");
    var countEl = document.getElementById("faq-count");
    var liveEl = document.getElementById("faq-live");
    var noResultsEl = document.getElementById("faq-no-results");

    // Section headings (h2s) that group the FAQ items
    var headings = document.querySelectorAll("main h2");

    if (!searchEl || !searchWrap) return;

    // Show the search controls (hidden by default for no-JS)
    searchWrap.hidden = false;

    // Build initial count
    var totalCount = items.length;
    if (countEl) {
      countEl.textContent = totalCount + (totalCount === 1 ? " question" : " questions");
    }

    var announceTimer = null;
    function announceCount(count, immediate) {
      if (!liveEl) return;
      if (announceTimer) {
        clearTimeout(announceTimer);
        announceTimer = null;
      }
      var text = count + (count === 1 ? " question" : " questions");
      if (immediate) {
        liveEl.textContent = text;
      } else {
        announceTimer = setTimeout(function () {
          liveEl.textContent = text;
          announceTimer = null;
        }, 400);
      }
    }

    function getTextContent(el) {
      return (el.textContent || el.innerText || "").toLowerCase();
    }

    function applyFilter(immediate) {
      var query = searchEl.value.trim().toLowerCase();
      if (clearEl) {
        clearEl.hidden = searchEl.value.length === 0;
      }

      var visibleCount = 0;

      Array.prototype.forEach.call(items, function (item) {
        var summary = item.querySelector("summary");
        var questionText = summary ? getTextContent(summary) : "";
        var answerText = getTextContent(item);

        if (!query || questionText.indexOf(query) !== -1 || answerText.indexOf(query) !== -1) {
          item.hidden = false;
          visibleCount++;
        } else {
          item.hidden = true;
        }
      });

      // Show/hide section headings that have no visible items after them
      Array.prototype.forEach.call(headings, function (heading) {
        var next = heading.nextElementSibling;
        var hasVisible = false;
        while (next && next.tagName && next.tagName.toLowerCase() !== "h2") {
          if (next.classList.contains("faq-item") && !next.hidden) {
            hasVisible = true;
            break;
          }
          next = next.nextElementSibling;
        }
        heading.hidden = !hasVisible && !!query;
      });

      // No-results message
      if (noResultsEl) {
        noResultsEl.hidden = visibleCount > 0 || !query;
      }

      // Update count
      if (countEl) {
        countEl.textContent = visibleCount + (visibleCount === 1 ? " question" : " questions");
      }

      announceCount(visibleCount, immediate);
    }

    searchEl.addEventListener("input", function () {
      applyFilter(false);
    });

    searchEl.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && searchEl.value) {
        searchEl.value = "";
        applyFilter(true);
        e.preventDefault();
      }
    });

    if (clearEl) {
      clearEl.addEventListener("click", function () {
        searchEl.value = "";
        applyFilter(true);
        searchEl.focus();
      });
    }

    // Show initial count
    announceCount(totalCount, true);
  });
})();
