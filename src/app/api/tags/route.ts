import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';

export async function GET() {
  const rows = db().prepare("SELECT tags FROM contacts WHERE tags <> ''").all() as any[];
  const counts: Record<string, number> = {};
  for (const r of rows) for (const t of String(r.tags).split(',').map((x) => x.trim()).filter(Boolean)) counts[t] = (counts[t] || 0) + 1;
  return NextResponse.json({ tags: Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count) });
}

/** Add or remove a tag across many contacts at once. */
export async function POST(req: NextRequest) {
  const { contactIds = [], tag = '', action = 'add' } = await req.json();
  const clean = String(tag).trim().replace(/,/g, '');
  if (!clean || !contactIds.length) return NextResponse.json({ error: 'tag and contactIds required' }, { status: 400 });
  const get = db().prepare('SELECT id, tags FROM contacts WHERE id=?');
  const set = db().prepare('UPDATE contacts SET tags=? WHERE id=?');
  const tx = db().transaction(() => {
    for (const id of contactIds) {
      const row = get.get(id) as any; if (!row) continue;
      const cur = new Set(String(row.tags || '').split(',').map((s: string) => s.trim()).filter(Boolean));
      action === 'remove' ? cur.delete(clean) : cur.add(clean);
      set.run([...cur].join(','), id);
    }
  });
  tx();
  return NextResponse.json({ ok: true });
}
