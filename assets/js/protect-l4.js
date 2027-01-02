/**
 * Level 4 Content Protection — V21.6 Corporate (Improved)
 * Goals:
 *  - Protect images from casual drag / save
 *  - Soften text selection (allow normal reading & quoting of heritage/literature content)
 *  - Keep basic anti-hotlink / anti-scraping friction without breaking accessibility
 *  - Fail silently, never break page functionality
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

    // Mark all images as protected (non-draggable)
    var imgs = doc.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].classList.add("protected");
      imgs[i].setAttribute("draggable", "false");
      imgs[i].setAttribute("loading", imgs[i].getAttribute("loading") || "lazy");
    }

    // Soft context-menu: block only on images, allow on links/buttons/inputs
    doc.addEventListener("contextmenu", function (e) {
      if (isEditable(e.target)) return;
      if (e.target && e.target.closest && e.target.closest("a, button, [data-search], .btn, .nav-main, .submenu")) return;
      if (isImage(e.target) || (e.target.closest && e.target.closest("img"))) {
        e.preventDefault();
        return false;
      }
      // Allow normal context menu on text for accessibility & quoting
    }, true);

    // Block drag of images
    doc.addEventListener("dragstart", function (e) {
      if (isImage(e.target) || (e.target.closest && e.target.closest("img"))) {
        e.preventDefault();
        return false;
      }
    }, true);

    // Soft keyboard protection: only block common "save page / view source" when not in form fields
    doc.addEventListener("keydown", function (e) {
      if (isEditable(e.target)) return;
      var k = (e.key || "").toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      // Block Ctrl/Cmd + S (save), U (view source), P (print) only
      if (mod && (k === "s" || k === "u" || k === "p")) {
        e.preventDefault();
        return false;
      }
    }, true);

    // Optional: light print protection (CSS already handles most)
    // We no longer aggressively clear text selection — heritage & literary content should be quotable.

  } catch (err) {
    // Silent fail — never break the page
    if (typeof console !== "undefined" && console.warn) {
      console.warn("[protect-l4] non-fatal:", err);
    }
  }
})();
