import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { listId, contactIds = [], action = 'add' } = await req.json();
  if (!listId || !contactIds.length) return NextResponse.json({ error: 'listId and contactIds required' }, { status: 400 });
  const add = db().prepare('INSERT OR IGNORE INTO list_members (list_id, contact_id) VALUES (?,?)');
  const del = db().prepare('DELETE FROM list_members WHERE list_id=? AND contact_id=?');
  const tx = db().transaction(() => {
    for (const cid of contactIds) (action === 'remove' ? del : add).run(Number(listId), Number(cid));
  });
  tx();
  return NextResponse.json({ ok: true, affected: contactIds.length });
}
