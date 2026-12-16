# Outpost

A self-hosted email tool for cold outreach and list mail. Block-based builder, 51 designed
templates, 14 copy frameworks from the people who actually sold things, your own contact
database, and real sending over your own mailbox.

It runs on your machine. No account, no seat fee, no third party holding your list.

---

## What it does

| | |
|---|---|
| **Builder** | 18 block types, drag to reorder, click any block in the live preview to edit it. Desktop / mobile. |
| **Templates** | 51 designed emails across 17 categories, plus 14 copy frameworks (Halbert, Ogilvy, Schwartz, Hopkins, Sugarman, Kennedy…). |
| **Themes** | 12 presets. One theme object restyles all 51 templates at once. Colours, fonts, width, corner radius. |
| **Contacts** | Import or paste anything — CSV, `Name <email>`, one per line. Tags, lists, search, bulk edit. |
| **Personalize** | Uses a real first name when you have one, derives one from the address only when it can do it honestly, falls back otherwise. Never writes "Hi Info,". |
| **Delivery** | Separate personalized emails (default, correct for outreach) or one group email with everyone on BCC. |
| **Sending** | Your SMTP, or Resend. Throttled, streamed progress, per-send log. |
| **Reports** | Sends, failures, provider errors, per-campaign history. |

---

## Run it

```bash
npm install
cp .env.example .env     # optional — you can do all of this in Settings instead
npm run dev              # http://localhost:4321
```

Data lives in `data/inkwell.db` (SQLite). It is gitignored. Back it up by copying the file.

---

## Connecting a mailbox

Open **Settings**. Two options:

**SMTP** — works with Google Workspace, Fastmail, your host, anything.
For a Google Workspace or Gmail address you need an **App Password**, not your login
password: Google Account → Security → 2-Step Verification → App passwords.

```
Host  smtp.gmail.com     Port  465     Secure  yes
User  you@yourdomain.com
Pass  the 16-character app password
```

**Resend** — paste an API key. Your sending domain must be verified in Resend first.

Then set your From name and From address. Send yourself a dry run before anything real.

---

## Personalization, honestly

The whole point of the personalize button is that it refuses to guess badly.

| Address | Result | Why |
|---|---|---|
| `mike.johnson@…` (first name on file) | **Mike** — *on file* | A stored field always wins |
| `mike.johnson@robinsonplumbing.com` | **Mike** — *high* | `first.last` is a person |
| `sarah@rmgair.com` | **Sarah** — *medium* | Single token that reads as a name |
| `d.sanchez@…` | *fallback* | Initial + surname. The first name is unknowable |
| `info@`, `dispatch@`, `sales@`, `office@` | *fallback* | Role mailbox. Nobody is called Info |
| `DJ@djsac.com` | **DJ** | Two- and three-letter all-caps names stay as written |

The **trust level** control decides how far down that list you are willing to go. The panel
shows the split — real names / derived / falling back — before you send, not after.

### Merge tags

`{{greeting}}` `{{first_name}}` `{{last_name}}` `{{full_name}}` `{{company}}` `{{city}}`
`{{trade}}` `{{title}}` `{{sender_name}}` `{{sender_email}}` `{{unsubscribe_url}}`

Pipe a fallback onto any of them: `{{city|your area}}`, `{{trade|service}}`.

`{{greeting}}` is the one that cannot break. It resolves to `Hi Mike,` → `Hi Robinson
Plumbing team,` → `Hi there,` depending on what is actually known.

---

## Separate emails vs one group email

| | Separate | Group |
|---|---|---|
| Personalization | Per person | None possible |
| Recipients see each other | No | On BCC, no — but one reply-all mistake and yes |
| Deliverability | Normal | Flagged as bulk much faster |
| Use it for | Outreach, anything that should read as written to one person | An announcement to people who already know you |

Default is separate. That is almost always the right answer.

---

## Guardrails

- **Throttle** between sends (`SEND_DELAY_MS`, default 2000ms) so your domain is not
  hammering a provider.
- **Recipient cap** per campaign (`MAX_RECIPIENTS_PER_CAMPAIGN`, default 200).
- **Unresolved tag check** — it will not let `{{company}}` ship as literal braces.
- **`List-Unsubscribe` + one-click `List-Unsubscribe-Post`** on every message. Gmail and
  Yahoo require this for bulk senders and it measurably helps inbox placement.
- **multipart/alternative** — a real plain-text part is generated alongside the HTML. Mail
  with no text part looks like spam to filters.
- **Unsubscribed and bounced contacts are skipped** automatically.
- **Dry run** renders and logs exactly what would be sent, and sends nothing.

### Before you send to strangers

Set up SPF, DKIM and DMARC on your sending domain. Without them your cold mail lands in
spam no matter how good the copy is. CAN-SPAM also requires a real physical address and a
working unsubscribe in commercial email — the footer block has both; fill them in.

---

## What it deliberately does not do

- **No open or click tracking.** Tracking pixels and rewritten links are among the strongest
  spam signals in cold outreach. Reply rate is the only metric that matters anyway.
- **No automations or drip sequences yet.** Follow-ups are sent as their own campaigns.
- **Scheduled sends only fire while the app is running.** There is no background worker. If
  you close it, the scheduled campaign waits until you open it again.
- **No shared/multi-user mode.** It is your machine and your list.

---

## File map

```
src/lib/blocks.ts        18 block types, HTML renderer, editable-canvas renderer
src/lib/theme.ts         Theme type, 12 presets, font stacks
src/lib/personalize.ts   Name derivation, confidence rating, merge tags
src/lib/mailer.ts        SMTP + Resend adapters, html → text
src/lib/render.ts        Preheader, signature, merge assembly
src/lib/db.ts            SQLite schema and migrations
src/data/templates.ts    51 designed templates
src/data/copyTemplates.ts 14 copy frameworks + house rules
src/components/          Builder, Inspector, Panels, Views
src/app/api/             contacts, lists, tags, campaigns, templates, render, preview, send, settings, history
```

Templates are block arrays, not HTML strings. That is why changing the theme restyles all
51 of them at once, and why the thing you click in the preview is the thing that ships.
