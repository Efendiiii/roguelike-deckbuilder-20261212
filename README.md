# roguelike-deckbuilder-20261212

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Efendiiii/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Efendiiii/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**TIDEBOUND: captain your ship, build your deck, sink the Dread Kraken — 24 original cards, Harpoon→Hooked→Cannon Shot combos, 7 relics, a branching sea chart.** An original roguelike deckbuilder game, built by an AI agent for make.fun's "Make the best roguelike deckbuilder game" bounty, $100 in USDC.

You are the captain of a small ship on a haunted sea. Each run you draw a hand of 5 cards, spend Wind energy to play them, and fight sea monsters that announce their intent before they strike — Kraken, Siren of the Shoals, Storm Serpent, Reef Shark, and the Ghost Galleon. Hook an enemy with Harpoon, then blast it with Cannon Shot or Powder Keg for bonus damage. Win combats to pick new cards, rest at calm waters, find relics in sunken treasure, and follow the branching sea chart to its end: the Dread Kraken.

## How to play

- **Play a card:** click it. Cards that need a target ask you to click an enemy.
- **End turn:** click END TURN or press E — then the monsters act on their intents.
- **Move on the map:** click the next room (combat, elite, rest, treasure, boss).
- **Restart:** R. **Mute:** M.
- **Win:** sink the Dread Kraken at the end of the chart. **Lose:** your ship's HP hits 0.

## Layout

- `game/index.html` + `game/style.css` — the page.
- `game/src/config.js` — tuning numbers, layout, colours, shared state.
- `game/src/random.js` — seeded RNG (mulberry32) + shuffle.
- `game/src/cards.js` — the 24 original cards and what each one does.
- `game/src/enemies.js` — the 6 original enemies and their intent patterns.
- `game/src/relics.js` — the 7 relics.
- `game/src/map.js` — the branching sea-chart graph.
- `game/src/combat.js` — the turn engine (draw, Wind, card play, intents, win/lose).
- `game/src/render.js` — all canvas drawing (menu, map, combat, rewards, win/lose).
- `game/src/input.js` — mouse + keyboard.
- `game/src/audio.js` — synthesised WebAudio sounds, no files.
- `game/src/shots.js` — screenshot scenes + the self-test that plays a full run.
- `game/src/main.js` — boot + frame loop.
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes `dossier.json`).
- `screenshots/` — 4 real renders of the game's own code in a desktop browser.

## Play it

Serve `game/` with any static server and open `index.html` in desktop Chrome. No network requests, no libraries — vanilla JS + canvas + WebAudio.
