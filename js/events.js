/**
 * Event schedule loader.
 *
 * Fetches data/events.json and renders rows into #events-table-body.
 * If JavaScript is disabled or the fetch fails, the static fallback rows
 * already present in index.html remain visible.
 */
(function () {
  "use strict";

  var DATA_URL = "data/events.json";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderRows(events, tbody) {
    if (!Array.isArray(events) || !events.length) return;
    tbody.innerHTML = events
      .map(function (item) {
        return (
          "<tr>" +
          "<td>" + escapeHtml(item.date) + "</td>" +
          "<td>" + escapeHtml(item.event) + "</td>" +
          "<td>" + escapeHtml(item.audience) + "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var tbody = document.getElementById("events-table-body");
    if (!tbody) return;

    fetch(DATA_URL)
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        renderRows(data, tbody);
      })
      .catch(function () {
        // Keep static fallback rows on fetch failure
      });
  });
})();
