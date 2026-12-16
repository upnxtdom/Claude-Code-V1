import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const kind = new URL(req.url).searchParams.get('kind');
  const rows = kind
    ? db().prepare('SELECT * FROM campaigns WHERE kind = ? ORDER BY updated_at DESC').all(kind)
    : db().prepare('SELECT * FROM campaigns ORDER BY updated_at DESC').all();
  return NextResponse.json({ campaigns: rows });
}

export async function POST(req: NextRequest) {
  const b = await req.json();
  const vals = {
    name: b.name || 'Untitled campaign',
    subject: b.subject || '',
    preheader: b.preheader || '',
    blocks: JSON.stringify(b.blocks || []),
    theme: JSON.stringify(b.theme || {}),
    plain: b.plain ? 1 : 0,
    kind: b.kind || 'campaign',
    status: b.status || 'draft',
    send_mode: b.send_mode || 'individual',
    audience: JSON.stringify(b.audience || []),
    scheduled_at: b.scheduled_at || null,
    source: b.source || '',
  };
  if (b.id) {
    db().prepare(`UPDATE campaigns SET name=@name, subject=@subject, preheader=@preheader, blocks=@blocks,
      theme=@theme, plain=@plain, kind=@kind, status=@status, send_mode=@send_mode, audience=@audience,
      scheduled_at=@scheduled_at, updated_at=datetime('now') WHERE id=@id`).run({ ...vals, id: b.id });
    return NextResponse.json({ ok: true, id: b.id });
  }
  const r = db().prepare(`INSERT INTO campaigns
    (name,subject,preheader,blocks,theme,plain,kind,status,send_mode,audience,scheduled_at,source)
    VALUES (@name,@subject,@preheader,@blocks,@theme,@plain,@kind,@status,@send_mode,@audience,@scheduled_at,@source)`).run(vals);
  return NextResponse.json({ ok: true, id: r.lastInsertRowid });
}

export async function DELETE(req: NextRequest) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  db().prepare('DELETE FROM campaigns WHERE id=?').run(id);
  return NextResponse.json({ ok: true });
}
