/* stage2.js — Stage 2 · The Garden of Roses 🌹 */
(function () {
  'use strict';
  var S = window.Secrets, B = 'Images/Stage 2/';
  var PH = ['2.0', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6'];
  function P(p) { return B + 'Phases/' + p + '.png'; }
  function I(n) { return B + 'Items/' + n + '.png'; }
  function from(g, p) { return PH.indexOf(g.phase) >= PH.indexOf(p); }

  S.startStage({
    key: 's2', name: 'Stage 2 · The Garden of Roses', defaultTitle: 'The Garden of Roses', start: '2.0', src: P,
    preload: PH.map(P).concat(['Shovel', 'Rose', 'Fountain Key'].map(I)),
    hotspots: [
      { n: 'Hedge statue hands', b: [65, 34, 73, 42], act: function (g) {
        if (g.phase === '2.5' && g.has('Rose'))
          g.say(S.steps('Hedge statue', [
            { t: 'You place the rose in its true place and the exit path lights up.', before: function () { g.remove('Rose'); g.set('2.6'); } },
            'It whispers: "You may leave."', 'You exit.'
          ]), g.complete);
        else g.say(S.steps('Hedge statue', ['A beautiful hedge but it looks like it is missing something.']));
      } },
      { n: 'Hedge statue', b: [67, 20, 81, 62], act: function (g) { g.say(S.steps('Hedge statue', ['A beautiful hedge but it looks like it is missing something.'])); } },
      { n: 'Shovel', b: [83, 35, 90, 58], on: function (g) { return g.phase === '2.0'; }, act: function (g) {
        g.say(S.steps('Shovel', [{ t: 'Hah! A shovel, looks like it can be useful!', after: function () { g.add('Shovel', I('Shovel')); g.set('2.1'); } }]));
      } },
      { n: 'Dirt pile', b: [9, 56, 31, 71], on: function (g) { return g.phase === '2.0' || g.phase === '2.1'; }, act: function (g) {
        if (g.phase === '2.1' && g.has('Shovel')) g.say(S.steps('Dirt pile', [{ t: 'You dig through the loose soil with the shovel.', after: function () { g.remove('Shovel'); g.set('2.2'); } }]));
        else g.say(S.steps('Dirt pile', ['A pile of loose soil. Something may be buried here.']));
      } },
      { n: 'Golden rose', b: [10, 67, 23, 83], on: function (g) { return PH.indexOf(g.phase) < PH.indexOf('2.3'); }, act: function (g) {
        if (g.phase === '2.2') g.say(S.steps('Golden rose', [{ t: 'A radiant golden rose, I think I know where it goes!', after: function () { g.add('Rose', I('Rose')); g.set('2.3'); } }]));
        else g.say(S.steps('Golden rose', ['A golden rose glints among the red ones, but the soil nearby is in the way.']));
      } },
      { n: 'Valve', b: [44, 54, 56, 65], on: function (g) { return PH.indexOf(g.phase) < PH.indexOf('2.4'); }, act: function (g) {
        var a = 'Looks like a rusted pipe but I see something shining in the fountain.';
        if (g.phase === '2.3') g.say(S.steps('Valve', [a, { t: 'Let me stop it!', after: g.ph('2.4') }]));
        else g.say(S.steps('Valve', [a]));
      } },
      { n: 'Fountain key', b: [46, 64, 56, 72], on: function (g) { return g.phase === '2.4'; }, act: function (g) {
        g.say(S.steps('Fountain Key', [{ t: 'A key, but where is it used?', after: function () { g.add('Fountain Key', I('Fountain Key')); g.set('2.5'); } }]));
      } },
      { n: 'Fountain', b: [34, 22, 66, 56], act: function (g) {
        g.say(S.steps('Fountain', [from(g, '2.4') ? 'Kinda miss the fountain flow!' : 'A radiant flowing fountain of crystal clear water.']));
      } }
    ]
  });
})();
