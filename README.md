# Turkey Escape

[![Turkey Escape](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/gshop0164-commits/turkey-escape/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/gshop0164-commits/turkey-escape/reward.svg)](https://make.fun/c/turkey-run-game-01)

Thanksgiving is coming — and you are the dinner. **Turkey Escape** is a
fast autumn farmyard runner: sprint through the farmyard, the cornfield and
the farmhouse kitchen, outrun the farmer on your tail, and reach the woods
1,500 metres away before you end up on the table.

## How to play

- **SPACE / ↑ / click** — jump over fences, hay bales, the farm dog and the oven
- **↓ / S** — slide under corn stalks and the swinging carving knife
- **P** — pause, **R** — restart, **M** — mute
- Grab corn (+10), pumpkins (+50) and golden feathers (+100); every metre
  run is a point, and every obstacle cleared is +5
- Three hits and the farmer catches you. Reach 1,500 m and you escape into
  the autumn woods — free turkey!

The farmer closes in every time you stumble and falls back every time you
eat, so the run is a race against the gap as much as against the fences.
The speed rises with distance, and the kitchen stage adds the oven's flames
and the carving knife swinging from the ceiling.

## Play it

Serve `game/` with any static server and open `game/index.html` in a desktop
browser — no build step, no network requests, all art drawn on canvas and all
sound synthesized with Web Audio:

```sh
node serve.ts
# open http://localhost:8080
```

`?shot=start|play|kitchen|end&seed=7` stages a screenshot scene instead of
running the loop. The game was built for the
[make.fun turkey escape game bounty](https://make.fun/c/turkey-run-game-01).

## Files

- `game/index.html` — the page, `game/src/main.js` — boot and game loop
- `game/src/world.js` — the run: physics, spawning, collisions, scoring
- `game/src/render.js` — all canvas art: turkey, farmer, farm, kitchen, HUD
- `game/src/shots.js` — staged screenshot scenes with an autopilot
- `game/src/config.js` — tunables, `game/src/random.js` — seeded RNG
- `game/src/input.js` — keyboard and mouse, `game/src/audio.js` — synth sound
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`
