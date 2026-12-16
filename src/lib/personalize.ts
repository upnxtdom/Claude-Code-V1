// ── Personalization engine ────────────────────────────────────────────────
// Turns a raw contact row into merge values, and will DERIVE a real first
// name out of an email address when the name field is empty — but only when
// it can do it honestly. Guessing wrong is worse than not guessing.

export type Contact = {
  id?: number;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  company?: string | null;
  title?: string | null;
  phone?: string | null;
  city?: string | null;
  trade?: string | null;
  notes?: string | null;
  status?: string | null;
};

// Role mailboxes — never a person's name.
const ROLE_MAILBOXES = new Set([
  'info','sales','office','admin','administrator','contact','contacts','hello','hi','hey',
  'support','service','services','team','billing','accounts','accounting','accountspayable',
  'dispatch','dispatcher','scheduling','schedule','estimates','estimating','inquiries','inquiry',
  'enquiries','mail','email','e-mail','help','helpdesk','hr','jobs','careers','recruiting',
  'noreply','no-reply','donotreply','do-not-reply','webmaster','postmaster','marketing','press',
  'media','general','main','front','frontdesk','reception','customerservice','cs','care',
  'orders','order','shop','store','quotes','quote','bookings','booking','appointments',
  'me','my','owner','manager','mgr','boss','ceo','president','operations','ops','pm','project',
  'newsletter','subscribe','unsubscribe','notifications','alerts','bot','robot','mailer','daemon',
]);

// Tokens that are plainly not names even when they sit in a first-name slot.
const NOT_A_NAME = /^(the|a|an|and|llc|inc|co|corp|company|group|services|service|heating|cooling|air|plumbing|electric|electrical|hvac|roofing|contractor|contracting|construction|repair|solutions|pro|pros|usa|us|tx|or|wa)$/i;

const PARTICLES = new Set(['de','del','della','der','van','von','da','di','la','le','du','dos','das','bin','al']);

function titleCaseName(raw: string): string {
  // Initials and short all-caps names (DJ, TJ, CJ, JD) keep their case.
  if (/^[A-Z]{2,3}$/.test(raw.trim())) return raw.trim();
  const s = raw.toLowerCase();
  // O'brien -> O'Brien, mcdonald -> McDonald, anne-marie -> Anne-Marie
  let out = s.replace(/(^|[\s'\-])([a-z])/g, (_m, sep, ch) => sep + ch.toUpperCase());
  if (/^Mc[a-z]/.test(out)) out = 'Mc' + out[2].toUpperCase() + out.slice(3);
  if (/^Mac[a-z]{3,}/.test(out)) out = 'Mac' + out[3].toUpperCase() + out.slice(4);
  return out;
}

export type NameGuess = {
  firstName: string;      // '' when nothing trustworthy was found
  lastName: string;
  confidence: 'field' | 'high' | 'medium' | 'none';
  reason: string;
};

/**
 * Derive a first/last name from the local part of an email address.
 *   mike.johnson@acme.com      -> Mike Johnson   (high)
 *   mjohnson@acme.com          -> ''             (none: initial+surname is a coin flip)
 *   mike@acme.com              -> Mike           (medium)
 *   info@acme.com              -> ''             (none: role mailbox)
 *   dj.coolair2024@acme.com    -> DJ Coolair      (medium, digits stripped)
 */
export function deriveNameFromEmail(email: string): NameGuess {
  const local = String(email || '').split('@')[0] || '';
  const cleaned = local.replace(/\+.*$/, '').replace(/[0-9_]+/g, '.').replace(/\.+/g, '.').replace(/^\.|\.$/g, '');
  if (!cleaned) return { firstName: '', lastName: '', confidence: 'none', reason: 'empty local part' };

  const flat = cleaned.replace(/[.\-]/g, '').toLowerCase();
  if (ROLE_MAILBOXES.has(flat)) {
    return { firstName: '', lastName: '', confidence: 'none', reason: `role mailbox (${flat})` };
  }

  const parts = cleaned.split(/[.\-]/).filter(Boolean);

  if (parts.length >= 2) {
    const [a, b] = parts;
    if (a.length === 1) {
      return { firstName: '', lastName: titleCaseName(b), confidence: 'none', reason: 'initial + surname, first name unknowable' };
    }
    if (ROLE_MAILBOXES.has(a.toLowerCase())) {
      return { firstName: '', lastName: '', confidence: 'none', reason: 'role prefix' };
    }
    const last = PARTICLES.has(b.toLowerCase()) && parts[2] ? `${b} ${parts[2]}` : b;
    return {
      firstName: titleCaseName(a),
      lastName: last.length > 1 ? titleCaseName(last) : '',
      confidence: 'high',
      reason: 'first.last pattern',
    };
  }

  const only = parts[0];
  if (only.length < 3) {
    return { firstName: '', lastName: '', confidence: 'none', reason: 'too short to be a name' };
  }
  if (NOT_A_NAME.test(only)) {
    return { firstName: '', lastName: '', confidence: 'none', reason: 'business word, not a name' };
  }
  if (!/^[a-z]+$/i.test(only)) {
    return { firstName: '', lastName: '', confidence: 'none', reason: 'non-alphabetic' };
  }
  if (only.length > 14) {
    return { firstName: '', lastName: '', confidence: 'none', reason: 'likely a business name, not a person' };
  }
  return { firstName: titleCaseName(only), lastName: '', confidence: 'medium', reason: 'single-token mailbox' };
}

/** Best-known name for a contact: stored field first, derived second. */
export function resolveName(c: Contact): NameGuess {
  const f = (c.first_name || '').trim();
  if (f) {
    return { firstName: titleCaseName(f), lastName: titleCaseName((c.last_name || '').trim()), confidence: 'field', reason: 'stored field' };
  }
  const g = deriveNameFromEmail(c.email);
  if (!g.lastName && c.last_name) g.lastName = titleCaseName(c.last_name.trim());
  return g;
}

export type MergeOptions = {
  /** Used wherever a first name is required but unknown. */
  nameFallback?: string;       // default 'there'
  senderName?: string;
  senderEmail?: string;
  unsubscribeUrl?: string;
  /** Only accept derived names at or above this confidence. */
  minConfidence?: 'field' | 'high' | 'medium';
};

const RANK = { none: 0, medium: 1, high: 2, field: 3 } as const;

export function buildTokens(c: Contact, opts: MergeOptions = {}) {
  const fallback = opts.nameFallback ?? 'there';
  const min = RANK[opts.minConfidence ?? 'medium'];
  const guess = resolveName(c);
  const ok = RANK[guess.confidence] >= min;

  const first = ok ? guess.firstName : '';
  const last = ok ? guess.lastName : '';
  const full = [first, last].filter(Boolean).join(' ');
  const company = (c.company || '').trim();

  // {{greeting}} is the safe one: it never reads like a broken mail-merge.
  const greeting = first ? `Hi ${first},` : company ? `Hi ${company} team,` : `Hi ${fallback},`;

  return {
    first_name: first || fallback,
    last_name: last,
    full_name: full || fallback,
    greeting,
    company: company || 'your company',
    company_raw: company,
    title: (c.title || '').trim(),
    city: (c.city || '').trim(),
    trade: (c.trade || '').trim(),
    email: c.email,
    phone: (c.phone || '').trim(),
    sender_name: opts.senderName || '',
    sender_email: opts.senderEmail || '',
    unsubscribe_url: opts.unsubscribeUrl || '',
    __name_confidence: guess.confidence,
    __name_reason: guess.reason,
    __name_used: first,
  } as Record<string, string>;
}

/** Replace {{token}} and {{token|fallback text}} in a string. */
export function merge(text: string, tokens: Record<string, string>): string {
  if (!text) return '';
  return text.replace(/\{\{\s*([a-z_]+)\s*(?:\|\s*([^}]*?))?\s*\}\}/gi, (_m, key: string, fb?: string) => {
    const v = tokens[key.toLowerCase()];
    if (v && v.trim()) return v;
    return (fb ?? '').trim();
  });
}

export const MERGE_TAGS = [
  { tag: '{{greeting}}', note: 'Hi Mike, / Hi Robinson Plumbing team, — never breaks' },
  { tag: '{{first_name}}', note: 'From the field, or derived from the email' },
  { tag: '{{last_name}}', note: 'Surname when known' },
  { tag: '{{full_name}}', note: 'First + last' },
  { tag: '{{company}}', note: 'Company name' },
  { tag: '{{city}}', note: 'City' },
  { tag: '{{trade}}', note: 'HVAC, plumbing, electrical…' },
  { tag: '{{title}}', note: 'Job title' },
  { tag: '{{email}}', note: 'Their email' },
  { tag: '{{phone}}', note: 'Their phone' },
  { tag: '{{sender_name}}', note: 'You' },
  { tag: '{{unsubscribe_url}}', note: 'Opt-out link' },
  { tag: '{{first_name|neighbor}}', note: 'Any tag can carry a fallback after the pipe' },
];
