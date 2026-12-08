/* stage4.js — Stage ? · The Mystery of Oz 💎  (secret level) */
(function () {
  'use strict';
  var S = window.Secrets, B = 'Images/Stage 4/';
  var PH = ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8', '4.9', '4.10'];
  function P(p) { return B + 'Phases/' + p + '.png'; }
  function I(n) { return B + 'Items/' + n + '.png'; }
  function at(g) { var a = arguments; for (var i = 1; i < a.length; i++) if (g.phase === a[i]) return true; return false; }
  function idx(g) { return PH.indexOf(g.phase); }

  S.startStage({
    key: 'sq', name: 'Stage ? · The Mystery of Oz', defaultTitle: 'The Mystery of Oz', start: '4.1', src: P,
    preload: PH.map(P).concat(['Hat', 'Slipper', 'Crystal'].map(I)),
    hotspots: [
      { n: 'Exit', b: [38, 40, 54, 72], on: function (g) { return at(g, '4.10'); }, act: function (g) {
        g.say(S.steps('Exit', [
          'You finally left the labyrinth! Great Job on finding this secret level. This is the True Ending!',
          'You escaped the Labyrinth, yet there is more to come!'
        ]), g.complete);
      } },
      { n: 'Wizard head', b: [69, 6, 83, 46], act: function (g) {
        if (g.phase === '4.9' && g.has('Crystal'))
          g.say(S.steps('Wizard head', [
            { t: 'The wizard glows with a radiant blue glow!', before: function () { g.remove('Crystal'); g.set('4.10'); } },
            '"You brought me back to life! Here, the exit is now yours!"'
          ]));
        else if (g.phase === '4.10') g.say(S.steps('Wizard head', ['The wizard glows with a radiant blue glow!']));
        else g.say(S.steps('Wizard head', ['Looks like the statue in honour of the great Emerald City wizard! Looks like it is missing a piece!']));
      } },
      { n: 'Slipper in the bush', b: [86, 66, 97, 78], on: function (g) { return at(g, '4.1'); }, act: function (g) {
        g.say(S.steps('Slipper', [{ t: 'A shining ruby slipper, looks like I know where it goes!', after: function () { g.add('Slipper', I('Slipper')); g.set('4.2'); } }]));
      } },
      { n: 'Box', b: [0, 66, 37, 100], act: function (g) {
        if (g.phase === '4.2' && g.has('Slipper'))
          g.say(S.steps('Box', [{ t: 'You placed the slipper and it fit perfectly. Suddenly the hat rises up! You are now able to take the hat.', before: function () { g.remove('Slipper'); g.set('4.3'); } }]));
        else if (idx(g) >= PH.indexOf('4.3')) g.say(S.steps('Box', ['You placed the slipper!']));
        else g.say(S.steps('Box', ['It is missing a slipper.']));
      } },
      { n: 'Hat', b: [59, 48, 79, 72], on: function (g) { return at(g, '4.3'); }, act: function (g) {
        g.say(S.steps('Hat', [
          'Looks like a hat… it starts to whisper.',
          '"Place me on my head!"',
          { t: 'Seems like it belongs to the cat?', after: function () { g.add('Hat', I('Hat')); g.set('4.4'); } }
        ]));
      } },
      { n: 'Hat', b: [59, 73, 74, 92], on: function (g) { return at(g, '4.1', '4.2'); }, act: function (g) {
        g.say(S.steps('Hat', ['A hat with a red ribbon. It will not budge from the ground.']));
      } },
      { n: 'Cat', b: [4, 32, 18, 47], on: function (g) { return at(g, '4.1', '4.2', '4.3', '4.4'); }, act: function (g) {
        if (g.phase === '4.4' && g.has('Hat'))
          g.say(S.steps('Cat', [
            { t: 'The hat shines as it is placed on his head.', before: function () { g.remove('Hat'); g.set('4.5'); } },
            { t: 'He teleports away… Suddenly he appears in front of you!', before: g.ph('4.6') },
            '"Hello Human, thank you for getting my hat!"',
            'You ask, "Is there a way to leave this place?"',
            'He says, "Restore the broken crystal and free the wizard to get to the exit!"',
            { t: 'He disappears in a flash.', after: g.ph('4.7') }
          ]));
        else g.say(S.steps('Cat', ['Looks kinda creepy ><']));
      } },
      { n: 'Crystal', b: [43, 63, 58, 86], on: function (g) { return at(g, '4.7'); }, act: function (g) {
        g.say(S.steps('Crystal', [{ t: 'A shining crystal made of ultramarine blue geodes!', after: function () { g.add('Crystal', I('Crystal')); g.set('4.8'); } }]));
      } },
      { n: 'Small crystal', b: [1, 50, 7, 63], on: function (g) { return at(g, '4.8'); }, act: function (g) {
        g.say(S.steps('Small crystal', [{ t: 'A small shard glints beside the path. It joins the crystal you carry.', after: g.ph('4.9') }]));
      } },
      { n: 'Fountain', b: [30, 22, 66, 62], act: function (g) {
        g.say(S.steps('Fountain', ['A fountain full of yummy gooeyness of Chocolate! A treat to the eyes!']));
      } }
    ]
  });
})();
