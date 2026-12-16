import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { resolveName } from '@/lib/personalize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const listId = searchParams.get('list');
  const q = (searchParams.get('q') || '').trim();

  let sql = 'SELECT c.* FROM contacts c';
  const args: any[] = [];
  if (listId && listId !== 'all') {
    sql += ' JOIN list_members m ON m.contact_id = c.id AND m.list_id = ?';
    args.push(Number(listId));
  }
  if (q) {
    sql += (sql.includes('WHERE') ? ' AND' : ' WHERE') +
      ' (c.email LIKE ? OR c.first_name LIKE ? OR c.company LIKE ? OR c.city LIKE ?)';
    args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  sql += ' ORDER BY c.created_at DESC, c.id DESC';

  const rows = db().prepare(sql).all(...args) as any[];
  const enriched = rows.map((r) => {
    const g = resolveName(r);
    return { ...r, _name: g.firstName, _confidence: g.confidence, _reason: g.reason };
  });
  return NextResponse.json({ contacts: enriched });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const list: any[] = Array.isArray(body) ? body : [body];
  const stmt = db().prepare(`
    INSERT INTO contacts (email, first_name, last_name, company, title, phone, city, trade, notes)
    VALUES (@email, @first_name, @last_name, @company, @title, @phone, @city, @trade, @notes)
    ON CONFLICT(email) DO UPDATE SET
      first_name = COALESCE(NULLIF(excluded.first_name,''), contacts.first_name),
      last_name  = COALESCE(NULLIF(excluded.last_name,''),  contacts.last_name),
      company    = COALESCE(NULLIF(excluded.company,''),    contacts.company),
      title      = COALESCE(NULLIF(excluded.title,''),      contacts.title),
      phone      = COALESCE(NULLIF(excluded.phone,''),      contacts.phone),
      city       = COALESCE(NULLIF(excluded.city,''),       contacts.city),
      trade      = COALESCE(NULLIF(excluded.trade,''),      contacts.trade),
      notes      = COALESCE(NULLIF(excluded.notes,''),      contacts.notes)
  `);
  let n = 0;
  const tx = db().transaction((rows: any[]) => {
    for (const r of rows) {
      const email = String(r.email || '').trim().toLowerCase();
      if (!email || !email.includes('@')) continue;
      stmt.run({
        email,
        first_name: r.first_name || '', last_name: r.last_name || '',
        company: r.company || '', title: r.title || '', phone: r.phone || '',
        city: r.city || '', trade: r.trade || '', notes: r.notes || '',
      });
      n++;
    }
  });
  tx(list);
  return NextResponse.json({ ok: true, saved: n });
}

export async function PATCH(req: NextRequest) {
  const b = await req.json();
  if (!b.id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const fields = ['first_name','last_name','company','title','phone','city','trade','notes','status'].filter((f) => f in b);
  if (!fields.length) return NextResponse.json({ ok: true });
  db().prepare(`UPDATE contacts SET ${fields.map((f) => `${f}=?`).join(', ')} WHERE id=?`)
    .run(...fields.map((f) => b[f]), b.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ids = (new URL(req.url).searchParams.get('ids') || '').split(',').map(Number).filter(Boolean);
  if (!ids.length) return NextResponse.json({ error: 'ids required' }, { status: 400 });
  db().prepare(`DELETE FROM contacts WHERE id IN (${ids.map(() => '?').join(',')})`).run(...ids);
  return NextResponse.json({ ok: true, removed: ids.length });
}
