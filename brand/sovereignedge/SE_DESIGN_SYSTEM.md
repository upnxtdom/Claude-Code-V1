# SovereignEdge Design System — The Ledger

Verified 2026-09-08 by Claude Code, against live source: `src/versions/ledger/theme.css`, `LedgerLayout.tsx`, `LedgerSidebar.tsx`, `RibbonBar.tsx`, `GatePanel.tsx`, `AccountCard.tsx`, `Charts.tsx`, `AddAccountModal.tsx`, `dialog.tsx`. Everything below is copied or measured from real code, not approximated.

**Live showcase:** `/dev/design-system` (dev-only route).

**How to use this doc:** read it once before building anything new in the Ledger UI. Copy patterns exactly — same tokens, same component anatomy, same spacing scale. New UI extends this vocabulary; it doesn't invent a parallel one.

---

## 1. Identity

- **Name:** SovereignEdge. **UI system name:** "The Ledger" (v0.5 active; v0.4 "Operator Dark" is legacy).
- **Tone:** calm, editorial, financial-broadsheet. Never gamified — no confetti, no streak badges, no leaderboards, no hype copy. State facts calmly instead ("Recorded.", "Gate configured.").
- **Brand line:** "Your edge isn't the problem. Your discipline is."
- Everything lives scoped under `.ui-ledger`. CSS custom properties only resolve inside that scope — see the modal gotcha in section 6.

---

## 2. Tokens

See `tokens/colors.css`, `tokens/typography.css`, `tokens/spacing.css`, `tokens/effects.css` in this directory — those files are the canonical copies.

**Semantic status color system** (canonical 4-tier pattern for anything with a healthy to locked lifecycle):

| Status | Bar/accent | Badge bg | Badge text | Card border override | Card bg override |
|---|---|---|---|---|---|
| Healthy | `#2f6e4f` | `#eaf4ee` | `#2f6e4f` | — | — |
| Warning | `#c8743e` | `#fdf3ec` | `#b8621e` | — | — |
| Danger | `#9c3f1e` | `#faece6` | `#9c3f1e` | `#f0d8cd` | — |
| Locked | `#a8341f` | `#fde8e4` | `#a8341f` | `#f0c4ba` | `#fffaf9` |

---

## 3. Typography — the rule that matters most

**Mono is for data, never for labels or headings.** Single most important, most-violated-by-accident rule in the system.

- **Serif (Newsreader)** — page h1, section h3, brand wordmark, any BIG number meant to feel weighty.
- **UI sans (Hanken Grotesk)** — everything else by default: body copy, field labels, eyebrows/section labels, button text, badges, helper text. **Eyebrows are UI sans, not mono.**
- **Mono (JetBrains Mono)** — actual data only: dollar figures, P&L, dates, nav item numbers, ticker codes, chart axis labels, percentages, tick/point specs.

| Use | Font | Size | Weight | Letter-spacing |
|---|---|---|---|---|
| h1.l-h1 (page title) | serif | 38px | 400 | -0.015em |
| h3.l-h3 (section title) | serif | 21px | 500 | — |
| Big score/number reveal | serif | 26–120px | 400–500 | -0.01 to -0.02em |
| Eyebrow / section label | UI sans | 9.5–10.5px | 600–700 | 0.12–0.18em, uppercase |
| Field label | UI sans | 10.5–12px | 600–700 | ~0.12em, uppercase |
| Body / helper text | UI sans | 11.5–14px | 400–500 | — |
| Button text | UI sans | 12.5–14.5px | 600 | — |
| KPI / data value | mono | 18–26px | 600 | -0.01 to -0.02em |
| Chart axis / small data | mono | 9–11px | 400–600 | — |

---

## 4. App shell

**The sidebar is LIGHT, not dark.** The only dark surface in the whole app is the thin top ribbon.

- Grid: `200px 1fr`. Main padding `30px 38px 70px`, `overflow-x: hidden`.
- **RibbonBar** — dark (`--ribbon-bg`), `8px 26px` padding, ~33px height. Brand dot + "SovereignEdge — Private Trading Office" left; account-scope select, plan badge right.
- **Sidebar** — 200px, `border-right: 1px solid var(--hairline)`, `background: var(--fog)`, `position: sticky`. Brand box (26px padding, serif wordmark, italic rust "Edge") then numbered nav 01–10, then Tools, then Discipline Index widget (serif 34px score), then Desks links pinned bottom via `margin-top: auto`.
- **Gate open** — main gets `pointer-events: none` plus `rgba(26,23,20,0.45)` scrim behind the full-screen GatePanel.

**Nav item:** `.l-navitem`, `padding: 11px 26px`, gap 12, active gets `background: var(--rust-soft)` + `border-left: 2px solid var(--rust)` + `color: var(--ink)` + weight 600; idle `color: var(--dim-text)` weight 500. Number span is mono 10px. Hover is already in the class — don't hand-roll it.

---

## 5. Core patterns

### Buttons

| Variant | Style | Hover |
|---|---|---|
| Primary | `background: var(--ink); color: #fff; border: none; border-radius: var(--r-btn); padding: 13-14px vertical; font-weight: 600;` | background goes to `var(--rust)` |
| Line/secondary | `background: transparent; border: 1px solid var(--hairline);` | border-color and color go to `var(--rust)` |
| Text link | `.l-link`, `color: var(--rust)` | darkens to `#7a3117` |
| Disabled | `background: var(--hairline); color: var(--muted-text); cursor: not-allowed;` | — |

### Inputs

`background: var(--fog)`, `border: 1px solid var(--hairline)`, `border-radius: var(--r-btn)`, height ~40–44px, `padding: 0 12px`, UI sans 13.5–14px, `color: var(--ink)`, `outline: none`. Numeric-value inputs use mono.

Range slider: plain native `input type=range` with `accentColor` set to a semantic token — no custom thumb styling. Checkbox: native, `accentColor: var(--forest)` or `var(--rust)`, 14–16px.

### Cards & KPI tiles

`.l-card` = `background: var(--card); border: 1px solid var(--hairline); border-radius: var(--r-card); box-shadow: var(--shadow-card);` Padding 22–26px.

KPI tile: centered, UI-sans uppercase label (10–10.5px, muted-text) above a mono value (18–26px, weight 600, colored semantically by sign). `.l-kpi:hover` is a rust-tinted lift plus `translateY(-2px)` — not a generic shadow.

### Badges / status pills

`border-radius: 6px`, `padding: 2-4px 8-10px`, uppercase weight 600–700, colors from the 4-tier table. Neutral badge uses `color: var(--muted-text); background: var(--fog); border: 1px solid var(--hairline);`.

### Progress bars

Track `height: 7px; background: var(--hairline); border-radius: 4px; overflow: hidden;` with an inner fill div at percentage width, semantic color, `transition: width 0.4s ease;`.

---

## 6. Modals — two patterns, one hard rule

**1. Ledger-native overlay (default).** Plain conditional render, no portal: fixed inset 0, zIndex 200, `rgba(0,0,0,0.4)` backdrop, centered panel using `var(--card)` / `var(--r-card)` / `var(--shadow-modal)`. Renders inside `.ui-ledger`, so every `var()` resolves.

**2. shadcn/Radix Dialog** — used in 6 files only. **Radix portals to document.body, outside `.ui-ledger` scope, so every `var(--token)` silently resolves to nothing.** This shipped to production once as invisible white-on-transparent text.

**Rule: if you use Dialog, every color and font inside it must be a literal value (`'#1a1714'`, not `'var(--ink)'`), full stop.** Prefer pattern 1 unless you specifically need Radix's focus trap / ESC-to-close.

---

## 7. Charts — hand-rolled SVG, not a library

**Never use Recharts, Chart.js, or any library that renders inside `.ui-ledger`** — same CSS-variable-scope risk as Radix.

- `AreaLineChart({ values, color, fillOpacity, gridFractions, dot })` — single-series sparkline with gradient fill.
- `ScoreTrendChart({ data, height })` — fixed 0–10 discipline chart, brass dashed 7.0 reference line, forest/rust dots above/below threshold, hover crosshair + tooltip, mono axis labels.
- `SVGBarChart({ data, barColor, refValue })` — vertical bars, optional brass reference line.
- `SVGHBarChart({ data, barColor })` — horizontal bars.

Import these rather than rebuilding — they already handle empty state (< 2 points), gridlines, and the unique-useId gradient defs pattern.

---

## 8. Motion

**One animation for big-number reveals** — digit pop-in, 500ms `cubic-bezier(0.22,1,0.36,1)`, translate 8px + blur 2px to 0, staggered 70ms per digit. Respects `prefers-reduced-motion`. Don't invent a second one.

**Timings:** hover 0.15s. Progress-bar width / border-color 0.2–0.4s ease. Gate progress bar 0.3s ease. Screen transitions 200–240ms desktop / 300ms mobile entrance / 195ms exit. Selection feedback 80–140ms. Deliberate "commitment" interactions 1.2–1.5s. Celebratory reveals stay micro, 0–150ms, **never confetti.**

---

## 9. Corrections vs earlier design work

The 2026-09-05 feature-concept prototypes got these wrong. Correct against this doc, not the prototype:

- Prototypes made the sidebar **dark**. The real sidebar is **light** (`--fog`), 200px (not 248px). Only the top RibbonBar is dark.
- Prototypes used **mono** for eyebrow labels. Real eyebrows are **UI sans**.
- Prototypes gave range sliders a custom styled thumb. The real app uses plain native range inputs with `accentColor`.

---

## 10. Checklist before shipping any new UI

1. Fonts: serif for headings/weighty numbers, UI sans for everything textual (eyebrows included), mono for data only.
2. Colors: only tokens from section 2, no invented hex, status color always from the 4-tier table.
3. Radius: `var(--r-btn)` for controls, `var(--r-card)` for cards — never bespoke.
4. New modal: Ledger-native overlay unless you have a real reason for Radix Dialog, in which case every value inside it is literal.
5. New chart: hand-rolled SVG via `Charts.tsx`, never a chart library.
6. Any big-number reveal: reuse the digit pop-in.
7. Respect `prefers-reduced-motion` on anything animated.
8. Check at 1120px and 640px before calling it done.
