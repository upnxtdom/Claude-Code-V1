# Brand decisions

Every entry here was open. All are now **closed**. Each records the call, the reasoning, the counter-evidence, and exactly how to reverse it.

Decided 2026-11-15. Decided by Claude under standing instruction to make the call rather than stall. **Sir Caldwell has final say on all four — flipping any of them is a one-line change, documented below.**

---

## D-001 — SovereignEdge primary mark

**Decision: the Gate Mark (3-bar portcullis, amber on dark) is the primary mark. The two-rectangle ledger glyph is deprecated.**

### Why

The product's entire mechanic is **the Gate** — SovereignEdge gates trading behind a daily pre-session checklist. `GatePanel.tsx` is the core feature, the thing that makes the product different from a trade journal. A portcullis *is* a gate. The mark and the mechanic are the same idea, which is what an ownable brand mark looks like.

The two-rectangle ledger glyph reads as a generic spreadsheet or document icon. At 16px in a browser tab it is indistinguishable from fifty other fintech marks. It describes the *format* of the product (a ledger), not its *argument* (discipline is the bottleneck).

Brand line: *"Your edge isn't the problem. Your discipline is."* A gate enforces discipline. A ledger just records.

### Counter-evidence — read this before accepting

The ledger glyph files were uploaded in the **September 2026 refresh**, which makes them the more recent explicit input, and they were provided deliberately rather than generated. That is real signal that they may represent an intentional rebrand, not an exploration. The earlier design-system build treated them as ground truth for exactly that reason.

**If the September upload was a deliberate rebrand, flip this decision.** The strategic argument above assumes it was exploratory.

### How to reverse

1. In `brand/sovereignedge/README.md`, swap the "Primary mark" and "Deprecated" rows.
2. Promote `assets/brand/symbol-*.svg` (ledger glyph) back to primary; demote the Gate Mark from `public/logo-pack/`.
3. Update this entry's status to **Reversed** with a date.

### Consequence of not deciding

Two marks is zero marks. Every asset becomes a coin flip, every agent picks differently, and brand recognition never compounds. A decided-wrong logo beats an undecided one — the first can be changed in an afternoon, the second leaks inconsistency into everything downstream forever.

---

## D-002 — DomCaldwellTV gold

**Decision: `#D4AF37` is primary. `#FFD700` is retained as `--accent-gold-alt` for secondary and pending states only.**

### Why

`#FFD700` is the CSS `gold` keyword — a pure, maximally-saturated yellow. It reads as a framework default, not a brand choice.

More importantly: on a true-black canvas, `#FFD700` competes directly with `#00FF00` for attention. Both are maximum-saturation primaries. Two hero colors fighting means neither leads. `#D4AF37` is metallic, lower in saturation, and sits back — which lets the neon green stay the single hero accent, exactly as the system specifies.

`#D4AF37` also reads as *actual gold* (the metal, the store of value), which is on-message for a brand about sovereignty, Bitcoin, and self-reliance. `#FFD700` reads as a trophy emoji.

### How to reverse

Swap the values of `--accent-gold` and `--accent-gold-alt` in `brand/domcaldwelltv/tokens/colors_and_type.css`. Both tokens already exist; nothing else changes.

---

## D-003 — DomCaldwellTV loss red

**Decision: both retained, roles locked. `#FF0055` is the brand anchor. `#FF3D3D` is destructive-UI only.**

### Why

This is not a conflict to resolve — it is two colors doing two jobs, which is standard practice. A brand red and a system red are different things.

`#FF0055` is magenta-leaning and high-energy. Against `#00FF00` it forms a near-complementary pair that pops hard at thumbnail scale, which is where this brand lives and competes. It belongs in hero art, loss-confession content, and anything that must stop a scroll.

`#FF3D3D` is a conventional error red. It belongs on delete buttons and validation messages, where "this is dangerous" must read instantly and must *not* look like brand expression.

Using the brand red for a delete confirmation cheapens the brand red. Using the system red in a thumbnail wastes the pop.

### How to reverse

Already correct in `tokens/colors_and_type.css` as `--accent-loss` and `--accent-loss-alt`. No change needed.

---

## D-004 — DomCaldwellTV display and stat typefaces

**Decision: Bebas Neue for display, Barlow Condensed 900 for stats. Locked. Shrikhand and Archivo Black are dropped.**

### Why

The actual TTF files physically present in the design system are Bebas Neue, Barlow Condensed (700 and 900), Space Mono (400 and 700), and Inter variable. Shrikhand and Archivo Black appear only in an earlier doc as *speculative substitutes* for unverifiable Canva originals — no files, no usage in the Mission Control codebase.

**Files that exist beat a document's guess.** Shipping fonts you do not have is how a brand ends up rendering in Arial on half its surfaces.

Archetype is also correct: Bebas Neue and Barlow Condensed are condensed, high-impact, broadcast-grade faces. That is exactly the Bloomberg-terminal-meets-studio-HUD target.

### Residual risk

If the Canva thumbnail templates genuinely use a different face, thumbnails produced from this system will drift from the back catalog. **Mitigation:** open any T-01…T-05 Canva template, read the font name, and if it differs, drop the TTF into `brand/domcaldwelltv/assets/fonts/` and re-point `--font-display`. Ten-minute fix, low urgency.

### How to reverse

Add the real TTFs to `assets/fonts/`, add `@font-face` blocks, re-point `--font-display` and `--font-stat` in `tokens/colors_and_type.css`.

---

## Decision log

| ID | Subject | Call | Confidence | Date |
|---|---|---|---|---|
| D-001 | SovereignEdge primary mark | Gate Mark (portcullis) | **Medium** — counter-evidence noted | 2026-11-15 |
| D-002 | DCTV gold | `#D4AF37` primary | High | 2026-11-15 |
| D-003 | DCTV loss red | Both, roles locked | High | 2026-11-15 |
| D-004 | DCTV display/stat faces | Bebas Neue + Barlow Condensed | High | 2026-11-15 |

**D-001 is the only one worth a second look.** The other three are confirmations of what the files already say.
