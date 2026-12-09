/**
 * V21.5 Corporate — Site utilities
 * Loads shared header.html / footer.html and runs the responsive menu
 */
(function () {
  "use strict";

  function getRoot() {
    var path = location.pathname || "/";
    var segs = path.split("/").filter(Boolean);
    if (segs.length && segs[segs.length - 1].indexOf(".") !== -1) segs.pop();
    // policies/ is one level deep
    if (segs.length && segs[segs.length - 1] === "policies") {
      return "../";
    }
    return segs.length ? segs.map(function () { return "../"; }).join("") : "";
  }

  function loadPartial(selector, file, root) {
    var el = document.querySelector(selector);
    if (!el) return Promise.resolve();
    return fetch(root + "assets/partials/" + file)
      .then(function (r) { return r.text(); })
      .then(function (html) {
        if (root) {
          html = html.replace(/(href|src)="(?!https?:|mailto:|data:|#)/g, '$1="' + root);
        }
        el.innerHTML = html;
      })
      .catch(function () {
        el.innerHTML = "<!-- partial unavailable -->";
      });
  }

  function initNav() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".nav-main");
    if (!header || !nav) return;
    var items = Array.prototype.slice.call(nav.querySelectorAll(".nav-item.has-sub"));
    var mq = window.matchMedia("(max-width:1024px)");

    function closeItems(except) {
      items.forEach(function (it) {
        if (it === except) return;
        it.classList.remove("open");
        var b = it.querySelector(".sub-toggle");
        if (b) b.setAttribute("aria-expanded", "false");
      });
    }
    function setMenu(open) {
      nav.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open && mq.matches);
      if (toggle) {
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      }
      if (!open) closeItems();
    }

    if (toggle) toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });

    items.forEach(function (it) {
      var btn = it.querySelector(".sub-toggle");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = !it.classList.contains("open");
        closeItems(willOpen ? it : null);
        it.classList.toggle("open", willOpen);
        btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          if (!it.classList.contains("open")) btn.click();
          var first = it.querySelector(".submenu a"); if (first) first.focus();
        }
      });
      it.querySelector(".submenu").addEventListener("keydown", function (e) {
        var links = Array.prototype.slice.call(it.querySelectorAll(".submenu a"));
        var i = links.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); links[(i + 1) % links.length].focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
      });
    });

    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) { closeItems(); if (mq.matches) setMenu(false); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var openItem = items.filter(function (i) { return i.classList.contains("open"); })[0];
        closeItems();
        if (openItem) openItem.querySelector(".sub-toggle").focus();
        else if (mq.matches && nav.classList.contains("open")) { setMenu(false); if (toggle) toggle.focus(); }
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && mq.matches) setMenu(false);
    });
    var onMq = function () { setMenu(false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);

    // Highlight the current page and its parent group
    var here = location.pathname.replace(/\/index\.html$/, "/");
    if (here === "") here = "/";
    nav.querySelectorAll("a").forEach(function (a) {
      var p = a.pathname.replace(/\/index\.html$/, "/");
      if (p === here) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
        var parent = a.closest(".nav-item");
        if (parent) parent.classList.add("current");
      }
    });
  }

  var root = getRoot();
  Promise.all([
    loadPartial("[data-include='header']", "header.html", root),
    loadPartial("[data-include='footer']", "footer.html", root)
  ]).then(initNav);
})();
