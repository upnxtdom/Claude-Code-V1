import { NextRequest, NextResponse } from 'next/server';
import { db, setSetting, getSetting } from '@/lib/db';
import { providerStatus, verifyConnection } from '@/lib/mailer';
export const dynamic = 'force-dynamic';

const KEYS = [
  'MAIL_PROVIDER','MAIL_FROM_NAME','MAIL_FROM_EMAIL','MAIL_REPLY_TO',
  'SMTP_HOST','SMTP_PORT','SMTP_SECURE','SMTP_USER','SMTP_PASS',
  'RESEND_API_KEY','SEND_DELAY_MS','MAX_RECIPIENTS_PER_CAMPAIGN','UNSUBSCRIBE_URL','SIGNATURE_HTML',
];
const SECRET = new Set(['SMTP_PASS','RESEND_API_KEY']);

export async function GET() {
  db();
  const values: Record<string, string> = {};
  for (const k of KEYS) {
    const v = getSetting(k, process.env[k] || '');
    values[k] = SECRET.has(k) ? (v ? '••••••••' : '') : v;
  }
  return NextResponse.json({ values, status: providerStatus() });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  for (const k of KEYS) {
    if (!(k in body)) continue;
    const v = String(body[k] ?? '');
    if (SECRET.has(k) && v.startsWith('••')) continue;   // untouched masked field
    setSetting(k, v);
  }
  return NextResponse.json({ ok: true, status: providerStatus() });
}

export async function PUT() {
  const r = await verifyConnection();
  return NextResponse.json(r);
}
