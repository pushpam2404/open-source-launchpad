/**
 * The glossary.
 *
 * Reads data/glossary.json and renders one entry per term, with a search box
 * that filters as you type.
 *
 * Kept deliberately plain: no framework, no build step. If you can read the
 * contributor wall script, you can read this one — they work the same way.
 */
(function () {
  "use strict";

  var DATA_URL = "data/glossary.json";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function idFor(term) {
    var slug = String(term || "")
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return "term-" + slug;
  }

  function entryFor(item) {
    var rawTerm = item.term || "";
    var id = idFor(rawTerm);
    var term = escapeHtml(rawTerm);
    var short = escapeHtml(item.short || "");
    var full = escapeHtml(item.full || "");

    var firstLetter = rawTerm.charAt(0).toUpperCase();
    var html = '<article class="glossary-entry" id="' + id + '" data-letter="' + escapeHtml(firstLetter) + '" tabindex="-1">';
    html += '<h3 class="glossary-entry__term">';
    html += '<a class="glossary-entry__anchor" href="#' + id + '" aria-label="Link to definition of ' + term + '">#</a> ';
    html += term + "</h3>";
    html += '<p class="glossary-entry__short">' + short + "</p>";
    if (full) {
      html += '<p class="glossary-entry__full">' + full + "</p>";
    }
    if (Array.isArray(item.seeAlso) && item.seeAlso.length > 0) {
      var links = item.seeAlso.map(function (rel) {
        var relTerm = escapeHtml(rel);
        var relId = idFor(rel);
        return '<a href="#' + relId + '">' + relTerm + "</a>";
      }).join(", ");
      html += '<p class="glossary-entry__see-also"><span class="glossary-entry__see-also-label">See also:</span> ' + links + "</p>";
    }
    html += "</article>";
    return html;
  }

  function render(items, listEl, countEl, stripEl) {
    if (!items.length) {
      listEl.innerHTML =
        '<li class="wall-empty">No terms match that search.</li>';
    } else {
      listEl.innerHTML = items
        .map(function (item) {
          return "<li>" + entryFor(item) + "</li>";
        })
        .join("");
    }

    if (countEl) {
      countEl.textContent =
        items.length + (items.length === 1 ? " term" : " terms");
    }

    buildAZStrip(stripEl, items);
  }

  function matches(item, query) {
    if (!query) return true;
    var seeAlso = Array.isArray(item.seeAlso) ? item.seeAlso.join(" ") : "";
    var haystack = [item.term, item.short, item.full, seeAlso]
      .join(" ")
      .toLowerCase();
    return haystack.indexOf(query) !== -1;
  }

  var ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  /**
   * Build or refresh the A–Z strip.
   * Letters with matching terms get an active button; others are disabled.
   */
  function buildAZStrip(stripEl, visibleItems) {
    if (!stripEl) return;

    var present = {};
    visibleItems.forEach(function (item) {
      var first = String(item.term || "").charAt(0).toUpperCase();
      if (first) present[first] = true;
    });

    stripEl.innerHTML = ALPHABET.map(function (letter) {
      var has = !!present[letter];
      return '<button type="button" class="az-letter' +
        (has ? "" : " az-letter--disabled") +
        '" data-letter="' + letter + '"' +
        (has ? ' aria-label="Jump to ' + letter + '"' : ' aria-label="No terms starting with ' + letter + '" aria-disabled="true" tabindex="-1"') +
        ">" + letter + "</button>";
    }).join("");
  }

  /**
   * Scroll to the first glossary entry whose term starts with the given letter.
   */
  function scrollToLetter(letter) {
    var target = document.querySelector(
      '.glossary-entry[data-letter="' + letter + '"]'
    );
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      target.focus({ preventScroll: true });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var listEl = document.getElementById("glossary");
    if (!listEl) return;

    var countEl = document.getElementById("glossary-count");
    var searchEl = document.getElementById("glossary-search");
    var clearEl = document.getElementById("glossary-clear");
    var stripEl = document.getElementById("az-strip");
    var everything = [];

    // Separate immediate visual count update from screen reader announcement.
    // countEl is marked aria-hidden so keystroke changes do not spam screen readers.
    // A companion live region announces the count only after typing pauses.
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
      var text = count + (count === 1 ? " term" : " terms");
      if (immediate) {
        liveCountEl.textContent = text;
      } else {
        // 400ms debounce gives a comfortable typing cadence without backlog
        announceTimer = setTimeout(function () {
          liveCountEl.textContent = text;
          announceTimer = null;
        }, 400);
      }
    }

    fetch(DATA_URL)
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        everything = Array.isArray(data) ? data : [];
        everything.sort(function (a, b) {
          return String(a.term).localeCompare(String(b.term));
        });
        render(everything, listEl, countEl, stripEl);
        announceCount(everything.length, true);
        if (window.location.hash) {
          try {
            var targetEl = document.querySelector(window.location.hash);
            if (targetEl) {
              targetEl.scrollIntoView();
            }
          } catch (e) {
            // ignore invalid hash selector
          }
        }
      })
      .catch(function () {
        listEl.innerHTML =
          '<li class="wall-empty">' +
          "Could not load the glossary.<br>" +
          "If you opened this file directly from your computer, your browser " +
          "blocks reading local files. Run <code>python3 -m http.server</code> " +
          "in the project folder and open <code>http://localhost:8000</code> " +
          "instead." +
          "</li>";
      });

    function applyFilter(immediate) {
      if (!searchEl) return;
      var query = searchEl.value.trim().toLowerCase();
      if (clearEl) {
        clearEl.hidden = searchEl.value.length === 0;
      }
      var filtered = everything.filter(function (item) {
        return matches(item, query);
      });
      render(filtered, listEl, countEl, stripEl);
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

    if (stripEl) {
      stripEl.addEventListener("click", function (e) {
        var btn = e.target.closest(".az-letter");
        if (!btn || btn.classList.contains("az-letter--disabled")) return;
        scrollToLetter(btn.getAttribute("data-letter"));
      });
    }
  });
})();
