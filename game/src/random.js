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
    next: next,
    int: function (a, b) { return a + Math.floor(next() * (b - a + 1)); },
    pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
    chance: function (p) { return next() < p; },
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
