/**
 * V21.7 Corporate — Site utilities
 * Loads shared header.html / footer.html, runs responsive menu,
 * and initializes Policy Center v3.0 acceptance gate
 */
(function () {
  "use strict";

  function getRoot() {
    var path = location.pathname || "/";
    var segs = path.split("/").filter(Boolean);
    if (segs.length && segs[segs.length - 1].indexOf(".") !== -1) segs.pop();
    if (segs.length && segs[segs.length - 1] === "policies") {
      return "../";
    }
    return segs.length ? segs.map(function () { return "../"; }).join("") : "";
  }

  function loadPartial(selector, file, root) {
    var el = document.querySelector(selector);
    if (!el) return Promise.resolve();
    return fetch(root + "assets/partials/" + file)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Partial load failed: " + file + " — HTTP " + response.status);
        }
        return response.text();
      })
      .then(function (html) {
        if (root) {
          html = html.replace(
            /(href|src)="(?!https?:|mailto:|data:|#|\/)/g,
            '$1="' + root
          );
        }
        el.innerHTML = html;
      })
      .catch(function (error) {
        console.error(error);
        el.innerHTML =
          '<p role="alert">Website navigation could not be loaded. Please refresh the page.</p>';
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
      if (!btn) return;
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
      var submenu = it.querySelector(".submenu");
      if (submenu) {
        submenu.addEventListener("keydown", function (e) {
          var links = Array.prototype.slice.call(it.querySelectorAll(".submenu a"));
          var i = links.indexOf(document.activeElement);
          if (e.key === "ArrowDown") { e.preventDefault(); links[(i + 1) % links.length].focus(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
        });
      }
    });

    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) { closeItems(); if (mq.matches) setMenu(false); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var openItem = items.filter(function (i) { return i.classList.contains("open"); })[0];
        closeItems();
        if (openItem) {
          var st = openItem.querySelector(".sub-toggle");
          if (st) st.focus();
        } else if (mq.matches && nav.classList.contains("open")) {
          setMenu(false);
          if (toggle) toggle.focus();
        }
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && mq.matches) setMenu(false);
    });
  }

  // Policy Center v3.0 Acceptance Gate (detailed, two required checkboxes)
  function initPolicyGate() {
    var box = document.getElementById("policyBox");
    var check1 = document.getElementById("agreeCheck");
    var check2 = document.getElementById("nonCommercialCheck");
    var accept = document.getElementById("acceptBtn");
    var decline = document.getElementById("declineBtn");
    var KEY = "bhargav_policy_v3_accepted";
    var VER = "3.0-2026-12-09";

    if (!box || !check1 || !check2 || !accept || !decline) return;

    function updateAcceptState() {
      var ok = check1.checked && check2.checked;
      accept.disabled = !ok;
      accept.style.opacity = ok ? "1" : "0.45";
    }

    if (localStorage.getItem(KEY) !== VER) {
      box.style.display = "flex";
    } else {
      box.style.display = "none";
    }

    check1.addEventListener("change", updateAcceptState);
    check2.addEventListener("change", updateAcceptState);
    updateAcceptState();

    accept.addEventListener("click", function () {
      if (!check1.checked || !check2.checked) return;
      try {
        localStorage.setItem(KEY, VER);
        localStorage.setItem("bhargav_policy_date", new Date().toISOString());
      } catch (e) {}
      box.style.display = "none";
    });

    decline.addEventListener("click", function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      document.body.innerHTML =
        '<div style="text-align:center;padding:60px;font-family:system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;">' +
        '<h2 style="margin:0 0 12px;">Access Declined</h2>' +
        '<p style="line-height:1.6;color:#333;">You must accept the Policy Centre (Version 3.0) to view this Portfolio.</p>' +
        '<p style="font-size:13px;color:#666;margin-top:8px;">Grievance Officer: bhargavsinh.bca@gmail.com</p>' +
        '<button onclick="location.reload()" style="margin-top:20px;padding:11px 20px;border-radius:8px;border:0;background:#111;color:#fff;font-weight:600;cursor:pointer;">Try again</button>' +
        '</div>';
    });
  }

  var root = getRoot();
  Promise.all([
    loadPartial("[data-include='header']", "header.html", root),
    loadPartial("[data-include='footer']", "footer.html", root)
  ]).then(function () {
    initNav();
    initPolicyGate();
  });
})();
