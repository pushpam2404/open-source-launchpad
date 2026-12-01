/**
 * The glossary.
 *
 * Reads data/glossary.json and renders one entry per term, with a search box
 * that filters as you type and an A–Z index strip.
 */
(function () {
  "use strict";

  var escapeHtml = window.LaunchpadList.escapeHtml;
  var ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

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

  function matches(item, query) {
    if (!query) return true;
    var seeAlso = Array.isArray(item.seeAlso) ? item.seeAlso.join(" ") : "";
    var haystack = [item.term, item.short, item.full, seeAlso]
      .join(" ")
      .toLowerCase();
    return haystack.indexOf(query) !== -1;
  }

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
    var stripEl = document.getElementById("az-strip");

    if (stripEl) {
      stripEl.addEventListener("click", function (e) {
        var btn = e.target.closest(".az-letter");
        if (!btn || btn.classList.contains("az-letter--disabled")) return;
        scrollToLetter(btn.getAttribute("data-letter"));
      });
    }

    window.LaunchpadList.init({
      listId: "glossary",
      countId: "glossary-count",
      searchId: "glossary-search",
      clearId: "glossary-clear",
      dataUrl: "data/glossary.json",
      singularLabel: "term",
      pluralLabel: "terms",
      emptyMessage: "No terms match that search.",
      errorHtml:
        "Could not load the glossary.<br>" +
        "If you opened this file directly from your computer, your browser " +
        "blocks reading local files. Run <code>python3 -m http.server</code> " +
        "in the project folder and open <code>http://localhost:8000</code> " +
        "instead.",
      renderItem: entryFor,
      matches: matches,
      sortFn: function (a, b) {
        return String(a.term).localeCompare(String(b.term));
      },
      onRender: function (items) {
        buildAZStrip(stripEl, items);
      },
      onLoaded: function () {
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
      }
    });
  });
})();
