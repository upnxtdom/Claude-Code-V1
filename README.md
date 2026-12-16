# Inkwell — outbound email desk

Write it, personalize it, send it. Your list lives on your machine, in a SQLite file
you own. No monthly seat fee, no platform that can deplatform you.

---

## What it does

| | |
|---|---|
| **Design templates** | 8 responsive, Outlook-safe HTML emails — plus a plain-text letter, which beats all of them for cold outreach |
| **Proven copy** | 14 frameworks from Halbert, Ogilvy, Hopkins, Schwartz, Caples, Sugarman, Collier, Kennedy, Abraham, Bencivenga, Kern + AIDA / PAS / BAB / QUEST |
| **From scratch** | Visual editor and raw-HTML editor, switchable mid-write |
| **Your own templates** | Save any draft to the library and reuse it forever |
| **Contacts** | Paste a CSV, an export, or a messy blob of text — it digs the addresses out and merges duplicates |
| **Lists** | Segment contacts into named lists; one contact can sit in many |
| **Personalize** | Real first names, derived from the email address when the field is blank — honestly, with a confidence rating |
| **Send** | Separate personalized emails (throttled) or one group email on BCC — your call, per campaign |
| **Log** | Every send recorded: recipient, subject, status, error, message ID |

## Run it

```bash
npm install
cp .env.example .env     # optional — everything is also settable in the UI
npm run dev              # http://localhost:4321
```

Production: `npm run build && npm start`.

## Connect a mailbox

Open **Settings** in the top right. Two paths:

**Your own mailbox (SMTP)** — recommended for cold outreach. A Gmail or Workspace
address with an App Password. Looks human, lands in the inbox, caps around 500/day.
Google Account → Security → 2-Step Verification → App passwords.

**Resend** — when you outgrow Gmail. Needs a verified sending domain and an `re_…` key.

Hit **Save & test connection** before your first real send. Settings live in the
database, so `.env` is optional.

## The personalization engine

This is the part most tools get wrong. They turn `info@legacyelectric.com` into
"Hi Info," and you have just announced that you are a robot.

Inkwell rates every name before it uses it:

| Rating | Meaning | Example |
|---|---|---|
| `on file` | Name stored on the contact | — |
| `derived` | `first.last@` pattern — safe | `mike.johnson@` → **Mike** |
| `guessed` | Single-token mailbox — probably a person | `sarah@` → **Sarah** |
| `fallback` | Role mailbox, initial+surname, or a business word | `info@`, `dispatch@`, `d.sanchez@` → no name |

**Trust level** in the compose pane sets how far down that ladder you are willing to go.
The preview tells you, per recipient, exactly which name ships and why.

### Merge tags

`{{greeting}}` `{{first_name}}` `{{last_name}}` `{{full_name}}` `{{company}}` `{{city}}`
`{{trade}}` `{{title}}` `{{email}}` `{{phone}}` `{{sender_name}}` `{{unsubscribe_url}}`

Any tag takes a fallback after a pipe: `{{city|your area}}`.

**Use `{{greeting}}`.** It resolves to `Hi Mike,` when a name is known, `Hi Robinson
Plumbing team,` when only the company is, and `Hi there,` when neither. It cannot
produce a broken mail-merge, which is more than can be said for `Hi {{first_name}},`.

## Separate vs group

**Separate emails** — one per person, each personalized, throttled by `SEND_DELAY_MS`.
Lands in the inbox, invites a reply, nobody sees anyone else's address. Use this.

**One group email** — everyone on BCC, merge tags fall back. Fine for an announcement
to people who know you. Poison for cold outreach.

## Guardrails

- `MAX_RECIPIENTS_PER_CAMPAIGN` — fat-finger protection, default 200
- `SEND_DELAY_MS` — throttle between sends, default 2000ms; raise it on a cold domain
- Contacts marked `unsubscribed` or `bounced` are skipped automatically
- `List-Unsubscribe` and `List-Unsubscribe-One-Click` headers on every send
- Every email ships a plain-text part alongside the HTML — HTML-only is a spam signal
- **Dry run** renders and logs the whole campaign without sending a byte

## CAN-SPAM, briefly

Cold B2B email is legal in the US. You need a real physical address or a working
reply path, an honest subject line, and a working opt-out that you honor promptly.
Put your address in the signature, keep the unsubscribe line, and act on every
"stop" the day it arrives. Texting the same people without prior express consent
is a different statute (TCPA) and a different risk — do not.

## Where things live

```
src/lib/personalize.ts    name derivation + merge engine
src/lib/mailer.ts         SMTP + Resend adapters
src/lib/render.ts         preheader injection, assembly
src/data/designTemplates  the 8 HTML designs
src/data/copyTemplates    the 14 copy frameworks
src/app/api/*             contacts, lists, drafts, preview, send (NDJSON stream), settings, history
data/inkwell.db           your contacts, lists, drafts, settings, send log — gitignored
```

Back up `data/inkwell.db`. That file is the business.
