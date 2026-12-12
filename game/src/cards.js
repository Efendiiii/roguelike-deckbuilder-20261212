// TIDEBOUND — cards.js
// Satu pekerjaan: definisi 24 kartu orisinal + cara tiap kartu bekerja.
// Nama, angka dan teks ditulis di sini; mesin giliran (combat.js) yang
// memanggil TB.CARDS[id].play(ctx). Tidak ada nama dari game kartu lain.
var TB = TB || {};

// ctx: { combat, card, target, player, log(), damage(), block(), draw(), heal(), wind() }
TB.CARDS = {
  // ---- Attacks (9) ----
  cannon: {
    name: 'Cannon Shot', cost: 2, type: 'Attack', target: 'enemy',
    text: 'Deal 9 damage. +4 if the target is Hooked.',
    play: function (c) {
      var d = 9 + (c.target.hooked > 0 ? 4 : 0);
      c.damage(c.target, d);
    },
  },
  harpoon: {
    name: 'Harpoon', cost: 1, type: 'Attack', target: 'enemy',
    text: 'Deal 4 damage. Hook the enemy for 2 turns.',
    play: function (c) { c.damage(c.target, 4); c.hook(c.target, 2); },
  },
  broadside: {
    name: 'Broadside', cost: 3, type: 'Attack', target: 'all',
    text: 'Deal 12 damage to ALL enemies.',
    play: function (c) {
      c.combat.enemies.forEach(function (e) { if (e.hp > 0) c.damage(e, 12); });
    },
  },
  cutlass: {
    name: 'Cutlass Swipe', cost: 1, type: 'Attack', target: 'enemy',
    text: 'Deal 6 damage.',
    play: function (c) { c.damage(c.target, 6); },
  },
  keg: {
    name: 'Powder Keg', cost: 2, type: 'Attack', target: 'enemy',
    text: 'Deal 8 damage. +6 if the target is Hooked.',
    play: function (c) {
      var d = 8 + (c.target.hooked > 0 ? 6 : 0);
      c.damage(c.target, d);
    },
  },
  ram: {
    name: 'Ram the Hull', cost: 1, type: 'Attack', target: 'enemy',
    text: 'Deal 5 damage. Gain 4 Block.',
    play: function (c) { c.damage(c.target, 5); c.block(4); },
  },
  grapeshot: {
    name: 'Grapeshot', cost: 1, type: 'Attack', target: 'all',
    text: 'Deal 3 damage to ALL enemies.',
    play: function (c) {
      c.combat.enemies.forEach(function (e) { if (e.hp > 0) c.damage(e, 3); });
    },
  },
  keelhaul: {
    name: 'Keelhaul', cost: 2, type: 'Attack', target: 'enemy',
    text: 'Deal 7 damage. Hook the enemy for 1 turn.',
    play: function (c) { c.damage(c.target, 7); c.hook(c.target, 1); },
  },
  longshot: {
    name: 'Longshot', cost: 2, type: 'Attack', target: 'enemy',
    text: 'Deal 11 damage.',
    play: function (c) { c.damage(c.target, 11); },
  },
  // ---- Skills (9) ----
  patch: {
    name: 'Patch Hull', cost: 1, type: 'Skill', target: 'self',
    text: 'Gain 8 Block.',
    play: function (c) { c.block(8); },
  },
  tradewind: {
    name: 'Trade Wind', cost: 1, type: 'Skill', target: 'self',
    text: 'Draw 2 cards.',
    play: function (c) { c.draw(2); },
  },
  evasive: {
    name: 'Evasive Maneuver', cost: 1, type: 'Skill', target: 'self',
    text: 'Gain 5 Block. Draw 1 card.',
    play: function (c) { c.block(5); c.draw(1); },
  },
  rally: {
    name: 'Rally the Crew', cost: 0, type: 'Skill', target: 'self',
    text: 'Gain 1 Wind.',
    play: function (c) { c.wind(1); },
  },
  spyglass: {
    name: 'Spyglass', cost: 0, type: 'Skill', target: 'self',
    text: 'Draw 1 card.',
    play: function (c) { c.draw(1); },
  },
  batten: {
    name: 'Batten Down', cost: 2, type: 'Skill', target: 'self',
    text: 'Gain 12 Block.',
    play: function (c) { c.block(12); },
  },
  bilge: {
    name: 'Bilge Pump', cost: 1, type: 'Skill', target: 'self',
    text: 'Heal 4 HP.',
    play: function (c) { c.heal(4); },
  },
  ropetrick: {
    name: 'Rope Trick', cost: 1, type: 'Skill', target: 'enemy',
    text: 'Weaken an enemy for 2 turns: it deals 25% less damage.',
    play: function (c) { c.weaken(c.target, 2); },
  },
  crowsnest: {
    name: "Crow's Nest", cost: 1, type: 'Skill', target: 'self',
    text: 'Gain 1 Wind. Draw 1 card.',
    play: function (c) { c.wind(1); c.draw(1); },
  },
  // ---- Powers (6) ----
  powderhorn: {
    name: 'Powder Horn', cost: 1, type: 'Power', target: 'self',
    text: 'Your attacks deal +2 damage for the rest of this combat.',
    play: function (c) { c.combat.powerBonus += 2; c.log('Powder Horn lit: attacks +2'); },
  },
  saltrations: {
    name: 'Salt Rations', cost: 1, type: 'Power', target: 'self',
    text: 'Heal 2 HP at the start of each of your turns.',
    play: function (c) { c.combat.regen += 2; c.log('Salt Rations stowed: heal 2 each turn'); },
  },
  stormsail: {
    name: 'Storm Sail', cost: 2, type: 'Power', target: 'self',
    text: 'Gain +1 Wind at the start of each of your turns.',
    play: function (c) { c.combat.windBonus += 1; c.log('Storm Sail raised: +1 Wind each turn'); },
  },
  figuregaze: {
    name: "Figurehead's Gaze", cost: 1, type: 'Power', target: 'all',
    text: 'Hook ALL enemies for 2 turns.',
    play: function (c) {
      c.combat.enemies.forEach(function (e) { if (e.hp > 0) c.hook(e, 2); });
    },
  },
  sharkbait: {
    name: 'Shark Bait', cost: 1, type: 'Attack', target: 'enemy',
    text: 'Deal 3 damage. Draw 1 card.',
    play: function (c) { c.damage(c.target, 3); c.draw(1); },
  },
  tidecall: {
    name: 'Tidecall', cost: 2, type: 'Attack', target: 'all',
    text: 'Deal 5 damage to ALL enemies. Gain 5 Block.',
    play: function (c) {
      c.combat.enemies.forEach(function (e) { if (e.hp > 0) c.damage(e, 5); });
      c.block(5);
    },
  },
};

TB.CARD_IDS = Object.keys(TB.CARDS);

// Cari kartu dari namanya (dipakai log + adegan screenshot).
TB.cardByName = function (name) {
  for (var i = 0; i < TB.CARD_IDS.length; i++) {
    if (TB.CARDS[TB.CARD_IDS[i]].name === name) return TB.CARD_IDS[i];
  }
  return null;
};

// Semua kartu bertipe tertentu — kombo Harpoon/Hooked hidup dari sini:
// Harpoon + Keelhaul + Figurehead's Gaze memberi Hooked, lalu
// Cannon Shot + Powder Keg memakannya untuk damage bonus.
TB.cardsOfType = function (type) {
  return TB.CARD_IDS.filter(function (id) { return TB.CARDS[id].type === type; });
};

// Hitung komposisi deck per tipe — dipakai layar statistik (mendatang)
// dan untuk memastikan starter deck punya Attack + Skill yang seimbang.
TB.countCardsByType = function (deck) {
  var out = { Attack: 0, Skill: 0, Power: 0 };
  deck.forEach(function (id) {
    var t = TB.CARDS[id] ? TB.CARDS[id].type : null;
    if (t && out[t] !== undefined) out[t]++;
  });
  return out;
};

// Tiga kartu hadiah acak (tidak mengulang kartu yang sama dalam satu tawaran).
TB.rewardChoices = function () {
  var pool = TB.rng.shuffle(TB.CARD_IDS);
  return pool.slice(0, 3);
};
