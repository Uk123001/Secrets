/* home.js — dynamic leaderboard read straight from localStorage */
(function () {
  'use strict';
  var S = window.Secrets, $ = S.$, me = S.requireLogin();
  if (!me) return;
  S.guard.active = false;
  S.chrome('home');

  function row(rank, u, last, mine) {
    var t = u.times || {};
    return '<tr' + (mine ? ' class="me"' : '') + '><td>' + rank + '</td><td class="name">' + S.esc(u.name) + (mine ? ' ★' : '') + '</td>' +
      '<td>' + S.fmt(t.s1) + '</td><td>' + S.fmt(t.s2) + '</td><td>' + S.fmt(t.s3) + '</td><td>' + last + '</td></tr>';
  }
  var HEAD = function (lastCol) { return '<table class="lb"><thead><tr><th>S.No</th><th>Username</th><th>Stage 1</th><th>Stage 2</th><th>Stage 3</th><th>' + lastCol + '</th></tr></thead><tbody>'; };

  /* main board: finished-all-three players first by net time (least → most), then everyone still in progress */
  function mainTable() {
    var key = S.currentKey(), list = Object.keys(S.users()).map(function (k) { var u = S.users()[k]; return { k: k, u: u, t: u.times || {} }; });
    list.sort(function (a, b) {
      var fa = S.allThree(a.t), fb = S.allThree(b.t);
      if (fa !== fb) return fa ? -1 : 1;
      if (fa) return S.sum(a.t) - S.sum(b.t);
      var ca = [a.t.s1, a.t.s2, a.t.s3].filter(Boolean).length, cb = [b.t.s1, b.t.s2, b.t.s3].filter(Boolean).length;
      return cb - ca || S.sum(a.t) - S.sum(b.t) || a.u.name.localeCompare(b.u.name);
    });
    if (!list.length) return '<div class="empty">No detectives yet.</div>';
    return HEAD('Time taken') + list.map(function (r, i) {
      return row(i + 1, r.u, S.allThree(r.t) ? '<b>' + S.fmt(S.sum(r.t)) + '</b>' : '—', r.k === key);
    }).join('') + '</tbody></table>';
  }
  /* Stage ? board: same entries, ranked by the Stage ? time */
  function sqTable() {
    var key = S.currentKey(), list = Object.keys(S.users()).map(function (k) { return { k: k, u: S.users()[k] }; })
      .filter(function (r) { return r.u.times && r.u.times.sq; })
      .sort(function (a, b) { return a.u.times.sq - b.u.times.sq; });
    if (!list.length) return '<div class="empty">Nobody has escaped the Mystery of Oz yet. 💎</div>';
    return HEAD('Time taken (Stage ?)') + list.map(function (r, i) { return row(i + 1, r.u, '<b>' + S.fmt(r.u.times.sq) + '</b>', r.k === key); }).join('') + '</tbody></table>';
  }

  function render() { $('#lbHost').innerHTML = mainTable(); }
  render();
  window.addEventListener('storage', render);                 // another tab finished a stage → board updates live

  /* ---------- score banner after a stage ---------- */
  var f = S.takeFlash();
  if (f) {
    var html;
    if (f.msg) html = f.msg;
    else {
      html = '🕵️ <b>' + S.esc(f.stage) + '</b> cleared in <b>' + S.fmt(f.ms) + '</b>. ' +
        (f.best ? (f.prev == null ? 'First time on the board!' : 'New personal best! (was ' + S.fmt(f.prev) + ')') : 'Your best is still ' + S.fmt(f.prev) + '.');
      var names = { s2: 'Stage 2', s3: 'Stage 3', sq: 'Stage ?' };
      (f.newly || []).forEach(function (k) { html += '<br>🔓 ' + names[k] + ' unlocked!'; });
    }
    $('#flash').innerHTML = '<div class="flash">' + html + '</div>';
  }

  /* ---------- bouncing ? bubble → Stage ? leaderboard ---------- */
  $('#qBubble').addEventListener('click', function () {
    S.modal({ title: '💎 Stage ? — The Mystery of Oz', cls: 'wide', body: '<div class="lb-wrap table-responsive" style="border:3px solid #7a1208;border-radius:14px;overflow:hidden">' + sqTable() + '</div>' });
  });
})();
