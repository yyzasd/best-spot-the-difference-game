# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yyzasd/best-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yyzasd/best-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** is a spot-the-difference hunt across three painted
places, each shown as twin pictures with **ten differences** hidden
between them: the Paper Moon Night Market at dusk, a harbour at first
light, and the Snowbell Winter Fair. A moon changes its face, a tea sign
starts selling pie, the ginger cat raises its tail, a balloon slips away,
the tower clock tells another time — every difference is a small story
in the scene, fair to spot once you look, easy to walk past twice.

![The night market mid-hunt: four differences ringed, six still hiding](screenshots/1-cover.jpg)

## How to play

| Control | Action |
| --- | --- |
| Click / tap either picture | Mark a difference (rings appear on both twins) |
| H | Hint — a golden ring breathes around one hiding difference (−30 pts) |
| Arrow keys + Enter | Move the crosshair and mark with the keyboard |
| 1 · 2 · 3 | Jump to an unlocked scene |
| P / R / M | Pause · restart scene · mute |

- **The counter rules.** A big pill counts the differences left, with a
  dot for every find; at three or fewer it turns red.
- **Time pressure you can feel.** Each scene's lanterns burn down
  (3:00 → 2:30 → 2:00); a wrong click burns five seconds more, and the
  timer bar drains across the top of both pictures.
- **Streaks reward sharp eyes.** Finds within nine seconds of each other
  chain a streak bonus; a miss breaks the chain.
- **Three scenes, rising difficulty.** Later scenes hide subtler changes
  (a constellation, a cat in a window, a flipped signpost) under shorter
  clocks. Finish a scene for a star rating; finish all three to light
  every lantern. Progress and best score are kept between visits.

![Harbour at first light, hint ring on the little sail](screenshots/2-harbor.jpg)
![Snowbell Winter Fair, three differences left](screenshots/3-winter.jpg)

## Run it

No build step, no dependencies, no network requests — every lantern,
cobble and snowflake is drawn in code, and every sound is synthesised.

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) hands the game in: it copies `game/` and
`screenshots/` to `/output` and writes the dossier with the vendored
make.fun library. Screenshot scenes live behind `?shot=cover|harbor|winter|title`,
each staging a real mid-hunt state through the game's own rules.

## Layout

- `game/src/scenes.js` — the three places, their palettes and the ten
  named differences hidden in each.
- `game/src/render.js` — painting the twin pictures: sky, clock tower,
  shopfronts, lantern strings, stalls, people, the cat, the bicycle.
  The right panel applies the scene's mutations; everything else is
  seeded so both twins share every star and cobble.
- `game/src/main.js` — the hunt itself: HUD, markers, hints, streaks,
  timer, screens and input.
- `game/src/audio.js` — synthesised chimes; find pitch climbs with streak.
