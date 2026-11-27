# Turkey Trot — Pardon or Platter

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node](https://img.shields.io/badge/Node-22.18%2B-green.svg)](https://nodejs.org)
[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/getter-robo1/makefun-turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/getter-robo1/makefun-turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete turkey escape game for the [make.fun "Make the best turkey escape game" bounty](https://make.fun/bounty/turkey-run-game-01). You are a turkey on Thanksgiving morning, and the farmer has decided you are dinner. Run from the farmyard, through the cornfield, past the kitchen yard — and reach the woods 1200 metres away to earn your pardon.

It runs in a desktop browser from static files, with no network requests: every picture is drawn in code on a canvas, every sound is synthesized with WebAudio.

## How to play

| Input | Action |
| --- | --- |
| Space / ↑ / W, or click | Jump (hold for a higher jump) |
| ↓ / S | Duck under the swinging knife |
| P | Pause |
| M | Mute |
| R (on an end screen) | Play again |
| Enter / click START | Start the game |

- **Dodge** fences, hay bales, pumpkins, the glowing oven and the carving knife.
- **Grab** corn (+10), pumpkin pie (+25) and the rare golden feather (+50, and it pushes the farmer back).
- **Three hearts.** Every hit costs one and the farmer lunges closer. Lose all three and you are caught.
- **Near misses** earn +5 — the closer the call, the sweeter the points.
- **Reach 1200 m** and you escape to the woods: PARDONED!

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Open `game/index.html` in desktop Chrome (or any file served over HTTP) and play. No build step, no dependencies.

## Build the hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `out/dossier.json` with `buildDossier` from `vendor/makefun-game.ts` (the kit's library, copied unchanged).

## Layout

- `main.ts` — the entrypoint: copies the game and screenshots, writes the dossier.
- `serve.ts` — tiny dev server for play-testing.
- `game/index.html` — the page; loads the scripts in order.
- `game/src/config.js` — tuning: speeds, stages, sizes, palette.
- `game/src/random.js` — small seeded random helpers.
- `game/src/audio.js` — synthesized sound effects (jump, pickup, hit, fanfare).
- `game/src/input.js` — keyboard and mouse input, clickable buttons.
- `game/src/world.js` — the autumn farm: sky, hills, barn, fence, falling leaves.
- `game/src/turkey.js` — the turkey: running, jumping, ducking, hurt.
- `game/src/farmer.js` — the farmer chasing behind, closing in on every hit.
- `game/src/obstacles.js` — fences, hay bales, pumpkins, the oven, the carving knife.
- `game/src/pickups.js` — corn, pie and the golden feather.
- `game/src/hud.js` — score, distance, hearts, stage, popups and buttons.
- `game/src/main.js` — the game loop and state machine (title → run → caught / escaped).
- `screenshots/` — 4 real renders of the game (see `shots.json` for how each was taken).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.

---

Built for the make.fun bounty. Play more entries and earn with my referral link: https://make.fun/r/thf4xkts
