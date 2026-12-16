import { PLACEHOLDER_IMG } from '@/lib/placeholder';
import { Block, uid } from '@/lib/blocks';

// Omit over a union must distribute, or it collapses to the shared keys only.
type DistOmit<T, K extends PropertyKey> = T extends any ? Omit<T, K> : never;
export type Seed = DistOmit<Block, 'id'>;
export type Template = {
  id: string; name: string; category: string; tags: string[];
  blurb: string; subject: string; preheader: string;
  plain?: boolean;            // render without the card chrome
  theme?: string;             // suggested theme id
  blocks: Seed[];
};

export const hydrate = (seeds: Seed[]): Block[] => seeds.map((s) => ({ ...s, id: uid() } as Block));

// ── compact block factories ───────────────────────────────────────────────
const bar = (title = '{{sender_name}}', tagline = ''): Seed => ({ type: 'brandbar', title, tagline });
const hero = (heading: string, sub?: string, cta?: string, eyebrow?: string, invert?: boolean): Seed =>
  ({ type: 'hero', heading, sub, cta, eyebrow, invert, href: '{{cta_url|#}}' });
const h = (text: string, level: 1 | 2 | 3 = 2): Seed => ({ type: 'heading', text, level });
const p = (html: string, size?: 'sm' | 'md' | 'lg'): Seed => ({ type: 'text', html, size });
const btn = (label: string, full = false, outline = false): Seed => ({ type: 'button', label, href: '{{cta_url|#}}', full, outline });
const img = (src = PLACEHOLDER_IMG, caption?: string): Seed => ({ type: 'image', src, caption, rounded: true });
const cols = (items: any[], n: 2 | 3 = 2): Seed => ({ type: 'columns', cols: n, items });
const list = (items: string[], style: 'bullet' | 'check' | 'number' = 'check'): Seed => ({ type: 'list', items, style });
const stats = (items: { value: string; label: string }[]): Seed => ({ type: 'stats', items });
const quote = (text: string, attrib?: string): Seed => ({ type: 'quote', text, attrib });
const card = (title: string, body: string, cta?: string): Seed => ({ type: 'card', title, body, cta, href: '{{cta_url|#}}' });
const price = (title: string, pr: string, note: string, features: string[], cta: string): Seed =>
  ({ type: 'price', title, price: pr, note, features, cta, href: '{{cta_url|#}}' });
const rule = (): Seed => ({ type: 'divider' });
const gap = (size = 20): Seed => ({ type: 'spacer', size });
const sign = (text = '— {{sender_name}}'): Seed => ({ type: 'signoff', text });
const foot = (text = '{{sender_name}} · {{sender_email}}'): Seed => ({ type: 'footer', text });
const social = (): Seed => ({ type: 'social', items: [{ label: 'Website', href: '{{cta_url|#}}' }, { label: 'Reply to this email', href: 'mailto:{{sender_email}}' }] });

const OPTOUT = 'If you would rather not hear from me again, reply "stop" and you will not.';

export const TEMPLATES: Template[] = [
  // ══════════════ COLD OUTREACH ══════════════
  {
    id: 'cold-plain', name: 'Plain Letter', category: 'Cold outreach', tags: ['plain', 'highest reply'],
    blurb: 'No design at all. Reads like a human typed it. Beats every polished template for a first cold touch.',
    subject: 'Quick question about {{company}}', preheader: 'One question, then I will leave you alone.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('I build websites for {{trade|local service}} companies around {{city|here}} — the kind that ring the phone instead of sitting there looking nice.'),
      p('I looked at {{company}} and spotted two or three things costing you calls right now. Happy to walk you through them on a ten-minute call, no charge, no pitch if you are not interested.'),
      p('Worth a look?'),
      sign('— {{sender_name}}<br>{{sender_email}}'),
      p(`<span style="font-size:13px;color:#64748b;">${OPTOUT}</span>`, 'sm'),
    ],
  },
  {
    id: 'cold-observation', name: 'The Observation', category: 'Cold outreach', tags: ['plain', 'specific'],
    blurb: 'Leads with one concrete thing you noticed about them. Specificity is the whole play.',
    subject: '{{company}} — noticed something', preheader: 'Took me 40 seconds to spot.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('Short one. I was looking at {{company}} and noticed <strong>[the one specific thing]</strong>.'),
      p('That is costing you [specific consequence]. I have fixed it for [number] other {{trade|service}} shops and it takes about [timeframe].'),
      p('Want me to show you what I would change? Reply "show" and it is yours — no invoice attached.'),
      sign(),
    ],
  },
  {
    id: 'cold-branded', name: 'Branded Intro', category: 'Cold outreach', tags: ['letterhead'],
    blurb: 'Letterhead, one message, one button. Use when you want it to read as an established business.',
    subject: '{{company}} — three fixes that bring in calls', preheader: 'Ten minutes to walk through.',
    blocks: [
      bar('{{sender_name}}', '{{city|Columbia County}}'),
      hero('{{greeting}}', 'I put together a short list of what is holding {{company}} back from turning searches into phone calls.'),
      p('Nothing exotic. The same three things cost almost every {{trade|service}} business work: a slow first screen, a phone number nobody can tap, and a Google listing that does not match the site.'),
      list(['A first screen that loads under two seconds', 'A phone number that dials on one tap', 'A Google listing that matches the site exactly']),
      btn('See the three fixes'),
      sign(), foot(),
    ],
  },
  {
    id: 'cold-value-first', name: 'Results In Advance', category: 'Cold outreach', tags: ['give first'],
    blurb: 'Deliver something useful before asking for anything. Costs you an hour, buys trust nothing else buys.',
    subject: 'I already did part of the work for {{company}}', preheader: 'Yours whether we talk or not.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('I went ahead and did part of it already — here it is: <a href="{{cta_url|#}}">[link to the audit / mockup / listing fix]</a>.'),
      p('It is yours to keep and use, including with another provider. No strings, no trial, no card.'),
      p('Why? Because explaining what I do takes twenty minutes and showing you takes none.'),
      p('If you want the rest, reply. If not, use this part anyway — it will help.'),
      sign(),
    ],
  },
  {
    id: 'cold-qualify', name: 'Not For Everyone', category: 'Cold outreach', tags: ['qualify out'],
    blurb: 'Disqualifies the wrong reader in line one. Smaller, correctly-qualified audiences convert harder.',
    subject: 'Only for {{trade|shops}} with 1–10 trucks', preheader: 'Delete this if that is not you.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('<strong>This is only for owner-run {{trade|service}} companies who still answer their own phone.</strong> If that is not {{company}}, delete this with my blessing.'),
      p('Still here? Then you already know the problem: [the frustration only an insider would name].'),
      p('Reply with one word — "fit" — and I will send the next step.'),
      sign(),
    ],
  },

  // ══════════════ FOLLOW-UP ══════════════
  {
    id: 'fu-nudge', name: 'The Nudge', category: 'Follow-up', tags: ['short'],
    blurb: 'Three sentences. Follow-ups 3 through 7 produce most replies, and short beats clever.',
    subject: 'Re: {{company}}', preheader: 'Closing the loop.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('Floating this back up in case it got buried. Still happy to walk {{company}} through the three fixes — ten minutes, no charge.'),
      p('If the answer is no, say no and I will close the file. An honest no is worth more to me than a polite maybe.'),
      sign(),
    ],
  },
  {
    id: 'fu-breakup', name: 'The Breakup', category: 'Follow-up', tags: ['last touch'],
    blurb: 'The last email in the sequence. Produces more replies than the five before it combined.',
    subject: 'Closing your file', preheader: 'No hard feelings either way.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('I have written a few times about {{company}} and heard nothing back, which is a fair answer on its own.'),
      p('I am closing the file today. If the timing was just wrong, reply with a month and I will reach out then instead.'),
      p('Either way — good luck this season.'),
      sign(),
    ],
  },
  {
    id: 'fu-newangle', name: 'New Angle', category: 'Follow-up', tags: ['fresh hook'],
    blurb: 'Same prospect, different door. Never repeat the first pitch — bring something new.',
    subject: 'Different thought on {{company}}', preheader: 'Unrelated to the last one.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('Forget what I sent before. Different thought:'),
      p('<strong>[The new angle — a different problem, a different season, a different competitor move.]</strong>'),
      p('If that one lands better, reply and I will explain. If not, I will stop.'),
      sign(),
    ],
  },
  {
    id: 'fu-proof-bump', name: 'Proof Bump', category: 'Follow-up', tags: ['evidence'],
    blurb: 'Follow up with a result instead of a reminder. Evidence moves people that nagging does not.',
    subject: 'This happened down the road from {{company}}', preheader: 'Same trade, same town.',
    blocks: [
      bar('{{sender_name}}', 'Follow-up'),
      p('{{greeting}}'),
      p('Rather than nudge you again, here is what happened for a shop near {{city|you}} since we last spoke:'),
      stats([{ value: '+31', label: 'calls / mo' }, { value: '14', label: 'days to live' }, { value: '0', label: 'ad spend' }]),
      p('Same trade. Same size crew. Want the walkthrough?'),
      btn('Show me the breakdown'),
      sign(), foot(),
    ],
  },

  // ══════════════ OFFER ══════════════
  {
    id: 'offer-box', name: 'The Offer', category: 'Offer', tags: ['price', 'guarantee'],
    blurb: 'Price, inclusions, guarantee, one button. For people who already know who you are.',
    subject: 'The Call-Getter Site — {{company}}', preheader: 'What it is, what it costs, what happens if it fails.',
    blocks: [
      bar('{{sender_name}}', 'Offer'),
      h('The Call-Getter Site', 1),
      p('For owner-run {{trade|trade}} shops of 1–10 people who want the phone to ring.'),
      price('What you get', '$1,500', 'half now, half at launch',
        ['Built to get calls, not awards', 'Google Business listing fixed and matched', 'Tap-to-call on every screen, loads under 2 seconds', 'Live in 14 days or you stop paying'],
        'Claim a build slot'),
      p('<strong>Two slots a month.</strong> I do the work myself, so when they are gone the next opening is the following month.'),
      sign(), foot(),
    ],
  },
  {
    id: 'offer-deadline', name: 'Deadline Offer', category: 'Offer', tags: ['scarcity'],
    blurb: 'No deadline, no action. Agitation here is honesty about the cost of waiting.',
    subject: 'Two slots left this month', preheader: 'Then the next opening is March.',
    blocks: [
      hero('Two build slots left', 'After that the next opening is [month]. I take two a month because I do the work myself.', 'Hold a slot', 'Closing Friday', true),
      p('<strong>The cost of waiting:</strong> every month this stays broken, {{company}} loses roughly [number] jobs. At [average ticket] that is [math] a month — [annual] a year.'),
      p('The site did not get cheaper by sitting there. It got more expensive.'),
      btn('Hold a slot for 48 hours', true),
      foot(),
    ],
  },
  {
    id: 'offer-tiers', name: 'Three Tiers', category: 'Offer', tags: ['comparison'],
    blurb: 'Good / better / best. The middle one sells — that is why the other two exist.',
    subject: 'Three ways to work together', preheader: 'Pick the one that fits.',
    blocks: [
      bar('{{sender_name}}', 'Packages'),
      h('Three ways to work together', 1),
      cols([
        { heading: 'Essential', text: 'A 3-page site that loads fast and dials fast. $500.' },
        { heading: 'Call-Getter', text: 'Site + Google listing fixed + 14-day guarantee. $1,500.' },
        { heading: 'Care Plan', text: 'Everything above, plus monthly upkeep. $149/mo.' },
      ], 3),
      p('Most owners take the middle one. It is the only package that fixes the listing, which is where half the calls actually come from.'),
      btn('Talk it through'),
      foot(),
    ],
  },
  {
    id: 'offer-risk-reversal', name: 'Risk Reversal', category: 'Offer', tags: ['guarantee'],
    blurb: 'Take the risk off the buyer and put it on yourself. If the offer is good you can afford to.',
    subject: 'You should not have to trust me', preheader: 'So do not. Here is the guarantee.',
    blocks: [
      h('You should not have to trust me yet', 1),
      p('And I am not going to ask you to. So here is how I would rather do this:'),
      card('The guarantee', 'Live in 14 days or you stop paying. If you do not like it at launch, you keep the files and owe nothing beyond the deposit. The only thing you are risking is the time it takes to read what I send.', 'See the detail'),
      p('Before any of that, two things you can fix this week without me: [thing one] and [thing two]. Do those whether or not you ever reply.'),
      sign(), foot(),
    ],
  },

  // ══════════════ PROOF ══════════════
  {
    id: 'proof-stats', name: 'Numbers Up Front', category: 'Proof', tags: ['case study'],
    blurb: 'Numbers in boxes before any prose. Proof beats adjectives every time.',
    subject: 'What happened when a shop down the road fixed their site', preheader: 'Same town, same trade, 31 more calls.',
    blocks: [
      bar('{{sender_name}}', 'Case study'),
      h('{{greeting}} this is what a working site looks like', 1),
      p('Same trade as {{company}}. Same size crew. One rebuild.'),
      stats([{ value: '+31', label: 'calls / mo' }, { value: '1.2s', label: 'load time' }, { value: '14', label: 'days to live' }]),
      quote('I stopped paying for a site that did nothing. This one pays for itself every month.', 'Owner, 3-truck HVAC shop'),
      btn('Show me mine'),
      foot(),
    ],
  },
  {
    id: 'proof-before-after', name: 'Before / After', category: 'Proof', tags: ['transformation'],
    blurb: 'Two states and the bridge between them. The shortest framework that still moves people.',
    subject: 'From invisible to booked', preheader: 'Two versions of next spring.',
    blocks: [
      h('Two versions of next spring', 1),
      cols([
        { heading: 'Right now', text: 'Page three of Google. A site that loads in six seconds. A phone that rings when someone already knows your name.' },
        { heading: 'Six weeks out', text: 'Top of the map pack. Two-second load. Calls from people who found you cold.' },
      ]),
      rule(),
      p('<strong>The bridge:</strong> a rebuild and a listing fix. Fourteen days.'),
      btn('Cross it'),
      foot(),
    ],
  },
  {
    id: 'proof-receipts', name: 'The Receipts', category: 'Proof', tags: ['verifiable'],
    blurb: 'Four stacked proofs the reader can check themselves. For skeptical, experienced buyers.',
    subject: 'Do not take my word for it', preheader: 'Verifiable, checkable, boring — and true.',
    blocks: [
      h('Do not take my word for it', 1),
      p('Everyone in my business says the same things. So instead of saying them, here is the proof — verify every line yourself.'),
      list([
        '<strong>Demonstration</strong> — go look: [live URL you can open right now]',
        '<strong>Third party</strong> — [a number someone other than me published]',
        '<strong>Track record</strong> — [count] builds over [years], [number] still live',
        '<strong>Skin in the game</strong> — [the guarantee, in one line]',
      ], 'number'),
      p('If the proof holds up, reply and we will talk about {{company}}. If it does not, tell me where it falls short — I will take that seriously.'),
      sign(), foot(),
    ],
  },
  {
    id: 'proof-testimonials', name: 'Wall of Proof', category: 'Proof', tags: ['testimonials'],
    blurb: 'Three quotes and nothing else. Let other people do the selling.',
    subject: 'What they said after', preheader: 'Three customers, unedited.',
    blocks: [
      bar('{{sender_name}}', 'In their words'),
      h('What they said after', 1),
      quote('Paid for itself in the first month. I stopped answering "how did you find us" with a shrug.', 'HVAC, 3 trucks'),
      quote('First time my website has ever produced a job I did not already have.', 'Plumbing, owner-operator'),
      quote('The Google listing fix alone was worth the whole thing.', 'Electrical, 6 crew'),
      btn('Add your name to this list'),
      foot(),
    ],
  },

  // ══════════════ LOCAL SERVICE ══════════════
  {
    id: 'local-seasonal', name: 'Seasonal Pressure', category: 'Local service', tags: ['timing'],
    blurb: 'Enters the conversation already in their head. Step into the week they are having.',
    subject: 'The {{city|winter}} phone problem', preheader: 'Right about now the calls dry up.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('Right about now the calls thin out, and they do not pick back up until [month]. You already know the shape of it.'),
      p('What most {{trade|shops}} do is wait. What the ones who stay busy do is fix the thing that brings in work when nobody is referring them.'),
      p('That is a ten-minute conversation. Want it?'),
      sign(),
    ],
  },
  {
    id: 'local-gbp', name: 'Google Listing Audit', category: 'Local service', tags: ['audit'],
    blurb: 'Lead with the listing, not the website. It is the cheaper fix and the faster win.',
    subject: '{{company}} — your Google listing is costing you the map pack', preheader: 'Four fields, ten minutes.',
    blocks: [
      bar('{{sender_name}}', 'Listing audit'),
      h('Four fields are keeping {{company}} out of the map pack', 1),
      p('Half the calls in {{trade|your trade}} come from the three businesses Google shows on the map, not from a website. Getting in there is mostly housekeeping.'),
      list(['Category set to the one people actually search', 'Service area matching where you really go', 'Hours that match your site exactly', 'Photos dated inside the last 90 days']),
      p('I fix all four in an afternoon. Free if you are local — I would rather you see the work than read about it.'),
      btn('Fix my listing'),
      foot(),
    ],
  },
  {
    id: 'local-estimate', name: 'Estimate Follow-up', category: 'Local service', tags: ['warm'],
    blurb: 'For a quote you already sent. Removes friction instead of adding pressure.',
    subject: 'The estimate for {{company}}', preheader: 'No chasing, just making it easy.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('Sent you an estimate last week. Not chasing — just making it easy to say yes or no.'),
      p('<strong>If it is the price:</strong> I can scope it down to the part that matters most.<br><strong>If it is the timing:</strong> tell me the month and I will hold it.<br><strong>If it is a no:</strong> tell me and I will stop.'),
      p('Any of the three is a good answer.'),
      sign(),
    ],
  },

  // ══════════════ NEWSLETTER ══════════════
  {
    id: 'news-three', name: 'Three Things', category: 'Newsletter', tags: ['weekly'],
    blurb: 'Three sections, dividers between. The most reliable newsletter shape there is.',
    subject: '{{first_name|Friend}} — three things worth your time', preheader: 'Short, useful, no fluff.',
    blocks: [
      bar('{{sender_name}}', 'Issue №1'),
      p('{{greeting}}'), p('Three things this week.'),
      h('01 — Headline one', 3), p('What happened and why it matters to you, in two sentences.'), rule(),
      h('02 — Headline two', 3), p('What happened and why it matters to you, in two sentences.'), rule(),
      h('03 — Headline three', 3), p('What happened and why it matters to you, in two sentences.'),
      btn('Read the full breakdown'),
      social(), foot(),
    ],
  },
  {
    id: 'news-essay', name: 'The Essay', category: 'Newsletter', tags: ['long form'],
    blurb: 'One idea, properly argued, no modules. For a list that reads rather than skims.',
    subject: '[The one idea, stated plainly]', preheader: 'About a four-minute read.', theme: 'sand',
    blocks: [
      h('[The one idea, stated plainly]', 1),
      p('[Open with the moment it became obvious to you. A scene, not a thesis.]', 'lg'),
      p('[The argument. Two or three paragraphs. One idea per paragraph.]'),
      quote('[The line you want quoted back to you.]'),
      p('[What it means for the reader specifically, and what to do about it this week.]'),
      sign('— {{sender_name}}'), foot(),
    ],
  },
  {
    id: 'news-digest', name: 'Link Digest', category: 'Newsletter', tags: ['curation'],
    blurb: 'Curated links with one line each. Low effort to write, high value to read.',
    subject: 'Five links, {{first_name|friend}}', preheader: 'Everything I actually read this week.',
    blocks: [
      bar('{{sender_name}}', 'Digest'),
      p('{{greeting}} everything worth reading this week, with a line on why.'),
      list([
        '<a href="#">[Title one]</a> — why it matters in one line.',
        '<a href="#">[Title two]</a> — why it matters in one line.',
        '<a href="#">[Title three]</a> — why it matters in one line.',
        '<a href="#">[Title four]</a> — why it matters in one line.',
        '<a href="#">[Title five]</a> — why it matters in one line.',
      ], 'bullet'),
      social(), foot(),
    ],
  },
  {
    id: 'news-featured', name: 'Featured Story', category: 'Newsletter', tags: ['image lead'],
    blurb: 'Hero image, one lead story, two shorter ones under it.',
    subject: '{{first_name|Friend}}: [the lead story]', preheader: 'Plus two shorter ones.',
    blocks: [
      bar('{{sender_name}}', 'This week'),
      img(undefined, '[Caption for the lead image]'),
      h('[The lead story headline]', 1),
      p('[Two or three sentences that make the case for reading on.]'),
      btn('Read it'),
      rule(),
      cols([
        { heading: '[Second story]', text: 'One line on what it is.' },
        { heading: '[Third story]', text: 'One line on what it is.' },
      ]),
      foot(),
    ],
  },

  // ══════════════ ANNOUNCEMENT ══════════════
  {
    id: 'ann-bold', name: 'Big Announcement', category: 'Announcement', tags: ['bold'],
    blurb: 'Inverted hero, one message, one button. Hard to miss, easy to act on.',
    subject: '[The announcement, in five words]', preheader: 'Here is what changes for you.',
    blocks: [
      hero('[The announcement]', '[What changes for the reader, in one sentence.]', 'See what is new', 'Announcing', true),
      p('[The detail. Keep it to three sentences — anyone who wants more will click.]'),
      list(['[What is new]', '[What stays the same]', '[What you need to do, if anything]']),
      btn('See it'),
      foot(),
    ],
  },
  {
    id: 'ann-simple', name: 'Quiet Announcement', category: 'Announcement', tags: ['plain'],
    blurb: 'For news that does not need a parade. Reads as a note from a person.',
    subject: 'Small change you should know about', preheader: 'Takes ten seconds to read.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('Quick note: [the change], starting [date].'),
      p('[Why, in one sentence.] Nothing you need to do — just did not want it to surprise you.'),
      sign(),
    ],
  },
  {
    id: 'ann-price-change', name: 'Price Change', category: 'Announcement', tags: ['hard news'],
    blurb: 'Deliver bad news straight, early, and with a reason. Hedging makes it worse.',
    subject: 'Prices go up on [date]', preheader: 'What it means if you are already a customer.',
    blocks: [
      h('Prices go up on [date]', 1),
      p('Straight version: [new price], up from [old price], starting [date]. Here is why: [the honest reason].'),
      card('If you are already with me', 'Your rate is locked for [period]. Nothing changes on your end and you do not need to do anything.'),
      p('If you were thinking about starting, before [date] is cheaper than after it. That is not a tactic, it is just the date.'),
      btn('Lock the old rate'),
      foot(),
    ],
  },

  // ══════════════ WELCOME ══════════════
  {
    id: 'welcome-warm', name: 'Welcome', category: 'Welcome', tags: ['onboarding'],
    blurb: 'First email after signup. Set expectations, deliver one win, ask one question.',
    subject: 'You are in, {{first_name|friend}}', preheader: 'Here is what to expect.',
    blocks: [
      hero('You are in', 'Here is exactly what you signed up for, so nothing surprises you.', undefined, 'Welcome'),
      list(['[What you will get] — [how often]', 'No sharing your address with anyone, ever', 'One-click unsubscribe at the bottom of every email']),
      card('Start here', '[The single most useful thing you can give them in the first five minutes.]', 'Open it'),
      p('Reply and tell me one thing you are working on. I read every one.'),
      sign(), foot(),
    ],
  },
  {
    id: 'welcome-course', name: 'Day 1 of 5', category: 'Welcome', tags: ['sequence'],
    blurb: 'First email of a short course. Numbered sequences get finished; open-ended ones do not.',
    subject: 'Day 1: [the first lesson]', preheader: 'Four more after this one.',
    blocks: [
      bar('{{sender_name}}', 'Day 1 of 5'),
      h('[The first lesson]', 1),
      p('[The lesson itself. One idea. Three paragraphs maximum.]'),
      card('Do this today', '[One action, small enough to finish in ten minutes.]'),
      p('Tomorrow: [the hook for day 2].'),
      sign(), foot(),
    ],
  },

  // ══════════════ EVENT ══════════════
  {
    id: 'event-invite', name: 'Event Invite', category: 'Event', tags: ['webinar'],
    blurb: 'What, when, why it matters, one button. Every other detail goes on the landing page.',
    subject: '[Event name] — [date]', preheader: 'Forty-five minutes, no recording.',
    blocks: [
      hero('[Event name]', '[The one promise of attending, in a sentence.]', 'Save my seat', '[Date] · [Time] · [Length]', true),
      h('What we will cover', 2),
      list(['[Point one]', '[Point two]', '[Point three]']),
      card('Why live', 'No recording. The whole value is in the questions, and people do not ask real ones on a replay.'),
      btn('Save my seat', true),
      foot(),
    ],
  },
  {
    id: 'event-reminder', name: 'Starts In An Hour', category: 'Event', tags: ['reminder'],
    blurb: 'Short reminder with the link above everything else.',
    subject: 'Starts in an hour', preheader: 'Link is in this email.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('[Event name] starts in an hour.'),
      btn('Join here'),
      p('If you cannot make it, no need to reply — I will send the notes either way.'),
      sign(),
    ],
  },
  {
    id: 'event-recap', name: 'Event Recap', category: 'Event', tags: ['after'],
    blurb: 'Post-event value delivery. The follow-up is where attendees become customers.',
    subject: 'The notes from [event name]', preheader: 'Everything we covered, in one page.',
    blocks: [
      bar('{{sender_name}}', 'Recap'),
      h('What we covered', 1),
      list(['[Takeaway one]', '[Takeaway two]', '[Takeaway three]'], 'number'),
      p('[The one question that came up most, and your answer to it.]'),
      btn('Get the full notes'),
      foot(),
    ],
  },

  // ══════════════ LAUNCH ══════════════
  {
    id: 'launch-teaser', name: 'Launch Teaser', category: 'Launch', tags: ['pre-launch'],
    blurb: 'Build anticipation without revealing everything. Curiosity is a finite resource — spend it once.',
    subject: 'Something is coming [date]', preheader: 'Three weeks of work, one sentence of explanation.',
    blocks: [
      hero('[The teaser line]', '[One sentence that creates a question without answering it.]', 'Get first access', 'Coming [date]'),
      p('[Why you built it — the frustration that started it. Two sentences.]'),
      p('First access goes to this list before anyone else sees it.'),
      btn('Put me on the list'),
      foot(),
    ],
  },
  {
    id: 'launch-live', name: 'It Is Live', category: 'Launch', tags: ['launch day'],
    blurb: 'Launch day. Lead with the thing, not the story behind the thing.',
    subject: 'It is live', preheader: 'Here is what it does and what it costs.',
    blocks: [
      hero('[Product name] is live', '[What it does, in plain words, in one sentence.]', 'See it', 'Launch day', true),
      img(),
      h('What it does', 2),
      cols([
        { heading: '[Capability one]', text: 'One line.' },
        { heading: '[Capability two]', text: 'One line.' },
        { heading: '[Capability three]', text: 'One line.' },
      ], 3),
      price('Launch pricing', '$[X]', 'first [N] customers', ['[Inclusion]', '[Inclusion]', '[Inclusion]'], 'Get it'),
      foot(),
    ],
  },
  {
    id: 'launch-last-call', name: 'Last Call', category: 'Launch', tags: ['closing'],
    blurb: 'The closing email. Most of the sales in any launch land in the final 24 hours.',
    subject: 'Closes tonight', preheader: 'Last email about this.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('[Offer name] closes tonight at [time]. This is the last email about it.'),
      p('If you have been on the fence: [the single strongest reason to decide yes].'),
      btn('Take it before midnight'),
      p('If it is a no, no problem at all — back to normal programming tomorrow.'),
      sign(),
    ],
  },

  // ══════════════ TRANSACTIONAL ══════════════
  {
    id: 'txn-quote', name: 'Quote / Estimate', category: 'Transactional', tags: ['business'],
    blurb: 'A clean quote the client can approve in one click. Reduce the friction between yes and paid.',
    subject: 'Your quote from {{sender_name}}', preheader: 'Valid for 30 days.',
    blocks: [
      bar('{{sender_name}}', 'Quote'),
      h('Quote for {{company}}', 1),
      p('Prepared [date]. Valid 30 days.'),
      price('[Scope of work]', '$[amount]', '50% deposit', ['[Line item one]', '[Line item two]', '[Line item three]'], 'Approve and start'),
      p('Questions on any line? Reply to this email and I will adjust it.'),
      sign(), foot(),
    ],
  },
  {
    id: 'txn-receipt', name: 'Receipt', category: 'Transactional', tags: ['confirmation'],
    blurb: 'Payment confirmation. Boring on purpose — people forward these to their bookkeeper.',
    subject: 'Receipt — [invoice number]', preheader: 'Paid in full. Nothing needed from you.',
    blocks: [
      bar('{{sender_name}}', 'Receipt'),
      h('Paid — thank you', 2),
      card('[Invoice number]', '<strong>Amount:</strong> $[amount]<br><strong>Date:</strong> [date]<br><strong>Method:</strong> [method]<br><strong>For:</strong> [description]'),
      p('Nothing needed from you. Keep this for your records.'),
      foot(),
    ],
  },
  {
    id: 'txn-booking', name: 'Booking Confirmed', category: 'Transactional', tags: ['appointment'],
    blurb: 'Appointment confirmation with everything they need and nothing they do not.',
    subject: 'Confirmed — [day] at [time]', preheader: 'Address and what to expect inside.',
    blocks: [
      h('You are booked', 1),
      card('[Day], [date] at [time]', '<strong>Where:</strong> [address or call link]<br><strong>How long:</strong> [duration]<br><strong>Bring:</strong> [anything needed]'),
      p('Need to move it? Reply with two times that work and I will send a new invite.'),
      sign(), foot(),
    ],
  },

  // ══════════════ RE-ENGAGEMENT ══════════════
  {
    id: 're-wake', name: 'Still There?', category: 'Re-engagement', tags: ['win-back'],
    blurb: 'For a list gone quiet. Cleaning dead weight protects the deliverability of everyone else.',
    subject: 'Should I stop emailing you?', preheader: 'One click either way.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('You have not opened anything from me in a while, which usually means one of two things: wrong time, or wrong list.'),
      p('Either is fine. If you want to stay, click below and nothing changes. If not, do nothing and I will take you off in a week.'),
      btn('Keep me on the list'),
      sign(),
    ],
  },
  {
    id: 're-winback', name: 'Past Customer', category: 'Re-engagement', tags: ['reactivation'],
    blurb: 'To someone who bought once and went quiet. Cheapest revenue you will ever find.',
    subject: 'Been a while, {{first_name|friend}}', preheader: 'No pitch, just checking in.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('We worked together on [the thing] back in [time]. No pitch here — I am genuinely curious how it has held up.'),
      p('If anything about it has gone stale, tell me and I will fix it. If it has been working, I would love to hear that too.'),
      sign(),
    ],
  },

  // ══════════════ REVIEW / REFERRAL ══════════════
  {
    id: 'rev-ask', name: 'Review Request', category: 'Review & referral', tags: ['reviews'],
    blurb: 'Ask at the moment of maximum goodwill, and make the click trivial.',
    subject: 'Two minutes, if the work held up', preheader: 'A Google review helps more than you would think.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('If [the work] has been doing its job, would you leave a Google review? Two minutes, and it does more for a small shop than any ad I could buy.'),
      btn('Leave a review'),
      p('And if something is not right, reply instead and I will fix it before you write anything.'),
      sign(),
    ],
  },
  {
    id: 'rev-referral', name: 'Referral Ask', category: 'Review & referral', tags: ['word of mouth'],
    blurb: 'Make it one name, not a favour. Specific asks get answered; vague ones get ignored.',
    subject: 'One name', preheader: 'That is the whole ask.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('One small ask: is there one other {{trade|shop}} owner you know who is in the position you were in before we worked together?'),
      p('Not a list. One name. I will reach out myself and your name opens the door.'),
      p('And if anyone you send turns into a job, [the thank-you — be specific].'),
      sign(),
    ],
  },

  // ══════════════ SURVEY ══════════════
  {
    id: 'survey-one', name: 'One Question', category: 'Survey', tags: ['feedback'],
    blurb: 'One question gets answered. Ten get ignored. Ask the one that would change what you build.',
    subject: 'One question', preheader: 'Reply with a word.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('<strong>[The one question.]</strong>'),
      p('Reply with a word or a paragraph, whichever you have time for. I read all of them and it genuinely changes what I build next.'),
      sign(),
    ],
  },
  {
    id: 'survey-nps', name: 'How Did We Do', category: 'Survey', tags: ['post-job'],
    blurb: 'Post-job check-in that catches problems before they become reviews.',
    subject: 'How did we do on [the job]?', preheader: 'Honest answer preferred over a kind one.',
    blocks: [
      h('How did we do?', 1),
      p('[The job] wrapped on [date]. Before I close the file — honest answer, not a kind one:'),
      cols([
        { heading: 'It went well', text: '<a href="#">Tell me what worked</a>' },
        { heading: 'Something was off', text: '<a href="#">Tell me what to fix</a>' },
      ]),
      p('If something was off, I would rather hear it now than read it later.'),
      sign(), foot(),
    ],
  },

  // ══════════════ SEASONAL ══════════════
  {
    id: 'seas-year-end', name: 'Year End Note', category: 'Seasonal', tags: ['holiday'],
    blurb: 'A note, not a promotion. December is loud — being quiet stands out.',
    subject: 'Thanks for this year', preheader: 'No offer attached.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('No offer in this one. Just thanks — this year was [honest sentence about the year], and {{company}} was part of it.'),
      p('Back in January. Enjoy the quiet if you get any.'),
      sign(),
    ],
  },
  {
    id: 'seas-newyear', name: 'New Year Push', category: 'Seasonal', tags: ['january'],
    blurb: 'January, when people actually change things. Lead with the window, not the discount.',
    subject: 'The January window', preheader: 'Six weeks before it closes.',
    blocks: [
      hero('The January window', 'For about six weeks people make changes they have been putting off since spring. Then it closes.', 'Use it', 'New year'),
      p('If a new site has been on the list for {{company}}, this is the cheapest time to do it — not because I discounted anything, but because you are not losing busy-season jobs while it gets built.'),
      btn('Start in January'),
      foot(),
    ],
  },
  {
    id: 'seas-blackfriday', name: 'Seasonal Offer', category: 'Seasonal', tags: ['promotion'],
    blurb: 'A dated promotion that does not read like every other dated promotion.',
    subject: '[Offer] — through [date] only', preheader: 'Here is the actual math.',
    blocks: [
      hero('[The offer]', 'Through [date]. After that it goes back to [regular price] and stays there.', 'Take it', '[Season] only', true),
      price('What you get', '$[sale]', `normally $[regular]`, ['[Inclusion]', '[Inclusion]', '[Inclusion]'], 'Claim it'),
      p('No countdown timers, no fake stock counters. The date is the date.'),
      foot(),
    ],
  },

  // ══════════════ APPOINTMENT ══════════════
  {
    id: 'appt-book', name: 'Book a Time', category: 'Appointment', tags: ['calendar'],
    blurb: 'One job: get the calendar click. Nothing else on the page to compete with it.',
    subject: 'Ten minutes, {{first_name|there}}?', preheader: 'Pick a slot that suits you.',
    blocks: [
      gap(14),
      { type: 'hero', heading: 'Grab ten minutes', sub: 'I will walk {{company}} through what is costing you calls. If it is not useful, hang up — no hard feelings.', cta: 'Pick a time', href: '{{cta_url|#}}', align: 'center' },
      p('Or just reply with two times that work and I will send the invite.', 'sm'),
      gap(14), foot(),
    ],
  },
  {
    id: 'appt-reschedule', name: 'Reschedule', category: 'Appointment', tags: ['logistics'],
    blurb: 'Moving a meeting without the apology spiral.',
    subject: 'Need to move [day]', preheader: 'Two alternatives inside.', plain: true,
    blocks: [
      p('{{greeting}}'),
      p('Something came up and I need to move [day] at [time].'),
      p('Either of these work? <strong>[Option one]</strong> or <strong>[Option two]</strong>. If neither does, send me two that do.'),
      sign(),
    ],
  },

  // ══════════════ BLANK ══════════════
  {
    id: 'blank-plain', name: 'Blank — Plain', category: 'Blank', tags: ['start here'],
    blurb: 'Empty plain letter. No chrome, no card. Start from nothing.',
    subject: '', preheader: '', plain: true,
    blocks: [p('{{greeting}}'), p(''), sign()],
  },
  {
    id: 'blank-branded', name: 'Blank — Branded', category: 'Blank', tags: ['start here'],
    blurb: 'Empty branded shell with header and footer in place.',
    subject: '', preheader: '',
    blocks: [bar(), h('Heading', 1), p(''), btn('Button'), foot()],
  },
];

export const CATEGORIES = Array.from(new Set(TEMPLATES.map((t) => t.category)));
