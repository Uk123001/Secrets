/* stage3.js — Stage 3 · The Graveling End 💀  (includes the hidden lab, panel puzzle and cutscene) */
(function () {
  'use strict';
  var S = window.Secrets, B = 'Images/Stage 3/';
  var PH = ['3.1', '3.2', '3.3', '3.3.1', '3.4.1', '3.4.0', '3.4', '3.5', '4.0.0', '4.0.1', '4.1', '4.2', '4.3', '4.4'];
  function P(p) { return B + (p.charAt(0) === '4' ? 'Hidden/Phases/' : 'Phases/') + p + '.png'; }
  function I(n) { return B + 'Items/' + n + '.png'; }
  function C(n) { return B + 'Hidden/Cutscene/' + n + '.png'; }
  function at(g) { var a = arguments; for (var i = 1; i < a.length; i++) if (g.phase === a[i]) return true; return false; }

  /* panel puzzle: repeat the flashing 4-colour pattern to cut the alarm */
  function simon(g, ok) {
    var cols = ['#e8341c', '#2fbf4a', '#2f7bff', '#ffb21c'], seq = [], pos = 0, live = false, i;
    for (i = 0; i < 4; i++) seq.push(Math.floor(Math.random() * 4));
    var w = document.createElement('div');
    w.innerHTML = '<p style="margin:0">The panel is flashing a pattern. Repeat it to cut the alarm.</p><div class="simon"></div><p class="msg" style="min-height:24px;font-weight:800"></p><button class="btn-s" type="button" id="sAgain">↻ Show the pattern again</button>';
    var grid = w.querySelector('.simon'), msg = w.querySelector('.msg'), pads = [];
    cols.forEach(function (c, n) {
      var b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.style.color = c; b.setAttribute('aria-label', 'pad ' + (n + 1));
      b.addEventListener('click', function () { press(n); }); grid.appendChild(b); pads.push(b);
    });
    function flash(n) { pads[n].classList.add('lit'); setTimeout(function () { pads[n].classList.remove('lit'); }, 480); }
    function play() {
      live = false; pos = 0; msg.style.color = '#7a1208'; msg.textContent = 'Watch…';
      seq.forEach(function (n, k) { setTimeout(function () { flash(n); }, 500 + k * 800); });
      setTimeout(function () { live = true; msg.textContent = 'Your turn!'; }, 500 + seq.length * 800);
    }
    function press(n) {
      if (!live) return; flash(n);
      if (n === seq[pos]) {
        pos++;
        if (pos === seq.length) { live = false; msg.style.color = '#1f7a2c'; msg.textContent = 'Alarm disarmed!'; setTimeout(function () { m.close(); ok(); }, 800); }
      } else { live = false; msg.style.color = '#b3140a'; msg.textContent = 'Wrong! Watch again…'; grid.classList.remove('shake'); void grid.offsetWidth; grid.classList.add('shake'); setTimeout(play, 1000); }
    }
    w.querySelector('#sAgain').addEventListener('click', play);
    var m = g.puzzle('🖥️ Control panel', w); play();
  }

  /* cutscene: 7 memory frames, then back to the lab */
  var LINES = [
    'I got lost in the forest and I was looking for food. Then Mr. Brown took me in. I was not a normal kid. I was a wolf human hybrid. Mr. Brown, fascinated with my abilities, experimented on me.',
    'I grew old yet he still remained cold towards me.',
    'They captured me in a green tube to study me in detail. It hurt me a lot.',
    'One day, something went wrong. I got into a rage. The scientists were concerned. Dad... I mean Mr. Brown was timid at once.',
    'As I started to phase out, I saw it: all this time he hid the love from me. But I saw a glint of sadness in his eyes. He was my Dad.',
    "Ahh my head hurts. What's this? Why am I remembering this? Is it... can it be... It's me. I am the experiment.",
    'It was me all along. Dad... I have to keep going...'
  ];
  function cutscene(done) {
    var k = 0, ov = document.createElement('div'); ov.className = 'cut';
    ov.innerHTML = '<img class="cut-img" alt="Memory"><div class="bubble" style="transform:none"><div class="rib">Memory</div><div class="txt"></div><div class="foot" style="gap:10px"></div></div>';
    document.body.appendChild(ov);
    var im = ov.querySelector('img'), tx = ov.querySelector('.txt'), ft = ov.querySelector('.foot');
    function show() {
      im.src = C(k + 1); tx.textContent = LINES[k]; ft.innerHTML = '';
      var skip = document.createElement('button'); skip.className = 'btn-s btn-red'; skip.textContent = 'Skip ⏭'; skip.onclick = end; ft.appendChild(skip);
      var nx = document.createElement('button'); nx.className = 'btn-s'; nx.textContent = k < LINES.length - 1 ? 'Next ▶' : 'Continue ▶';
      nx.onclick = function () { k++; if (k >= LINES.length) end(); else show(); }; ft.appendChild(nx); nx.focus();
    }
    function end() { ov.remove(); done(); }
    show();
  }

  S.startStage({
    key: 's3', name: 'Stage 3 · The Graveling End', defaultTitle: 'The Graveling End', start: '3.1', src: P,
    preload: PH.map(P).concat(['A', 'Note', 'Spider Key'].map(I), [1, 2, 3, 4, 5, 6, 7].map(C)),
    hotspots: [
      /* ---- hidden lab ---- */
      { n: 'Keyhole', b: [47, 45, 61, 63], on: function (g) { return at(g, '4.0.0'); }, act: function (g) {
        g.set('4.0.1'); g.lock(1300, g.ph('4.1'));
      } },
      { n: 'Desk note', b: [38, 57, 54, 66], on: function (g) { return at(g, '4.1'); }, act: function (g) {
        g.say(S.steps('Desk note', [
          'A note that says, "BEWARE! for any one here, run when you still can, there is an experiment on the loose!"',
          'Behind it, it says, "It\'s You! Wake Up!"',
          { t: 'Suddenly, the alarm starts!', before: g.ph('4.2') },
          { t: 'I have to escape!', after: function () { g.add('Note', I('Note')); } }
        ]));
      } },
      { n: 'Panel', b: [72, 32, 88, 48], on: function (g) { return at(g, '4.1', '4.2'); }, act: function (g) {
        g.say(S.steps('Panel', ['Looks like this is worth the effort to get out of here.']), function () {
          if (g.phase === '4.2') simon(g, function () {
            g.set('4.3'); cutscene(g.ph('4.4'));
          });
        });
      } },
      { n: 'O2 cylinder', b: [88, 52, 100, 80], on: function (g) { return at(g, '4.1', '4.2', '4.3', '4.4'); }, act: function (g) {
        g.say(S.steps('O2 cylinder', ['Empty rusty cylinders, I wonder if there is pure air in them anymore.']));
      } },
      { n: 'O2 cylinder', b: [78, 72, 93, 84], on: function (g) { return at(g, '4.1', '4.2', '4.3', '4.4'); }, act: function (g) {
        g.say(S.steps('O2 cylinder', ['Empty rusty cylinders, I wonder if there is pure air in them anymore.']));
      } },
      { n: 'Exit ladder', b: [2, 5, 19, 72], on: function (g) { return at(g, '4.1', '4.2', '4.3', '4.4'); }, act: function (g) {
        if (g.phase === '4.4') g.say(S.steps('Exit', ['The exit! Hope this is the final exit.']), function () {
          g.f.hiddenDone = true; g.bonus += 10000;   // hidden stage reward: Stage 3 time drops by 10 s
          S.toast('🌙 Hidden stage cleared: −10 seconds off your Stage 3 time!');
          g.set(g.has('Spider Key') ? '3.4.0' : '3.3.1');
        });
        else if (g.phase === '4.1') g.say(S.steps('Exit', ['I should look around down here first.']));
        else g.say(S.steps('Exit', ['The hatch above is sealed shut. I need to cut the alarm first.']));
      } },
      /* ---- graveyard ---- */
      { n: 'Exit', b: [38, 32, 62, 98], on: function (g) { return at(g, '3.5'); }, act: function (g) {
        g.say(S.steps('Exit', ['The exit! Hope this is the final exit.']), g.complete);
      } },
      { n: 'Gate keyhole', b: [45, 53, 55, 69], on: function (g) { return at(g, '3.4'); }, act: function (g) {
        if (g.has('Spider Key')) g.say(S.steps('Spider Key', [{ t: 'Aha! It fits.', after: function () { g.remove('Spider Key'); g.set('3.5'); } }]));
      } },
      { n: 'Gate', b: [42, 24, 58, 40], on: function (g) { return at(g, '3.4.1', '3.4.0'); }, act: function (g) { g.set('3.4'); } },
      { n: 'Gate', b: [42, 24, 58, 40], on: function (g) { return at(g, '3.1', '3.2', '3.3', '3.3.1'); }, act: function (g) {
        g.say(S.steps('Gate', ['The gate is rusted shut. I need a key.']));
      } },
      { n: 'Glow', b: [60, 58, 70, 66], on: function (g) { return at(g, '3.3', '3.3.1'); }, act: function (g) {
        var next = g.phase === '3.3.1' ? '3.4.0' : '3.4.1';
        g.say(S.steps('Spider Key', [{ t: 'A spider-shaped key lies in the glow.', after: function () { g.add('Spider Key', I('Spider Key')); g.set(next); } }]));
      } },
      { n: 'Glowing flowers', b: [67, 70, 90, 92], on: function (g) { return at(g, '3.3', '3.4.1'); }, act: function (g) {
        g.say(S.steps('Glowing flowers', [{ t: 'The glowing flowers are hiding something beneath them…', after: g.ph('4.0.0') }]));
      } },
      { n: 'Grave', b: [73, 45, 91, 73], on: function (g) { return at(g, '3.1', '3.2'); }, act: function (g) {
        if (g.phase === '3.2' && g.has('A')) g.say(S.steps('Grave', [{ t: 'The letter fits. The name on the stone is whole again.', after: function () { g.remove('A'); g.set('3.3'); } }]));
        else g.say(S.steps('Grave', ['A letter is missing from the name on this grave.']));
      } },
      { n: 'Shine in the bush', b: [89, 76, 98, 89], on: function (g) { return at(g, '3.1'); }, act: function (g) {
        g.say(S.steps('A', [{ t: 'A letter. I think this is for the grave over there.', after: function () { g.add('A', I('A')); g.set('3.2'); } }]));
      } }
    ]
  });
})();
