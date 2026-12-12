// TIDEBOUND — shots.js
// Satu pekerjaan: adegan screenshot (?scene=...) + self-test (?selftest=1).
// Adegan memakai jalur game asli (newRun / startCombat / enterNode),
// bukan render terpisah — yang difoto adalah game yang sebenarnya.
var TB = TB || {};

TB.shots = (function () {
  function clickAt(x, y) {
    var r = TB.canvas.getBoundingClientRect();
    var cx = r.left + (x / TB.W) * r.width;
    var cy = r.top + (y / TB.H) * r.height;
    TB.canvas.dispatchEvent(new MouseEvent('click', {
      clientX: cx, clientY: cy, bubbles: true, cancelable: true,
    }));
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // ---- adegan screenshot ----

  function scene(name, seed) {
    if (name === 'cover') {
      TB.newRun(seed);
      TB.startCombat('combat', {
        enemies: ['kraken', 'siren'], hp: 42,
        hand: ['cannon', 'harpoon', 'broadside', 'patch', 'tradewind'],
        wind: 3, drawCount: 18, discardCount: 4, deckSize: 27,
        intents: {
          kraken: { kind: 'attack', value: 8, text: 'Attack 8' },
          siren: { kind: 'block', value: 6, text: 'Block 6' },
        },
        relics: ['compass', 'figurehead', 'powderhorn'], gold: 86,
      });
    } else if (name === 'map') {
      TB.newRun(seed);
      var map = TB.state.run.map;
      var first = map.floors[0][0];
      first.done = true; first.current = true;
      map.floor = 0; map.node = 0;
      TB.state.screen = 'map';
    } else if (name === 'cardplay') {
      TB.newRun(seed);
      var c = TB.startCombat('combat', {
        enemies: ['kraken', 'siren'], hp: 42,
        hand: ['cannon', 'harpoon', 'patch', 'tradewind'],
        wind: 0, drawCount: 14, discardCount: 5, deckSize: 23,
        intents: {
          kraken: { kind: 'attack', value: 8, text: 'Attack 8' },
          siren: { kind: 'attack', value: 5, text: 'Attack 5' },
        },
        relics: ['compass', 'figurehead', 'powderhorn'], gold: 86,
      });
      // Musuh digeser ke tepi supaya kartu besar di tengah tidak menutupinya.
      // Kraken di x=300: tidak menabrak kapal (berakhir x=300) maupun kartu (mulai x=530).
      c.enemies[0].x = 300;
      c.enemies[1].x = 890;
      // Broadside baru saja dimainkan: kartu besar di tengah, angka melayang.
      TB.playingCard = { id: 'broadside' };
      c.enemies[0].hp = 22; c.enemies[0].flash = 1;
      c.enemies[1].hp = 6; c.enemies[1].flash = 1;
      TB.state.run.stats.cardsPlayed = 12;
      TB.state.run.stats.damageDealt = 24;
      TB.floater(c.enemies[0].x + 110, c.enemies[0].y + 130, '-12', '#ffb347');
      TB.floater(c.enemies[1].x + 110, c.enemies[1].y + 130, '-12', '#ffb347');
      TB.freezeFloaters = true; // angka -12 harus tetap terlihat saat foto diambil
    } else if (name === 'win') {
      TB.newRun(seed);
      var run = TB.state.run;
      run.stats = { turns: 14, cardsPlayed: 38, damageDealt: 212, combatsWon: 5, goldEarned: 96 };
      run.deck.push('broadside', 'keg', 'batten', 'powderhorn');
      run.relics = ['compass', 'figurehead', 'powderhorn'];
      run.hp = 31;
      run.won = true;
      TB.state.screen = 'win';
    }
  }

  // ---- self-test: mainkan run penuh dengan klik sungguhan ----
  // Kalah satu run bukan gagal total: coba lagi sampai 3 run, karena
  // seed run diambil dari jam (seperti pemain manusia yang mengulang).

  async function selftest(seed) {
    var t0 = Date.now();
    var losses = 0;
    var fail = function (why) {
      document.title = 'SELFTEST FAIL (' + why + ')';
      console.error('SELFTEST FAIL', why);
    };
    // Prioritas main kartu: Power dulu; lalu Block bila pukulan besar
    // datang dan HP menipis; lalu Attack; lalu draw; lalu sisanya.
    function priority(combat, card) {
      var def = TB.CARDS[card.id];
      if (def.type === 'Power') return 0;
      var incoming = 0;
      combat.enemies.forEach(function (e) {
        if (e.hp > 0 && e.intent && e.intent.kind === 'attack') incoming = Math.max(incoming, e.intent.value);
      });
      var needBlock = incoming >= 7;
      if (def.type === 'Skill' && /Block/.test(def.text)) return needBlock ? 1 : 4;
      if (def.type === 'Attack') return 2;
      if (/Draw/.test(def.text)) return 3;
      return 4;
    }
    try {
      await sleep(300);
      // Menu -> START RUN.
      clickAt(TB.W / 2, 382);
      await sleep(200);
      if (TB.state.screen !== 'map') return fail('no map after START, screen=' + TB.state.screen);
      var guard = 0;
      while (guard++ < 1500) {
        var st = TB.state;
        var screen = st.screen;
        if (screen === 'win') {
          document.title = 'SELFTEST PASS (menu->map->combat->card->endturn->boss->win, '
            + st.run.stats.turns + ' turns, ' + st.run.stats.cardsPlayed + ' cards, '
            + losses + ' lost run(s) retried, '
            + ((Date.now() - t0) / 1000).toFixed(1) + 's)';
          return;
        }
        if (screen === 'lose') {
          losses++;
          if (losses >= 3) return fail('lost 3 runs in a row');
          clickAt(TB.W / 2, 481); // TRY AGAIN
          await sleep(200);
          continue;
        }
        if (screen === 'map') {
          var avail = TB.availableNodes(st.run.map);
          if (!avail.length) return fail('no available map node');
          // Pilih combat dulu, lalu rest/treasure; elite terakhir.
          // Bila HP menipis dan ada rest, istirahat dulu.
          var rank = { combat: 0, rest: 1, treasure: 2, elite: 3, boss: 0 };
          if (st.run.hp <= 32) rank.rest = -1;
          avail.sort(function (a, b) { return rank[a.type] - rank[b.type]; });
          clickAt(avail[0].x, avail[0].y);
        } else if (screen === 'combat') {
          var combat = st.combat;
          if (combat.phase === 'player') {
            var played = false;
            var order = combat.hand.map(function (card, i) { return i; }).sort(function (a, b) {
              return priority(combat, combat.hand[a]) - priority(combat, combat.hand[b]);
            });
            for (var k = 0; k < order.length; k++) {
              var idx = order[k];
              var card = combat.hand[idx];
              if (!card) continue;
              var def = TB.CARDS[card.id];
              if (combat.wind < def.cost) continue;
              var r = TB.cardRect(idx, combat.hand.length);
              clickAt(r.x + r.w / 2, r.y + r.h / 2);
              await sleep(30);
              if (def.target === 'enemy' && combat.enemies.filter(function (e) { return e.hp > 0; }).length > 1) {
                var tgt = combat.enemies.filter(function (e) { return e.hp > 0; })
                  .sort(function (a, b) { return a.hp - b.hp; })[0];
                clickAt(tgt.x + tgt.w / 2, tgt.y + tgt.h / 2);
                await sleep(30);
              }
              played = true;
              break; // hitung ulang tangan setelah tiap kartu
            }
            if (!played) {
              var et = TB.LAYOUT.endTurn;
              clickAt(et.x + et.w / 2, et.y + et.h / 2);
            }
          }
        } else if (screen === 'reward') {
          // Ambil kartu Attack bila ada (damage memenangkan run), kalau tidak kartu pertama.
          var pick = 0;
          st.reward.choices.forEach(function (id, i) {
            if (TB.CARDS[id].type === 'Attack' && pick === 0) pick = i;
          });
          clickAt(TB.W / 2 - 300 + pick * 220 + 100, 240 + 132);
        } else if (screen === 'rest') {
          clickAt(TB.W / 2 - 320 + 150, 365); // heal
        } else if (screen === 'treasure') {
          clickAt(TB.W / 2, 589);
        } else {
          return fail('unknown screen ' + screen);
        }
        await sleep(40);
        if (Date.now() - t0 > 90000) return fail('timeout 90s at screen=' + TB.state.screen);
      }
      return fail('guard exceeded at screen=' + TB.state.screen);
    } catch (err) {
      return fail('exception ' + err.message);
    }
  }

  return { scene: scene, selftest: selftest, clickAt: clickAt };
})();
