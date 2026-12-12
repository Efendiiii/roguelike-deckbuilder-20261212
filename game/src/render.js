// TIDEBOUND — render.js
// Satu pekerjaan: semua gambar canvas (menu, peta, tempur, hadiah, menang).
// Tidak ada logika giliran di sini — hanya membaca TB.state dan menggambar.
var TB = TB || {};

TB.floater = function (x, y, text, color) {
  TB.floaters.push({ x: x, y: y, text: text, color: color || '#fff', t: 0 });
};

// ---- helpers ----

TB.rr = function (c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};

TB.wrapText = function (c, text, maxW) {
  var words = text.split(' ');
  var lines = [], line = '';
  words.forEach(function (w) {
    var t = line ? line + ' ' + w : w;
    if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; }
    else line = t;
  });
  if (line) lines.push(line);
  return lines;
};

TB.text = function (c, s, x, y, size, color, align, bold) {
  c.fillStyle = color || '#fff';
  c.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif';
  c.textAlign = align || 'left';
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
};

// Posisi kartu tangan ke-i dari n kartu (dipakai render + input + selftest).
TB.cardRect = function (i, n) {
  var L = TB.LAYOUT;
  var totalW = n * L.cardW + (n - 1) * L.cardGap;
  var x0 = (TB.W - totalW) / 2;
  return { x: x0 + i * (L.cardW + L.cardGap), y: L.handY, w: L.cardW, h: L.cardH };
};

TB.enemyRect = function (e) { return { x: e.x, y: e.y, w: e.w, h: e.h }; };

// ---- latar ----

TB.drawSea = function (c) {
  var g = c.createLinearGradient(0, 0, 0, TB.H);
  g.addColorStop(0, TB.COLORS.seaDeep);
  g.addColorStop(0.6, TB.COLORS.sea);
  g.addColorStop(1, TB.COLORS.seaLight);
  c.fillStyle = g;
  c.fillRect(0, 0, TB.W, TB.H);
  // Garis ombak samar.
  c.strokeStyle = 'rgba(191,230,242,0.10)';
  c.lineWidth = 2;
  for (var i = 0; i < 5; i++) {
    var y = 90 + i * 150;
    c.beginPath();
    for (var x = 0; x <= TB.W; x += 40) {
      var yy = y + Math.sin((x + i * 130) / 90) * 10;
      if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke();
  }
};

TB.drawTopBar = function (c) {
  var run = TB.state.run;
  c.fillStyle = 'rgba(4,20,32,0.75)';
  c.fillRect(0, 0, TB.W, 54);
  TB.text(c, 'TIDEBOUND', 24, 28, 22, TB.COLORS.gold, 'left', true);
  TB.text(c, 'HP  ' + run.hp + '/' + run.maxHp, 260, 28, 18, '#fff');
  c.fillStyle = TB.COLORS.hpBack;
  TB.rr(c, 360, 18, 150, 18, 9); c.fill();
  c.fillStyle = TB.COLORS.hp;
  TB.rr(c, 360, 18, 150 * Math.max(0, run.hp / run.maxHp), 18, 9); c.fill();
  TB.text(c, 'Gold  ' + run.gold, 540, 28, 18, TB.COLORS.gold, 'left', true);
  TB.text(c, 'Deck  ' + run.deck.length + ' cards', 680, 28, 18, '#cfe8f5');
  // Relic row kanan atas.
  var x = TB.W - 30;
  run.relics.slice().reverse().forEach(function (id) {
    var r = TB.RELICS[id];
    x -= 34;
    c.fillStyle = 'rgba(232,182,76,0.18)';
    c.beginPath(); c.arc(x, 27, 15, 0, Math.PI * 2); c.fill();
    c.strokeStyle = TB.COLORS.gold; c.lineWidth = 1.5; c.stroke();
    TB.text(c, r.icon, x, 28, 16, TB.COLORS.gold, 'center');
  });
  if (run.relics.length) TB.text(c, 'RELICS', x - 24, 28, 13, TB.COLORS.goldDim, 'right', true);
};

// ---- kartu ----

TB.drawCard = function (c, id, x, y, w, h, opts) {
  opts = opts || {};
  var def = TB.CARDS[id];
  var sel = !!opts.selected;
  var scale = w / TB.LAYOUT.cardW;
  c.save();
  if (sel) { c.shadowColor = TB.COLORS.gold; c.shadowBlur = 22; }
  c.fillStyle = def.type === 'Power' ? '#5a3d1e' : TB.COLORS.cardBack;
  TB.rr(c, x, y, w, h, 12 * scale); c.fill();
  c.restore();
  c.strokeStyle = sel ? TB.COLORS.gold : 'rgba(191,230,242,0.45)';
  c.lineWidth = sel ? 3.5 : 1.5;
  TB.rr(c, x, y, w, h, 12 * scale); c.stroke();
  // Biaya (orb kiri atas).
  c.fillStyle = TB.COLORS.wind;
  c.beginPath(); c.arc(x + 24 * scale, y + 24 * scale, 17 * scale, 0, Math.PI * 2); c.fill();
  TB.text(c, String(def.cost), x + 24 * scale, y + 25 * scale, Math.round(20 * scale), '#06263e', 'center', true);
  // Nama + tipe (nama digeser kanan supaya tidak menabrak orb biaya).
  TB.text(c, def.name, x + w / 2 + 12 * scale, y + 30 * scale, Math.round(16 * scale), '#fff', 'center', true);
  TB.text(c, def.type.toUpperCase(), x + w / 2, y + 54 * scale, Math.round(11 * scale), TB.COLORS.gold, 'center', true);
  // Ikon tengah (huruf besar bergaya).
  var glyph = def.type === 'Attack' ? '⚔' : def.type === 'Skill' ? '✦' : '♛';
  TB.text(c, glyph, x + w / 2, y + 100 * scale, Math.round(40 * scale), 'rgba(232,182,76,0.85)', 'center');
  // Teks efek.
  c.font = Math.round(13.5 * scale) + 'px Georgia, serif';
  c.fillStyle = '#e8f2f7';
  c.textAlign = 'center';
  var lines = TB.wrapText(c, def.text, w - 24 * scale);
  lines.forEach(function (ln, i) {
    c.fillText(ln, x + w / 2, y + 148 * scale + i * 18 * scale);
  });
  if (opts.dim) { c.fillStyle = 'rgba(4,20,32,0.55)'; TB.rr(c, x, y, w, h, 12 * scale); c.fill(); }
};

// ---- musuh ----

TB.drawEnemy = function (c, e) {
  var cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  c.save();
  if (e.flash > 0) { c.globalAlpha = 0.55 + 0.45 * Math.sin(e.flash * 20); }
  if (e.kind === 'kraken' || e.kind === 'boss') {
    var s = e.kind === 'boss' ? 1.25 : 1;
    c.fillStyle = e.kind === 'boss' ? '#5b2a6e' : '#4a2a5e';
    c.beginPath(); c.ellipse(cx, cy - 20 * s, 62 * s, 52 * s, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7a4a8e'; c.lineWidth = 5 * s;
    for (var t = -2; t <= 2; t++) {
      c.beginPath();
      c.moveTo(cx + t * 22 * s, cy + 18 * s);
      c.quadraticCurveTo(cx + t * 30 * s, cy + 62 * s, cx + t * 14 * s, cy + 92 * s);
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(cx - 22 * s, cy - 30 * s, 9 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 22 * s, cy - 30 * s, 9 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1d2b36';
    c.beginPath(); c.arc(cx - 22 * s, cy - 30 * s, 4 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 22 * s, cy - 30 * s, 4 * s, 0, Math.PI * 2); c.fill();
    if (e.kind === 'boss') {
      c.fillStyle = TB.COLORS.gold;
      c.beginPath();
      c.moveTo(cx - 26, cy - 72); c.lineTo(cx - 12, cy - 96); c.lineTo(cx, cy - 74);
      c.lineTo(cx + 12, cy - 96); c.lineTo(cx + 26, cy - 72); c.closePath(); c.fill();
    }
  } else if (e.kind === 'siren') {
    c.fillStyle = '#2a7f8e';
    c.beginPath(); c.ellipse(cx, cy - 10, 34, 52, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e8b64c';
    c.beginPath(); c.arc(cx, cy - 62, 20, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a7f8e';
    c.beginPath(); c.moveTo(cx - 26, cy + 30); c.quadraticCurveTo(cx, cy + 100, cx + 26, cy + 30); c.closePath(); c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(cx - 8, cy - 64, 3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 8, cy - 64, 3, 0, Math.PI * 2); c.fill();
  } else if (e.kind === 'shark') {
    c.fillStyle = '#8fa8b8';
    c.beginPath();
    c.moveTo(cx - 80, cy + 10); c.quadraticCurveTo(cx - 20, cy - 44, cx + 70, cy - 6);
    c.quadraticCurveTo(cx + 20, cy + 8, cx - 10, cy + 26); c.quadraticCurveTo(cx - 50, cy + 34, cx - 80, cy + 10);
    c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx - 10, cy - 30); c.lineTo(cx + 8, cy - 58); c.lineTo(cx + 22, cy - 26); c.closePath(); c.fill();
    c.fillStyle = '#1d2b36';
    c.beginPath(); c.arc(cx + 42, cy - 8, 4, 0, Math.PI * 2); c.fill();
  } else if (e.kind === 'serpent') {
    c.strokeStyle = '#3f9e5f'; c.lineWidth = 26; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx - 70, cy + 40);
    c.quadraticCurveTo(cx - 20, cy - 50, cx + 30, cy + 10);
    c.quadraticCurveTo(cx + 60, cy + 50, cx + 80, cy - 20);
    c.stroke();
    c.fillStyle = '#3f9e5f';
    c.beginPath(); c.arc(cx + 84, cy - 26, 18, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(cx + 90, cy - 32, 4, 0, Math.PI * 2); c.fill();
  } else if (e.kind === 'galleon') {
    c.fillStyle = 'rgba(210,225,235,0.9)';
    c.beginPath(); c.moveTo(cx - 80, cy + 10); c.lineTo(cx + 80, cy + 10); c.lineTo(cx + 60, cy + 52); c.lineTo(cx - 60, cy + 52); c.closePath(); c.fill();
    c.fillStyle = 'rgba(232,182,76,0.85)';
    c.beginPath(); c.moveTo(cx, cy - 70); c.lineTo(cx + 44, cy - 8); c.lineTo(cx, cy - 8); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx, cy - 70); c.lineTo(cx - 44, cy - 8); c.lineTo(cx, cy - 8); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(210,225,235,0.9)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(cx, cy - 70); c.lineTo(cx, cy + 10); c.stroke();
  }
  c.restore();
  // Nama + HP bar di bawah musuh.
  TB.text(c, e.name, cx, e.y + e.h - 6, 16, '#fff', 'center', true);
  var bw = 150;
  c.fillStyle = 'rgba(0,0,0,0.5)';
  TB.rr(c, cx - bw / 2, e.y + e.h + 8, bw, 14, 7); c.fill();
  c.fillStyle = TB.COLORS.enemyHp;
  TB.rr(c, cx - bw / 2, e.y + e.h + 8, bw * Math.max(0, e.hp / e.maxHp), 14, 7); c.fill();
  TB.text(c, e.hp + ' / ' + e.maxHp, cx, e.y + e.h + 15, 11, '#fff', 'center', true);
  if (e.block > 0) TB.text(c, '🛡 ' + e.block, cx + bw / 2 + 12, e.y + e.h + 15, 13, TB.COLORS.block, 'left', true);
  if (e.hooked > 0) TB.text(c, '⚓ Hooked ' + e.hooked, cx, e.y + e.h + 34, 13, TB.COLORS.wind, 'center', true);
  if (e.weak > 0) TB.text(c, 'Weak ' + e.weak, cx, e.y + e.h + 52, 13, '#d8a0ff', 'center');
  if (e.strength > 0) TB.text(c, 'Strength +' + e.strength, cx, e.y + e.h + 52, 13, '#ffb347', 'center');
  // Gelembung intent di atas musuh — harus terbaca sebelum pukulan.
  if (e.intent) {
    var ic = e.intent.kind === 'attack' ? '#e05252' : e.intent.kind === 'block' ? '#7fb3d5' : e.intent.kind === 'buff' ? '#ffb347' : '#d8a0ff';
    var glyph2 = e.intent.kind === 'attack' ? '⚔' : e.intent.kind === 'block' ? '🛡' : e.intent.kind === 'buff' ? '▲' : '✦';
    c.fillStyle = 'rgba(4,20,32,0.85)';
    TB.rr(c, cx - 62, e.y - 52, 124, 36, 18); c.fill();
    c.strokeStyle = ic; c.lineWidth = 2; TB.rr(c, cx - 62, e.y - 52, 124, 36, 18); c.stroke();
    TB.text(c, glyph2 + ' ' + e.intent.text, cx, e.y - 33, 15, ic, 'center', true);
  }
};

// ---- kapal pemain ----

TB.drawShip = function (c) {
  var L = TB.LAYOUT.ship;
  var run = TB.state.run;
  c.fillStyle = TB.COLORS.wood;
  c.beginPath(); c.moveTo(L.x, L.y + 40); c.lineTo(L.x + L.w, L.y + 40); c.lineTo(L.x + L.w - 30, L.y + L.h); c.lineTo(L.x + 30, L.y + L.h); c.closePath(); c.fill();
  c.fillStyle = '#f4ead0';
  c.beginPath(); c.moveTo(L.x + 105, L.y - 58); c.lineTo(L.x + 165, L.y + 28); c.lineTo(L.x + 105, L.y + 28); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(L.x + 105, L.y - 58); c.lineTo(L.x + 45, L.y + 28); c.lineTo(L.x + 105, L.y + 28); c.closePath(); c.fill();
  c.strokeStyle = TB.COLORS.woodDark; c.lineWidth = 4;
  c.beginPath(); c.moveTo(L.x + 105, L.y - 58); c.lineTo(L.x + 105, L.y + 40); c.stroke();
  TB.text(c, 'YOUR SHIP', L.x + 105, L.y + L.h + 16, 14, '#cfe8f5', 'center', true);
  var bw = 180;
  c.fillStyle = TB.COLORS.hpBack;
  TB.rr(c, L.x + 15, L.y + L.h + 30, bw, 16, 8); c.fill();
  c.fillStyle = TB.COLORS.hp;
  TB.rr(c, L.x + 15, L.y + L.h + 30, bw * Math.max(0, run.hp / run.maxHp), 16, 8); c.fill();
  TB.text(c, run.hp + ' / ' + run.maxHp + ' HP', L.x + 105, L.y + L.h + 38, 12, '#fff', 'center', true);
  var combat = TB.state.combat;
  if (combat && combat.playerBlock > 0) TB.text(c, '🛡 Block ' + combat.playerBlock, L.x + 105, L.y + L.h + 60, 14, TB.COLORS.block, 'center', true);
  if (combat && combat.playerWeak > 0) TB.text(c, 'Weak ' + combat.playerWeak + ' turn(s)', L.x + 105, L.y + L.h + 80, 13, '#d8a0ff', 'center');
};

// ---- layar-layar ----

TB.drawMenu = function (c) {
  TB.drawSea(c);
  // Kapal besar di tengah sebagai ilustrasi judul.
  c.fillStyle = 'rgba(4,20,32,0.55)';
  c.fillRect(0, 0, TB.W, TB.H);
  TB.text(c, 'TIDEBOUND', TB.W / 2, 190, 84, TB.COLORS.gold, 'center', true);
  TB.text(c, 'A roguelike deckbuilder on the open sea', TB.W / 2, 250, 24, '#cfe8f5', 'center');
  TB.text(c, 'Captain your ship. Build your deck. Sink the Dread Kraken.', TB.W / 2, 288, 18, '#9fc3d8', 'center');
  // Tombol START RUN.
  c.fillStyle = TB.COLORS.gold;
  TB.rr(c, TB.W / 2 - 130, 350, 260, 64, 12); c.fill();
  TB.text(c, '▶  START RUN', TB.W / 2, 383, 26, '#1d2b36', 'center', true);
  TB.text(c, 'Click a card to play it  •  Click an enemy to target it', TB.W / 2, 470, 17, '#e8f2f7', 'center');
  TB.text(c, 'E — End Turn    R — Restart run    M — Mute', TB.W / 2, 500, 17, '#e8f2f7', 'center');
  TB.text(c, 'Hook enemies with Harpoon, then blast them with Cannon Shot.', TB.W / 2, 540, 16, TB.COLORS.gold, 'center');
  TB.text(c, 'Deck  •  Hand  •  Wind energy  •  Enemy intents  •  A sea chart that ends at the boss', TB.W / 2, 590, 15, '#9fc3d8', 'center');
  TB.text(c, 'An original game — no borrowed names, art or music.', TB.W / 2, 740, 14, '#7fa3b8', 'center');
};

TB.drawMap = function (c) {
  TB.drawSea(c);
  TB.drawTopBar(c);
  var run = TB.state.run;
  var map = run.map;
  TB.text(c, 'SEA CHART — choose your next room', TB.W / 2, 86, 26, TB.COLORS.parchment, 'center', true);
  TB.text(c, 'The run ends at the boss on the far shore.', TB.W / 2, 114, 15, '#9fc3d8', 'center');
  // Jalan antar node.
  c.strokeStyle = 'rgba(233,217,168,0.55)';
  c.lineWidth = 2.5;
  map.floors.forEach(function (nodes, f) {
    if (f >= map.floors.length - 1) return;
    nodes.forEach(function (n) {
      n.next.forEach(function (ni) {
        var m = map.floors[f + 1][ni];
        c.beginPath(); c.moveTo(n.x, n.y); c.lineTo(m.x, m.y); c.stroke();
      });
    });
  });
  // Node.
  var avail = TB.availableNodes(map);
  map.floors.forEach(function (nodes) {
    nodes.forEach(function (n) {
      var isAvail = avail.indexOf(n) >= 0;
      var fill = n.done ? '#3f6b4a' : n.type === 'boss' ? '#8e2f2f' : n.type === 'elite' ? '#8e6a2f' : n.type === 'rest' ? '#2f6b5e' : n.type === 'treasure' ? '#8e7a2f' : '#274b63';
      c.fillStyle = fill;
      c.beginPath(); c.arc(n.x, n.y, TB.MAP.nodeR, 0, Math.PI * 2); c.fill();
      c.strokeStyle = isAvail ? TB.COLORS.gold : 'rgba(233,217,168,0.6)';
      c.lineWidth = isAvail ? 4 : 1.5;
      c.stroke();
      var glyph = n.type === 'combat' ? '⚔' : n.type === 'elite' ? '☠' : n.type === 'rest' ? '⚓' : n.type === 'treasure' ? '◆' : '♛';
      TB.text(c, glyph, n.x, n.y - 2, 22, '#fff', 'center');
      TB.text(c, TB.NODE_LABEL[n.type], n.x, n.y + TB.MAP.nodeR + 16, 13, '#e9d9a8', 'center', true);
      if (n.current) {
        c.strokeStyle = TB.COLORS.gold; c.lineWidth = 3;
        c.beginPath(); c.arc(n.x, n.y, TB.MAP.nodeR + 8, 0, Math.PI * 2); c.stroke();
        TB.text(c, 'YOU', n.x, n.y - TB.MAP.nodeR - 14, 13, TB.COLORS.gold, 'center', true);
      }
    });
  });
  // Legenda (di bawah node boss supaya tidak menabrak label BOSS).
  var lx = 60, ly = 736;
  TB.text(c, 'LEGEND', lx, ly, 14, TB.COLORS.gold, 'left', true);
  [['⚔ Combat', 150], ['☠ Elite', 250], ['⚓ Rest', 330], ['◆ Treasure', 420], ['♛ Boss — ends the run', 540]].forEach(function (p) {
    TB.text(c, p[0], lx + p[1], ly, 14, '#e8f2f7', 'left');
  });
  TB.text(c, 'Deck ' + run.deck.length + ' cards   •   Gold ' + run.gold, TB.W - 60, ly, 15, TB.COLORS.gold, 'right', true);
};

TB.drawCombat = function (c) {
  TB.drawSea(c);
  TB.drawTopBar(c);
  var combat = TB.state.combat;
  var run = TB.state.run;
  var L = TB.LAYOUT;
  // Musuh.
  combat.enemies.forEach(function (e) { if (e.hp > 0 || e.flash > 0) TB.drawEnemy(c, e); });
  // Kapal pemain.
  TB.drawShip(c);
  // Orb energi Wind.
  c.fillStyle = 'rgba(4,20,32,0.7)';
  c.beginPath(); c.arc(L.windOrb.x, L.windOrb.y, L.windOrb.r + 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = TB.COLORS.wind;
  c.beginPath(); c.arc(L.windOrb.x, L.windOrb.y, L.windOrb.r, 0, Math.PI * 2); c.fill();
  TB.text(c, combat.wind + '/' + combat.maxWind, L.windOrb.x, L.windOrb.y - 6, 24, '#06263e', 'center', true);
  TB.text(c, 'WIND', L.windOrb.x, L.windOrb.y + 20, 14, '#06263e', 'center', true);
  // Tumpukan draw pile (kiri bawah) + discard (kanan bawah).
  TB.drawPile(c, L.deckPile, combat.drawPile.length, 'DRAW');
  TB.drawPile(c, L.discardPile, combat.discardPile.length, 'DISCARD');
  // Tombol End Turn.
  var et = L.endTurn;
  var canEnd = combat.phase === 'player';
  c.fillStyle = canEnd ? TB.COLORS.gold : '#5a5a5a';
  TB.rr(c, et.x, et.y, et.w, et.h, 10); c.fill();
  TB.text(c, 'END TURN', et.x + et.w / 2, et.y + 20, 18, '#1d2b36', 'center', true);
  TB.text(c, '(E)', et.x + et.w / 2, et.y + 40, 13, '#1d2b36', 'center');
  // Power aktif.
  if (combat.playedPowers.length) {
    TB.text(c, 'POWERS: ' + combat.playedPowers.join(' • '), TB.W / 2, 480, 14, TB.COLORS.gold, 'center');
  }
  // Log tempur.
  TB.log.forEach(function (ln, i) {
    TB.text(c, ln, 300, 500 + i * 18, 13, 'rgba(207,232,245,0.75)', 'left');
  });
  // Tangan kartu.
  combat.hand.forEach(function (card, i) {
    var r = TB.cardRect(i, combat.hand.length);
    var playable = combat.phase === 'player' && combat.wind >= TB.CARDS[card.id].cost;
    var sel = combat.selected === i;
    TB.drawCard(c, card.id, r.x, sel ? r.y - 26 : r.y, r.w, r.h, { selected: sel, dim: !playable });
  });
  if (combat.selected >= 0) {
    TB.text(c, 'Choose a target enemy — or click the card again to cancel.', TB.W / 2, 540, 15, TB.COLORS.gold, 'center', true);
  }
  // Kartu yang sedang dimainkan (adegan screenshot): kartu besar di tengah.
  if (TB.playingCard) {
    var p = TB.playingCard;
    TB.drawCard(c, p.id, TB.W / 2 - 110, 240, 220, 292, { selected: true });
  }
};

TB.drawPile = function (c, rect, count, label) {
  c.fillStyle = '#274b63';
  TB.rr(c, rect.x, rect.y, rect.w, rect.h, 8); c.fill();
  c.strokeStyle = 'rgba(191,230,242,0.5)'; c.lineWidth = 1.5;
  TB.rr(c, rect.x, rect.y, rect.w, rect.h, 8); c.stroke();
  c.fillStyle = '#e9d9a8';
  c.beginPath(); c.arc(rect.x + rect.w / 2, rect.y + 44, 20, 0, Math.PI * 2); c.fill();
  TB.text(c, '▤', rect.x + rect.w / 2, rect.y + 45, 20, '#274b63', 'center');
  TB.text(c, String(count), rect.x + rect.w / 2, rect.y + 82, 24, '#fff', 'center', true);
  TB.text(c, label, rect.x + rect.w / 2, rect.y + rect.h - 14, 11, '#cfe8f5', 'center', true);
};

TB.drawReward = function (c) {
  TB.drawSea(c);
  TB.drawTopBar(c);
  var rw = TB.state.reward;
  TB.text(c, 'VICTORY — choose a new card', TB.W / 2, 130, 30, TB.COLORS.gold, 'center', true);
  TB.text(c, 'Pick one to add to your deck, or skip.', TB.W / 2, 168, 17, '#cfe8f5', 'center');
  rw.choices.forEach(function (id, i) {
    var x = TB.W / 2 - 300 + i * 220;
    TB.drawCard(c, id, x, 240, 200, 264, {});
  });
  c.fillStyle = '#5a5a5a';
  TB.rr(c, TB.W / 2 - 80, 580, 160, 48, 10); c.fill();
  TB.text(c, 'SKIP', TB.W / 2, 605, 20, '#fff', 'center', true);
  TB.text(c, 'Gold ' + TB.state.run.gold + '   •   Deck ' + TB.state.run.deck.length + ' cards', TB.W / 2, 660, 16, TB.COLORS.gold, 'center');
};

TB.drawRest = function (c) {
  TB.drawSea(c);
  TB.drawTopBar(c);
  TB.text(c, 'CALM WATERS — rest', TB.W / 2, 180, 32, TB.COLORS.gold, 'center', true);
  TB.text(c, 'The crew catches its breath before the next fight.', TB.W / 2, 220, 17, '#cfe8f5', 'center');
  var opts = [
    { label: 'PATCH THE HULL', sub: 'Heal 20 HP', key: 'heal' },
    { label: 'REINFORCE THE KEEL', sub: 'Gain +4 max HP', key: 'maxhp' },
  ];
  opts.forEach(function (o, i) {
    var x = TB.W / 2 - 320 + i * 340;
    c.fillStyle = '#274b63';
    TB.rr(c, x, 300, 300, 130, 12); c.fill();
    c.strokeStyle = TB.COLORS.gold; c.lineWidth = 2; TB.rr(c, x, 300, 300, 130, 12); c.stroke();
    TB.text(c, o.label, x + 150, 340, 19, '#fff', 'center', true);
    TB.text(c, o.sub, x + 150, 380, 16, TB.COLORS.gold, 'center');
  });
  TB.text(c, 'HP ' + TB.state.run.hp + ' / ' + TB.state.run.maxHp, TB.W / 2, 500, 18, '#fff', 'center');
};

TB.drawTreasure = function (c) {
  TB.drawSea(c);
  TB.drawTopBar(c);
  var t = TB.state.treasure;
  TB.text(c, 'SUNKEN TREASURE', TB.W / 2, 180, 32, TB.COLORS.gold, 'center', true);
  TB.text(c, '+' + t.gold + ' gold salvaged from the deep.', TB.W / 2, 230, 19, '#e8f2f7', 'center');
  if (t.relic) {
    var r = TB.RELICS[t.relic];
    c.fillStyle = 'rgba(232,182,76,0.15)';
    c.beginPath(); c.arc(TB.W / 2, 360, 70, 0, Math.PI * 2); c.fill();
    c.strokeStyle = TB.COLORS.gold; c.lineWidth = 3; c.stroke();
    TB.text(c, r.icon, TB.W / 2, 362, 56, TB.COLORS.gold, 'center');
    TB.text(c, 'RELIC FOUND: ' + r.name, TB.W / 2, 470, 24, '#fff', 'center', true);
    TB.text(c, r.text, TB.W / 2, 505, 17, '#cfe8f5', 'center');
  } else {
    TB.text(c, 'No relic this time — your hold is already full of wonders.', TB.W / 2, 360, 18, '#cfe8f5', 'center');
  }
  c.fillStyle = TB.COLORS.gold;
  TB.rr(c, TB.W / 2 - 110, 560, 220, 56, 10); c.fill();
  TB.text(c, 'CONTINUE', TB.W / 2, 589, 22, '#1d2b36', 'center', true);
};

TB.drawWin = function (c) {
  TB.drawSea(c);
  var run = TB.state.run;
  TB.text(c, '⚓  RUN COMPLETE  ⚓', TB.W / 2, 170, 52, TB.COLORS.gold, 'center', true);
  TB.text(c, 'The Dread Kraken is sunk. The sea is yours, Captain.', TB.W / 2, 225, 22, '#e8f2f7', 'center');
  var s = run.stats;
  var rows = [
    ['Turns sailed', s.turns],
    ['Cards played', s.cardsPlayed],
    ['Damage dealt', s.damageDealt],
    ['Combats won', s.combatsWon],
    ['Gold earned', s.goldEarned],
    ['Final deck', run.deck.length + ' cards'],
    ['Relics found', run.relics.length],
  ];
  rows.forEach(function (r, i) {
    TB.text(c, r[0], TB.W / 2 - 160, 300 + i * 34, 19, '#cfe8f5', 'left');
    TB.text(c, String(r[1]), TB.W / 2 + 160, 300 + i * 34, 19, TB.COLORS.gold, 'right', true);
  });
  c.fillStyle = TB.COLORS.gold;
  TB.rr(c, TB.W / 2 - 120, 580, 240, 60, 12); c.fill();
  TB.text(c, 'NEXT RUN  (R)', TB.W / 2, 611, 22, '#1d2b36', 'center', true);
};

TB.drawLose = function (c) {
  TB.drawSea(c);
  var run = TB.state.run;
  TB.text(c, 'THE SHIP IS LOST', TB.W / 2, 200, 52, '#e05252', 'center', true);
  TB.text(c, 'The sea keeps what it takes. Your deck fought bravely.', TB.W / 2, 255, 20, '#e8f2f7', 'center');
  var s = run.stats;
  TB.text(c, 'Turns sailed: ' + s.turns + '    •    Cards played: ' + s.cardsPlayed + '    •    Damage dealt: ' + s.damageDealt, TB.W / 2, 330, 18, '#cfe8f5', 'center');
  TB.text(c, 'Combats won: ' + s.combatsWon + '    •    Gold earned: ' + s.goldEarned, TB.W / 2, 365, 18, '#cfe8f5', 'center');
  c.fillStyle = TB.COLORS.gold;
  TB.rr(c, TB.W / 2 - 120, 450, 240, 60, 12); c.fill();
  TB.text(c, 'TRY AGAIN  (R)', TB.W / 2, 481, 22, '#1d2b36', 'center', true);
};

// ---- frame root ----

TB.render = function (c) {
  c.save();
  if (TB.shake > 0.5) {
    c.translate((Math.random() - 0.5) * TB.shake, (Math.random() - 0.5) * TB.shake);
  }
  var screen = TB.state ? TB.state.screen : 'menu';
  if (screen === 'menu') TB.drawMenu(c);
  else if (screen === 'map') TB.drawMap(c);
  else if (screen === 'combat') TB.drawCombat(c);
  else if (screen === 'reward') TB.drawReward(c);
  else if (screen === 'rest') TB.drawRest(c);
  else if (screen === 'treasure') TB.drawTreasure(c);
  else if (screen === 'win') TB.drawWin(c);
  else if (screen === 'lose') TB.drawLose(c);
  // Damage numbers melayang.
  TB.floaters = TB.floaters.filter(function (f) { return f.t < 1; });
  TB.floaters.forEach(function (f) {
    c.globalAlpha = 1 - f.t;
    TB.text(c, f.text, f.x, f.y - f.t * 46, 26, f.color, 'center', true);
    c.globalAlpha = 1;
  });
  c.restore();
  // Mute selalu terlihat.
  TB.text(c, TB.muted ? 'MUTED (M)' : 'SOUND ON (M)', TB.W - 16, TB.H - 16, 13, 'rgba(207,232,245,0.6)', 'right');
};
