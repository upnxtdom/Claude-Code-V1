# DomCaldwellTV

> Bloomberg terminal meets YouTube studio HUD. Dark, sharp, high-contrast, data-dense.

A **sovereign trading + content brand** built around futures/stocks education, trader psychology, and self-reliance. True black canvas, neon green for wins, red for losses, gold for pending/Bitcoin/aspirational. **No light mode.** No rounded corporate softness. Monospace for data, clean sans for labels.

## Products

1. **Mission Control** — ops hub for the channel. Tabs: Calendar (12-week upload schedule, Notion sync), Tracker (video KPIs + CSV import), Design, Logos, Templates (T-01…T-05), Tasks, Settings.
2. **YouTube Content System** — 5 thumbnail templates (T-01 Big Stat, T-02 Loss Confession, T-03 Day in Life, T-04 Educational, T-05 Psychology) plus end-screen/watermark logo set.

## Files

| File | What it is |
|---|---|
| `tokens/colors_and_type.css` | Everything — palette, type, radii, spacing, motion, base element styles |
| `assets/fonts/` | Bebas Neue, Barlow Condensed (700/900), Space Mono (400/700), Inter variable |
| `assets/thumbnails/` | T-01…T-05 reference exports |

## Voice

**Person.** First person, declarative, no hedging. *"Still not profitable."* *"Day in the life of a losing trader."* The brand treats trading reality as a confessional — vulnerability is an asset. Product copy is terse, slightly swaggering: *"Read-only brand standards. Violate at your own risk."* Nothing cheerful, nothing corporate.

**Casing.**
- ALL CAPS for eyebrows, status pills, nav labels, metric titles. Wide tracking (1.5px).
- Title Case for video titles and section headings.
- Sentence case for inline descriptions.
- Thumbnail display type is UPPERCASE.

**Tone cues.**
- Confessional: *"Still Not Profitable"*, *"Trader Psychology Part 1"*
- Terminal/operational: *"LIVE · 9:42 AM"*, *"MCP BRIDGE ACTIVE"*
- Aspirational/stoic: pillar names — *"Trader Reality"*, *"Discipline & Edge"*, *"The Build"*
- Self-aware swagger: *"Delegated to Claude"*, *"Violate at your own risk"*

**Punctuation.** Middle dot `·` as separator in meta lines. Em-dash `—` for interruption. Arrows `↓ ↑ ⇩ ⇪`. Check/x `✓ ✗`. Dollar amounts always signed: `+$171`, `-$420`.

**Emoji.** Permitted in **nav only** (📅 📊 🎨 🏷️ 📐 ✓ ⚙️). Never in body copy, thumbnails, marketing, or exports. Prefer unicode symbols everywhere else.

**Numbers.** Always formatted: `1,234` / `4.2%` / `187h`. Em-dash `—` as the null placeholder, never `N/A`. Trailing IDs in mono: `#a1f2`.

## Visual rules

- Canvas true black `#000`. Panels step `#0e0e0e → #171717 → #232323`. Four levels max.
- **Neon green `#00FF00`** is the single hero accent — headings, KPI values, active nav, CTAs, live status. Bold, never muted.
- Base UI text is **13px** — deliberately Bloomberg-dense.
- Radius scale `0 · 3px · 4px · 6px`. **Never above 6px.**
- **No drop shadows — glow instead.** Published cards `0 0 12px rgba(0,255,0,0.15)`. Glow signals *active / live / published* only, never decoration.
- Dashed borders `1px dashed #333` for add/empty slots.
- One signature animation: the **live pulse dot** — 7×7px green circle, 50% opacity, 2s cycle.
- Modal overlay `rgba(0,0,0,0.85)` + `backdrop-filter: blur(4px)` — the only place blur appears.
- Imagery: warm red/amber dominant, green as stark contrast. Portraits are **cutouts**. Candlestick overlays recur. No illustrations, no corporate stock photo, **no blue or purple.**
- Icons: unicode first (`↑ ↓ ✓ ✗ ⚠ · — ⇩ ⇪ +`). If a real icon set is needed, Lucide at 16–20px, stroke 1.5. **Never draw icon SVGs from scratch.**

## Resolved decisions

| # | Subject | Call |
|---|---|---|
| D-002 | Gold | **`#D4AF37`** primary. `#FFD700` is `--accent-gold-alt`, secondary/pending only. On black it would compete with the neon green for hero status; D4AF37 sits back and reads as actual metal. |
| D-003 | Loss red | **`#FF0055`** is the brand anchor (hero art, thumbnails, loss-confession content). `#FF3D3D` is destructive UI only. A brand red and a system red are different jobs. |
| D-004 | Display / stat faces | **Bebas Neue** (display) + **Barlow Condensed 900** (stat). Locked. Shrikhand and Archivo Black were speculative substitutes with no files behind them. |

Full reasoning and reversal steps: `brand/DECISIONS.md`.

**Residual risk on D-004:** if a Canva template uses a different face, thumbnails drift from the back catalog. Open any T-01…T-05 template, read the font name, drop the TTF in `assets/fonts/` if it differs. Ten-minute fix.
