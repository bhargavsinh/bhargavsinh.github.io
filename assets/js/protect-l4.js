/**
 * Level 4 Content Protection — V21.7 Corporate (Strict)
 * Full front-end content security:
 *  - Block text selection, copy, cut, paste
 *  - Block context menu, drag, selectstart
 *  - Block common keyboard shortcuts (Ctrl+C/X/A/S/U/P)
 *  - Protect all images
 *  - Fail silently
 */
(function () {
  "use strict";

  try {
    var doc = document;
    if (!doc.body || !doc.body.hasAttribute("data-protect")) return;

    function isEditable(el) {
      if (!el) return false;
      var tag = (el.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return true;
      if (el.isContentEditable) return true;
      return false;
    }

    function isImage(el) {
      return el && (el.tagName || "").toLowerCase() === "img";
    }

    // Protect all images
    var imgs = doc.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].classList.add("protected");
      imgs[i].setAttribute("draggable", "false");
    }

    function block(e) {
      if (isEditable(e.target)) return;
      // Allow context menu on interactive elements
      if (e.type === "contextmenu" && e.target && e.target.closest &&
          e.target.closest("a, button, [data-search], .btn, .nav-toggle, .sub-toggle")) {
        return;
      }
      e.preventDefault();
      return false;
    }

    // Block copy, cut, paste, contextmenu, selectstart, dragstart
    ["copy", "cut", "paste", "contextmenu", "selectstart", "dragstart"].forEach(function (ev) {
      doc.addEventListener(ev, function (e) {
        if (ev === "dragstart") {
          if (isImage(e.target) || !isEditable(e.target)) {
            e.preventDefault();
            return false;
          }
          return;
        }
        return block(e);
      }, true);
    });

    // Keyboard shortcuts
    doc.addEventListener("keydown", function (e) {
      if (isEditable(e.target)) return;
      var k = (e.key || "").toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      if (mod && (k === "c" || k === "x" || k === "a" || k === "s" || k === "u" || k === "p" || k === "v")) {
        e.preventDefault();
        return false;
      }
      // F12 / Ctrl+Shift+I (basic)
      if (e.key === "F12" || (mod && e.shiftKey && (k === "i" || k === "j" || k === "c"))) {
        e.preventDefault();
        return false;
      }
    }, true);

    // Clear any selection that somehow appears
    doc.addEventListener("mouseup", function (e) {
      if (isEditable(e.target)) return;
      try {
        var sel = window.getSelection && window.getSelection();
        if (sel && sel.toString() && sel.toString().length > 0) {
          var an = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode);
          if (!isEditable(an)) sel.removeAllRanges();
        }
      } catch (err) {}
    }, true);

  } catch (err) {
    if (typeof console !== "undefined" && console.warn) {
      console.warn("[protect-l4] non-fatal:", err);
    }
  }
})();
