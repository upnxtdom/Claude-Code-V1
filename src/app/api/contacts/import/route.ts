import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { deriveNameFromEmail } from '@/lib/personalize';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/gi;

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',' || ch === '\t' || ch === ';') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

const HEADER_MAP: Record<string, string> = {
  email: 'email', 'e-mail': 'email', mail: 'email', 'email address': 'email',
  first: 'first_name', firstname: 'first_name', 'first name': 'first_name', fname: 'first_name', name: 'first_name',
  last: 'last_name', lastname: 'last_name', 'last name': 'last_name', lname: 'last_name', surname: 'last_name',
  company: 'company', business: 'company', 'company name': 'company', organization: 'company', org: 'company',
  title: 'title', role: 'title', position: 'title',
  phone: 'phone', tel: 'phone', telephone: 'phone', mobile: 'phone',
  city: 'city', town: 'city', location: 'city',
  trade: 'trade', industry: 'trade', category: 'trade', type: 'trade',
  notes: 'notes', note: 'notes', comment: 'notes',
};

/**
 * Accepts: pasted CSV with or without headers, a Gmail export, or just a
 * messy blob of text with emails buried in it. Pulls out what it can.
 */
export async function POST(req: NextRequest) {
  const { text = '', listId = null, deriveNames = true } = await req.json();
  const lines = String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return NextResponse.json({ error: 'Nothing to import' }, { status: 400 });

  const rows: any[] = [];
  const firstCells = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const looksLikeHeader = firstCells.some((c) => HEADER_MAP[c]) && !lines[0].includes('@');

  if (looksLikeHeader) {
    const cols = firstCells.map((c) => HEADER_MAP[c] || null);
    for (const line of lines.slice(1)) {
      const cells = splitCsvLine(line);
      const r: any = {};
      cols.forEach((key, i) => { if (key && cells[i]) r[key] = cells[i]; });
      // The "email" column may hold `Mike Johnson <mike@acme.com>` — unwrap it,
      // and if no column mapped to email at all, dig one out of the whole line.
      const rawEmailCell = String(r.email || '');
      const found = (rawEmailCell.match(EMAIL_RE) || line.match(EMAIL_RE) || [])[0];
      if (!found) continue;
      r.email = found;
      if (!r.first_name) {
        const nm = rawEmailCell.replace(found, '').replace(/[<>()"]/g, '').trim().replace(/[,;]+$/, '');
        if (/^[A-Za-z][A-Za-z.'\- ]{1,30}$/.test(nm)) {
          const parts = nm.split(/\s+/);
          r.first_name = parts[0];
          if (parts[1]) r.last_name = r.last_name || parts[1];
        }
      }
      rows.push(r);
    }
  } else {
    for (const line of lines) {
      const m = line.match(EMAIL_RE);
      if (!m) continue;
      const email = m[0];
      const r: any = { email };
      // "Mike Johnson <mike@acme.com>, Acme Plumbing, Gresham"
      const nameMatch = line.match(/^\s*"?([A-Za-z][A-Za-z.'\-]+(?:\s+[A-Za-z][A-Za-z.'\-]+)?)"?\s*[<(]/);
      if (nameMatch) {
        const parts = nameMatch[1].split(/\s+/);
        r.first_name = parts[0];
        if (parts[1]) r.last_name = parts[1];
      }
      const rest = splitCsvLine(line.replace(email, '').replace(/[<>()]/g, ''))
        .map((s) => s.trim()).filter((s) => s && !/^[,;]+$/.test(s));
      if (!r.first_name && rest.length > 1) {
        const maybe = rest[0];
        if (/^[A-Za-z][A-Za-z.'\- ]{1,30}$/.test(maybe) && maybe.split(' ').length <= 2) {
          const parts = maybe.split(/\s+/); r.first_name = parts[0]; if (parts[1]) r.last_name = parts[1];
        }
      }
      if (rest.length >= 2) r.company = r.company || rest[r.first_name ? 1 : 0];
      rows.push(r);
    }
  }

  if (deriveNames) {
    for (const r of rows) {
      if (!r.first_name) {
        const g = deriveNameFromEmail(r.email);
        if (g.confidence === 'high') { r.first_name = g.firstName; r.last_name = r.last_name || g.lastName; }
      }
    }
  }

  const stmt = db().prepare(`
    INSERT INTO contacts (email, first_name, last_name, company, title, phone, city, trade, notes)
    VALUES (@email,@first_name,@last_name,@company,@title,@phone,@city,@trade,@notes)
    ON CONFLICT(email) DO UPDATE SET
      first_name = COALESCE(NULLIF(excluded.first_name,''), contacts.first_name),
      last_name  = COALESCE(NULLIF(excluded.last_name,''),  contacts.last_name),
      company    = COALESCE(NULLIF(excluded.company,''),    contacts.company)
  `);
  const getId = db().prepare('SELECT id FROM contacts WHERE email = ?');
  const addMember = db().prepare('INSERT OR IGNORE INTO list_members (list_id, contact_id) VALUES (?,?)');

  let saved = 0;
  const seen = new Set<string>();
  const tx = db().transaction(() => {
    for (const r of rows) {
      const email = String(r.email).toLowerCase();
      if (seen.has(email)) continue;
      seen.add(email);
      stmt.run({
        email, first_name: r.first_name || '', last_name: r.last_name || '',
        company: r.company || '', title: r.title || '', phone: r.phone || '',
        city: r.city || '', trade: r.trade || '', notes: r.notes || '',
      });
      saved++;
      if (listId) {
        const row = getId.get(email) as any;
        if (row?.id) addMember.run(Number(listId), row.id);
      }
    }
  });
  tx();

  return NextResponse.json({ ok: true, found: rows.length, saved, duplicatesSkipped: rows.length - saved });
}
