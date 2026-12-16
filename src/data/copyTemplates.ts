// ── Proven copy frameworks from the people who built direct response ──────
// These are STRUCTURES, not swipe. The psychology is the asset; the words
// are placeholders you overwrite with your own specifics.

export type CopyTemplate = {
  id: string;
  author: string;
  era: string;
  framework: string;
  principle: string;      // the one idea that makes it work
  useWhen: string;
  subjects: string[];
  body: string;           // HTML, merge-tag aware
};

const P = (s: string) => `<p>${s}</p>`;
const wrap = (inner: string) =>
  `<div style="font:16px/1.7 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;max-width:600px;">${inner}</div>`;

export const COPY_TEMPLATES: CopyTemplate[] = [
  {
    id: 'halbert-apile',
    author: 'Gary Halbert',
    era: '1970s–2000s',
    framework: 'The A-Pile Letter',
    principle: 'Mail that looks personal gets opened. Write to one human being, not to a list. Lead with THEM, never with you.',
    useWhen: 'First cold touch. Highest open and reply rate of anything here.',
    subjects: ['{{company}}', 'a question', 'from a neighbor in {{city|town}}'],
    body: wrap(
      P('{{greeting}}') +
      P('My name is {{sender_name}} and I am writing because of something I noticed about {{company}} — and I think it is costing you money every week.') +
      P('Here it is: <strong>[the one specific problem you actually observed, stated plainly]</strong>.') +
      P('I am not writing to sell you anything today. I am writing because I fixed exactly this for [similar business], and it took [short time]. The result was [specific number].') +
      P('If you want, reply with the word "show" and I will send you the two-minute version of what I would do for {{company}}. No invoice, no obligation, no follow-up if you say no.') +
      P('Sincerely,<br>{{sender_name}}<br>{{sender_email}}') +
      P('<span style="font-size:13px;color:#64748b;">P.S. The P.S. is the second-most-read line in any letter. Put your best hook here: [the strongest single reason to reply, restated in one line].</span>')
    ),
  },
  {
    id: 'schwartz-awareness',
    author: 'Eugene Schwartz',
    era: 'Breakthrough Advertising, 1966',
    framework: 'Awareness Stage Match',
    principle: 'You do not create desire. You channel desire that already exists. Match your opening line to what the reader already knows — product-aware gets the offer, problem-aware gets the mechanism, unaware gets the story.',
    useWhen: 'Cold list that already feels the pain but does not know a fix exists.',
    subjects: ['Why your phone stops ringing in {{city|January}}', 'The reason good {{trade|contractors}} stay invisible online', 'This is not a marketing problem'],
    body: wrap(
      P('{{greeting}}') +
      P('<strong>Most {{trade|service}} owners think slow months are a demand problem. They are almost never a demand problem.</strong>') +
      P('The demand is there. People in {{city|your area}} are searching for exactly what {{company}} does, today. The searches are happening. They just are not landing on you.') +
      P('Here is the mechanism: [name the specific hidden cause — give it a name the reader has never heard before, because a named mechanism is believable and a vague claim is not].') +
      P('Once that is fixed, nothing else about the business has to change. Same crew, same trucks, same prices — the calls simply start arriving.') +
      P('Want me to show you where {{company}} is leaking? Reply and I will send it over.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'hopkins-reason-why',
    author: 'Claude Hopkins',
    era: 'Scientific Advertising, 1923',
    framework: 'Reason-Why + Specificity',
    principle: 'Platitudes bounce off. Specifics stick. "Best service" means nothing; "we answer in 3 rings or the call is free" is a claim a person can check. Never say it if you cannot measure it.',
    useWhen: 'Your prospect is skeptical and has heard every generic promise already.',
    subjects: ['Live in 14 days, or you stop paying', 'Three rings. Measured.', 'What I will do for {{company}}, in numbers'],
    body: wrap(
      P('{{greeting}}') +
      P('I will skip the adjectives. Here is what happens, in numbers:') +
      P('<strong>[Number one]</strong> — [what it is and how it is measured].<br>' +
        '<strong>[Number two]</strong> — [what it is and how it is measured].<br>' +
        '<strong>[Number three]</strong> — [what it is and how it is measured].') +
      P('Why can I say that? Because [the concrete, verifiable reason — the process, the materials, the guarantee, the count]. Anyone can claim quality. This is checkable.') +
      P('If any of those three numbers would be worth money to {{company}}, reply and I will show you the full picture.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'ogilvy-facts',
    author: 'David Ogilvy',
    era: 'Ogilvy on Advertising, 1963–1983',
    framework: 'The Facts, Well Told',
    principle: 'The consumer is not a moron, she is your wife. Respect the reader. Long copy outsells short copy when every line earns its place — and the headline is 80 cents of your dollar.',
    useWhen: 'Considered purchase, a reader who will actually read, and you have real substance to show.',
    subjects: ['At 60 miles an hour, the loudest thing is the dashboard clock', 'What {{company}} is paying for a website that does nothing', 'An honest accounting'],
    body: wrap(
      P('{{greeting}}') +
      P('<strong>[Headline: the single most interesting true fact about what you do, stated without a shred of hype.]</strong>') +
      P('I looked carefully at {{company}} before writing to you. Here is what I found, and I will be straight about all of it, including the parts that favour doing nothing.') +
      P('<strong>First.</strong> [Fact, with the evidence behind it.]') +
      P('<strong>Second.</strong> [Fact, with the evidence behind it.]') +
      P('<strong>Third.</strong> [The honest limitation — what this will not fix. Admitting one weakness buys belief in everything else.]') +
      P('If you want the detail, reply and I will send it. If you do not, I will not write again.') +
      P('Yours,<br>{{sender_name}}')
    ),
  },
  {
    id: 'caples-headline',
    author: 'John Caples',
    era: 'Tested Advertising Methods, 1932',
    framework: 'Self-Interest Headline + Proof Story',
    principle: 'The headline does 5x the work of the body. Lead with the reader\'s self-interest or with news. "They laughed when I sat down at the piano — but when I started to play…" worked because it was a story about a transformation the reader wanted.',
    useWhen: 'You have a real before/after story to tell.',
    subjects: ['They stopped calling him for quotes — until he changed one thing', 'How a 2-truck shop out-booked a 9-truck competitor', 'He almost cancelled the whole thing'],
    body: wrap(
      P('{{greeting}}') +
      P('<strong>[Headline: the transformation, framed as something slightly surprising.]</strong>') +
      P('[Set the scene — who the person was, and how bad it was. Make it recognizable to {{company}}. One short paragraph.]') +
      P('[The turning point. What changed. Be specific about the mechanism, not just the result.]') +
      P('[The result, with numbers and a timeframe.]') +
      P('I think {{company}} is in the same position he was. Want me to show you the same thing? Reply "yes" and it is yours.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'sugarman-slide',
    author: 'Joseph Sugarman',
    era: 'The Adweek Copywriting Handbook',
    framework: 'The Slippery Slide',
    principle: 'The only job of the first sentence is to get the second sentence read. Short. Easy. Almost incomplete. Build curiosity faster than the reader can build resistance, and never resolve it early.',
    useWhen: 'Warm-ish audience, or any time you need the email actually read to the bottom.',
    subjects: ['I was wrong about this', 'Nobody tells contractors this part', 'It took me four years to notice'],
    body: wrap(
      P('I was wrong.') +
      P('For years I believed the thing every web designer believes.') +
      P('That a better-looking site wins more work.') +
      P('It does not. Not on its own.') +
      P('Here is what I found instead, after [number] builds for {{trade|service}} companies: [the counter-intuitive insight — one sentence, high impact].') +
      P('That single shift is the difference between a site that sits there and a site that puts work on the calendar at {{company}}.') +
      P('I can show you exactly where yours falls. It takes ten minutes and costs nothing.') +
      P('Reply "show me" and I will send it.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'collier-conversation',
    author: 'Robert Collier',
    era: 'The Robert Collier Letter Book, 1931',
    framework: 'Enter the Conversation Already in Their Head',
    principle: 'Join the conversation already going on in the reader\'s mind. You do not start it, you step into it. Start where they are, with what is on their mind this morning — not with what is on yours.',
    useWhen: 'Anytime you know what season, pressure or event your reader is living through right now.',
    subjects: ['The {{city|winter}} phone problem', 'Right about now the calls dry up', 'I know what this week looks like for you'],
    body: wrap(
      P('{{greeting}}') +
      P('[Open inside their current reality. Name the week they are having — the weather, the season, the slow Tuesday, the competitor who just started advertising. No preamble, no introduction. Step straight in.]') +
      P('If that is roughly right, then you already know the next part: [the consequence they are quietly worried about].') +
      P('I work with {{trade|companies}} on exactly this. Not with slogans — with [the specific lever you actually pull].') +
      P('One question and I will go: do you want more calls in the next 30 days, or are you booked solid already? Either answer is useful.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'kennedy-pas',
    author: 'Dan Kennedy',
    era: 'Magnetic Marketing, 1990s–',
    framework: 'Problem · Agitate · Solve (+ Deadline)',
    principle: 'No deadline, no action. Agitation is not cruelty — it is honesty about the cost of doing nothing. And always give one clear thing to do, with a reason it must be done now.',
    useWhen: 'The prospect knows the problem and has been putting off the decision.',
    subjects: ['Two build slots left this month', 'The cost of waiting another quarter', '{{company}} — this closes Friday'],
    body: wrap(
      P('{{greeting}}') +
      P('<strong>The problem:</strong> [state it in their words, not yours].') +
      P('<strong>What it is actually costing:</strong> every month this stays broken, {{company}} loses roughly [number] jobs. At [average ticket], that is [math] a month — [annual number] a year. The site did not get cheaper by sitting there; it got more expensive.') +
      P('<strong>The fix:</strong> [the offer, in one plain sentence]. [Timeframe]. [Price]. [Guarantee].') +
      P('<strong>The catch:</strong> I take [number] builds a month because I do the work myself. [Number] are open. When they are gone the next opening is [when].') +
      P('Reply "slot" and I will hold one for 48 hours.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'abraham-risk-reversal',
    author: 'Jay Abraham',
    era: 'Getting Everything You Can Out of All You\'ve Got',
    framework: 'Preeminence + Total Risk Reversal',
    principle: 'Take the risk off the buyer and put it on yourself. If your offer is good, you can afford to. And serve before you sell — advise them as if you were already their trusted advisor, even if they never pay you.',
    useWhen: 'Price resistance, or a prospect who has been burned by a previous vendor.',
    subjects: ['You should not have to trust me', 'If it does not work, you do not pay', 'Advice first, invoice maybe never'],
    body: wrap(
      P('{{greeting}}') +
      P('You have no reason to trust me yet, and I am not going to ask you to.') +
      P('So here is how I would rather do this. <strong>[The guarantee, stated so plainly it sounds reckless — and mean it.]</strong>') +
      P('That means the only thing you are risking is the time it takes to read what I send you.') +
      P('And before any of that: here are two things you can fix at {{company}} this week without me. [Useful thing one.] [Useful thing two.] Do those whether or not you ever reply to this email.') +
      P('If you want the third one — the one that needs hands on the site — reply and I will explain it.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'bencivenga-proof',
    author: 'Gary Bencivenga',
    era: 'Bencivenga Bullets, 1980s–2005',
    framework: 'Proof Over Persuasion',
    principle: 'The most persuasive copywriter is not the best writer — he is the one with the best proof. Stack demonstrations, not adjectives. One verifiable fact outruns a page of enthusiasm.',
    useWhen: 'Skeptical, experienced buyer. Or any market saturated with hype.',
    subjects: ['Do not take my word for it', 'Here is the receipt', 'Verifiable, checkable, boring — and true'],
    body: wrap(
      P('{{greeting}}') +
      P('Everyone in my business says the same things. So instead of saying them, here is the proof, and you can verify every line of it yourself.') +
      P('<strong>Proof 1 — demonstration.</strong> [Something they can go look at right now. A live URL, a search result, a page speed score.]') +
      P('<strong>Proof 2 — third party.</strong> [A name, a review, a number someone other than you published.]') +
      P('<strong>Proof 3 — track record.</strong> [Count, span, consistency. "X builds over Y years, Z still live."]') +
      P('<strong>Proof 4 — the stake.</strong> [What you lose if it fails. Guarantee, deposit structure, refund.]') +
      P('If the proof holds up to you, reply and we will talk about {{company}}. If it does not, tell me where it falls short — I will take that seriously.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'bab',
    author: 'Direct-response canon',
    era: 'Classic',
    framework: 'Before · After · Bridge',
    principle: 'Show them the world as it is, the world as it could be, then the bridge between. The shortest framework that still moves people, which is why it survives.',
    useWhen: 'Short email, busy reader, clear transformation.',
    subjects: ['From invisible to booked', 'Two versions of next spring', 'The gap'],
    body: wrap(
      P('{{greeting}}') +
      P('<strong>Right now:</strong> [the current state — specific, recognizable, no exaggeration].') +
      P('<strong>Six weeks from now:</strong> [the changed state — concrete and modest enough to be believed].') +
      P('<strong>The bridge:</strong> [what you do, in one sentence].') +
      P('Ten minutes on the phone tells you whether the bridge is worth crossing. Want it?') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'aida',
    author: 'E. St. Elmo Lewis / Victor Schwab',
    era: '1898 / How to Write a Good Advertisement',
    framework: 'Attention · Interest · Desire · Action',
    principle: 'The oldest ladder in advertising and still the load-bearing one. Earn attention, convert it to interest with relevance, interest to desire with proof, desire to action with one unmistakable instruction.',
    useWhen: 'Default structure when nothing more specific fits.',
    subjects: ['{{city|Local}} {{trade|contractors}}: read the second line', 'This takes 40 seconds', 'One instruction at the bottom'],
    body: wrap(
      P('<strong>[ATTENTION — a line so specific to them it cannot be ignored.]</strong>') +
      P('[INTEREST — why this concerns {{company}} specifically. Reference something real about them.]') +
      P('[DESIRE — the outcome, with proof attached. Number, name, timeframe.]') +
      P('<strong>[ACTION — exactly one thing to do, stated as an instruction. "Reply with the word X." Not "let me know if you are interested."]</strong>') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'quest',
    author: 'Michael Fortin',
    era: 'Modern direct response',
    framework: 'Qualify · Understand · Educate · Stimulate · Transition',
    principle: 'Qualify out the wrong reader in line one. A smaller, correctly-qualified audience converts harder than a big vague one — and the people you repel were never going to pay you.',
    useWhen: 'Sending to a broad list where only a slice is a real fit.',
    subjects: ['Only for {{trade|shops}} with 1–10 trucks', 'Not for everybody', 'Skip this if you are booked solid'],
    body: wrap(
      P('{{greeting}}') +
      P('<strong>Qualify:</strong> this is only for owner-run {{trade|service}} companies doing [range] a year who answer their own phone. If that is not {{company}}, delete this with my blessing.') +
      P('<strong>Understand:</strong> [show you know their world — the specific frustration only an insider would name].') +
      P('<strong>Educate:</strong> [the thing they do not know, which reframes the problem].') +
      P('<strong>Stimulate:</strong> [the outcome, made vivid and specific].') +
      P('<strong>Transition:</strong> reply with "{{trade|fit}}" and I will send the next step.') +
      P('— {{sender_name}}')
    ),
  },
  {
    id: 'kern-rialto',
    author: 'Frank Kern',
    era: 'Results in Advance',
    framework: 'Results In Advance',
    principle: 'Give the result before the sale. The person who already got a win from you has no reason to doubt the paid version. Costs you an hour, buys trust nothing else buys.',
    useWhen: 'You can genuinely deliver something useful for free in under an hour.',
    subjects: ['I already did the work for {{company}}', 'Made this for you — no charge', 'Yours whether we talk or not'],
    body: wrap(
      P('{{greeting}}') +
      P('I went ahead and did part of the work already. It is attached / here: [link].') +
      P('It is [what it is — audit, mockup, listing fix, page speed report] for {{company}}. It is yours to keep and use, including with another provider. No strings, no trial, no card.') +
      P('Why? Because explaining what I do takes twenty minutes and showing you takes none.') +
      P('If you want the rest of it, reply. If you do not, use this part anyway — it will help.') +
      P('— {{sender_name}}')
    ),
  },
];

export const COPY_RULES = [
  'One email, one idea, one action. A second ask halves the first.',
  'Write the P.S. first — it is the second-most-read line after the subject.',
  'Specific numbers beat adjectives, always. "31 more calls" outsells "more calls."',
  'Never open with "I hope this email finds you well." It finds the trash.',
  'The reply is the conversion. Ask for a one-word reply, not a meeting.',
  'Cold email: no images, no buttons, no HTML polish. Looking like marketing is the fastest way to get filed as marketing.',
  'Follow-ups 3 through 7 produce most of the replies. Most people stop at 1.',
  'If you would not say the sentence out loud to the person, cut it.',
];
