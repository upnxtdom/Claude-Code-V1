import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';

export async function GET() {
  const sends = db().prepare('SELECT * FROM sends ORDER BY id DESC LIMIT 300').all();
  const stats = db().prepare(`
    SELECT COUNT(*) total,
           SUM(CASE WHEN status='sent' THEN 1 ELSE 0 END) sent,
           SUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) failed
    FROM sends
  `).get();
  return NextResponse.json({ sends, stats });
}
