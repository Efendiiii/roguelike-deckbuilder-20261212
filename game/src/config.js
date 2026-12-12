// TIDEBOUND — config.js
// Satu pekerjaan: semua angka tuning + konstanta layar + state global.
// File lain membaca TB.* dari sini; tidak ada logika giliran di sini.
var TB = TB || {};

TB.VERSION = '1.0.0';
TB.SCREENS = ['menu', 'map', 'combat', 'reward', 'rest', 'treasure', 'win', 'lose'];
TB.W = 1280;
TB.H = 800;

// Warna laut dalam + emas + kayu kapal.
TB.COLORS = {
  seaDeep: '#06263e',
  sea: '#0a3a5c',
  seaLight: '#12567f',
  foam: '#bfe6f2',
  gold: '#e8b64c',
  goldDim: '#a8823a',
  wood: '#7a4a26',
  woodDark: '#4c2c15',
  parchment: '#e9d9a8',
  ink: '#1d2b36',
  hp: '#e05252',
  hpBack: '#3a1518',
  block: '#7fb3d5',
  wind: '#7fd4c1',
  cardBack: '#274b63',
  enemyHp: '#c0392b',
};

TB.PLAYER = {
  maxHp: 50,
  startGold: 40,
  handSize: 5,
  startWind: 3,
  startDeck: [
    'cannon', 'cannon', 'harpoon', 'harpoon', 'cutlass', 'cutlass',
    'patch', 'patch', 'tradewind', 'spyglass',
  ],
};

// Layout combat (canvas 1280x800).
TB.LAYOUT = {
  handY: 560,          // garis atas kartu tangan
  cardW: 168,
  cardH: 224,
  cardGap: 12,
  enemyY: 190,         // garis atas area musuh
  enemyW: 220,
  enemyH: 230,
  endTurn: { x: 1120, y: 470, w: 130, h: 52 },
  deckPile: { x: 28, y: 640, w: 92, h: 120 },
  discardPile: { x: 1160, y: 640, w: 92, h: 120 },
  windOrb: { x: 96, y: 520, r: 44 },
  ship: { x: 90, y: 300, w: 210, h: 130 },
};

// Layout peta laut (sea chart).
TB.MAP = {
  left: 150,
  right: 1130,
  top: 185,
  bottom: 640,
  nodeR: 30,
  floors: 6, // lantai 0..4 + lantai boss (5)
};

// Kecepatan animasi; selftest/scene memakai TB.fast = true.
TB.fast = false;
TB.muted = false;

// State run yang hidup selama satu sesi main.
TB.state = null;   // { screen, run, combat, ... } — dibuat main.js
TB.floaters = [];  // {x,y,text,color,t}
TB.shake = 0;      // kekuatan getar layar, meluruh tiap frame
TB.log = [];       // baris log tempur, maks 5 tampil
