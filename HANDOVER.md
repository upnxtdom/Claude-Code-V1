# Handover — Offerdeck / Offer Engine
**For continuing in a local Claude Code session on Sir Caldwell's Mac**

| | |
|---|---|
| Written | 2026-12-04 |
| From | Cloud session `session_01TUyDRQZ7qn7aM9HZhEnF1P` |
| Branch | `claude/wonderful-hopper-p8y5fi` in `upnxtdom/Claude-Code-V1` |
| Target project | `/Users/daddydom/Projects/sovereign-workspace` |
| Address the user as | **Sir Caldwell** |

> **To the next session:** read this file, then `specs/OFFER_ENGINE_SPEC.md`. Everything you need
> is in this repo. Nothing is left in the cloud container. Act as strategic advisor / COO /
> chief of staff / blunt right-hand operator — his stated preference is direct, structured,
> visual, with pushback when his logic is weak. Expand by default; compress only when asked.

---

## 1. What this is

**Offerdeck** — a creator lead-capture and offer-management platform. Core insight:

> A creator publishes 147 videos. 6 of them have a working capture link. The other 141 are
> dead inventory generating traffic that goes nowhere.

The product closes that gap: bind offers to published videos, route them through page variants,
capture leads, attribute them back to the video that produced them.

**Current decision:** build it as a feature inside **Sovereign Workspace**, not as a standalone
product. Sir Caldwell's words: *"Claude code will build it and I want it built in as a feature
inside Sovereign Workspace/studio instead of its own product per se if possible."*

---

## 2. Deliverables in this repo

| Path | What |
|---|---|
| `specs/OFFER_ENGINE_SPEC.md` | **The build spec.** 525 lines. Stack-agnostic as of 2026-12-04. Start at §0.5. |
| `prototypes/offerdeck/index.html` | Working prototype, 119 KB single-file vanilla JS. Open in any browser. |
| `prototypes/offerdeck/ridge.mjs` | OKLab + WCAG token validator. `node ridge.mjs` |
| `prototypes/offerdeck/ramp.mjs` | Sequential-ramp monotonicity checker |
| `prototypes/offerdeck/verify-desktop.mjs` | Playwright sweep, all 11 views (needs path fix locally) |
| `HANDOVER.md` | This file |

Live artifact (may lag the local copy): https://claude.ai/artifact/KEyc1ygBgRSXAc76TFi4Xf

---

## 3. Product decisions already made — do not relitigate

| Decision | His words |
|---|---|
| **Creator-first, not me-first** | *"This is not really a tool that I'm going to use myself or test out first. We're going to go like creator first right out the gate. So we want to build this for every creator."* |
| **Channel connect is step one** | *"Yes, I am willing to make connecting a channel the first thing that a creator does."* |
| **Agent-first architecture** | *"I do want to build this with agent first in mind... especially on X, a lot of creators are going to be using agents... build this out with a MCP and or API, so that people can plug in their agents and their agents can directly work with the platform, create multiple leads, and help them manage their leads a lot better."* |
| **Own AI later** | *"And then if we could have I think it's V2 or V3 you said, we'll do our own AI as well."* |
| **Batch session size** | 2–7 clips per filming session |
| **Sovereign Workspace is a consolidation** | *"It's a consolidation so one place I have everything instead of hunting down apps in different places."* |

---

## 4. The discovery that shaped the architecture

`upnxtdom/SovereignEdgeLocal` (private, HEAD `5f0b2a8`) **already contains the Offerdeck pattern,
hand-built three times:**

| In SovereignEdge now | Offerdeck's name for it |
|---|---|
| `src/features/edge-audit/` → `/audit` | An **offer** (free audit → trial invite) |
| `/audit/v1` + `/audit/v2`, `version check in ('v1','v2')` | **Page variants with conversion per version** |
| `source check in ('x_comment_audit','yt_description','x_share','direct')` | **Video → offer attribution** |
| `20261129225557_edge_audit_attribution.sql` → `utm_source/medium/campaign/src` | **Drop tracking** |
| `src/features/starter-pack/` → `/starter-pack` | A second **offer** |
| `/founding` + `preview_waitlist` | A third **offer** |
| 3 lead tables + 3 rate-limit tables + 3 Edge Functions + 3 submit paths | **Three copies of one pipeline** |

**So Offer Engine is an extraction, not a graft.** That is the thesis of the spec. The fourth
offer should be configuration, not a migration.

⚠️ **I was initially wrong about this** and warned him off folding Offerdeck into SovereignEdge
on a "two different buyers" argument. That objection is much weaker than I presented it. The
correction stands; don't re-raise it.

---

## 5. The security model to copy verbatim

From `supabase/migrations/20261124005339_edge_audit_leads.sql` — this is the house pattern and
the spec mandates it for every new table:

- **RLS ON with zero policies.** No `anon` / `authenticated` grants at all.
- Browsers call an **Edge Function** that inserts with the **service role**.
- Origin allowlist, 4 KB body cap, honeypot field `company`.
- **Hashed-IP** rate limit (20/hr) via a `service_role`-only function; `PT429` SQLSTATE.
- Per-email 5/hr, global 120/min.
- **`BEFORE INSERT` trigger re-derives score and tier from `answers`** so forged scores are
  impossible — this protects a signup count.
- Result screen **never reads the DB**; it renders from the submitted payload.

---

## 6. Design system research — done, validated

Sourced from **@augustasdesign**'s published "Ridgelight" palette, independently re-derived in
`ridge.mjs` (OKLab + WCAG). All values verified, not eyeballed.

```
--void    #08080A   page              20.0  AAA
--surface #121214   panels/cards      18.7  AAA
--raised  #19191C   inputs/active     17.5  AAA
--line    #1D1D20   every 1px edge
--ink     #F2F2F3   17.89 on void
--sub     #A1A1A6    7.78 on void
--violet  #A08CFF    7.33 on void     (DATA ONLY)
--act     #F6B93B   11.36 on void     (ACTION ONLY — Citrine)
--good    #3FB27F  --warn #E0A33C  --bad #E0585C
```
9-step violet sequential ramp `--seq-0..8`, OKLab-monotonic: **PASS**.

**Deliberate deviation from Ridgelight:** Augustas uses violet for both data and action. I split
them — **Citrine `#F6B93B` for action only, violet ramp for data only** — because violet-on-near-black
is the most-cloned AI-dashboard look and he said "not AI slop." **He never confirmed or rejected
this split.** It's moot inside Sovereign Workspace (resolve the host's tokens per spec §5.3), but
if the standalone product ever ships, ask him.

### Discipline that survives any palette
- **The action hue is reserved for action.** It never encodes data. An action-colored mark in a
  chart that isn't clickable is a bug.
- Every status gets a **glyph and a signed number**, never color alone.
- **A "dead" cell must be visibly dead.** Real contrast against the surface, not a tint.
- Sequential ramps monotonic in OKLab lightness. Validate with a script.

---

## 7. Bugs found and fixed in the prototype — keep these from recurring

| Bug | Why it mattered |
|---|---|
| **Raw ranking put one offer on 9 of the top 11 rows.** | Mathematically right, operationally useless — you can't promote one offer on nine consecutive videos. Fixed with `diversify()`: max N per offer, 1 per creative, overflow appended not dropped. **Diversified plan is now the default view; raw is a toggle.** Verified: plan = 7 unique offers in top 12, raw = 3. |
| **Stacking-context trap.** `.app{position:relative;z-index:1}` created a stacking context, so the off-canvas rail's `z-index:50` was trapped inside while a sibling scrim at `49` sat above the whole subtree. | **Every menu tap on a phone would have hit the scrim and closed the menu instead of navigating.** Screenshots passed it. Only a real tap found it. → Drive real touch affordances in tests, never `page.evaluate`. |
| **CSS namespace collision on `.top`.** A row modifier `.opp.top` matched a global header rule. | Row 1 of every list rendered as a toolbar. Namespace row modifiers. |
| **Chart "empty" segments read as filled.** `--seq-2` (saturated dark violet) at 4px stripe density. | Moved to neutral `--seq-0`. Empty must look empty. |
| **"Dead" waffle squares invisible** (`#191922` on `#121214`). | The graveyard is the whole point of the report. → `#232430`. |
| **"Videos with no offer: 1"** against a "141 videos are dead" headline. | Too thin. Added 12 assets → 25 creatives / 213 untried pairings / 13 unpaired. |

---

## 8. The math — port as pure, separately tested functions

```
fit   = 55*audienceOverlap + 28*reachPercentile + 17*offerReadiness     // 0..100
leads = reach * platformCTR * bestPageCVR * clamp(fit/70, 0.4, 1.4)
rev   = leads * offer.earningsPerLead

CTR seeds: youtube .006 · short .002 · x .0035   (overrideable, never silently assumed)
readiness: live 1.0 · built 0.8 · draft 0.45
```

Coverage states: `covered` (a `capturing` drop points at it) · `partial` (drop exists, not armed)
· `dead` (neither).

**`PRODUCT.md` principle to honor everywhere: "Never turn missing or failed data into a
reassuring zero."** Unknown reach renders `—`, never `0`. A failed sync renders as a failure.
An unknown projection input suppresses the projection.

---

## 9. Phasing — ship in order, stop at any boundary

| Phase | Scope | Charter risk |
|---|---|---|
| **1. Engine** | 6 tables + 1 Edge Function + feature folder. Refactor existing offers onto it. No new UI. | None — pure refactor |
| **2. Inventory** | Asset layer, coverage, Dead Inventory report, matching, drops. `/offers`, flag-gated off in prod. | None — owner-only tool |
| **3. Agents** | MCP server, single-owner PAT. His agents operate his offers. | Low |
| **4. Creator SaaS** | Multi-tenant. **OUT OF SCOPE.** Needs a `PRODUCT.md` amendment and his explicit sign-off. | High |

**Build Phase 1 alone first, as its own release.** It's the only phase where a mistake costs
data that can't be rebuilt.

---

## 10. Open questions for Sir Caldwell

| # | Question | My default |
|---|---|---|
| 1 | **How many of your published videos have a working capture link right now?** Asked four times, never answered. Decides whether Phase 2 is worth building. | — |
| 2 | Which of `content-ops-engine`, `command-craft-engine`, `gatekeeper-trade-os`, `pnl-ledger` are already pulled into `sovereign-workspace`? | — |
| 3 | Does `sovereign-workspace` share SovereignEdge's Supabase project, or a separate one? (Spec §0.5 Q4 — **changes Phase 1 fundamentally**) | — |
| 4 | Keep dual-writing legacy lead tables indefinitely, or cut over after Phase 1? | Dual-write until he says stop |
| 5 | Asset ingest: official APIs or manual CSV first? | **Manual CSV.** Zero quota risk, no new paid dependency, ships in a day. |
| 6 | Does Dead Inventory ever get a public unauthenticated URL as a viral wedge, like `/audit` is today? | Owner-only; public is a Phase 4 call |
| 7 | Route name: `/offers` or `/capture`? | `/offers` |
| 8 | Citrine/violet split — hold, or go full Ridgelight violet? (standalone product only) | Hold the split |

---

## 11. Hard constraints — from the repos' own rules

- **Never `git add -A` or `git add .`.** Stage specific files. (`AGENTS.md` mandates this.)
- **Never skip hooks** unless Sir Caldwell explicitly asks.
- **Never commit `.env`**, `.env.local`, `credentials.json`, `*.pem`. A consolidation workspace
  holding several former projects — assume stray keys exist until checked.
- `npm audit --omit=dev` fails on six pre-existing high build-tool advisories in SovereignEdge.
  **Do not call it clean. Do not run `npm audit fix`** inside a lead-data refactor.
- `npm run typecheck` must be `tsc --noEmit -p tsconfig.app.json`. **A bare `tsc --noEmit` is not
  proof.**
- Don't reintroduce focus refetches or automatic paid brief requests on Overview mount.
- `SovereignEdgeLocal` is **private** with a `.env` at root. Never expose it.
- `PRODUCT.md`: *"Do not introduce paid services or publish the private repository as part of
  this release."* No price / trial / entitlement / broker-execution / trading-rule changes.
- Any `AGENTS.md` / `CLAUDE.md` in the host project **outranks the spec**.

---

## 12. Dead ends — don't repeat these

| Attempt | Outcome |
|---|---|
| **Remote Control from cloud → his Mac** | Five rounds, never connected. `list_computer_folders` stayed empty throughout. Running `claude remote-control` in a terminal **may offer nothing to a cloud session even while running** — the desktop app's Settings → Claude Code → Remote Control is the route, and it still didn't surface. **Moot in a local session.** |
| **Construct Design MCP** (`claude mcp add --transport http construct-design "https://www.tobiadonadon.com/api/mcp?key=YOUR_KEY"`) | Three blockers: proxy denies the host (403), `YOUR_KEY` is a literal placeholder requiring a paid plan, and `--scope user` writes to his machine. **Verdict: it outputs React `.tsx`; the prototype is single-file vanilla JS — they don't compose.** Worth buying once a React codebase exists, or now if shipping a landing page. Flagged as shiny-object timing. |
| **Finding `sovereign-workspace` on GitHub** | Not there. 20 repos checked. It is **local-only, never pushed.** Pushing it is still recommended — a consolidation workspace outside version control is one SSD failure from zero. |

---

## 13. First three moves in the new session

1. **Answer spec §0.5's seven questions in writing** before touching code. Put them in
   `docs/offer-engine/HOST_PROFILE.md`. Q4 (shared vs separate Supabase project) changes
   Phase 1 fundamentally — declare which case you're in on line one of the plan.
2. **Get `sovereign-workspace` into git.** Check `.gitignore` covers secrets first, stage
   specific files, then `gh repo create upnxtdom/sovereign-workspace --private --source=. --push`.
3. **Build Phase 1 only.** Stop at its ship gate and report: row fingerprints before/after, lead
   counts before/after, RLS assertions, which verification gates actually ran and which didn't.

Then push back on him about question 10.1. He's been asked four times.
