/**
 * Adds a "Copy" button to every code block, so nobody has to select a command
 * by hand and accidentally miss the first character.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var blocks = document.querySelectorAll("pre > code");
    if (!blocks.length) return;

    var liveRegion = document.createElement("div");
    liveRegion.className = "visually-hidden";
    liveRegion.setAttribute("aria-live", "polite");
    liveRegion.setAttribute("aria-atomic", "true");
    document.body.appendChild(liveRegion);

    function announce(message) {
      liveRegion.textContent = "";
      setTimeout(function () {
        liveRegion.textContent = message;
      }, 50);
    }

    Array.prototype.forEach.call(blocks, function (code) {
      var pre = code.parentNode;

      var wrap = document.createElement("div");
      wrap.className = "code-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var button = document.createElement("button");
      button.type = "button";
      button.className = "copy-btn";
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy this code to the clipboard");
      wrap.appendChild(button);

      var resetTimer = null;

      button.addEventListener("click", function () {
        var text = code.textContent;

        function done() {
          if (resetTimer) {
            clearTimeout(resetTimer);
            resetTimer = null;
          }
          button.textContent = "Copied";
          button.classList.add("copy-btn--done");
          announce("Code copied to clipboard");
          resetTimer = setTimeout(function () {
            button.textContent = "Copy";
            button.classList.remove("copy-btn--done");
            resetTimer = null;
          }, 1600);
        }

        function failed() {
          if (resetTimer) {
            clearTimeout(resetTimer);
            resetTimer = null;
          }
          button.textContent = "Press Ctrl+C";
          announce("Copy failed. Press Ctrl+C to copy");
          resetTimer = setTimeout(function () {
            button.textContent = "Copy";
            resetTimer = null;
          }, 2000);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, failed);
          return;
        }

        // Older browsers, and any page not served over https.
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "absolute";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          done();
        } catch (e) {
          failed();
        }
        document.body.removeChild(area);
      });
    });
  });
})();
