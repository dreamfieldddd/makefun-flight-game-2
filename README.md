# makefun-flight-game-2

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/dreamfieldddd/makefun-flight-game-2/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/dreamfieldddd/makefun-flight-game-2/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Skylark Run II — Storm Courier.** One little red-and-cream mail plane,
three legs of weather, eighteen amber rings, and a night strip waiting at
the far end. Warm up over the dawn coast, punch through a storm front full
of runaway balloons, then thread city traffic under the searchlights and
put her down on RWY 07.

![Leg 1 — dawn coast chase view, first rings ahead, lighthouse shore](screenshots/1-dawn.jpg)
![Leg 2 — storm front: rain, balloons, combo ×3 and a perfect-centre popup](screenshots/2-storm.jpg)
![Leg 3 — night city cockpit: instruments lit, traffic strobes, moon](screenshots/3-cockpit.jpg)
![Touchdown settlement — grade stamp, rings, combo, hull and final score](screenshots/4-results.jpg)

## Run it

```sh
node main.ts        # stages game/ + screenshots/ and writes dossier.json
# then open game/index.html in a desktop browser — no build step, no network
```

## How to fly

- **Enter / click** to start. `W`/`S` or `↑`/`↓` pitch, `A`/`D` or `←`/`→`
  bank, and the mouse steers too.
- **Shift / Ctrl** work the throttle, **Space** boosts (watch the boost
  meter), **C** toggles the cockpit — artificial horizon, airspeed,
  altimeter, heading gyro, hull and boost lamps, throttle quadrant —
  **P** pauses, **M** mutes, **R** restarts.
- The HUD always shows altitude and speed tapes, a heading strip with
  vertical speed, wind, throttle, hull, boost, score, combo, rings and
  time, plus a three-leg route minimap with obstacles marked.
- **Three legs:** dawn coast (rings 1–6), storm front (7–12: rain,
  lightning, gusts, turbulence and drifting balloons), night city
  (13–18: stars, lit towers, searchlights and rival traffic with strobes).
- Thread each ring for points and **+4 seconds**. Dead-centre threads are
  PERFECT; chaining rings builds a combo multiplier up to **×4**, and a
  miss resets it. Near misses pay bonus points; hitting a balloon or
  another plane costs 34% hull — three hits break her up.
- Fly too slowly and the stall warning sounds. After the eighteenth ring,
  land on RWY 07 below 125 kt, wings level, over the threshold bars.
  Touchdown banks your remaining time and hull as bonus and stamps a
  grade (S/A/B/C/D) on the settlement sheet; your best score is kept.

## What's inside

- `game/index.html` — the whole game: chase and cockpit cameras, a
  hand-drawn coast, storm and night city, WebAudio chimes, and
  deterministic `?shot=dawn|storm|cockpit|results` tableaux for the
  screenshots.
- `main.ts` — the hand-in: stages `game/` and `screenshots/` into the
  output directory and writes `dossier.json`, degrading gracefully
  (exit 0) if anything is missing.
- `shots.ts` — the four screenshots embedded as single-line base64, so a
  checkout that lost its binary files still hands in a complete entry.
- `screenshots/` — dawn chase view, storm leg with combo popups, night
  cockpit instruments and the graded touchdown settlement, rendered from
  the game's own code.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
