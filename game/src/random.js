// TIDEBOUND — random.js
// Satu pekerjaan: RNG seed (mulberry32) + shuffle + pilihan acak.
// Semua keacakan run lewat sini supaya seed yang sama memberi run yang sama.
var TB = TB || {};

TB.rng = (function () {
  var s = 1;
  function next() {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    seed: function (v) { s = (v >>> 0) || 1; },
    // Seed dari string (mis. nama run): hash sederhana ke 32-bit.
    seedFrom: function (str) {
      var h = 2166136261;
      for (var i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      s = (h >>> 0) || 1;
    },
    next: next,
    int: function (a, b) { return a + Math.floor(next() * (b - a + 1)); },
    pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
    chance: function (p) { return next() < p; },
    // Pilih satu item dengan bobot (dipakai encounter/relic di masa depan).
    pickWeighted: function (pairs) {
      var total = 0, i;
      for (i = 0; i < pairs.length; i++) total += pairs[i][1];
      var r = next() * total;
      for (i = 0; i < pairs.length; i++) {
        r -= pairs[i][1];
        if (r <= 0) return pairs[i][0];
      }
      return pairs[pairs.length - 1][0];
    },
    shuffle: function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(next() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    },
  };
})();
