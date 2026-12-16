import { NextRequest, NextResponse } from 'next/server';
import { db, getSetting } from '@/lib/db';
import { buildTokens, merge } from '@/lib/personalize';
import { assemble, hasUnresolvedTags } from '@/lib/render';
import { htmlToText } from '@/lib/mailer';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { subject = '', html = '', preheader = '', contactIds = [], nameFallback = 'there', minConfidence = 'medium' } = await req.json();

  const contacts = contactIds.length
    ? (db().prepare(`SELECT * FROM contacts WHERE id IN (${contactIds.map(() => '?').join(',')})`).all(...contactIds) as any[])
    : [{ email: 'mike.johnson@example.com', first_name: '', company: 'Example Plumbing', city: 'Gresham', trade: 'plumbing' }];

  const opts = {
    nameFallback,
    minConfidence,
    senderName: getSetting('MAIL_FROM_NAME', process.env.MAIL_FROM_NAME || ''),
    senderEmail: getSetting('MAIL_FROM_EMAIL', process.env.MAIL_FROM_EMAIL || ''),
    unsubscribeUrl: getSetting('UNSUBSCRIBE_URL', 'mailto:' + (getSetting('MAIL_FROM_EMAIL', process.env.MAIL_FROM_EMAIL || '') ) + '?subject=unsubscribe'),
  } as any;

  const signature = getSetting('SIGNATURE_HTML', '');

  const items = contacts.map((c) => {
    const tokens = buildTokens(c, opts);
    const renderedHtml = assemble({ html, preheader, signature, tokens });
    const renderedSubject = merge(subject, tokens);
    return {
      contactId: c.id,
      email: c.email,
      company: c.company,
      nameUsed: tokens.__name_used || '',
      confidence: tokens.__name_confidence,
      reason: tokens.__name_reason,
      subject: renderedSubject,
      html: renderedHtml,
      text: htmlToText(renderedHtml),
      unresolved: hasUnresolvedTags(renderedSubject + renderedHtml),
    };
  });

  const summary = {
    total: items.length,
    realNames: items.filter((i) => i.confidence === 'field' || i.confidence === 'high').length,
    derived: items.filter((i) => i.confidence === 'medium').length,
    fallback: items.filter((i) => !i.nameUsed).length,
  };

  return NextResponse.json({ items, summary });
}
