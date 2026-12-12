// TIDEBOUND — combat.js
// Satu pekerjaan: mesin giliran (draw, energi Wind, main kartu, intent,
// serangan musuh, menang/kalah). Render/input hanya membaca state di sini.
var TB = TB || {};

TB.newRun = function (seed) {
  TB.rng.seed(seed);
  var run = {
    seed: seed,
    hp: TB.PLAYER.maxHp, maxHp: TB.PLAYER.maxHp,
    gold: TB.PLAYER.startGold,
    deck: TB.PLAYER.startDeck.slice(),
    relics: [],
    map: TB.buildMap(),
    stats: { turns: 0, cardsPlayed: 0, damageDealt: 0, combatsWon: 0, goldEarned: 0 },
    won: false, lost: false,
  };
  TB.state = { screen: 'map', run: run, combat: null, reward: null, rest: null, treasure: null };
  return run;
};

// ---- combat ----

TB.startCombat = function (nodeType, preset) {
  preset = preset || {};
  var run = TB.state.run;
  var ids = preset.enemies || TB.encounterFor(nodeType || 'combat');
  var enemies = ids.map(function (id) { return TB.makeEnemy(id); });
  // Sebar musuh di tengah atas layar.
  var totalW = enemies.length * TB.LAYOUT.enemyW + (enemies.length - 1) * 60;
  var x0 = (TB.W - totalW) / 2;
  enemies.forEach(function (e, i) {
    e.x = x0 + i * (TB.LAYOUT.enemyW + 60);
    e.y = TB.LAYOUT.enemyY;
  });
  var combat = {
    nodeType: nodeType || 'combat',
    enemies: enemies,
    drawPile: TB.rng.shuffle(run.deck),
    discardPile: [],
    hand: [],
    wind: TB.PLAYER.startWind,
    maxWind: TB.PLAYER.startWind,
    turn: 1,
    powerBonus: 0, regen: 0, windBonus: 0,
    playerBlock: 0, playerWeak: 0,
    phase: 'player', // player | enemy | won | lost
    selected: -1,    // index kartu tangan yang dipilih (butuh target)
    playedPowers: [],
    firstAttackDone: false,
  };
  TB.state.combat = combat;
  TB.state.screen = 'combat';
  // Relic awal combat.
  if (TB.hasRelic(run, 'figurehead')) combat.playerBlock += 8;
  if (TB.hasRelic(run, 'anchor')) combat.playerBlock += 6;
  var drawN = TB.PLAYER.handSize;
  if (TB.hasRelic(run, 'compass')) drawN += 1;
  if (TB.hasRelic(run, 'spyglass')) drawN += 1;
  TB.drawCards(combat, drawN);
  TB.updateIntents(combat);
  // Preset adegan (dipakai screenshot, tetap lewat jalur tempur asli).
  if (preset.hp) run.hp = preset.hp;
  if (preset.wind !== undefined) combat.wind = preset.wind;
  if (preset.deckSize) {
    while (run.deck.length < preset.deckSize) run.deck.push('cannon');
  }
  if (preset.hand) {
    combat.hand = preset.hand.map(function (id, i) { return { uid: 100 + i, id: id }; });
    // Isi draw pile sampai jumlah yang diminta adegan (kartu duplikat
    // hanya untuk staging adegan; tidak dipakai di luar adegan).
    while (combat.drawPile.length < (preset.drawCount || 0)) combat.drawPile.push('cannon');
    combat.drawPile = combat.drawPile.slice(0, preset.drawCount || combat.drawPile.length);
    combat.discardPile = [];
    for (var d = 0; d < (preset.discardCount || 0); d++) combat.discardPile.push({ uid: 200 + d, id: 'patch' });
  }
  if (preset.intents) {
    enemies.forEach(function (e) {
      if (preset.intents[e.id]) e.intent = preset.intents[e.id];
    });
  }
  if (preset.relics) run.relics = preset.relics.slice();
  if (preset.gold) run.gold = preset.gold;
  TB.logLine('Combat! ' + enemies.map(function (e) { return e.name; }).join(' & '));
  return combat;
};

TB.updateIntents = function (combat) {
  combat.enemies.forEach(function (e) {
    if (e.hp > 0) e.intent = e.def.intents(e, combat.turn);
  });
};

TB.drawCards = function (combat, n) {
  for (var i = 0; i < n; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = TB.rng.shuffle(combat.discardPile.map(function (c) { return c.id; }));
      combat.discardPile = [];
      TB.logLine('Discard reshuffled into the deck.');
    }
    var id = combat.drawPile.pop();
    combat.hand.push({ uid: TB.nextUid(), id: id });
  }
};
TB._uid = 1;
TB.nextUid = function () { return TB._uid++; };

TB.logLine = function (msg) {
  TB.log.push(msg);
  if (TB.log.length > 5) TB.log.shift();
};

// Konteks efek kartu: semua aksi kartu lewat sini supaya angka, animasi
// dan suara konsisten.
TB.cardCtx = function (combat, card, target) {
  var run = TB.state.run;
  return {
    combat: combat, card: card, target: target,
    log: TB.logLine,
    damage: function (enemy, amount) {
      if (enemy.hp <= 0) return;
      var bonus = 0;
      if (card && TB.CARDS[card.id].type === 'Attack') bonus += combat.powerBonus;
      if (!combat.firstAttackDone && card && TB.CARDS[card.id].type === 'Attack'
          && TB.hasRelic(run, 'powderhorn')) bonus += 4;
      var total = Math.max(0, amount + bonus);
      var blocked = Math.min(enemy.block, total);
      enemy.block -= blocked;
      var dealt = total - blocked;
      enemy.hp = Math.max(0, enemy.hp - dealt);
      enemy.flash = 1;
      run.stats.damageDealt += dealt;
      TB.floater(enemy.x + enemy.w / 2, enemy.y + 30, '-' + dealt, dealt >= 10 ? '#ffb347' : '#ffffff');
      if (dealt >= 10) TB.shake = Math.max(TB.shake, 7);
      TB.audio('hit', dealt >= 10 ? 1 : 0.6);
      if (enemy.hp <= 0) TB.logLine(enemy.name + ' is sunk!');
    },
    block: function (n) { combat.playerBlock += n; TB.audio('block', 0.5); },
    draw: function (n) { TB.drawCards(combat, n); },
    wind: function (n) { combat.wind = Math.min(9, combat.wind + n); },
    heal: function (n) { run.hp = Math.min(run.maxHp, run.hp + n); },
    hook: function (enemy, n) {
      enemy.hooked = Math.max(enemy.hooked, n);
      TB.floater(enemy.x + enemy.w / 2, enemy.y + 70, 'HOOKED', '#7fd4c1');
    },
    weaken: function (enemy, n) {
      enemy.weak = Math.max(enemy.weak, n);
      TB.floater(enemy.x + enemy.w / 2, enemy.y + 70, 'WEAKENED', '#d8a0ff');
    },
  };
};

TB.playCard = function (handIndex, target) {
  var combat = TB.state.combat;
  if (!combat || combat.phase !== 'player') return false;
  var card = combat.hand[handIndex];
  if (!card) return false;
  var def = TB.CARDS[card.id];
  if (combat.wind < def.cost) { TB.logLine('Not enough Wind for ' + def.name + '.'); return false; }
  if (def.target === 'enemy' && (!target || target.hp <= 0)) return false;
  combat.wind -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.discardPile.push(card);
  if (def.type === 'Power') combat.playedPowers.push(def.name);
  TB.state.run.stats.cardsPlayed++;
  TB.audio('card', 0.7);
  var ctx = TB.cardCtx(combat, card, target);
  def.play(ctx);
  if (def.type === 'Attack') combat.firstAttackDone = true;
  TB.logLine(def.name + (target ? ' -> ' + target.name : ''));
  TB.checkCombatEnd();
  return true;
};

TB.endTurn = function () {
  var combat = TB.state.combat;
  if (!combat || combat.phase !== 'player') return;
  combat.phase = 'enemy';
  combat.discardPile = combat.discardPile.concat(combat.hand);
  combat.hand = [];
  combat.selected = -1;
  TB.audio('endturn', 0.6);
  TB.enemyTurn(combat, 0);
};

// Giliran musuh: satu musuh per langkah supaya animasi terbaca.
TB.enemyTurn = function (combat, i) {
  var run = TB.state.run;
  if (i >= combat.enemies.length) { TB.startPlayerTurn(combat); return; }
  var e = combat.enemies[i];
  var step = function () { TB.enemyTurn(combat, i + 1); };
  if (e.hp <= 0 || !e.intent) { step(); return; }
  var intent = e.intent;
  if (intent.kind === 'attack') {
    var dmg = intent.value + e.strength;
    if (run && combat.playerWeak > 0) dmg = Math.max(1, Math.round(dmg * 0.75));
    var blocked = Math.min(combat.playerBlock, dmg);
    combat.playerBlock -= blocked;
    var dealt = dmg - blocked;
    run.hp = Math.max(0, run.hp - dealt);
    TB.floater(TB.LAYOUT.ship.x + 105, TB.LAYOUT.ship.y + 10, '-' + dealt, '#ff6b6b');
    if (dealt >= 8) TB.shake = Math.max(TB.shake, 6);
    TB.audio('hit', 0.8);
    TB.logLine(e.name + ' hits for ' + dealt + '.');
  } else if (intent.kind === 'block') {
    e.block += intent.value;
    TB.logLine(e.name + ' braces (+' + intent.value + ' Block).');
  } else if (intent.kind === 'buff') {
    e.strength += intent.value;
    TB.logLine(e.name + ' surges (+' + intent.value + ' Strength).');
  } else if (intent.kind === 'debuff') {
    combat.playerWeak = Math.max(combat.playerWeak, intent.value);
    TB.logLine(e.name + ' weakens your crew for ' + intent.value + ' turns.');
  }
  if (run.hp <= 0) { TB.loseRun(); return; }
  if (TB.fast) { step(); return; }
  setTimeout(step, 650);
};

TB.startPlayerTurn = function (combat) {
  var run = TB.state.run;
  combat.turn++;
  run.stats.turns++;
  combat.playerBlock = 0;
  combat.wind = combat.maxWind + combat.windBonus;
  if (combat.regen > 0) run.hp = Math.min(run.maxHp, run.hp + combat.regen);
  if (combat.playerWeak > 0) combat.playerWeak--;
  combat.enemies.forEach(function (e) { if (e.hooked > 0) e.hooked--; });
  TB.drawCards(combat, TB.PLAYER.handSize);
  TB.updateIntents(combat);
  combat.phase = 'player';
  TB.logLine('Turn ' + combat.turn + ' — Wind refilled.');
};

TB.checkCombatEnd = function () {
  var combat = TB.state.combat;
  if (!combat) return;
  var alive = combat.enemies.some(function (e) { return e.hp > 0; });
  if (alive) return;
  combat.phase = 'won';
  var run = TB.state.run;
  var gold = combat.enemies.reduce(function (s, e) { return s + e.def.gold; }, 0);
  if (TB.hasRelic(run, 'doubloon')) gold += 12;
  run.gold += gold;
  run.stats.goldEarned += gold;
  run.stats.combatsWon++;
  // Kru menambal lambung sehabis tempur: pulih sedikit sebelum lanjut.
  run.hp = Math.min(run.maxHp, run.hp + 4);
  if (TB.hasRelic(run, 'bell')) run.hp = Math.min(run.maxHp, run.hp + 5);
  TB.audio('win', 0.8);
  TB.logLine('Victory! +' + gold + ' gold.');
  var after = function () {
    if (combat.nodeType === 'boss') { TB.winRun(); return; }
    TB.state.reward = { choices: TB.rewardChoices(), picked: false };
    TB.state.screen = 'reward';
  };
  if (TB.fast) { after(); return; }
  setTimeout(after, 900);
};

TB.winRun = function () {
  var run = TB.state.run;
  run.won = true;
  TB.state.screen = 'win';
  TB.audio('fanfare', 1);
};

TB.loseRun = function () {
  var run = TB.state.run;
  run.lost = true;
  TB.state.screen = 'lose';
  TB.audio('lose', 0.8);
};

// ---- node hasil ----

TB.enterNode = function (node) {
  var run = TB.state.run;
  var map = run.map;
  map.floors[node.floor].forEach(function (n) { n.current = false; });
  node.done = true;
  node.current = true;
  map.floor = node.floor;
  map.node = node.index;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    TB.startCombat(node.type);
  } else if (node.type === 'rest') {
    TB.state.rest = { used: false };
    TB.state.screen = 'rest';
  } else if (node.type === 'treasure') {
    var relic = TB.randomRelic(run.relics);
    var gold = TB.rng.int(25, 45);
    run.gold += gold;
    if (relic) run.relics.push(relic);
    TB.state.treasure = { relic: relic, gold: gold };
    TB.state.screen = 'treasure';
  }
};

TB.backToMap = function () {
  TB.state.screen = 'map';
  TB.state.reward = null;
  TB.state.rest = null;
  TB.state.treasure = null;
};
