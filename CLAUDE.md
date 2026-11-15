# Claude Code — project instructions

## Before producing anything visual

**Read `BRAND.md` at repo root before writing a single line of UI, markup, CSS, copy, or design output.** It routes you to the correct design system in `brand/` and lists the non-negotiable rules for each.

This applies to UI components, landing pages, dashboards, slides, thumbnails, charts, emails, social assets, and anything else a human will look at. It is not optional and it is not limited to "design tasks" — a quick prototype that invents its own palette is the exact failure this repo exists to prevent.

Shortcut for the impatient:

- SovereignEdge work → `brand/sovereignedge/SE_DESIGN_SYSTEM.md`, import `brand/sovereignedge/styles.css`
- DomCaldwellTV work → `brand/domcaldwelltv/README.md`, import `brand/domcaldwelltv/tokens/colors_and_type.css`

## Asset rule

Any reusable brand asset you create is committed to `brand/` in the same change. An asset that lives only in a third-party tool does not exist.

## Brand decisions

All four previously-open brand conflicts are closed — see `brand/DECISIONS.md`. Use the resolved values; do not relitigate them mid-task. If one is genuinely wrong, reverse it in `DECISIONS.md` with a note. That is a deliberate act with a paper trail, not a silent override.

## Before you commit visual work

```bash
bash brand/scripts/check-brand.sh
```

Exits non-zero on chart-library imports, confetti, untokenized hex colors, or out-of-scale radii. Fix what it finds, or document the exception in `brand/DECISIONS.md`.
