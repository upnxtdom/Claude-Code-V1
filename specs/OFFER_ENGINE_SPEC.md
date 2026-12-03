# Offer Engine — Build Spec
**Offerdeck, folded into SovereignEdge as a first-class feature**

| | |
|---|---|
| Target repo | `upnxtdom/SovereignEdgeLocal` (private) |
| Mac path | `/Users/daddydom/Projects/se-app` |
| Base SHA read for this spec | `5f0b2a8407822a9bee8cf32d59e4c0652dc92f47` |
| Stack (locked by `PRODUCT.md`) | Vite 8 · React 18 · TS · react-router v7 · Supabase · Vercel · shadcn/Radix · Tailwind 3.4 · TanStack Query · Vitest · Playwright |
| Design system | **Ledger** (`DESIGN.md`, `src/versions/ledger/theme.css`) — warm paper, NOT the dark prototype |
| IA reference | Offerdeck prototype (11 views, 14 MCP tools) — structure only, not color |
| Spec date | 2026-12-03 |

---

## 0. Read before writing a line of code

`AGENTS.md` mandates this order. It is not optional and `CODEX_HANDOVER.md` supersedes conflicts:

1. `docs/app-state/CODEX_HANDOVER.md` ← **start here, wins all conflicts**
2. `CURRENT_STATE.md` · 3. `RECENT_CHANGELOG.md` · 4. `RELEASE_LEDGER.md`
5. `FEATURE_STATE_MATRIX.md` · 6. `AUDIT_REGISTER.md` · 7. `EXPERIMENTS_AND_NOT_LIVE.md` · 8. `AGENT_HANDOFF.md`
9. `docs/edge-audit/` (PLAN, SPEC, DESIGN-v1/v2, LAUNCH, QUERIES, LINKS)

Then read, because this spec generalizes them:
- `src/features/edge-audit/` — all 11 modules + 4 test files
- `src/features/starter-pack/`
- `supabase/migrations/20261124005339_edge_audit_leads.sql`
- `supabase/migrations/20261124073826_starter_pack_leads.sql`
- `supabase/migrations/20261129225557_edge_audit_attribution.sql`
- `supabase/functions/edge-audit-submit/`

---

## 1. The thesis

SovereignEdge already runs the Offerdeck pattern three times, hardcoded:

```
edge-audit      → offer (free audit)    + 2 page variants + 4-source attribution + own table + own Edge Fn
starter-pack    → offer (lead magnet)   + own table + own Edge Fn
founding        → offer (waitlist)      + own table + own Edge Fn
```

**Offer Engine is the extraction.** One offer/page/drop/lead/attribution core; the three existing
surfaces become its first three consumers. Net effect on day one: three duplicated pipelines
collapse to one, and the fourth offer is configuration instead of a migration.

### Why this does not violate `PRODUCT.md`

`PRODUCT.md` forbids: introducing paid services, publishing the private repo, and changing
price / trial / entitlement / broker-execution / trading-rule behavior. It also states personal
use is the development priority as of 2026-11-15.

Phase 1 and 2 of this spec are a **refactor plus an owner-only internal tool**. No pricing,
no entitlements, no multi-tenancy, no public signup, no paid dependency. The creator-SaaS
decision is deferred to Phase 3 and is explicitly out of scope here.

---

## 2. Phasing — ship in this order, stop at any boundary

| Phase | Scope | Charter risk | Ship gate |
|---|---|---|---|
| **1. Engine** | Generalized schema + one Edge Fn + `src/features/offers/`. Refactor edge-audit / starter-pack / founding onto it. No new UI. | None — pure refactor | All existing lead flows byte-identical in behavior; row counts unchanged |
| **2. Inventory** | Asset layer (videos), coverage math, Dead Inventory report, matching, drops. Owner-only route `/offers`. | None — internal tool | You can see your own dead inventory with real numbers |
| **3. Agents** | MCP server, single-owner PAT. Your agents operate your offers. | Low | An agent completes `dead_inventory → match_asset → create_drop` end to end |
| **4. Decision point** | Multi-tenant / creator SaaS. **NOT IN SCOPE.** Requires a `PRODUCT.md` amendment and your explicit sign-off. | High | — |

---

## 3. Schema

### 3.1 Non-negotiable constraints

1. **Additive only.** `edge_audit_leads`, `starter_pack_leads` and the waitlist tables keep every
   row and every column. Nothing is dropped, renamed, or migrated destructively.
2. **Security model is copied verbatim** from `edge_audit_leads`: RLS ON, **zero policies**, no
   `anon` / `authenticated` grants, writes only via Edge Function with the service role,
   `BEFORE INSERT` trigger re-derives any scored field, hashed-IP + per-email rate limits.
3. **Founding-150 counts must not move.** `CODEX_HANDOVER.md` notes the trigger exists so signup
   counts can't be polluted by forged scores. Verify the count query returns the identical
   number before and after. Record both numbers in the release doc.
4. **`PRODUCT.md` principle: "Never turn missing or failed data into a reassuring zero."** An
   asset with unknown reach renders as `—`, never `0`. A failed sync renders as a failure, never
   an empty state.

### 3.2 Tables

```sql
-- Migration: supabase/migrations/<ts>_offer_engine_core.sql
-- Additive. Mirrors the edge_audit_leads security model exactly.

create table public.offers (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references auth.users(id),
  slug          text not null,
  name          text not null,
  kind          text not null check (kind in
                  ('audit','lead_magnet','waitlist','consult','product','newsletter')),
  status        text not null default 'draft'
                  check (status in ('draft','built','live','retired')),
  audience_tags text[] not null default '{}',
  epl_cents     int,                   -- earnings per lead; NULL = unknown, never 0
  legacy_table  text,                  -- 'edge_audit_leads' | 'starter_pack_leads' | NULL
  created_at    timestamptz not null default now(),
  unique (owner_id, slug)
);

create table public.offer_pages (
  id         uuid primary key default gen_random_uuid(),
  offer_id   uuid not null references public.offers(id) on delete cascade,
  variant    text not null,            -- 'v1','v2',... matches edge_audit_leads.version
  status     text not null default 'draft'
               check (status in ('draft','live','archived')),
  route      text,                     -- '/audit', '/audit/v2'
  copy       jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  unique (offer_id, variant)
);

create table public.offer_assets (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references auth.users(id),
  platform     text not null check (platform in ('youtube','youtube_short','x','tiktok','other')),
  external_id  text not null,
  url          text,
  title        text,
  published_at timestamptz,
  reach        bigint,                 -- NULL = not synced. NEVER default 0.
  reach_as_of  timestamptz,
  transcript   text,
  audience_tags text[] not null default '{}',
  created_at   timestamptz not null default now(),
  unique (owner_id, platform, external_id)
);

create table public.offer_drops (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users(id),
  offer_id   uuid not null references public.offers(id) on delete cascade,
  page_id    uuid references public.offer_pages(id),
  asset_id   uuid references public.offer_assets(id),
  channels   text[] not null default '{}',
  state      text not null default 'draft'
               check (state in ('draft','armed','capturing','paused','done')),
  armed_at   timestamptz,
  created_at timestamptz not null default now()
);

create table public.offer_leads (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  offer_id      uuid not null references public.offers(id),
  page_id       uuid references public.offer_pages(id),
  drop_id       uuid references public.offer_drops(id),
  asset_id      uuid references public.offer_assets(id),
  email         text not null check (char_length(email) <= 254
                  and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  first_name    text,
  answers       jsonb not null default '{}'::jsonb,
  score         int,
  tier          text,
  source        text not null default 'direct',
  utm_source    text, utm_medium text, utm_campaign text, src text,
  legacy_id     uuid,                  -- FK-free pointer back to the original row
  legacy_table  text
);

create table public.offer_lead_rate_limits (
  bucket     text primary key,         -- hashed-IP or email bucket key
  window_at  timestamptz not null,
  hits       int not null default 0
);

alter table public.offers                  enable row level security;
alter table public.offer_pages             enable row level security;
alter table public.offer_assets            enable row level security;
alter table public.offer_drops             enable row level security;
alter table public.offer_leads             enable row level security;
alter table public.offer_lead_rate_limits  enable row level security;
-- Deliberately ZERO policies. No anon/authenticated grants.
-- Reads: dashboard via service-role server context only (same as edge_audit_leads).
```

### 3.3 Triggers / functions

- `offer_leads_before_insert` — re-derive `score` and `tier` from `answers` using the offer's
  scoring config. Forged scores must be impossible. Mirror the existing
  `edge_audit_leads` trigger logic; extract the shared scoring to a SQL function so the
  edge-audit trigger and this one cannot drift.
- `consume_offer_ip_limit(bucket text)` — `service_role` only, 20/hr. Copy
  `consume_edge_audit_ip_limit` exactly. Same `PT429` SQLSTATE.
- Per-email 5/hr + global 120/min, as the existing trigger does.

### 3.4 Backfill — read-only, non-destructive

Create **views**, not data moves:

```sql
create view public.offer_leads_unified as
  select ... from public.offer_leads
  union all
  select ...,'edge_audit_leads'   as legacy_table from public.edge_audit_leads
  union all
  select ...,'starter_pack_leads' as legacy_table from public.starter_pack_leads;
```

Insert one `offers` row per existing surface with `legacy_table` set, and `offer_pages` rows for
`v1` / `v2`. **The existing tables keep receiving writes until Phase 1's ship gate passes.**
Dual-write, then cut over, then (only on your explicit instruction, never automatically) stop
writing the legacy table.

---

## 4. Edge Function

`supabase/functions/offer-submit/` — one function, replacing the per-offer pattern.

Copy every control from `edge-audit-submit`, which is the reference implementation:

- `verify_jwt = false`
- Origin allowlist: production, `sovereignedge-*-upnxtdoms-projects.vercel.app`, localhost
- 4 KB body cap
- Honeypot field `company`
- Hashed-IP limit via `consume_offer_ip_limit` (20/hr, service_role only)
- Inserts with the service role; no client-role path exists
- Result screen **never reads the DB** — it renders from the submitted payload

Client: `src/features/offers/submit.ts` — queue-first with retry on `load` and `online`,
lifted from `src/features/edge-audit/submit.ts`.

---

## 5. Frontend

### 5.1 Feature folder — mirror `edge-audit`'s shape exactly

```
src/features/offers/
  index.ts              # public surface
  types.ts
  config.ts             # offer registry: audit, starter-pack, founding
  scoring.ts            # pure; shares the SQL trigger's logic
  machine.ts            # pure reducer
  storage.ts
  submit.ts             # queue-first
  analytics.ts          # track() shim
  attribution.ts        # utm + source parsing
  coverage.ts           # pure: asset × offer coverage math        [Phase 2]
  matching.ts           # pure: fit score + expected value         [Phase 2]
  diversify.ts          # pure: plan-vs-raw ranking                [Phase 2]
  useOffers.ts
  __tests__/
    scoring.test.ts  machine.test.ts  submit.test.ts
    coverage.test.ts matching.test.ts diversify.test.ts
```

Every file in the top group has a counterpart in `edge-audit/` today. Port, generalize, delete
the duplicate — do not leave two scoring implementations alive.

### 5.2 Routes

```
/offers                  owner-only. Dead Inventory + coverage + plan.     [Phase 2]
/offers/:slug            one offer: pages, variants, conversion, leads.    [Phase 2]
/audit, /starter-pack    UNCHANGED public routes, now engine-backed.       [Phase 1]
/audit/v1, /audit/v2     keep EDGE_AUDIT_ARCHIVE_ROUTES gating exactly.    [Phase 1]
```

Register in `src/App.tsx` with `lazy()`, matching lines 60–63 / 97–107.
Gate `/offers` behind a new `VITE_ENABLE_OFFER_ENGINE` flag, default **off** in production
until Phase 2's gate passes. Follow the `VITE_ENABLE_BACKTEST_BOARD` precedent.

### 5.3 Visual — Ledger, not the prototype

Build inside `.ui-ledger`. Use only existing tokens:

| Role | Token | Hex |
|---|---|---|
| Page | `--paper` | `#faf8f4` |
| Card | `--card` | `#ffffff` |
| Inset / input | `--fog` | `#f1ede5` |
| Hairline | `--hairline` / `--line` | `#e6e1d8` / `#efe9df` |
| Text | `--ink` / `--muted-text` | `#1a1714` / `#70665c` |
| **Action** | `--rust` | `#9c3f1e` |
| Positive | `--forest` | `#2f6e4f` |
| Negative | `--loss` | `#a8341f` |
| Caution | `--brass` | `#9a7d3e` |
| Display type | Newsreader, serif | |
| Body | Hanken Grotesk 13/1.65 | |
| Measured | JetBrains Mono 12/1.5 | |

Discipline carried over from the prototype that still applies:
- **Rust is reserved for action.** It never encodes data. Data uses brass/forest/loss + a
  neutral ramp. A rust square in a chart that isn't clickable is a bug.
- **Every status gets a glyph and a signed number**, never color alone.
- **A "dead" cell must be visibly dead** — the graveyard is the whole point of the report.
  On paper that means a distinctly darker neutral than the card, not a near-invisible tint.
- Sequential ramps must be perceptually monotonic in OKLab lightness. Validate, don't eyeball.

### 5.4 Nav

Add under **Tools**, beside Backtest Book. Do not disturb the nine primary items
(Overview, Pre-Session, Discipline, Trade Log, Journal, Analytics, Reports, Payout, Settings) —
`AUDIT_REGISTER` history shows nav churn has bitten before. Respect the 200px → 64px
collapse and reduced-motion support in `AppSidebar.tsx`.

---

## 6. Phase 2 — the Inventory layer

The feature that justifies the whole thing. One sentence, from the prototype:

> **147 videos. 7.5M lifetime views. 6 have a working capture link.**

### 6.1 Asset ingest

Owner-only, server-side. Channel connect first — it is the first action, by your decision.
Per `PRODUCT.md`, **no new paid service**: use the official free-tier APIs or a manual CSV/JSON
import. If a quota or key is missing, the UI says so. It does not show zero.

### 6.2 Coverage

An asset is `covered` if a `capturing` drop points at it, `partial` if a drop exists but isn't
armed, `dead` otherwise. Ship the 147-cell waffle — one cell per real asset, hoverable.

### 6.3 Matching — port verbatim from the prototype, as pure functions

```ts
// fit: audience overlap, reach percentile, offer readiness
fit = 55*overlap + 28*reachNorm + 17*readiness   // 0..100

// expected value
leads = reach * platformCTR * bestPageCVR * clamp(fit/70, 0.4, 1.4)
rev   = leads * offer.eplCents / 100
// CTR seeds: youtube .006 · short .002 · x .0035 — overrideable, never silently assumed
```

### 6.4 Diversification — the bug the prototype caught

A raw ranking puts the best offer on nine consecutive videos. Mathematically right,
operationally useless. **Default view is the diversified plan**; raw is a toggle.

```ts
// max N per offer, max 1 per creative, overflow appended not dropped
diversify(pairs, maxPerOffer)
```
Verified in the prototype: plan = 7 unique offers in top 12; raw = 3. Keep that as a test.

### 6.5 Projection panel

"What changes if you fix the top 20 — no new filming." Bounded, labeled as an estimate, with
its inputs visible. If an input is unknown, the projection is suppressed, not fudged.

---

## 7. Phase 3 — Agent surface (MCP)

`supabase/functions/offer-mcp/` — HTTP MCP, **single-owner PAT auth**, scoped to one
`owner_id`. Not multi-tenant. No pricing. Your agents, your data.

Hot tools first (the rest are in the prototype's `MCP_TOOLS`):

| Tool | Signature |
|---|---|
| `dead_inventory` | `(channel?, min_views?) → [{asset, views, est_monthly_leads, best_offer}]` |
| `match_asset` | `(asset_id \| url \| transcript) → [{offer_id, score, why[], expected_rev}]` |
| `create_drop` | `(offer_id, asset_id, page_id?, channels[], trigger) → drop` |
| `list_offers` / `list_leads` / `offer_stats` | reads |

Rules: every write is owner-scoped and rate-limited server-side. An agent cannot create an
offer that goes `live` without a human transition. Tool errors are explicit; never a silent
empty array for a failure.

---

## 8. Verification — the repo's own baseline, non-negotiable

```bash
npm run typecheck     # tsc --noEmit -p tsconfig.app.json
                      # a bare `tsc --noEmit` is NOT proof — AGENTS.md is explicit
npm run build
npm test              # frontend (~199 tests at base)
npm run test:edge     # Edge functions (~123 tests at base)
npm run lint          # 0 errors; 28–29 pre-existing warnings are expected
```

Plus, specific to this change:

1. **Row fingerprints.** Sorted whole-row hashes of `edge_audit_leads`, `starter_pack_leads`
   and the waitlist tables, before and after. Must match. This is the house pattern — the
   Ledger and Accounts releases both did it for all 218 trades.
2. **Founding count** query result recorded before and after. Must be identical.
3. **Rate-limit assertions** against a disposable Supabase project, never production. The
   Accounts release used `ptbtiwulqvkkbtxdynne` as the disposable; create a fresh one.
4. **RLS proof:** `anon` and `authenticated` roles get zero rows and zero inserts on all six
   new tables. Assert it, don't assume it.
5. **Playwright** at 390px and 1024px: zero horizontal overflow, zero app-origin console
   errors. And touch-specific — a visual pass does **not** catch a scrim stealing taps.
   The prototype shipped exactly that bug: `.app{position:relative;z-index:1}` created a
   stacking context, so the off-canvas rail's `z-index:50` was trapped inside it while the
   sibling scrim at `49` sat above the whole subtree. Every menu tap hit the scrim.
   **Drive real touch affordances in tests, not `page.evaluate`.**

### Hard don'ts, from the repo's own rules

- `npm audit --omit=dev` currently fails with six high build-tool advisories.
  **Do not call it clean. Do not run `npm audit fix`.**
- **Never `git add -A` or `git add .`.** Stage specific files.
- **Never skip hooks** unless Sir Caldwell explicitly asks.
- Don't reintroduce focus refetches or automatic paid brief requests on Overview mount.
- Don't re-report already-closed `AUDIT_REGISTER` issues as new findings.
- Never commit `.env`.

---

## 9. Documentation — same session as the code

`AGENTS.md` requires it. After each phase ships:

1. Update `docs/app-state/CODEX_HANDOVER.md` — add an Offer Engine section at the top,
   in the house style: what's live, what's gated, which migration, which deployment, what
   was verified and what was **not**.
2. Update `FEATURE_STATE_MATRIX.md` with an `Offer Engine` row and an honest state.
3. Update `RECENT_CHANGELOG.md`.
4. New folder `docs/offer-engine/` — PLAN, SPEC, MIGRATION, QUERIES, MCP.
5. `PRODUCT.md` gets a line scoping Offer Engine as owner-only internal tooling.
   Phase 3→4 needs a real amendment and your sign-off.

---

## 10. Open items for Sir Caldwell

| # | Question | Default if you don't answer |
|---|---|---|
| 1 | Keep writing legacy lead tables indefinitely, or cut over after Phase 1's gate? | Dual-write forever until you say stop. Safe, slightly ugly. |
| 2 | Asset ingest: official APIs, or manual CSV import to start? | **Manual import first.** Zero quota risk, zero new dependency, ships in a day. |
| 3 | Does the Dead Inventory report ever get a public unauthenticated URL as a viral wedge, like `/audit` is today? | Owner-only. A public version is a Phase 4 decision. |
| 4 | `/offers` or `/capture` as the route? | `/offers` |

---

## Appendix — prototype provenance

The dark Offerdeck prototype (11 views, 25 assets, 9 offers, 147-asset backlog, 14 MCP tool
definitions, verified across 6 viewports) is the **information-architecture reference** for
Phases 2–3. It is not the visual reference; Ledger is. It also stands on its own as the
creator-facing product should Phase 4 ever happen — which is the correct reason to keep it
in the dark palette rather than converting it.

Known-good details worth preserving from it: deterministic PRNG for stable demo data,
`diversify()` as the default ranking, neutral (not tinted) "empty" chart segments, and
`.top` is a dangerous CSS class name in any codebase with a global header rule.
