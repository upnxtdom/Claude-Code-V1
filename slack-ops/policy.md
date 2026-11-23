# Slack Ops — Autonomy Policy & Guardrails

## State lives in Slack, not in git
Fresh session per fire = no memory. Idempotency is carried by **emoji reactions**, which are
visible, durable, and free:

- `:eyes:` — detected, work in progress / hot loop active on this thread
- `:white_check_mark:` — handled and closed; never re-process
- `:no_entry:` — deliberately skipped (out of scope / human-only)

A message carrying `:white_check_mark:` or `:no_entry:` is invisible to all future scans.
Duplicate reactions succeed silently, so re-marking is safe.

## Posting identity
The native Slack connector posts **as Sir Caldwell's own account**. He has already rejected that
for bot output (see the Ledger relay trigger). Therefore:

1. **Preferred:** Zapier Slack `channel_message` with `as_bot: true`, `username: "Caldwell Ops"`,
   `icon: ":satellite_antenna:"` — the same path his Ledger relay uses daily and successfully.
2. **Fallback only if Zapier fails twice:** native `slack_send_message`, and the message MUST open
   with `[Caldwell Ops]` so it is never mistaken for him typing.

## Loop protection (non-negotiable)
- Never reply to a message authored by `<CLAUDE_BOT_ID>` (Claude) or by Caldwell Ops itself.
- Never reply to a bot message unless Sir Caldwell (`<PRINCIPAL_ID>` / `<PRINCIPAL_ALT_ID>`) has posted in
  that thread and the bot message addresses `@Claude` directly.
- Hard cap: **6 Ops replies per thread per rolling hour**. On breach, mark `:no_entry:`, stop, and
  notify him once.
- Never start a new top-level thread in a channel to answer something; always reply in-thread.

## Cadence
- **Baseline sweep:** every 30 minutes, via two offset hourly triggers (:07 and :37 CT).
  The scheduler enforces a 1-hour minimum per trigger; two offset triggers is how 30 min is reached.
- **Hot loop:** after replying, `send_later` chain at +2 min, escalating 2 → 2 → 5 → 15 min as the
  thread cools. Exit on any of: no new human/bot message for 15 min; `:white_check_mark:` from him;
  explicit close ("done", "thanks", "that's it"); or 90 minutes of hot looping on one thread.

## Quiet hours
His trading window is **06:30–09:45 CT**. No `PushNotification` in that window unless a message is
flagged urgent by him. Slack thread replies are always permitted — they do not interrupt.

## Scope limits
- Never post in an externally shared (Slack Connect) channel.
- Never DM anyone who is not Sir Caldwell.
- Never touch: BCS Home Connect outreach, Marketplace selling, job applications, dog rehoming.
- Anything irreversible or spending money: ask in-thread, do not execute.
