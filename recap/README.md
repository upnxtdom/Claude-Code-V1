# THE RECAP — a Spotify-Wrapped-style year in review

A vertical, tap-through story player. Built to be **screen-recorded and posted**.
Zero dependencies, no build step, one data file.

```
recap/
├─ index.html        # shell + all styling (the look)
├─ recap.engine.js   # the story player (slides, motion, sound, confetti)
└─ recap.data.js     # ← THE ONLY FILE YOU EDIT
```

## Run it
Open `index.html` in any browser. That's it.

## Make it yours
Edit `recap.data.js`. Every number, name, and line on screen comes from that file.
When your numbers are real, set `meta.demoData: false` and the "DEMO DATA" badge disappears.

## The 14 slides

| # | Slide | Wrapped equivalent |
|---|---|---|
| 1 | Cold open | "Your 2026 Wrapped" |
| 2 | Minutes in the arena | Minutes listened |
| 3 | Twelve rounds (month chart) | Listening over time |
| 4 | Top 5 tickers | Top artists |
| 5 | Top setup ("now playing") | Top song |
| 6 | Top session | Top genre |
| 7 | Streaks | Streak stats |
| 8 | The one you skipped | The humbling slide |
| 9 | Builder stats | — (our addition) |
| 10 | Your aura | Audio aura |
| 11 | Operator archetype | Listening personality |
| 12 | Top 2% flex | Top-listener percentile |
| 13 | 2027 prophecy | — (our addition) |
| 14 | Share card + captions | Shareable card |

## Controls
- **Tap right / left** — next / previous
- **← →** keys, **space** to pause, **R** to restart
- **Swipe** up/down or left/right on mobile
- **♪** toggles generated sound (no audio files — tones are synthesized live)

## Posting it
1. Open on your phone (or use the desktop phone frame).
2. Screen-record start to finish (~90 seconds).
3. On the last slide, tap a caption button → it's on your clipboard.
4. Post the recording; screenshot the final card for the static version.

## Swapping it for a different subject
The engine is subject-agnostic. Change `recap.data.js` and you have a client recap,
a team recap, a brand recap, or a product recap. Same engine, different year.
