# Slack Watch — Install

## Why this can't be installed from Claude Code
Two hard limits in this environment:

1. **30-minute cron is rejected.** `*/30 * * * *` returns: *"the minimum interval is 1 hour."*
   Fix: **two offset hourly routines** at `:07` and `:37` Central = 30-minute effective coverage.
2. **Routines created from Claude Code carry no connectors.** The `connectors` parameter is
   disabled for this org, and a Claude Code cloud session has no connector grants to pass through.
   A routine created here fires with **no Slack tools** and does nothing.
   Your three working routines (Sovereign Ledger, Ledger relay, Weekly earnings) each carry a full
   27-connector list because they were created from a **claude.ai chat**.

**So: install from a claude.ai chat, not from here.** Paste `prompt.txt` twice, once per schedule.

`prompt.txt` is **gitignored** — it carries live Slack IDs and stays off the remote by design. It
exists only in the working container, so copy it out before this session is reclaimed. See the
placeholder legend in `routing.md` to rebuild it if lost.

## Install steps
In a claude.ai chat (the surface where your Sovereign Ledger routine was created), say:

> Create two scheduled tasks, both firing a new session each time, push notifications on, email off.
> Name them "Slack watch — sweep A" and "Slack watch — sweep B".
> Schedules: `CRON_TZ=America/Chicago 7 * * * *` and `CRON_TZ=America/Chicago 37 * * * *`.
> Use this exact prompt for both: <paste slack-ops/prompt.txt>

Verify after install — each routine must list Slack **and** Zapier under its connectors. If Slack
is missing, the routine is blind and must be recreated from a surface that holds the connector.

## What Claude Tag already does (do not rebuild it)
`@Claude` (`<CLAUDE_BOT_ID>`, app `<CLAUDE_APP_ID>`) is already installed and joined the channels on
2026-11-23. Its own notice states it **auto-replies in any thread where it is explicitly mentioned**,
instantly. So direct `@Claude` questions are already answered without this routine.

This routine earns its keep on the four things Claude Tag does *not* do:
- catches `@Claude` tags that were **missed, errored, or left unanswered**
- catches work aimed at **`@Dominic`**, not at Claude
- **routes** work to the right project / skill / tool instead of answering in a vacuum
- **follows through** — the 2→5→15-minute hot loop, and proactive posting for others to read

## Cost note
Two hourly routines, 24/7 = **48 fresh sessions/day**. Most will find nothing and exit in one line.
To cut roughly 40%, narrow both to waking hours: `7 6-23 * * *` and `37 6-23 * * *`.
