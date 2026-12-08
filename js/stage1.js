/* stage1.js — Stage 1 · The Room of History 🚪 */
(function () {
  'use strict';
  var S = window.Secrets, B = 'Images/Stage 1/';
  var PH = ['1.0', '1.1', '1.2', '1.3', '1.4', '1.5', '1.6'];
  function P(p) { return B + 'Phases/' + p + '.png'; }
  function I(n) { return B + 'Items/' + n + '.png'; }
  function from(g, p) { return PH.indexOf(g.phase) >= PH.indexOf(p); }

  /* keypad puzzle — the code is on the Code item (1976) */
  function keypad(g, ok) {
    var CODE = '1976', val = '', w = document.createElement('div');
    w.innerHTML = '<div class="code-screen" id="ks">&nbsp;</div><div class="keypad"></div><p class="msg" id="km" style="min-height:24px;margin:10px 0 4px;font-weight:700"></p>' +
      '<button class="btn-s" id="kLook" type="button">📜 Look at the Code</button><div id="kImg" style="display:none;margin-top:12px"><img src="' + I('Code') + '" alt="Code" style="width:100%"></div>';
    var pad = w.querySelector('.keypad'), scr = w.querySelector('#ks'), msg = w.querySelector('#km');
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'].forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = k; pad.appendChild(b);
      b.addEventListener('click', function () {
        if (k === 'C') val = '';
        else if (k === '↵') return enter();
        else if (val.length < 4) val += k;
        scr.innerHTML = val || '&nbsp;'; msg.textContent = '';
      });
    });
    w.querySelector('#kLook').addEventListener('click', function () { var d = w.querySelector('#kImg'); d.style.display = d.style.display === 'none' ? 'block' : 'none'; });
    var m = g.puzzle('🔢 Keypad', w);
    function enter() {
      if (val === CODE) { msg.style.color = '#1f7a2c'; msg.textContent = 'ACCESS GRANTED'; setTimeout(function () { m.close(); ok(); }, 450); }
      else { msg.style.color = '#b3140a'; msg.textContent = 'Wrong code.'; scr.classList.remove('shake'); void scr.offsetWidth; scr.classList.add('shake'); val = ''; scr.innerHTML = '&nbsp;'; }
    }
  }

  S.startStage({
    key: 's1', name: 'Stage 1 · The Room of History', defaultTitle: 'The Room of History', start: '1.0', src: P,
    preload: PH.map(P).concat(['Code', 'Cabinet Key', 'Exit Key'].map(I)),
    intro: function (g) {
      g.say(S.steps('Prologue', [
        'You enter a competition for pie eating and out of nowhere you drop into the floor. Waking up, you find yourself hazy of your memories.',
        '"Where am I? I have to get back, the prize is waiting for the best champion of pie eating, me! :D"'
      ]));
    },
    hotspots: [
      { n: 'Exit door', b: [82, 6, 98, 63], act: function (g) {
        if (g.phase === '1.5' && g.has('Exit Key'))
          g.say(S.steps('Exit door', [{ t: 'The exit door opens and you enter into a garden of roses.', before: function () { g.remove('Exit Key'); g.set('1.6'); } }]), g.complete);
        else g.say(S.steps('Exit door', ['The door needs a key!']));
      } },
      { n: 'Cabinet key', b: [77, 25, 84, 35], on: function (g) { return g.phase === '1.1'; }, act: function (g) {
        g.say(S.steps('Venus Flytrap', [
          'You read an incantation behind the paper and the Venus Fly trap becomes frail and weak. Taking this as a chance, you grab the key!',
          { t: 'You found the cabinet key!', h: 'Cabinet key', after: function () { g.add('Cabinet Key', I('Cabinet Key')); g.set('1.2'); } }
        ]));
      } },
      { n: 'Venus Flytrap', b: [64, 15, 83, 42], act: function (g) {
        g.say(S.steps('Venus Flytrap', [from(g, '1.2') ? 'He looks weakened by the spell.' : 'It bites onto a key, every time you approach it, one of them growls at you.']));
      } },
      { n: 'Code', b: [58, 28, 65, 37], on: function (g) { return g.phase === '1.0'; }, act: function (g) {
        g.say(S.steps('Code', [{ t: 'Looks like some code, I wonder if it works for the keypad over there in the cabinet.', after: function () { g.add('Code', I('Code')); g.set('1.1'); } }]));
      } },
      { n: 'Owl figure', b: [51, 21, 59, 34], act: function (g) { g.say(S.steps('Owl figure', ['He looks at you in an eerie way.'])); } },
      { n: 'Broken window', b: [32, 2, 47, 38], act: function (g) { g.say(S.steps('Broken window', ['Looks like some thief came in and stole some riches.'])); } },
      { n: 'Keypad', b: [8, 32, 19, 47], on: function (g) { return g.phase === '1.3'; }, act: function (g) {
        keypad(g, function () { g.remove('Code'); g.say(S.steps('Keypad', [{ t: 'Click! The chest swings open.', after: g.ph('1.4') }])); });
      } },
      { n: 'Exit key', b: [11, 33, 19, 41], on: function (g) { return g.phase === '1.4'; }, act: function (g) {
        g.say(S.steps('Exit key', [{ t: 'You found the exit key!', after: function () { g.add('Exit Key', I('Exit Key')); g.set('1.5'); } }]));
      } },
      { n: 'Cabinet lock', b: [17.5, 30, 21.5, 37.5], on: function (g) { return g.phase === '1.2'; }, act: function (g) {
        if (g.has('Cabinet Key')) g.say(S.steps('Cabinet', [{ t: 'The key turns and the cabinet doors swing open.', after: function () { g.remove('Cabinet Key'); g.set('1.3'); } }]));
      } },
      { n: 'Cabinet', b: [6, 2, 29, 62], act: function (g) {
        g.say(S.steps('Cabinet', [from(g, '1.3') ? 'The cabinet stands open.' : 'The cabinet is locked. There is a small keyhole in its door.']));
      } }
    ]
  });
})();
