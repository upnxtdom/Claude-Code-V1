# BRAND.md — read this before you render anything

**This file is a contract, not a suggestion.**

If you are an AI agent, a contractor, or a future version of me, and your task produces **anything a human will look at** — a UI, a component, a landing page, a slide, a thumbnail, a logo placement, an email, a chart, a PDF, a social asset — you read `brand/` first and you build from its tokens. You do not invent a palette. You do not pick a font. You do not guess a radius.

Inventing brand values is the single most expensive failure mode in this repo, because it looks like progress and ships inconsistency.

---

## Step 1 — pick the system

| If the work is for | Use | Entry point |
|---|---|---|
| SovereignEdge — the product, its marketing site, app UI, dashboards, decks about the product | `brand/sovereignedge/` | `SE_DESIGN_SYSTEM.md`, then `styles.css` |
| DomCaldwellTV / DumMoneyTrader — YouTube, thumbnails, channel ops, content tooling, personal brand | `brand/domcaldwelltv/` | `README.md`, then `tokens/colors_and_type.css` |
| Something that is genuinely neither | **Stop and ask.** | — |

**Never mix the two.** They are opposite systems on purpose. SovereignEdge is warm paper, serif, calm, light-mode. DomCaldwellTV is true black, neon green, dense, dark-only. A SovereignEdge screen with neon green on black is a bug. A DomCaldwellTV thumbnail in Newsreader serif is a bug.

---

## Step 2 — obey the non-negotiables

### SovereignEdge

1. **Mono is for data only.** Dollar figures, dates, percentages, tickers, nav digits. **Eyebrows and labels are UI sans (Hanken Grotesk), not mono.** This is the most-violated rule in the system.
2. **The sidebar is light** (`--fog`), 200px. Only the thin top RibbonBar is dark. Prior prototypes got this backwards.
3. **Radix/shadcn `Dialog` portals outside `.ui-ledger`, so every `var(--token)` inside it resolves to nothing.** If you use `Dialog`, every color and font inside it must be a literal hex. Prefer the Ledger-native overlay pattern.
4. **No chart libraries.** Not Recharts, not Chart.js. Use the hand-rolled SVG components in `Charts.tsx`.
5. **One animation for big-number reveals** — the digit pop-in. Do not invent a second.
6. **Never gamified.** No confetti, no streaks, no leaderboards, no "Great job!". State facts: *"Recorded."*
7. **No emoji in UI copy.** Ever.
8. Numbers are exact and unrounded. Never "a few" or "several".

### DomCaldwellTV

1. **No light mode.** True black `#000` canvas. Four surface levels max.
2. **Radius never exceeds 6px.** Scale is `0 · 3 · 4 · 6`.
3. **Glow, not drop shadows.** Glow signals *active / live / published* only — never decoration.
4. **Base text is 13px.** Deliberately dense. Do not "fix" it to 16px.
5. **Emoji are permitted in nav tabs only.** Never in body copy, thumbnails, marketing, or exports.
6. **No blue. No purple.** Red/amber dominant, green as stark contrast.
7. Portraits are **cutouts** on graphic panels. No corporate stock photography, no illustration.
8. Dollar amounts always signed: `+$171`, `-$420`. Null placeholder is `—`, never `N/A`.

---

## Step 3 — when the vault doesn't cover it

In order:

1. **Derive from existing tokens.** Need a hover state? Tint an existing accent. Need a sixth spacing step? Extend the scale, don't break it.
2. **Check the upstream source.** SovereignEdge: [upnxtdom/SovereignEdgeLocal](https://github.com/upnxtdom/SovereignEdgeLocal) `main`. The real components are the ground truth.
3. **Ask.** One question beats a hundred lines of wrong-colored output.

**Do not** reach for a default framework palette, a Tailwind gray ramp, shadcn defaults, or "a tasteful blue." Those are how a brand dissolves.

---

## Resolved decisions

All four previously-open brand conflicts are **closed**. Full reasoning, counter-evidence, and reversal steps live in `brand/DECISIONS.md`.

| # | Subject | Call | Confidence |
|---|---|---|---|
| D-001 | SovereignEdge primary mark | **Gate Mark** (3-bar portcullis) — the ledger glyph is deprecated | Medium |
| D-002 | DCTV gold | **`#D4AF37`** primary; `#FFD700` is `--accent-gold-alt` only | High |
| D-003 | DCTV loss red | **`#FF0055`** brand anchor; `#FF3D3D` destructive UI only | High |
| D-004 | DCTV display/stat faces | **Bebas Neue** + **Barlow Condensed 900** | High |

Use these. Do not relitigate them mid-task. If one is genuinely wrong, say so and reverse it in `DECISIONS.md` — that is a deliberate act with a paper trail, not a silent override.

**D-001 carries real counter-evidence** (the ledger glyph was the more recent deliberate upload). Read that entry before producing final logo assets.

## Step 4 — the asset rule

**If you create a reusable brand asset, it lands in `brand/` and gets committed. Same commit.**

A logo variant, a font file, a token, a thumbnail template, a component spec — if the next project would want it, it belongs in the vault. An asset that exists only inside Figma, Canva, Lovable, Vercel, or a chat window **does not exist**. Standalone Claude Design proved that on 2026-11-15 with 29 days' notice.

Tools consume `brand/`. Tools do not hold brand.

---

## Automated enforcement

```bash
bash brand/scripts/check-brand.sh
```

Scans the repo for chart-library imports, confetti, hex colors absent from the token files, and out-of-scale radii. Exits non-zero on violations. Wire it into CI and into your pre-commit hook. Documentation that nothing checks is decoration.

## Pre-ship checklist

- [ ] Correct system picked, zero cross-contamination
- [ ] Every color is a token from `brand/<system>/tokens/` — no invented hex
- [ ] Every font is one of that system's declared families, used in its declared role
- [ ] Radius and spacing come from the scale
- [ ] Voice matches the system's README — casing, punctuation, emoji policy, number formatting
- [ ] No banned element (confetti, chart library, light-mode DCTV, blue, >6px radius on DCTV, mono labels on SovereignEdge)
- [ ] Any new reusable asset committed to `brand/`
- [ ] No open decision silently guessed

---

*Vault index: `brand/README.md` · Migration status: `brand/MIGRATION.md`*
