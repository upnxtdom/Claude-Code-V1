// ── Beautiful, deliverable email templates ────────────────────────────────
// Table-based, inline-styled, 600px, dark-mode tolerant. Every one of them
// works in Outlook, which is the only real test that matters.

export type DesignTemplate = {
  id: string;
  name: string;
  category: 'Plain' | 'Outreach' | 'Offer' | 'Proof' | 'Newsletter' | 'Follow-up';
  blurb: string;
  subject: string;
  preheader: string;
  html: string;
};

const A = '#0f172a';       // ink
const MUTED = '#64748b';   // muted
const ACCENT = '#c2410c';  // burnt orange — change in Settings > Brand
const LINE = '#e2e8f0';
const BG = '#f1f5f9';

const shell = (inner: string, opts: { bg?: string } = {}) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<title>&nbsp;</title>
<style>
  @media only screen and (max-width:620px){
    .wrap{width:100%!important} .px{padding-left:22px!important;padding-right:22px!important}
    .h1{font-size:26px!important;line-height:1.25!important} .stack{display:block!important;width:100%!important}
  }
  a{color:${ACCENT}}
</style>
</head>
<body style="margin:0;padding:0;background:${opts.bg || BG};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${opts.bg || BG};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid ${LINE};">
${inner}
</table>
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
<tr><td class="px" align="center" style="padding:18px 32px 6px;font:12px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${MUTED};">
{{sender_name}} &nbsp;•&nbsp; <a href="{{unsubscribe_url}}" style="color:${MUTED};">Unsubscribe</a> &nbsp;•&nbsp; Reply STOP and I will take you off this list myself.
</td></tr></table>
</td></tr></table>
</body></html>`;

const FONT = `font:16px/1.65 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${A};`;

const button = (label: string, href = '{{cta_url|https://dominiccaldwell.com}}') => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" bgcolor="${ACCENT}" style="border-radius:9px;">
<a href="${href}" style="display:inline-block;padding:14px 26px;font:600 16px/1 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#ffffff;text-decoration:none;border-radius:9px;">${label}</a>
</td></tr></table>`;

const header = (eyebrow: string) => `
<tr><td class="px" style="padding:26px 32px 0;">
<table role="presentation" width="100%"><tr>
<td style="font:700 15px/1 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${A};letter-spacing:-.01em;">{{sender_name|Dominic Caldwell}}</td>
<td align="right" style="font:600 11px/1 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${MUTED};text-transform:uppercase;letter-spacing:.08em;">${eyebrow}</td>
</tr></table>
<div style="height:1px;background:${LINE};margin-top:18px;"></div>
</td></tr>`;

export const DESIGN_TEMPLATES: DesignTemplate[] = [
  {
    id: 'plain-letter',
    name: 'Plain Letter',
    category: 'Plain',
    blurb: 'No design at all. Reads like a human typed it. Highest reply rate for cold outreach — use this unless you have a reason not to.',
    subject: 'Quick question about {{company}}',
    preheader: 'One question, then I will leave you alone.',
    html: `<div style="${FONT}max-width:600px;">
<p>{{greeting}}</p>
<p>I build websites for {{trade|local service}} companies around {{city|here}} — the kind that actually ring the phone instead of just sitting there looking nice.</p>
<p>I looked at {{company}} and spotted two or three things costing you calls right now. Happy to walk you through them on a 10-minute call, no charge and no pitch if you are not interested.</p>
<p>Worth a look?</p>
<p>— {{sender_name}}<br>{{sender_email}}</p>
<p style="font-size:13px;color:${MUTED};">If you'd rather not hear from me again, just reply "stop" and you won't.</p>
</div>`,
  },
  {
    id: 'clean-pro',
    name: 'Clean Professional',
    category: 'Outreach',
    blurb: 'Letterhead, one message, one button. The safe default when you want it to look like a real business wrote it.',
    subject: '{{company}} — three fixes that bring in calls',
    preheader: 'Takes ten minutes to walk through.',
    html: shell(`${header('{{city|Columbia County}}')}
<tr><td class="px" style="padding:26px 32px 8px;">
<h1 class="h1" style="margin:0 0 14px;font:700 28px/1.25 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${A};letter-spacing:-.02em;">{{greeting}}</h1>
<div style="${FONT}">
<p style="margin:0 0 14px;">I put together a short list of what is holding {{company}}'s website back from turning searches into phone calls.</p>
<p style="margin:0 0 14px;">Nothing exotic — the same three things cost almost every {{trade|service}} business work: a slow first screen, a phone number nobody can tap, and a Google listing that does not match the site.</p>
<p style="margin:0 0 22px;">I will show you exactly where yours stands. Ten minutes, no charge.</p>
</div>
${button('See the three fixes')}
<p style="${FONT}margin:22px 0 0;">— {{sender_name}}</p>
</td></tr>
<tr><td style="padding:26px 32px 30px;"></td></tr>`),
  },
  {
    id: 'proof-stats',
    name: 'Proof / Case Study',
    category: 'Proof',
    blurb: 'Numbers in boxes. Use when you have a result worth showing — proof beats adjectives every time.',
    subject: 'What happened when {{trade|a shop}} down the road fixed their site',
    preheader: 'Same town, same trade, 31 more calls.',
    html: shell(`${header('Case study')}
<tr><td class="px" style="padding:26px 32px 6px;">
<h1 class="h1" style="margin:0 0 14px;font:700 27px/1.25 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${A};letter-spacing:-.02em;">{{greeting}} this is what a working site looks like</h1>
<div style="${FONT}"><p style="margin:0 0 20px;">Same trade as {{company}}. Same size crew. One rebuild.</p></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td class="stack" width="33%" style="padding:0 6px 0 0;"><div style="background:${BG};border-radius:10px;padding:16px;text-align:center;"><div style="font:800 26px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${ACCENT};">+31</div><div style="font:600 11px/1.4 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${MUTED};text-transform:uppercase;letter-spacing:.06em;padding-top:6px;">calls / mo</div></div></td>
<td class="stack" width="33%" style="padding:0 6px;"><div style="background:${BG};border-radius:10px;padding:16px;text-align:center;"><div style="font:800 26px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${ACCENT};">1.2s</div><div style="font:600 11px/1.4 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${MUTED};text-transform:uppercase;letter-spacing:.06em;padding-top:6px;">load time</div></div></td>
<td class="stack" width="33%" style="padding:0 0 0 6px;"><div style="background:${BG};border-radius:10px;padding:16px;text-align:center;"><div style="font:800 26px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${ACCENT};">14</div><div style="font:600 11px/1.4 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${MUTED};text-transform:uppercase;letter-spacing:.06em;padding-top:6px;">days to live</div></div></td>
</tr></table>
<div style="${FONT}padding-top:22px;"><p style="margin:0 0 20px;padding:16px 18px;background:#fff7ed;border-left:3px solid ${ACCENT};border-radius:0 8px 8px 0;font-style:italic;">"I stopped paying for a site that did nothing. This one pays for itself every month."</p></div>
${button('Show me mine')}
</td></tr><tr><td style="padding:26px 32px 30px;"></td></tr>`),
  },
  {
    id: 'offer-box',
    name: 'The Offer',
    category: 'Offer',
    blurb: 'Price, what is included, the guarantee, one button. For people who already know who you are.',
    subject: 'The Call-Getter Site — {{company}}',
    preheader: 'What it is, what it costs, what happens if it does not work.',
    html: shell(`${header('Offer')}
<tr><td class="px" style="padding:26px 32px 4px;">
<h1 class="h1" style="margin:0 0 10px;font:700 28px/1.2 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${A};letter-spacing:-.02em;">The Call-Getter Site</h1>
<div style="${FONT}"><p style="margin:0 0 20px;color:${MUTED};">For owner-run {{trade|trade}} shops of 1–10 people who want the phone to ring.</p></div>
<table role="presentation" width="100%" style="background:${BG};border-radius:12px;"><tr><td style="padding:20px 22px;">
<div style="font:800 32px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${A};">$1,500<span style="font:500 14px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${MUTED};"> &nbsp;half now, half at launch</span></div>
<div style="height:1px;background:${LINE};margin:16px 0;"></div>
<div style="${FONT}font-size:15px;">
<div style="padding:4px 0;">✓ &nbsp;A site built to get calls, not awards</div>
<div style="padding:4px 0;">✓ &nbsp;Your Google Business listing fixed and matched</div>
<div style="padding:4px 0;">✓ &nbsp;Tap-to-call on every screen, loads in under 2 seconds</div>
<div style="padding:4px 0;">✓ &nbsp;Live in 14 days or you stop paying</div>
</div>
</td></tr></table>
<div style="padding-top:22px;">${button('Claim a build slot')}</div>
<p style="${FONT}margin:20px 0 0;font-size:14px;color:${MUTED};">Two slots a month. When they are gone, they are gone.</p>
</td></tr><tr><td style="padding:24px 32px 30px;"></td></tr>`),
  },
  {
    id: 'followup-nudge',
    name: 'Follow-up Nudge',
    category: 'Follow-up',
    blurb: 'Three sentences. The money is in follow-up #3 through #7, and short beats clever.',
    subject: 'Re: {{company}}',
    preheader: 'Closing the loop.',
    html: `<div style="${FONT}max-width:600px;">
<p>{{greeting}}</p>
<p>Floating this back up in case it got buried. Still happy to walk {{company}} through the three fixes — ten minutes, no charge.</p>
<p>If the answer is no, say no and I will close the file. Honest answer is worth more to me than a polite maybe.</p>
<p>— {{sender_name}}</p>
</div>`,
  },
  {
    id: 'newsletter',
    name: 'Newsletter',
    category: 'Newsletter',
    blurb: 'Three sections with dividers. For a list that opted in and expects to hear from you.',
    subject: '{{first_name|Friend}} — three things worth your time',
    preheader: 'Short, useful, no fluff.',
    html: shell(`${header('Issue №1')}
<tr><td class="px" style="padding:26px 32px 0;">
<div style="${FONT}"><p style="margin:0 0 6px;">{{greeting}}</p><p style="margin:0 0 22px;color:${MUTED};">Three things this week.</p></div>
<div style="${FONT}">
<h2 style="margin:0 0 6px;font:700 19px/1.3 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${A};">01 — Headline one</h2>
<p style="margin:0 0 20px;">What happened and why it matters to you in two sentences.</p>
<div style="height:1px;background:${LINE};margin:0 0 20px;"></div>
<h2 style="margin:0 0 6px;font:700 19px/1.3 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${A};">02 — Headline two</h2>
<p style="margin:0 0 20px;">What happened and why it matters to you in two sentences.</p>
<div style="height:1px;background:${LINE};margin:0 0 20px;"></div>
<h2 style="margin:0 0 6px;font:700 19px/1.3 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${A};">03 — Headline three</h2>
<p style="margin:0 0 22px;">What happened and why it matters to you in two sentences.</p>
</div>
${button('Read the full breakdown')}
</td></tr><tr><td style="padding:26px 32px 30px;"></td></tr>`),
  },
  {
    id: 'booking',
    name: 'Book a Time',
    category: 'Outreach',
    blurb: 'One job: get the calendar click. Nothing else on the page to distract from it.',
    subject: 'Ten minutes, {{first_name|there}}?',
    preheader: 'Pick a slot that suits you.',
    html: shell(`
<tr><td class="px" style="padding:40px 32px 8px;" align="center">
<h1 class="h1" style="margin:0 0 12px;font:700 29px/1.2 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${A};letter-spacing:-.02em;text-align:center;">Grab ten minutes</h1>
<p style="${FONT}margin:0 0 26px;text-align:center;color:${MUTED};max-width:420px;">I will walk {{company}} through what is costing you calls. If it is not useful, hang up — no hard feelings.</p>
${button('Pick a time')}
<p style="${FONT}margin:24px 0 0;font-size:13px;color:${MUTED};text-align:center;">Or just reply with two times that work and I will send the invite.</p>
</td></tr><tr><td style="padding:30px 32px 34px;"></td></tr>`),
  },
  {
    id: 'blank',
    name: 'Blank Canvas',
    category: 'Plain',
    blurb: 'Empty, styled shell. Start from nothing.',
    subject: '',
    preheader: '',
    html: `<div style="${FONT}max-width:600px;">
<p>{{greeting}}</p>
<p></p>
<p>— {{sender_name}}</p>
</div>`,
  },
];
