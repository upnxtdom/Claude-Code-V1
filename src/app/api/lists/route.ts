import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';

export async function GET() {
  const rows = db().prepare(`
    SELECT l.*, (SELECT COUNT(*) FROM list_members m WHERE m.list_id = l.id) AS count
    FROM lists l ORDER BY l.name
  `).all();
  const total = (db().prepare("SELECT COUNT(*) n FROM contacts WHERE status='active'").get() as any).n;
  return NextResponse.json({ lists: rows, total });
}

export async function POST(req: NextRequest) {
  const { name, description = '' } = await req.json();
  if (!name?.trim()) return NextResponse.json({ error: 'name required' }, { status: 400 });
  try {
    const r = db().prepare('INSERT INTO lists (name, description) VALUES (?,?)').run(name.trim(), description);
    return NextResponse.json({ ok: true, id: r.lastInsertRowid });
  } catch {
    return NextResponse.json({ error: 'A list with that name already exists' }, { status: 409 });
  }
}

export async function DELETE(req: NextRequest) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  db().prepare('DELETE FROM list_members WHERE list_id=?').run(id);
  db().prepare('DELETE FROM lists WHERE id=?').run(id);
  return NextResponse.json({ ok: true });
}
