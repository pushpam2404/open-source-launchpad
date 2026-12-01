/**
 * Shared fetch-render-filter helper for list pages (glossary and contributor wall).
 *
 * Exposes window.LaunchpadList with:
 *   - escapeHtml(value)
 *   - init(options)
 */
(function (global) {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function init(opts) {
    var listEl = document.getElementById(opts.listId);
    if (!listEl) return;

    var countEl = opts.countId ? document.getElementById(opts.countId) : null;
    var searchEl = opts.searchId ? document.getElementById(opts.searchId) : null;
    var clearEl = opts.clearId ? document.getElementById(opts.clearId) : null;
    var everything = [];

    var liveCountEl = null;
    if (countEl) {
      countEl.removeAttribute("aria-live");
      countEl.setAttribute("aria-hidden", "true");

      liveCountEl = document.createElement("span");
      liveCountEl.className = "visually-hidden";
      liveCountEl.setAttribute("aria-live", "polite");
      liveCountEl.setAttribute("aria-atomic", "true");
      countEl.parentNode.insertBefore(liveCountEl, countEl.nextSibling);
    }

    var announceTimer = null;
    function announceCount(count, immediate) {
      if (!liveCountEl) return;
      if (announceTimer) {
        clearTimeout(announceTimer);
        announceTimer = null;
      }
      var text =
        count +
        " " +
        (count === 1 ? opts.singularLabel : opts.pluralLabel);
      if (immediate) {
        liveCountEl.textContent = text;
      } else {
        announceTimer = setTimeout(function () {
          liveCountEl.textContent = text;
          announceTimer = null;
        }, 400);
      }
    }

    function render(items) {
      if (!items.length) {
        listEl.innerHTML =
          '<li class="wall-empty">' + opts.emptyMessage + "</li>";
      } else {
        listEl.innerHTML = items
          .map(function (item) {
            return "<li>" + opts.renderItem(item) + "</li>";
          })
          .join("");
      }

      if (countEl) {
        countEl.textContent =
          items.length +
          " " +
          (items.length === 1 ? opts.singularLabel : opts.pluralLabel);
      }

      if (typeof opts.onRender === "function") {
        opts.onRender(items);
      }
    }

    fetch(opts.dataUrl)
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        everything = Array.isArray(data) ? data : [];
        if (typeof opts.sortFn === "function") {
          everything.sort(opts.sortFn);
        }
        render(everything);
        announceCount(everything.length, true);
        if (typeof opts.onLoaded === "function") {
          opts.onLoaded(everything);
        }
      })
      .catch(function () {
        listEl.innerHTML =
          '<li class="wall-empty">' + opts.errorHtml + "</li>";
      });

    function applyFilter(immediate) {
      if (!searchEl) return;
      var query = searchEl.value.trim().toLowerCase();
      if (clearEl) {
        clearEl.hidden = searchEl.value.length === 0;
      }
      var filtered = everything.filter(function (item) {
        return opts.matches(item, query);
      });
      render(filtered);
      announceCount(filtered.length, immediate);
    }

    if (searchEl) {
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
    }

    if (clearEl) {
      clearEl.addEventListener("click", function () {
        if (searchEl) {
          searchEl.value = "";
          applyFilter(true);
          searchEl.focus();
        }
      });
    }
  }

  global.LaunchpadList = {
    escapeHtml: escapeHtml,
    init: init
  };
})(window);
