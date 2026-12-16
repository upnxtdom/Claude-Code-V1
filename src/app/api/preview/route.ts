import { NextRequest, NextResponse } from 'next/server';
import { db, getSetting } from '@/lib/db';
import { buildTokens, merge } from '@/lib/personalize';
import { assemble, hasUnresolvedTags } from '@/lib/render';
import { htmlToText } from '@/lib/mailer';
import { renderEmail, renderPlain } from '@/lib/blocks';
import { DEFAULT_THEME } from '@/lib/theme';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { subject = '', preheader = '', contactIds = [], nameFallback = 'there', minConfidence = 'medium' } = body;
  // Blocks are the source of truth; raw html is the escape hatch.
  const html = body.blocks
    ? (body.plain
        ? renderPlain(body.blocks, { ...DEFAULT_THEME, ...(body.theme || {}) })
        : renderEmail(body.blocks, { ...DEFAULT_THEME, ...(body.theme || {}) }))
    : (body.html || '');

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
