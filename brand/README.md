# Brand Vault

**Single source of truth for every brand asset Dom Caldwell owns.**

Nothing in here depends on a vendor staying in business. Claude Design, Figma, Canva, Lovable and Vercel all *consume* this directory. None of them *hold* it.

## Why this exists

On 2026-11-15, Anthropic announced that standalone Claude Design (claude.ai/design) closes **2026-12-14**, with originals deleted some time after. At that moment, the SovereignEdge and DomCaldwellTV design systems existed **only** on Anthropic's servers. This directory ends that dependency permanently.

**Rule going forward:** if a brand asset exists in exactly one place and that place is somebody else's server, it is not yours. Commit it here first, then push it outward.

## Layout

```
brand/
├── sovereignedge/          SovereignEdge — "The Ledger" product + marketing identity
│   ├── SE_DESIGN_SYSTEM.md  canonical spec — read before building any UI
│   ├── styles.css           single entry point (imports everything below)
│   ├── base.css             global .ui-ledger classes + digit pop-in animation
│   ├── tokens/              colors, typography, spacing, effects
│   ├── assets/brand/        logo lockups, symbols, avatar, OG image, banner
│   ├── assets/fonts/        Newsreader, Hanken Grotesk, JetBrains Mono, Geist
│   └── _inbox/              drop raw exports here before sorting
├── domcaldwelltv/          DomCaldwellTV / DumMoneyTrader — content + channel identity
│   ├── tokens/              colors_and_type.css (everything in one file)
│   ├── assets/fonts/        Bebas Neue, Barlow Condensed, Space Mono, Inter
│   ├── assets/thumbnails/   T-01..T-05 template references
│   └── _inbox/
└── _archive/               raw .zip exports from third-party platforms
```

## How to use it

**In code:** `@import '../../brand/sovereignedge/styles.css';` — one line, every token available.

**With an agent (Claude Code, Lovable, v0, Cursor):** point it at `brand/<system>/` and tell it the spec file is law. For SovereignEdge the hard rules are in `SE_DESIGN_SYSTEM.md` section 3 (mono is data-only), section 6 (Radix modals need literal hex), and section 7 (never a chart library).

**In Figma / Canva:** import the font files from `assets/fonts/` and the hex values from `tokens/`.

## Status

| System | Tokens | Spec | Voice | Decisions | Binary assets |
|---|---|---|---|---|---|
| SovereignEdge | ✅ | ✅ | ✅ | ✅ closed | ⬜ pending zip export |
| DomCaldwellTV | ✅ | ✅ | ✅ | ✅ closed | ⬜ pending zip export |

Binary assets (logos, fonts, thumbnails) cannot be pulled programmatically. See `MIGRATION.md`.

## Also here

| File | What it is |
|---|---|
| `DECISIONS.md` | Every brand decision, its reasoning, counter-evidence, and how to reverse it |
| `MIGRATION.md` | Claude Design shutdown inventory and checklist |
| `SPLIT.md` | How to carve this into its own repo or npm package, and when not to |
| `package.json` | Consumable as `@domcaldwell/brand` |
| `scripts/check-brand.sh` | Automated compliance check — run it in CI |

## Verify

```bash
bash brand/scripts/check-brand.sh
```
