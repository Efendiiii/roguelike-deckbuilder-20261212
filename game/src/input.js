// TIDEBOUND — input.js
// Satu pekerjaan: mouse + keyboard. Klik kartu = main, klik musuh = target,
// E = End Turn, R = restart run, M = mute. Semua klik dipetakan ke layar aktif.
var TB = TB || {};

TB.handleClick = function (mx, my) {
  var st = TB.state;
  if (!st) return;
  if (st.screen === 'menu') {
    if (mx >= TB.W / 2 - 130 && mx <= TB.W / 2 + 130 && my >= 350 && my <= 414) {
      TB.audio('start', 0.8);
      TB.newRun((Date.now() % 100000) + 1);
    }
    return;
  }
  if (st.screen === 'map') {
    var node = TB.nodeAt(st.run.map, mx, my);
    if (node) { TB.audio('card', 0.6); TB.enterNode(node); }
    return;
  }
  if (st.screen === 'combat') {
    var combat = st.combat;
    if (!combat) return;
    // Tombol End Turn.
    var et = TB.LAYOUT.endTurn;
    if (mx >= et.x && mx <= et.x + et.w && my >= et.y && my <= et.y + et.h) {
      TB.endTurn();
      return;
    }
    // Klik musuh: target kartu yang dipilih, atau pilih musuh (tidak ada aksi).
    var enemy = null;
    combat.enemies.forEach(function (e) {
      if (e.hp > 0 && mx >= e.x && mx <= e.x + e.w && my >= e.y && my <= e.y + e.h) enemy = e;
    });
    if (enemy && combat.selected >= 0) {
      var idx = combat.selected;
      combat.selected = -1;
      TB.playCard(idx, enemy);
      return;
    }
    // Klik kartu tangan.
    for (var i = 0; i < combat.hand.length; i++) {
      var r = TB.cardRect(i, combat.hand.length);
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y - 26 && my <= r.y + r.h) {
        var def = TB.CARDS[combat.hand[i].id];
        if (combat.phase !== 'player') return;
        if (def.target === 'enemy') {
          if (combat.selected === i) { combat.selected = -1; return; }
          // Satu musuh hidup: langsung mainkan ke musuh itu.
          var alive = combat.enemies.filter(function (e) { return e.hp > 0; });
          if (alive.length === 1) { TB.playCard(i, alive[0]); return; }
          combat.selected = i;
          TB.audio('card', 0.4);
          return;
        }
        if (def.target === 'all' || def.target === 'self') {
          TB.playCard(i, null);
          return;
        }
      }
    }
    return;
  }
  if (st.screen === 'reward') {
    var rw = st.reward;
    rw.choices.forEach(function (id, i) {
      var x = TB.W / 2 - 300 + i * 220;
      if (mx >= x && mx <= x + 200 && my >= 240 && my <= 504) {
        if (!rw.picked) {
          rw.picked = true;
          st.run.deck.push(id);
          TB.audio('card', 0.7);
          TB.backToMap();
        }
      }
    });
    if (mx >= TB.W / 2 - 80 && mx <= TB.W / 2 + 80 && my >= 580 && my <= 628) {
      TB.audio('card', 0.4);
      TB.backToMap();
    }
    return;
  }
  if (st.screen === 'rest') {
    if (my >= 300 && my <= 430) {
      if (mx >= TB.W / 2 - 320 && mx <= TB.W / 2 - 20) {
        st.run.hp = Math.min(st.run.maxHp, st.run.hp + 20);
        TB.audio('heal', 0.7);
        TB.backToMap();
      } else if (mx >= TB.W / 2 + 20 && mx <= TB.W / 2 + 320) {
        st.run.maxHp += 4;
        st.run.hp = Math.min(st.run.maxHp, st.run.hp + 4);
        TB.audio('heal', 0.7);
        TB.backToMap();
      }
    }
    return;
  }
  if (st.screen === 'treasure') {
    if (mx >= TB.W / 2 - 110 && mx <= TB.W / 2 + 110 && my >= 560 && my <= 616) {
      TB.audio('card', 0.5);
      TB.backToMap();
    }
    return;
  }
  if (st.screen === 'win' || st.screen === 'lose') {
    if (mx >= TB.W / 2 - 120 && mx <= TB.W / 2 + 120) {
      var y0 = st.screen === 'win' ? 580 : 450;
      if (my >= y0 && my <= y0 + 60) TB.newRun((Date.now() % 100000) + 1);
    }
  }
};

TB.handleKey = function (key) {
  var k = String(key).toLowerCase();
  var st = TB.state;
  if (!st) return;
  if (k === 'm') { TB.muted = !TB.muted; return; }
  if (k === 'r') {
    if (st.screen !== 'menu') TB.newRun((Date.now() % 100000) + 1);
    return;
  }
  if (k === 'e' || k === 'enter' || k === ' ') {
    if (st.screen === 'menu') { TB.newRun((Date.now() % 100000) + 1); return; }
    if (st.screen === 'combat') { TB.endTurn(); return; }
    if (st.screen === 'win' || st.screen === 'lose') { TB.newRun((Date.now() % 100000) + 1); return; }
  }
};
