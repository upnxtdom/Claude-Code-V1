# Claude Design Migration — deadline 2026-12-14

Standalone Claude Design closes **December 14, 2026**. After that it is read-only, and originals are deleted some time later per Anthropic's data retention practices. Public links to standalone projects stop working.

Plan: **Pro ($20).** Design systems can move. Project moves are rolling out gradually to paid plans — check whether you have it.

## Inventory (pulled 2026-11-15)

| Design system | ID | Files | Verdict |
|---|---|---|---|
| SovereignEdge Design System (Oct 21) | `e47b2121` | 1,272 — full shadcn mirror, 1,222 under `components/` | ⚠️ highest "too large" risk; mostly regenerable |
| SovereignEdge Design System (Sep 8) | `2e7f46ec` | ~120 — brand logos, 5 fonts, tokens, ledger UI kit | 🔴 irreplaceable |
| DomCaldwellTV Design System | `29733410` | ~60 — brand board, fonts, thumbnails, mission-control kit | 🔴 irreplaceable |
| Industry | `c788839d` | 37 | built-in starter theme — will not move, ignore |
| Nocturne | `637c7a2b` | 37 | built-in starter theme — will not move, ignore |
| Organic | `59905dde` | 37 | built-in starter theme — will not move, ignore |

Two systems share the name "SovereignEdge Design System." After the move you will have two identically-named artifacts. Rename one.

## Checklist

- [x] Recover SovereignEdge tokens, base.css, canonical spec into `brand/sovereignedge/`
- [x] Recover DomCaldwellTV tokens into `brand/domcaldwelltv/`
- [x] Capture brand voice and visual foundations for both systems
- [x] Write `BRAND.md` contract + `CLAUDE.md` hook so agents read it automatically
- [x] Close the four open brand decisions (`brand/DECISIONS.md`)
- [x] Package the vault as `@domcaldwell/brand` with an automated compliance check
- [ ] Export zip: SovereignEdge (Sep 8) — Share > Project HTML > Project archive > Export
- [ ] Export zip: DomCaldwellTV — same path
- [ ] Export zip: SovereignEdge (Oct 21) — same path
- [ ] Unpack the three zips into `brand/_archive/`, then move logos/fonts into `assets/`
- [ ] Trim `uploads/` from SovereignEdge (Sep 8) — it duplicates everything in `assets/brand/`
- [ ] Trim `_preview/` and prune `components/general/` from SovereignEdge (Oct 21)
- [ ] Artifacts page > "Move team design systems" > Move
- [ ] Read the results panel; fix anything under "Didn't move" and re-run
- [ ] Rename the duplicate SovereignEdge artifact
- [ ] Audit claude.ai/design home for non-design-system projects (prototypes, decks) and move or zip each
- [ ] Save anything worth keeping out of standalone chats and comments — they do not migrate and are deleted
- [ ] Commit everything

## Notes

- Moving is **one-way**. The standalone copy goes read-only permanently.
- Chats and comments never migrate.
- Only a project's owner can move it, and only from inside the project.
- If a design system fails the move: "Fix in Claude Design Standalone" > Check > fix listed files > Check again > re-run the move.
