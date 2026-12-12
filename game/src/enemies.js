// TIDEBOUND — enemies.js
// Satu pekerjaan: definisi musuh orisinal + pola intent mereka.
// Intent dipilih tiap giliran musuh; render.js menggambar ikon intent-nya.
var TB = TB || {};

// kind: 'shark' | 'siren' | 'serpent' | 'kraken' | 'galleon' | 'boss'
// intent: { kind: 'attack'|'block'|'buff'|'debuff', value, text }
TB.ENEMIES = {
  shark: {
    name: 'Reef Shark', kind: 'shark', hp: 22, gold: 12,
    intents: function (e, turn) {
      return turn % 3 === 2
        ? { kind: 'attack', value: 8, text: 'Attack 8' }
        : { kind: 'attack', value: 5, text: 'Attack 5' };
    },
  },
  siren: {
    name: 'Siren of the Shoals', kind: 'siren', hp: 18, gold: 14,
    intents: function (e, turn) {
      if (turn % 3 === 0) return { kind: 'debuff', value: 2, text: 'Weaken 2' };
      if (turn % 3 === 1) return { kind: 'block', value: 6, text: 'Block 6' };
      return { kind: 'attack', value: 4, text: 'Attack 4' };
    },
  },
  serpent: {
    name: 'Storm Serpent', kind: 'serpent', hp: 26, gold: 16,
    intents: function (e, turn) {
      if (turn % 3 === 0) return { kind: 'buff', value: 3, text: 'Surge +3' };
      return { kind: 'attack', value: 6 + e.strength, text: 'Attack ' + (6 + e.strength) };
    },
  },
  kraken: {
    name: 'Kraken', kind: 'kraken', hp: 34, gold: 20,
    intents: function (e, turn) {
      if (turn % 3 === 1) return { kind: 'block', value: 8, text: 'Block 8' };
      return { kind: 'attack', value: turn % 3 === 2 ? 9 : 7, text: 'Attack ' + (turn % 3 === 2 ? 9 : 7) };
    },
  },
  galleon: {
    name: 'Ghost Galleon', kind: 'galleon', hp: 40, gold: 30,
    intents: function (e, turn) {
      if (turn % 3 === 0) return { kind: 'block', value: 6, text: 'Block 6' };
      return { kind: 'attack', value: 9, text: 'Attack 9' };
    },
  },
  boss: {
    name: 'The Dread Kraken', kind: 'boss', hp: 52, gold: 60,
    intents: function (e, turn) {
      if (turn % 4 === 0) return { kind: 'block', value: 10, text: 'Block 10' };
      if (turn % 4 === 2) return { kind: 'debuff', value: 2, text: 'Weaken 2' };
      return { kind: 'attack', value: turn % 4 === 3 ? 10 : 7, text: 'Attack ' + (turn % 4 === 3 ? 10 : 7) };
    },
  },
};

// Pasangan musuh per jenis node. Elite memakai galleon + pendamping.
TB.encounterFor = function (nodeType) {
  if (nodeType === 'boss') return ['boss'];
  if (nodeType === 'elite') return TB.rng.chance(0.5) ? ['galleon', 'shark'] : ['kraken', 'siren'];
  var pool = [
    ['shark'], ['siren'], ['shark', 'siren'], ['serpent'],
    ['kraken'], ['serpent', 'shark'], ['siren', 'serpent'],
  ];
  return TB.rng.pick(pool).slice();
};

// Buat instance musuh tempur dari id definisi.
TB.makeEnemy = function (id) {
  var def = TB.ENEMIES[id];
  return {
    id: id, def: def, name: def.name, kind: def.kind,
    hp: def.hp, maxHp: def.hp, block: 0,
    strength: 0, weak: 0, hooked: 0, intent: null,
    x: 0, y: 0, w: TB.LAYOUT.enemyW, h: TB.LAYOUT.enemyH,
    flash: 0, // 1 saat baru kena hit (kedip merah)
  };
};
