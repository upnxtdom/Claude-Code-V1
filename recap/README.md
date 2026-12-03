# THE RECAP — a white-label year-in-review story engine

A vertical, tap-through story player in the spirit of Spotify Wrapped / Apple Replay /
YouTube Recap. Built to be **screen-recorded and posted**. Zero dependencies, no build step.

```
recap/
├─ index.html           # shell + the entire design system
├─ recap.engine.js      # player + renderer registry (you rarely touch this)
├─ recap.themes.js      # theme presets — midnight | sovereign | solar | terminal
└─ data/
   ├─ caldwell-2026.js  # a real, fully-populated recap
   └─ template.js       # blank template with every slide type documented
```

## Run it
Open `index.html`. That's it.

## Make a new recap
1. Copy `data/template.js` → `data/your-recap.js`
2. Fill in `meta` and `slides`
3. Point one line in `index.html` at your file:
   ```html
   <script src="data/your-recap.js"></script>
   ```

No engine edits. The engine reads `slides: [{type, ...}]` and renders each one.

## Slide types

| `type` | What it draws |
|---|---|
| `cover` | Big year + title. The opener. |
| `bigstat` | One giant animated counting number |
| `dial` | Radial percentage ring |
| `chart` | 12-bar chart. `signed: true` draws negatives below the axis |
| `list` | Ranked rows with meters and optional values |
| `card` | "Now playing" hero card with equalizer + 3 stats |
| `compare` | Horizontal bars for win-rate style comparisons. `hero: true` highlights one |
| `grid` | 2×2 stat cells |
| `aura` | Rotating gradient orb + word cloud |
| `badge` | The archetype reveal. Fires confetti |
| `bets` | Numbered forward-looking commitments |
| `share` | Share card + caption copy buttons. Always last |

Add a type by adding one entry to `RENDER` (and optionally `ENTER`) in `recap.engine.js`.

## Themes
Set `meta.theme`. Each theme defines a background, ink colour, three font stacks, and 14
colour pairs — one per slide, so the whole screen re-gradients as the story advances.

| Theme | Feel |
|---|---|
| `midnight` | Hot neon duotone. Classic Wrapped energy |
| `sovereign` | SovereignEdge brand V4 — black, bone, edge gold, signal blue |
| `solar` | Warm editorial poster |
| `terminal` | Cool clinical greens |

Copy any block in `recap.themes.js` to make your own.

## Privacy flags
```js
meta.privacy = {
  hideMoney: true,    // every money value renders as "$•••" — post P&L-free
  showSources: true   // prints the data source under each slide
}
```

## Controls
- **Tap right / left** — next / previous
- **← →** keys, **space** pause, **R** restart
- **Swipe** any direction on mobile
- **♪** toggles generated sound — no audio files, tones are synthesized live

## Posting it
1. Open on your phone.
2. Screen-record start to finish (~2 minutes at the default 7.2s per slide).
3. On the last slide, tap a caption button — it's on your clipboard.
4. Post the recording. Screenshot the final card for the static version.

## Honesty rule
`meta.demoData: true` shows a badge on every slide. Set it to `false` only when every
number is real. Each slide takes an optional `source` string — use it. A recap that
can't name where its numbers came from isn't a recap, it's a brochure.
