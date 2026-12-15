# spot-difference-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/heruruben-hub/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/heruruben-hub/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two near-identical painted scenes sit side by side. Somewhere between the
original and its twin, a handful of things quietly changed: a lighthouse
stripe, a cat's colour, a lantern, a deer's whole existence. Find them all
before the clock runs out.

## Play

Serve the `game/` folder with any static server and open `index.html`:

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network requests, no assets to download — every scene is
painted procedurally on canvas and every sound is synthesized with WebAudio.

## The four scenes

| Scene | Differences | Clock | Mood |
| --- | --- | --- | --- |
| Harbour Morning | 7 | 2:00 | Gentle |
| Garden Café | 8 | 1:50 | Cosy |
| Night Market | 9 | 1:40 | Bustling |
| Mountain Cabin | 10 | 1:35 | Expert |

## Controls

- **Mouse** — click a difference in either picture
- **Shift** (hold) or **Z** — magnifier lens
- **Arrow keys + Enter** — keyboard hunt with a crosshair
- **Tab** — move the crosshair to the other picture
- **H** — hint (3 per scene, costs 50 points)
- **P** pause · **R** restart · **M** mute · **1–4** jump to a scene

A wrong click costs 5 seconds. Quick successive finds build a streak bonus,
and finishing with time to spare earns 10 points per second left.

## Layout

- `game/index.html` + `game/style.css` — page and storybook frame
- `game/src/scenes.js` — scene list and difference coordinates
- `game/src/paint.js` — procedural painting of all four scenes
- `game/src/main.js` — game flow, markers, timer, input, magnifier
- `game/src/audio.js` — synthesized sound effects
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game mid-hunt

MIT licensed; see `LICENSE`.

---
<sub>Entered on [make.fun](https://make.fun/?ref=kh6903y0&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
