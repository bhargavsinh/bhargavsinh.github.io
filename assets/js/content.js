/* V21.4 content behaviours (tabs, forms, filters) — ported from the original portfolio */
(function () {
  'use strict';
  var doc = document;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.error(e); } }
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Tabs
  safe(function () {
    var tabs = $$('.lang-tab'); if (!tabs.length) return;
    function pick(lang) {
      $$('.lang-pane').forEach(function (p) { p.classList.toggle('hidden', p.id !== 'content-' + lang); });
      tabs.forEach(function (t) { var a = t.getAttribute('data-arg') === lang; t.classList.toggle('gold', a); t.setAttribute('aria-selected', a ? 'true' : 'false'); t.tabIndex = a ? 0 : -1; });
    }
    tabs.forEach(function (t, i) {
      t.setAttribute('role', 'tab');
      on(t, 'click', function () { pick(t.getAttribute('data-arg')); });
      on(t, 'keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return;
        var nx = tabs[(i + n + tabs.length) % tabs.length]; nx.focus(); pick(nx.getAttribute('data-arg'));
      });
    });
    if (tabs[0].parentNode) tabs[0].parentNode.setAttribute('role', 'tablist');
    pick('en');
  });

  // Contact form
  safe(function () {
    var form = $('#appointment-form'); if (!form) return;
    var sel = $('#purpose-select'), other = $('#other-purpose-div'), oin = $('#specific-purpose-input');
    on(sel, 'change', function () { var o = sel.value === 'Other'; other.classList.toggle('hidden', !o); oin.required = o; if (!o) oin.value = ''; });
    var date = form.querySelector('input[type="date"]'); if (date) date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    var okBox = $('#success-message'), errBox = $('#error-message'), btn = $('#submit-button');
    if (okBox) okBox.classList.add('hidden'); if (errBox) errBox.classList.add('hidden');
    on(form, 'submit', function (e) {
      if (!window.fetch || !window.FormData) return;
      var hp = form.querySelector('[name="_gotcha"]'); if (hp && hp.value) { e.preventDefault(); return; }
      var last = parseInt(sess('bs_form_ts') || '0', 10);
      if (Date.now() - last < 8000) { e.preventDefault(); if (errBox) { errBox.classList.remove('hidden'); } return; }
      e.preventDefault(); sess('bs_form_ts', String(Date.now()));
      var label = btn.innerHTML; btn.disabled = true; btn.textContent = '…'; errBox.classList.add('hidden');
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.classList.add('hidden'); okBox.classList.remove('hidden'); })
        .catch(function () { errBox.classList.remove('hidden'); btn.disabled = false; btn.innerHTML = label; });
    });
  });

  // Genealogy filter
  safe(function () {
    var box = $('#gen-q'); if (!box) return;
    var lines = $$('.gl'), cnt = $('#gen-count'), total = lines.filter(function (l) { return l.classList.contains('n'); }).length;
    function norm(s) { return s.toLowerCase().normalize('NFC'); }
    var cache = lines.map(function (l) { return norm(l.textContent); });
    function run() {
      var q = norm(box.value.trim()), shown = 0;
      if (/^\d+$/.test(q)) {
        lines.forEach(function (l) { l.hidden = false; });
        var t = $('.gl[data-n="' + q + '"]');
        if (t) { t.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); }
        cnt.textContent = t ? 'Jumped to #' + q : 'No entry #' + q; return;
      }
      lines.forEach(function (l, i) { var m = !q || cache[i].indexOf(q) > -1; l.hidden = !m; if (m && l.classList.contains('n')) shown++; });
      cnt.textContent = q ? shown + ' of ' + total + ' entries' : total + ' entries';
    }
    on(box, 'input', run); run();
  });

  // Publications filter
  safe(function () {
    var q = $('#pub-q'); if (!q) return;
    var lang = $('#pub-lang'), st = $('#pub-status'), cnt = $('#pub-count'), cards = $$('.card.pub'), groups = $$('[data-group]');
    function norm(s) { return (s || '').toLowerCase().normalize('NFC'); }
    function run() {
      var t = norm(q.value.trim()), n = 0;
      cards.forEach(function (c) {
        var ok = (!t || (c.getAttribute('data-text') || '').indexOf(t) > -1) && (!lang.value || c.getAttribute('data-lang') === lang.value) && (!st.value || c.getAttribute('data-status') === st.value);
        c.hidden = !ok; if (ok) n++;
      });
      groups.forEach(function (g) { g.hidden = !$$('.card.pub:not([hidden])', g).length; });
      cnt.textContent = n + (n === 1 ? ' publication' : ' publications');
    }
    ['input', 'change'].forEach(function (e) { on(q, e, run); on(lang, e, run); on(st, e, run); }); run();
  });

  safe(function () { $$('[data-print]').forEach(function (b) { on(b, 'click', function () { window.print(); }); }); });
  safe(function () { $$('form[data-nosubmit]').forEach(function (f) { on(f, 'submit', function (e) { e.preventDefault(); }); }); });
})();
