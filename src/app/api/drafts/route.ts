import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ drafts: db().prepare('SELECT * FROM drafts ORDER BY updated_at DESC').all() });
}

export async function POST(req: NextRequest) {
  const b = await req.json();
  if (b.id) {
    db().prepare(`UPDATE drafts SET name=?, subject=?, preheader=?, html=?, kind=?, updated_at=datetime('now') WHERE id=?`)
      .run(b.name || 'Untitled', b.subject || '', b.preheader || '', b.html || '', b.kind || 'draft', b.id);
    return NextResponse.json({ ok: true, id: b.id });
  }
  const r = db().prepare(`INSERT INTO drafts (name, subject, preheader, html, kind, source) VALUES (?,?,?,?,?,?)`)
    .run(b.name || 'Untitled', b.subject || '', b.preheader || '', b.html || '', b.kind || 'draft', b.source || '');
  return NextResponse.json({ ok: true, id: r.lastInsertRowid });
}

export async function DELETE(req: NextRequest) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  db().prepare('DELETE FROM drafts WHERE id=?').run(id);
  return NextResponse.json({ ok: true });
}
