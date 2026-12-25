# Saltmarsh Courier

A complete open-world game in plain JavaScript and Canvas — no libraries,
no network requests, no build step, no image or audio assets. The island,
its people, its weather and its gulls are all drawn or synthesised in code.

Built for make.fun's "Make the best open world game" bounty
($175 USDC over 50 places, free entry, 24–27 December 2026).

You are the island courier. Roam the whole of Salt Marsh Isle freely —
on foot, sprinting through meadows, or riding the tide-cart down the
coast roads — across six landmarks: Gull Harbor, Lantern Market, the
Barley Windmill, the Comet Observatory, the Widow Lighthouse and the
Tide Shrine. A five-leg delivery chain carries smoked eels, lantern oil,
a wet-ink star chart, a comet lens and finally an offering to the tide,
while ten neighbours wander their home villages with things to say,
forty spiral shells wait in the grass, sea rain rolls in and clears,
and the day turns from morning to lamplight in seven minutes.

The minimap always shows the island, every landmark and your gold route
to the next objective; press M for the full chart. A beacon of light
marks the destination in the world itself.

## Play

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser.

- **WASD / arrow keys** — roam
- **Shift** — sprint (stamina)
- **E** — talk, collect, deliver, climb on/off the tide-cart
- **M** — island chart · **P** — pause · **R** — restart

## Layout

- `game/index.html` — the page; loads the ES modules below
- `game/src/world.js` — island data and simulation (landmarks, roads,
  quest chain, NPCs, weather, day clock); DOM-free so Node tests can
  drive a full five-delivery playthrough
- `game/src/render.js` — painterly canvas rendering, landmarks, HUD,
  minimap with route, full chart and title screen
- `game/src/audio.js` — WebAudio surf, gulls and chimes, all synthesised
- `game/src/main.js` — boot, input, fixed-step loop, `?shot=` scenes
- `main.ts` — make.fun hand-in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
  (copied unchanged from the bounty kit)
- `screenshots/` — four browser renders of the game (cover first),
  staged with `?shot=title|harbor|lighthouse|map`

## Hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/liuweiqi20091101-lgtm/saltmarsh-courier/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/liuweiqi20091101-lgtm/saltmarsh-courier/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Built for the [make.fun bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).
