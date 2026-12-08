/* login.js — register / login with a captcha that is generated, stored and verified through localStorage */
(function () {
  'use strict';
  var S = window.Secrets, $ = S.$, CAP = 'secrets_captcha';

  /* ---------- captcha ---------- */
  function newCaptcha(canvas) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', text = '';
    for (var i = 0; i < 5; i++) text += chars[Math.floor(Math.random() * chars.length)];
    localStorage.setItem(CAP, text);                         // stored locally, verified against it below
    var c = canvas.getContext('2d'), w = canvas.width, h = canvas.height, g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#fff1d6'); g.addColorStop(1, '#ffd9a0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (i = 0; i < 7; i++) { c.strokeStyle = 'hsla(' + (Math.random() * 30) + ',80%,40%,.55)'; c.lineWidth = 1 + Math.random() * 1.5; c.beginPath(); c.moveTo(Math.random() * w, Math.random() * h); c.lineTo(Math.random() * w, Math.random() * h); c.stroke(); }
    for (i = 0; i < text.length; i++) {
      c.save(); c.translate(20 + i * 29, h / 2 + (Math.random() * 8 - 4)); c.rotate((Math.random() - .5) * .6);
      c.font = 'bold ' + (28 + Math.random() * 6) + 'px Georgia'; c.fillStyle = '#7a1208'; c.textBaseline = 'middle'; c.fillText(text[i], -9, 0); c.restore();
    }
  }
  function checkCaptcha(val) { return val.trim().toUpperCase() === (localStorage.getItem(CAP) || '#'); }

  var rC = $('#rCanvas'), lC = $('#lCanvas');
  $('#rRefresh').addEventListener('click', function () { newCaptcha(rC); });
  $('#lRefresh').addEventListener('click', function () { newCaptcha(lC); });

  /* ---------- tabs ---------- */
  function show(which) {
    var reg = which === 'reg';
    $('#regPanel').classList.toggle('hide', !reg); $('#logPanel').classList.toggle('hide', reg);
    $('#tabReg').classList.toggle('sel', reg); $('#tabLog').classList.toggle('sel', !reg);
    newCaptcha(reg ? rC : lC);
  }
  $('#tabReg').addEventListener('click', function () { show('reg'); });
  $('#tabLog').addEventListener('click', function () { show('log'); });
  show(Object.keys(S.users()).length ? 'log' : 'reg');   // brand-new browser → register first

  function say(el, text, ok) { el.textContent = text; el.className = 'msg ' + (ok ? 'ok' : 'err'); }

  /* ---------- register ---------- */
  $('#regForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var u = $('#rUser').value.trim(), p = $('#rPass').value, m = $('#rMsg');
    if (!/^[A-Za-z0-9_]{3,16}$/.test(u)) return say(m, 'Username must be 3–16 letters, digits or _.');
    if (p.length < 4) return say(m, 'Password needs at least 4 characters.');
    if (!checkCaptcha($('#rCap').value)) { newCaptcha(rC); $('#rCap').value = ''; return say(m, 'Captcha did not match — here is a new one.'); }
    if (!S.register(u, p)) { newCaptcha(rC); return say(m, 'That username is taken. Try another.'); }
    say(m, '🎉 New user created! Taking you to login…', true);
    $('#regForm').reset(); localStorage.removeItem(CAP);
    setTimeout(function () { show('log'); $('#lUser').value = u; $('#lPass').focus(); say($('#lMsg'), '', true); }, 1500);   // redirect to login tab
  });

  /* ---------- login ---------- */
  $('#logForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var u = $('#lUser').value.trim(), p = $('#lPass').value, m = $('#lMsg');
    if (!u || !p) return say(m, 'Enter your username and password.');
    if (!checkCaptcha($('#lCap').value)) { newCaptcha(lC); $('#lCap').value = ''; return say(m, 'Captcha did not match — here is a new one.'); }
    if (!S.login(u, p)) { newCaptcha(lC); $('#lCap').value = ''; return say(m, 'Wrong username or password.'); }
    localStorage.removeItem(CAP); say(m, 'Welcome, detective!', true);
    setTimeout(function () { location.href = 'home.html'; }, 400);
  });
})();
