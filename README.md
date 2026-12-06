# Mira and the Clockwork Orchard

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/silver-wren-74/point-click-game-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/silver-wren-74/point-click-game-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point-and-click adventure for the make.fun
[best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty. You play Mira, a young tinkerer, in a clockwork orchard at dusk.
The owl, the gears and the well have all fallen asleep — wake all three
before moonrise.

## How to play

- **Click the ground** — Mira walks there.
- **Click a glowing spot** — Mira walks over and uses it. The three
  hotspots are the Brass Owl, the Gear Tree and the Moonwell.
- **Pick an item from the satchel, then click where it belongs** — the
  Firefly Jar wakes the owl, the Brass Key winds the gear tree. Keys
  `1` / `2` select items, `Esc` puts one down, `Enter` advances dialogue.
- The owl remembers what you did: talk to it again after waking it and
  it tells you what to do next. Light the moonwell last to win.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network.
Screenshot states: `?shot=cover`, `?shot=owl`, `?shot=gears`, `?shot=finale`.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library.
