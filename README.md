# VEIL ACCORD — First Contact Diplomacy

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blueviolet)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A space exploration game for the [make.fun bounty **"Make the best space exploration game"**](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

Pilot the diplomatic courier **SS Accord** across nine systems of the Veil Reach. Hail five alien peoples — the Myrrh Collective, the Kessari Choir, the Varkesh Dominion, the Lumen Tide and the Quiet Meridian — choose your words in first-contact encounters, trade strange goods, scan relics and ruins, and forge **three Accords** before cycle 12 ends.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit http://localhost:8902).

- **Mouse:** click a system to plot a course, click again (or press F) to fly. Click the panel buttons to scan, hail, trade, propose accords and refuel.
- **Keys:** `F` fly · `S` scan · `H` hail · `T` trade · `R` restart · `M` sound · `Esc` close.
- **Goal:** forge 3 Accords. An accord needs 50 goodwill with a faction and 10 alloys. Every jump costs fuel and advances the cycle — run out of cycles, or out of fuel far from home, and the expedition ends.
- **Resources:** Fuel, Supplies, Alloys, Xenospores, Goodwill (per faction), Accords — all shown in the top bar, with every discovery written to the Discovery Log.

## What is in here

- `game/` — the playable game as static files: `index.html` and ES modules under `game/src/` (no network requests, no assets; all art and sound are drawn and synthesized in code).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code (title, star map, first contact, victory).
- `vendor/makefun-game.ts` — the kit's copy, unchanged.

## License

MIT. All art, sound, names and writing are original.
