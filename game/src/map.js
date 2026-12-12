// TIDEBOUND — map.js
// Satu pekerjaan: graf peta laut bercabang (node + jalan) + posisi layar.
// Lantai 0..4 bercabang, lantai 5 selalu boss. Run berakhir di boss.
var TB = TB || {};

// Jenis node per lantai (kolom). Tiap lantai punya 2-3 node.
TB.MAP_FLOORS = [
  ['combat', 'combat', 'combat'],
  ['combat', 'rest', 'combat'],
  ['elite', 'combat', 'treasure'],
  ['combat', 'rest', 'elite'],
  ['treasure', 'combat', 'rest'],
  ['boss'],
];

TB.NODE_LABEL = {
  combat: 'Combat', elite: 'Elite', rest: 'Rest',
  treasure: 'Treasure', boss: 'BOSS',
};

// Kemajuan run di peta: lantai yang sudah dilewati dari total lantai.
TB.mapProgress = function (map) {
  return { cleared: Math.max(0, map.floor + 1), total: TB.MAP_FLOORS.length };
};

TB.buildMap = function () {
  var M = TB.MAP;
  var floors = [];
  for (var f = 0; f < TB.MAP_FLOORS.length; f++) {
    var kinds = TB.MAP_FLOORS[f];
    var nodes = [];
    for (var i = 0; i < kinds.length; i++) {
      var x = kinds.length === 1
        ? (M.left + M.right) / 2
        : M.left + ((M.right - M.left) * i) / (kinds.length - 1);
      var y = M.top + ((M.bottom - M.top) * f) / (TB.MAP_FLOORS.length - 1);
      nodes.push({
        floor: f, index: i, type: kinds[i],
        x: x, y: y, next: [], done: false, current: false,
      });
    }
    floors.push(nodes);
  }
  // Jalan: tiap node terhubung ke 1-2 node lantai berikut yang terdekat.
  for (var f2 = 0; f2 < floors.length - 1; f2++) {
    var cur = floors[f2], nxt = floors[f2 + 1];
    cur.forEach(function (n) {
      var sorted = nxt.slice().sort(function (a, b) {
        return Math.abs(a.x - n.x) - Math.abs(b.x - n.x);
      });
      n.next.push(sorted[0].index);
      if (sorted.length > 1 && Math.abs(sorted[1].x - n.x) < 420) {
        n.next.push(sorted[1].index);
      }
    });
  }
  return { floors: floors, floor: -1, node: null };
};

// Node yang boleh dipilih sekarang: lantai berikut yang terhubung.
TB.availableNodes = function (map) {
  if (map.floor < 0) return map.floors[0];
  var cur = map.floors[map.floor][map.node];
  return cur.next.map(function (i) { return map.floors[map.floor + 1][i]; });
};

TB.nodeAt = function (map, mx, my) {
  var list = TB.availableNodes(map);
  if (!list.length) return null;
  for (var i = 0; i < list.length; i++) {
    var n = list[i];
    var dx = mx - n.x, dy = my - n.y;
    if (dx * dx + dy * dy <= (TB.MAP.nodeR + 10) * (TB.MAP.nodeR + 10)) return n;
  }
  return null;
};
