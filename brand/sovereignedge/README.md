# SovereignEdge

A trading-discipline product for funded/prop-firm futures traders — a "Private Trading Office" that gates trading behind a daily pre-session checklist, logs and scores every trade for process (not just P&L), and tracks funded-account drawdown/payout rules.

**Brand line:** *"Your edge isn't the problem. Your discipline is."*

Two things live here:

1. **Brand identity** — logo marks, social assets, marketing colors (navy `#0d0f14` / gold `#bf9540`).
2. **Product UI — "The Ledger" v0.5** — the in-app design system. Warm editorial palette, Newsreader / Hanken Grotesk / JetBrains Mono. This is the larger and more load-bearing half.

## Files

| File | What it is |
|---|---|
| `SE_DESIGN_SYSTEM.md` | **Canonical spec. Read this before building any UI.** |
| `styles.css` | Single entry point — import this one file |
| `base.css` | Global `.ui-ledger` classes, digit pop-in animation |
| `tokens/colors.css` | Brand + product palette, 4-tier semantic status system |
| `tokens/typography.css` | `@font-face` + the four family tokens |
| `tokens/spacing.css` | 4pt scale, sidebar width, breakpoints |
| `tokens/effects.css` | Shadows, radii, easing, durations |

## Upstream source

GitHub: **[upnxtdom/SovereignEdgeLocal](https://github.com/upnxtdom/SovereignEdgeLocal)**, branch `main`. Worth reading for a deeper rebuild:

- `src/versions/ledger/theme.css`, `LedgerLayout.tsx`, `LedgerSidebar.tsx`, `RibbonBar.tsx` — app shell
- `src/versions/ledger/components/Charts.tsx` — the hand-rolled chart library
- `src/versions/ledger/pages/*.tsx` — all 13 Ledger pages
- `src/components/SELogo.tsx` — the coded "Gate Mark" (3-bar portcullis)
- `VERSIONS.md` — v0.4 "Operator Dark" (legacy) vs v0.5 "The Ledger" (current)

## Voice

- Calm, editorial, financial-broadsheet. **Never gamified.** No confetti, no streak badges, no leaderboards, no hype copy.
- State facts calmly: *"Recorded."* / *"Gate configured."* — never *"Great job!"*
- Graded on **process, never on outcome.**
- Ledger/office vocabulary: "The Standing Account", "Private Trading Office", "Desks", "Recent Ledger".
- Streak warnings are blunt, not shaming: *"You are on a 7-trade loss streak. Step away. Reset. Come back sharp."*
- Empty states are literary, italic serif: *"Your equity curve draws itself once trades are on the books."*
- **No emoji anywhere in UI copy.** Only glyphs: pulse-dot, status dot, warning triangle, lock, and arrows (↗ → ⇄).
- Numbers are always exact and unrounded — never "a few" or "several".

## Primary mark — RESOLVED (D-001)

| Role | Mark |
|---|---|
| **Primary** | **Gate Mark** — 3-bar portcullis, amber on dark. Defined in `SELogo.tsx`, shipped in `public/logo-pack/`. |
| Deprecated | Two-rectangle ledger glyph, navy + gold (the September 2026 uploads). |

**Why:** the product gates trading behind a pre-session checklist. The mark and the mechanic are the same idea, which is what ownable looks like. The ledger glyph describes the format; the Gate Mark makes the argument.

Counter-evidence and reversal steps: `brand/DECISIONS.md`, D-001.
