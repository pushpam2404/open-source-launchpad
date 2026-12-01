/**
 * The contributor wall.
 *
 * Reads contributors/index.json, which is rebuilt automatically by a GitHub
 * Action every time a contributor file is merged. Nobody edits index.json by
 * hand — see scripts/build_contributors.py.
 */
(function () {
  "use strict";

  var escapeHtml = window.LaunchpadList.escapeHtml;

  function cardFor(person) {
    var handle = escapeHtml(person.github || "");
    var name = escapeHtml(person.name || person.github || "Anonymous");
    var quote = person.quote ? escapeHtml(person.quote) : "";
    var tags = Array.isArray(person.interests) ? person.interests : [];

    var avatar = handle
      ? "https://github.com/" + encodeURIComponent(handle) + ".png?size=96"
      : "";

    var html = '<article class="contributor-card">';
    html += '<div class="contributor-card__head">';
    if (avatar) {
      html +=
        '<img class="contributor-card__avatar" src="' +
        avatar +
        '" alt="" width="48" height="48" loading="lazy">';
    }
    html += "<div>";
    html += '<p class="contributor-card__name">' + name + "</p>";
    if (handle) {
      html +=
        '<a class="contributor-card__handle" href="https://github.com/' +
        encodeURIComponent(handle) +
        '">@' +
        handle +
        "</a>";
    }
    html += "</div></div>";

    if (quote) {
      html += '<p class="contributor-card__quote">“' + quote + "”</p>";
    }

    if (tags.length) {
      html += '<div class="tag-row">';
      tags.slice(0, 4).forEach(function (tag) {
        html += '<span class="tag">' + escapeHtml(tag) + "</span>";
      });
      html += "</div>";
    }

    html += "</article>";
    return html;
  }

  function matches(person, query) {
    if (!query) return true;
    var haystack = [
      person.name,
      person.github,
      person.quote,
      (person.interests || []).join(" ")
    ]
      .join(" ")
      .toLowerCase();
    return haystack.indexOf(query) !== -1;
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.LaunchpadList.init({
      listId: "wall",
      countId: "wall-count",
      searchId: "wall-search",
      clearId: "wall-clear",
      dataUrl: "contributors/index.json",
      singularLabel: "contributor",
      pluralLabel: "contributors",
      emptyMessage: "No one matches that search.",
      errorHtml:
        "Could not load the contributor list.<br>" +
        "If you opened this file directly from your computer, your browser " +
        "blocks reading local files. Run <code>python3 -m http.server</code> " +
        "in the project folder and open <code>http://localhost:8000</code> " +
        "instead.",
      renderItem: cardFor,
      matches: matches,
      sortFn: function (a, b) {
        return String(a.name || a.github).localeCompare(
          String(b.name || b.github)
        );
      }
    });
  });
})();
