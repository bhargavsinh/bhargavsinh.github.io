/**
 * Level 4 Content Protection — V21.2 Corporate
 * Blocks: copy, cut, paste, context menu, select, drag, common shortcuts
 */
(function () {
  "use strict";
  try {
    var doc = document;
    if (!doc.body || !doc.body.hasAttribute("data-protect")) return;

    function editable(el) {
      if (!el) return false;
      var tag = (el.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return true;
      if (el.isContentEditable) return true;
      return false;
    }

    function isImg(el) {
      return el && (el.tagName || "").toLowerCase() === "img";
    }

    var imgs = doc.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].classList.add("protected");
      imgs[i].setAttribute("draggable", "false");
    }

    function block(e) {
      if (editable(e.target)) return;
      if (e.type === "contextmenu" && e.target && e.target.closest && e.target.closest("a, button, [data-search], .btn")) return;
      e.preventDefault();
      return false;
    }

    ["copy", "cut", "paste", "contextmenu", "selectstart", "dragstart"].forEach(function (ev) {
      doc.addEventListener(ev, function (e) {
        if (ev === "dragstart" && (isImg(e.target) || !editable(e.target))) {
          e.preventDefault();
          return false;
        }
        if (ev !== "dragstart") return block(e);
      }, true);
    });

    doc.addEventListener("keydown", function (e) {
      if (editable(e.target)) return;
      var k = (e.key || "").toLowerCase();
      var mod = e.ctrlKey || e.metaKey;
      if (mod && (k === "c" || k === "x" || k === "a" || k === "s" || k === "u" || k === "p")) {
        e.preventDefault();
        return false;
      }
    }, true);

    doc.addEventListener("mouseup", function (e) {
      if (editable(e.target)) return;
      try {
        var sel = window.getSelection && window.getSelection();
        if (sel && sel.toString() && sel.toString().length > 0) {
          var an = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode);
          if (!editable(an)) sel.removeAllRanges();
        }
      } catch (e2) {}
    }, true);
  } catch (err) {
    if (window.console) console.error(err);
  }
})();
