/* =========================================================
   SECRETS — common.js  (storage, session, header/nav, dialogue, modals)
   ========================================================= */
(function () {
  'use strict';
  var KU = 'secrets_users', KC = 'secrets_current', KFLASH = 'secrets_flash';
  var LIMIT_Q = 5 * 60 * 1000; // Stage ? unlocks if best S1+S2+S3 < 5 min
  var S = window.Secrets = {};
  var $ = S.$ = function (s, r) { return (r || document).querySelector(s); };
  S.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  S.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- tiny string hash (demo-grade, not real security) ---------- */
  S.hash = function (str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  };

  /* ---------- local-storage data layer ---------- */
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  S.users = function () { return read(KU, {}); };
  S.saveUsers = function (u) { write(KU, u); };
  S.currentKey = function () { return localStorage.getItem(KC); };
  S.current = function () { var k = S.currentKey(), u = S.users(); return k && u[k] ? u[k] : null; };
  S.register = function (name, pw) {
    var us = S.users(), key = name.toLowerCase();
    if (us[key]) return false;
    us[key] = { name: name, hash: S.hash(key + '::' + pw), created: Date.now(), times: {} };
    S.saveUsers(us); return true;
  };
  S.login = function (name, pw) {
    var key = name.toLowerCase(), u = S.users()[key];
    if (!u || u.hash !== S.hash(key + '::' + pw)) return false;
    localStorage.setItem(KC, key); return true;
  };
  S.logout = function () { localStorage.removeItem(KC); };
  S.requireLogin = function () { var u = S.current(); if (!u) { location.replace('login.html'); return null; } return u; };
  S.sum = function (t) { return (t.s1 || 0) + (t.s2 || 0) + (t.s3 || 0); };
  S.allThree = function (t) { return !!(t.s1 && t.s2 && t.s3); };
  S.unlocks = function (u) {
    var t = u.times || {};
    return { home: true, s1: true, s2: !!t.s1, s3: !!t.s2, sq: S.allThree(t) && S.sum(t) < LIMIT_Q };
  };
  /* save a finished run — only keeps it if it beats the stored best */
  S.record = function (key, ms) {
    var us = S.users(), u = us[S.currentKey()], prev = u.times[key], best = prev == null || ms < prev;
    if (best) u.times[key] = ms;
    S.saveUsers(us); return { best: best, prev: prev, ms: ms };
  };
  S.fmt = function (ms) {
    if (ms == null) return '—';
    var t = Math.round(ms / 100) / 10, h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = (t % 60).toFixed(1);
    if (s.length < 4) s = '0' + s;
    return (h ? h + ':' + (m < 10 ? '0' : '') : (m < 10 ? '0' : '')) + m + ':' + s;
  };
  S.setFlash = function (o) { try { sessionStorage.setItem(KFLASH, JSON.stringify(o)); } catch (e) { } };
  S.takeFlash = function () { var o = null; try { o = JSON.parse(sessionStorage.getItem(KFLASH)); sessionStorage.removeItem(KFLASH); } catch (e) { } return o; };

  /* ---------- JS hover effects (delegated) ---------- */
  var HOVER = '.fx,.nav-tab,.btn-s,.btn-ghost-green,.btn-ghost-red,.win-x,.inv-item,.keypad button,.simon button,.bubble .x';
  document.addEventListener('mouseover', function (e) { var el = e.target.closest && e.target.closest(HOVER); if (el) el.classList.add('js-hover'); });
  document.addEventListener('mouseout', function (e) { var el = e.target.closest && e.target.closest(HOVER); if (el && !el.contains(e.relatedTarget)) el.classList.remove('js-hover'); });
  document.addEventListener('click', function (e) { // ripple on buttons
    var b = e.target.closest && e.target.closest('.btn-s'); if (!b) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
    s.className = 'ripple'; s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
  });

  /* ---------- toast ---------- */
  S.toast = function (msg) {
    var t = document.createElement('div'); t.className = 'toast-s'; t.textContent = msg; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 350); }, 2600);
  };

  /* ---------- generic modal ---------- */
  S.modal = function (o) {
    var ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = '<div class="win ' + (o.cls || '') + '" role="dialog" aria-modal="true"><div class="win-bar"><span>' + (o.title || '') + '</span>' +
      (o.closable === false ? '' : '<button class="win-x" aria-label="Close">✕</button>') + '</div><div class="win-body"></div></div>';
    var body = $('.win-body', ov);
    if (typeof o.body === 'string') body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('show'); });
    var closed = false, api = {
      el: ov, body: body,
      close: function () { if (closed) return; closed = true; ov.classList.remove('show'); document.removeEventListener('keydown', esc); setTimeout(function () { ov.remove(); }, 200); if (o.onClose) o.onClose(); }
    };
    function esc(e) { if (e.key === 'Escape' && o.closable !== false) api.close(); }
    document.addEventListener('keydown', esc);
    var x = $('.win-x', ov); if (x) x.addEventListener('click', api.close);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov && o.closable !== false && !o.sticky) api.close(); });
    return api;
  };

  /* ---------- dialogue bubble ----------
     steps: string | {t:text, h:header, before:fn, after:fn}
     'before' runs when the step appears, 'after' when it is dismissed (so a new phase shows the instant the box closes). */
  S.dialogOpen = false;
  S.say = function (steps, done, defaultTitle) {
    steps = steps.map(function (s) { return typeof s === 'string' ? { t: s } : s; });
    var i = 0, ended = false, ov = document.createElement('div');
    ov.className = 'ov'; S.dialogOpen = true;
    ov.innerHTML = '<div class="bubble" role="dialog"><div class="rib"></div><button class="x" aria-label="Close">✕</button><div class="txt"></div><div class="foot"></div></div>';
    var host = $('#scene') || $('.stage-window');                       // inside a stage: the bubble lives inside the picture (bottom-left)
    if (host) ov.classList.add('in-stage');
    (host || document.body).appendChild(ov); requestAnimationFrame(function () { ov.classList.add('show'); });
    var rib = $('.rib', ov), txt = $('.txt', ov), foot = $('.foot', ov);
    function show() {
      var s = steps[i]; if (s.before) s.before();
      rib.textContent = s.h || defaultTitle || 'Secrets'; txt.textContent = s.t; foot.innerHTML = '';
      if (i < steps.length - 1) { var b = document.createElement('button'); b.className = 'btn-s'; b.textContent = 'Next ▶'; b.addEventListener('click', next); foot.appendChild(b); b.focus(); }
    }
    function next() { var s = steps[i]; if (s.after) s.after(); i++; if (i >= steps.length) end(); else show(); }
    function close() { // X: finish everything that was still pending, in order
      var s = steps[i]; if (s.after) s.after();
      for (var j = i + 1; j < steps.length; j++) { if (steps[j].before) steps[j].before(); if (steps[j].after) steps[j].after(); }
      end();
    }
    function end() {
      if (ended) return; ended = true; document.removeEventListener('keydown', key);
      ov.classList.remove('show'); setTimeout(function () { ov.remove(); }, 180);
      S.dialogOpen = false; if (done) done();
    }
    function key(e) { if (e.key === 'Escape') close(); else if ((e.key === 'Enter' || e.key === ' ') && i < steps.length - 1) { e.preventDefault(); next(); } }
    $('.x', ov).addEventListener('click', close); document.addEventListener('keydown', key); show();
  };

  /* helper: give every line the same header ribbon title */
  S.steps = function (h, arr) {
    return arr.map(function (s) { s = typeof s === 'string' ? { t: s } : s; s.h = s.h || h; return s; });
  };

  /* ---------- leave guard (stage timer running) ---------- */
  S.guard = { active: false };
  function go(href) { S.guard.active = false; location.href = href; }
  function askLeave(href) {
    var m = S.modal({
      title: 'Leave the stage?', cls: 'win-center', closable: false,
      body: '<p style="font-size:1.25rem;font-weight:800">U sure want to leave?</p><p>Your time for this stage will not be saved.</p>' +
        '<div style="display:flex;gap:18px;justify-content:center;margin-top:16px"><button class="btn-ghost-green" id="lvYes">YES</button><button class="btn-ghost-red" id="lvNo">NO</button></div>'
    });
    $('#lvYes', m.el).addEventListener('click', function () { go(href); });
    $('#lvNo', m.el).addEventListener('click', m.close);
  }

  /* ---------- header ribbon + nav tab + user panel ---------- */
  var NAV = [
    { k: 'home', t: '🏠 Home', href: 'home.html' },
    { k: 's1', t: '🚪 Stage 1', href: 'Stage%201.html' },
    { k: 's2', t: '🌹 Stage 2', href: 'Stage%202.html' },
    { k: 's3', t: '⚰️ Stage 3', href: 'Stage%203.html' },
    { k: 'sq', t: '💎 Stage ?', href: 'Stage%204.html' }
  ];
  var LOCK_MSG = { s2: 'Stage 2 unlocks when you finish Stage 1.', s3: 'Stage 3 unlocks when you finish Stage 2.', sq: 'Stage ? unlocks when the net time of Stages 1–3 is under 5 minutes.' };
  S.chrome = function (active) {
    var u = S.current(), unl = S.unlocks(u), host = $('#chrome');
    var items = NAV.map(function (n) {
      var locked = !unl[n.k];
      return '<li class="nav-item"><a class="nav-tab' + (n.k === active ? ' active' : '') + (locked ? ' locked' : '') + '" href="' + n.href + '" data-k="' + n.k + '"' + (locked ? ' aria-disabled="true"' : '') + '>' + (locked ? '🔒 ' : '') + n.t.replace(/^\S+\s/, locked ? '' : '$&') + '</a></li>';
    }).join('');
    host.innerHTML =
      '<div id="topbar"><header class="ribbon"><img class="logo" src="Logo.png" alt="Secrets logo"><div class="titles"><h1>SECRETS</h1>' +
      '<p>Everywhere there exist secrets, will you be the fastest to uncover them?</p></div><div class="spacer"></div></header>' +
      '<nav class="navbar navbar-expand-md navbar-dark nav-secrets"><div class="container-fluid px-0">' +
      '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu" aria-controls="navMenu" aria-expanded="false" aria-label="Menu"><span class="navbar-toggler-icon"></span></button>' +
      '<div class="collapse navbar-collapse" id="navMenu"><ul class="navbar-nav me-auto">' + items + '</ul>' +
      '<button class="nav-tab nav-user" id="userBtn">👤 ' + S.esc(u.name) + '</button></div></div></nav></div>';
    var tb = $('#topbar');
    function fit() { document.documentElement.style.setProperty('--top', tb.offsetHeight + 'px'); }
    fit(); window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(tb);
    S.$$('.nav-tab[data-k]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var k = a.getAttribute('data-k');
        if (a.classList.contains('locked')) { S.toast('🔒 ' + LOCK_MSG[k]); return; }
        if (k === active && !S.guard.active) { return; }
        if (S.guard.active) askLeave(a.getAttribute('href')); else go(a.getAttribute('href'));
      });
    });
    $('#userBtn').addEventListener('click', userPanel);
  };

  function userPanel() {
    var u = S.current(), t = u.times || {}, net = S.allThree(t) ? S.fmt(S.sum(t)) : '—';
    var rows = [['Stage 1', t.s1], ['Stage 2', t.s2], ['Stage 3', t.s3], ['Stage ?', t.sq]].map(function (r) {
      return '<div style="display:flex;justify-content:space-between;gap:30px;padding:5px 0;border-bottom:1px dashed #b3140a"><span>' + r[0] + '</span><b>' + S.fmt(r[1]) + '</b></div>';
    }).join('');
    var m = S.modal({
      title: 'Detective file', cls: 'win-center',
      body: '<div style="font-size:3rem">🕵️</div><h3 style="margin:4px 0 2px">' + S.esc(u.name) + '</h3>' +
        '<p style="margin:0 0 12px;opacity:.75">Joined ' + new Date(u.created).toLocaleDateString() + '</p>' +
        '<div style="max-width:300px;margin:0 auto 14px;text-align:left">' + rows +
        '<div style="display:flex;justify-content:space-between;gap:30px;padding:8px 0;font-size:1.1rem"><span>Net time (1–3)</span><b>' + net + '</b></div></div>' +
        '<button class="btn-s btn-red" id="lgBtn">Logout</button>'
    });
    $('#lgBtn', m.el).addEventListener('click', function () {
      var c = S.modal({
        title: 'Logout', cls: 'win-center', closable: false,
        body: '<p style="font-size:1.2rem;font-weight:800">Do you really want to logout?</p>' +
          '<div style="display:flex;gap:16px;justify-content:center;margin-top:14px"><button class="btn-s btn-red" id="lgYes">Logout</button><button class="btn-s btn-green" id="lgNo">Stay</button></div>'
      });
      $('#lgNo', c.el).addEventListener('click', c.close);
      $('#lgYes', c.el).addEventListener('click', function () { S.logout(); go('login.html'); });
    });
  }
})();
