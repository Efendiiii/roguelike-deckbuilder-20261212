// TIDEBOUND — main.js
// Satu pekerjaan: boot + loop gambar + layar awal + parameter URL.
// ?scene=cover|map|cardplay|win (adegan screenshot, seed 7),
// ?selftest=1 (mainkan run penuh dengan klik sungguhan, lalu beri judul).
var TB = TB || {};

TB.playingCard = null; // kartu besar di tengah layar (adegan cardplay)

TB.boot = function () {
  var canvas = document.getElementById('game');
  canvas.width = TB.W;
  canvas.height = TB.H;
  var ctx = canvas.getContext('2d');
  TB.canvas = canvas;
  TB.ctx = ctx;

  var params = new URLSearchParams(window.location.search);
  var seed = parseInt(params.get('seed') || '7', 10);
  TB.fast = params.has('selftest') || params.has('scene');
  TB.muted = params.has('selftest') || params.has('scene');
  TB.selftestMode = params.has('selftest');
  TB.freezeFloaters = false; // hanya adegan cardplay yang membekukannya
  TB.state = { screen: 'menu', run: null, combat: null, reward: null, rest: null, treasure: null };

  canvas.addEventListener('click', function (ev) {
    var r = canvas.getBoundingClientRect();
    var mx = (ev.clientX - r.left) * (TB.W / r.width);
    var my = (ev.clientY - r.top) * (TB.H / r.height);
    TB.handleClick(mx, my);
  });
  window.addEventListener('keydown', function (ev) {
    if ([' ', 'ArrowUp', 'ArrowDown'].indexOf(ev.key) >= 0) ev.preventDefault();
    TB.handleKey(ev.key);
  });

  var scene = params.get('scene');
  if (scene) {
    TB.shots.scene(scene, seed);
  } else if (params.has('selftest')) {
    TB.shots.selftest(seed);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Judul tab mengikuti akhir run (bukan saat self-test: judul di sana
    // adalah laporan PASS/FAIL yang dibaca driver).
    if (!TB.selftestMode && TB.state) {
      if (TB.state.screen === 'win') document.title = 'TIDEBOUND — Run Complete!';
      else if (TB.state.screen === 'lose') document.title = 'TIDEBOUND — The Ship Is Lost';
    }
    // Animasi: floater naik (dibekukan di adegan screenshot supaya
    // angka damage tetap terlihat), flash musuh memudar, getar meluruh.
    if (!TB.freezeFloaters) TB.floaters.forEach(function (f) { f.t += dt / 0.9; });
    if (TB.state && TB.state.combat) {
      TB.state.combat.enemies.forEach(function (e) { if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 3); });
    }
    if (TB.shake > 0) TB.shake = Math.max(0, TB.shake - dt * 22);
    TB.render(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};

document.addEventListener('DOMContentLoaded', TB.boot);
