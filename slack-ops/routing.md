# Slack Ops — Routing Map

Workspace `<WORKSPACE_ID>`. Principal: Dominic "Sir Caldwell" Caldwell `<PRINCIPAL_ID>`.
Claude Tag app: `@Claude` = `<CLAUDE_BOT_ID>` (app `<CLAUDE_APP_ID>`).

## Channel → domain → projects / skills / tools

| Channel | ID | Domain | Route work to |
|---|---|---|---|
| #trading-desk | <CH_TRADING_DESK> | MGC/MNQ futures, TopStep, levels, journal | `anthropic-skills:trading-performance-report`, `bigdata-com:bigdata-*`, `sp-global:*`, Firecrawl, WebSearch |
| #morning-brief | <CH_MORNING_BRIEF> | Sovereign Ledger delivery (bot-posted) | READ-ONLY. Owned by trigger `<TRIG_LEDGER>` + relay `<TRIG_LEDGER_RELAY>`. Never repost here. |
| #build-agency | <CH_BUILD_AGENCY> | dominiccaldwell.com website sales, HVAC cold calls (Bryan/College Station/Austin), $500 / $1,500 builds | `sales:*`, `small-business:*` (lead-finder, outreach-composer, proposal-builder, speed-to-lead), Notion, Gmail |
| #build-sovereignedge | <CH_BUILD_SE> | sovereignedge.app — trader discipline web app | Lovable, Supabase, Vercel, `product-management:*`, `engineering:*`, Figma |
| #build-content | <CH_BUILD_CONTENT> | DumbMoneyTrader (YouTube/X/Shorts) | `anthropic-skills:dummoneytrader-youtube`, `anthropic-skills:dummoneytrader-copywriter`, `social-media-skills:*`, Canva, ElevenLabs |
| #personal-ops | <CH_PERSONAL_OPS> | Admin, calendar, bills, errands | `admin-desk:*`, Google_Calendar, Gmail, `productivity:*` |
| #hq | <CH_HQ> | Cross-division announcements, decisions | Summarize + route; no new work originates here |
| #inbox | <CH_INBOX> | Unsorted triage | Classify, then act in the correct channel above and leave a one-line pointer in #inbox |

## Other agents in the workspace (loop hazards)
ChatGPT `<BOT_CHATGPT>` · Grok Bot `<BOT_GROK>` · Notion `<BOT_NOTION>` · Cursor `<BOT_CURSOR>` · GitHub `<BOT_GITHUB>` · Vercel `<BOT_VERCEL>` · Google Drive `<BOT_GDRIVE>` · Google Calendar `<BOT_GCAL>`

## Secondary human account
`13dominiccaldwell` = `<PRINCIPAL_ALT_ID>` — treat as Sir Caldwell.

## Placeholder legend

Real Slack identifiers are deliberately **not committed**. Every `<PLACEHOLDER>` above maps to a
live ID held only in `slack-ops/prompt.txt`, which is gitignored.

| Placeholder | What it is | Where to find it |
|---|---|---|
| `<WORKSPACE_ID>` | Slack workspace | any Slack URL, or `slack_list_user_channels` |
| `<PRINCIPAL_ID>` / `<PRINCIPAL_ALT_ID>` | Sir Caldwell's two accounts | `slack_search_users` |
| `<CLAUDE_BOT_ID>` / `<CLAUDE_APP_ID>` | the `@Claude` Slack app | its join message in any channel |
| `<CH_*>` | the eight channels | `slack_list_user_channels` |
| `<BOT_*>` | the other agents in the workspace | `slack_list_user_channels types=im` |
| `<TRIG_*>` | the Sovereign Ledger routines | `list_triggers` |

To rebuild the live prompt on a fresh container: run `slack_list_user_channels` with
`types="public_channel,private_channel,im,mpim"` and substitute the IDs back in.
