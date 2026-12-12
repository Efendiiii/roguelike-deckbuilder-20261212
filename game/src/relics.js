// TIDEBOUND — relics.js
// Satu pekerjaan: definisi 7 relic orisinal + kapan efeknya menyala.
// Relic didapat dari node treasure / elite; efeknya dibaca combat.js.
var TB = TB || {};

TB.RELICS = {
  compass: {
    name: 'Brass Compass', icon: '◎',
    text: 'Draw 1 extra card on the first turn of each combat.',
  },
  figurehead: {
    name: 'Gilded Figurehead', icon: '♛',
    text: 'Start each combat with 8 Block.',
  },
  powderhorn: {
    name: 'Powder Horn', icon: '✦',
    text: 'Your first attack each combat deals +4 damage.',
  },
  doubloon: {
    name: 'Lucky Doubloon', icon: '◉',
    text: 'Gain 12 extra gold after each combat.',
  },
  spyglass: {
    name: 'Spyglass', icon: '⌖',
    text: 'Draw 1 extra card on the first turn of each combat.',
  },
  anchor: {
    name: 'Iron Anchor', icon: '⚓',
    text: 'Start each combat with 6 Block.',
  },
  bell: {
    name: "Ship's Bell", icon: '♪',
    text: 'Heal 5 HP after each combat.',
  },
};

TB.RELIC_IDS = Object.keys(TB.RELICS);

// Nama relic yang dimiliki run, untuk HUD / layar menang.
TB.relicNames = function (run) {
  return (run ? run.relics : []).map(function (id) { return TB.RELICS[id].name; });
};

TB.relicById = function (id) { return TB.RELICS[id] || null; };

// Satu baris "Nama — efek" untuk log hadiah treasure.
TB.describeRelic = function (id) {
  var r = TB.RELICS[id];
  return r ? r.name + ' — ' + r.text : 'Unknown relic';
};

// Relic acak yang belum dimiliki run ini.
TB.randomRelic = function (owned) {
  var pool = TB.RELIC_IDS.filter(function (id) { return owned.indexOf(id) < 0; });
  if (!pool.length) return null;
  return TB.rng.pick(pool);
};

TB.hasRelic = function (run, id) {
  return run && run.relics.indexOf(id) >= 0;
};
