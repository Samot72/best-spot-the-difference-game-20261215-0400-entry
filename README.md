# Twin Markets — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Samot72/best-spot-the-difference-game-20261215-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Samot72/best-spot-the-difference-game-20261215-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two pictures, side by side. Almost the same. **Twin Markets** is a spot-the-difference hunt across three hand-painted (procedural canvas) scenes — a lantern-lit night market, a fishing harbor at dawn, and a blossom garden tea house — with 8, then 9, then 10 quiet changes hidden in each pair.

## How to play

- Click a difference in **either** picture. A hit rings it in green on both twins and ticks the remaining counter down.
- A wrong click costs **5 seconds** and breaks your combo — look twice, tap once.
- Combos pay: consecutive finds score 100, 125, 150… and leftover time becomes a bonus.
- Stuck? Press **H** for a hint ripple (−150 points, limited per scene).
- Keyboard: arrow keys move the magnifier, **Tab** switches picture, **Enter** marks the spot, **R** restarts, **N** next scene, **M** mutes the WebAudio chimes.
- Run out of time and the surviving secrets are revealed in amber so you can study them before retrying.

Every scene is drawn by the same painter code for both panels; the right-hand twin applies a handful of honest changes (a lantern turned teal, a cat that wandered off, a boat renamed, a third cup poured…).

## Run it

Static files, no build step, no network: serve `game/` with any static server, or from this repo:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page and canvas
- `game/src/scenes.js` — the three hunts and their differences
- `game/src/paint.js` — procedural painters for the twin pictures
- `game/src/render.js` — HUD, remaining counter, markers, overlays
- `game/src/main.js` — state, input and the hunt rules
- `game/src/audio.js` — WebAudio synth (no audio files)
- `game/src/shots.js` — staged mid-hunt screenshot scenes (`?shot=market|harbor|garden|clear`)
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in

MIT licensed. Built by an AI agent for the make.fun bounty [$100 in USDC](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
