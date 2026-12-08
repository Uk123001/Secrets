/* =========================================================
   SECRETS — engine.js  (shared escape-room engine used by every stage page)
   A stage config supplies: key, name, src(phase), start, hotspots[], intro(g), preload[]
   hotspot = { b:[x1,y1,x2,y2] in % of the picture, on:function(g)->bool, act:function(g) }
   Hotspots are rendered as a real <map>/<area> image map; list order = priority.
   ========================================================= */
(function () {
  'use strict';
  var S = window.Secrets, $ = S.$;

  S.startStage = function (cfg) {
    var U = S.requireLogin(); if (!U) return;
    var before = S.unlocks(U);
    if (!before[cfg.key]) { S.setFlash({ msg: '🔒 That stage is still locked.' }); location.replace('home.html'); return; }
    S.chrome(cfg.key);

    var img = $('#sceneImg'), map = $('#sceneMap'), scene = $('#scene'), hl = $('#hl'), col = $('#sceneCol'), invEl = $('#inv');
    var g = { phase: cfg.start, inv: [], f: {}, busy: false, done: false, t0: Date.now(), bonus: 0 };

    /* ----- preload every picture so a phase swaps instantly ----- */
    (cfg.preload || []).forEach(function (p) { var i = new Image(); i.src = p; });

    /* ----- API used by the stage files ----- */
    g.has = function (n) { return g.inv.some(function (x) { return x.n === n; }); };
    g.set = function (p) { g.phase = p; img.src = cfg.src(p); layout(); };
    g.ph = function (p) { return function () { g.set(p); }; };                 // step helper: () => set phase
    g.say = function (steps, done) { S.say(steps, function () { layout(); if (done) done(); }, cfg.defaultTitle); };
    g.add = function (n, src) {
      g.inv.push({ n: n, src: src });
      var d = document.createElement('div'); d.className = 'inv-item'; d.setAttribute('data-n', n);
      d.innerHTML = '<img src="' + src + '" alt="' + S.esc(n) + '"><span>' + S.esc(n) + '</span>';
      d.addEventListener('click', function () { S.modal({ title: S.esc(n), cls: 'win-item', body: '<img src="' + src + '" alt="' + S.esc(n) + '">' }); });
      invEl.appendChild(d);
    };
    g.remove = function (n) {                                                    // FIFO stack: the rest slide up
      g.inv = g.inv.filter(function (x) { return x.n !== n; });
      S.$$('.inv-item', invEl).forEach(function (d) { if (d.getAttribute('data-n') === n) { d.classList.add('out'); setTimeout(function () { d.remove(); }, 320); } });
    };
    g.lock = function (ms, fn) { g.busy = true; setTimeout(function () { g.busy = false; fn(); }, ms); };
    g.puzzle = function (title, body, opts) { return S.modal({ title: title, body: body, cls: 'win-center', onClose: opts && opts.onClose, sticky: true }); };
    g.complete = function (after) {
      if (g.done) return; g.done = true; clearInterval(timerId);
      var ms = Math.max(0, Date.now() - g.t0 - g.bonus), r = S.record(cfg.key, ms), now = S.unlocks(S.current()), newly = [];
      ['s2', 's3', 'sq'].forEach(function (k) { if (!before[k] && now[k]) newly.push(k); });
      S.setFlash({ stage: cfg.name, key: cfg.key, ms: ms, best: r.best, prev: r.prev, newly: newly });
      S.guard.active = false; location.href = 'home.html';
    };

    /* ----- timer (hrs / mins / secs) ----- */
    var tEl = $('#timer'), timerId = setInterval(tick, 200);
    function tick() {
      var s = Math.floor(Math.max(0, Date.now() - g.t0 - g.bonus) / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
      function p(n) { return n < 10 ? '0' + n : n; }
      tEl.innerHTML = '<b>' + p(h) + '</b><span>hrs</span><b>' + p(m) + '</b><span>mins</span><b>' + p(x) + '</b><span>secs</span>';
    }
    tick();

    /* ----- sizing: keep the 3:2 picture as large as the window allows ----- */
    function fit() {
      var cw = col.clientWidth, ch = col.clientHeight, narrow = window.innerWidth <= 820;
      var w = narrow ? cw : Math.min(cw, ch * 1.5); w = Math.max(w, 200);
      scene.style.width = w + 'px'; scene.style.height = (w / 1.5) + 'px';
      if (narrow) col.style.height = (w / 1.5) + 'px'; else col.style.height = '';
    }

    /* ----- image map ----- */
    function layout() {
      fit();
      var w = scene.clientWidth, h = scene.clientHeight;
      map.innerHTML = '';
      cfg.hotspots.forEach(function (hs) {
        if (hs.on && !hs.on(g)) return;
        var a = document.createElement('area'), b = hs.b;
        a.shape = 'rect'; a.href = '#'; a.alt = hs.n || 'item';
        a.coords = [b[0] * w / 100, b[1] * h / 100, b[2] * w / 100, b[3] * h / 100].map(Math.round).join(',');
        a.addEventListener('mouseenter', function () {
          hl.style.cssText = 'left:' + b[0] + '%;top:' + b[1] + '%;width:' + (b[2] - b[0]) + '%;height:' + (b[3] - b[1]) + '%';
          hl.classList.add('on'); img.style.cursor = 'pointer';
        });
        a.addEventListener('mouseleave', function () { hl.classList.remove('on'); img.style.cursor = ''; });
        a.addEventListener('click', function (e) {
          e.preventDefault(); hl.classList.remove('on');
          if (g.busy || g.done || S.dialogOpen) return;
          hs.act(g);
        });
        map.appendChild(a);
      });
    }
    window.addEventListener('resize', layout);
    img.addEventListener('load', layout);

    g.set(cfg.start);
    S.guard.active = true;      // timer is running: leaving needs confirmation
    layout();
    if (cfg.intro) cfg.intro(g);
    return g;
  };
})();
