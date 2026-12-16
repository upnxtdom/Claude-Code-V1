import { NextRequest } from 'next/server';
import { db, getSetting } from '@/lib/db';
import { buildTokens, merge } from '@/lib/personalize';
import { assemble } from '@/lib/render';
import { sendEmail, htmlToText, activeProvider, fromHeader } from '@/lib/mailer';
import { renderEmail, renderPlain } from '@/lib/blocks';
import { DEFAULT_THEME } from '@/lib/theme';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Streams NDJSON progress so the UI shows each send land in real time.
 * mode = 'individual' -> one personalized email per person (recommended)
 * mode = 'group'      -> one email, everyone on BCC, no per-person names
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    name = 'Untitled', subject = '', preheader = '',
    contactIds = [], mode = 'individual', dryRun = false,
    nameFallback = 'there', minConfidence = 'medium', campaignId = null,
  } = body;
  const html = body.blocks
    ? (body.plain
        ? renderPlain(body.blocks, { ...DEFAULT_THEME, ...(body.theme || {}) })
        : renderEmail(body.blocks, { ...DEFAULT_THEME, ...(body.theme || {}) }))
    : (body.html || '');

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (o: any) => controller.enqueue(encoder.encode(JSON.stringify(o) + '\n'));

      try {
        const provider = activeProvider();
        if (!dryRun && provider === 'none') {
          emit({ type: 'error', message: 'No mail provider configured. Open Settings and add SMTP or a Resend key.' });
          controller.close(); return;
        }

        const cap = Number(getSetting('MAX_RECIPIENTS_PER_CAMPAIGN', process.env.MAX_RECIPIENTS_PER_CAMPAIGN || '200'));
        const delay = Number(getSetting('SEND_DELAY_MS', process.env.SEND_DELAY_MS || '2000'));

        if (!contactIds.length) { emit({ type: 'error', message: 'No recipients selected.' }); controller.close(); return; }
        if (contactIds.length > cap) {
          emit({ type: 'error', message: `${contactIds.length} recipients exceeds the cap of ${cap}. Raise it in Settings if you mean it.` });
          controller.close(); return;
        }
        if (!subject.trim()) { emit({ type: 'error', message: 'Subject is empty.' }); controller.close(); return; }

        const rows = db().prepare(
          `SELECT * FROM contacts WHERE id IN (${contactIds.map(() => '?').join(',')}) AND status='active'`
        ).all(...contactIds) as any[];

        const skipped = contactIds.length - rows.length;
        if (skipped > 0) emit({ type: 'note', message: `${skipped} recipient(s) skipped — unsubscribed or bounced.` });

        const senderName = getSetting('MAIL_FROM_NAME', process.env.MAIL_FROM_NAME || '');
        const senderEmail = getSetting('MAIL_FROM_EMAIL', process.env.MAIL_FROM_EMAIL || '');
        const unsubscribeUrl = getSetting('UNSUBSCRIBE_URL', `mailto:${senderEmail}?subject=unsubscribe`);
        const signature = getSetting('SIGNATURE_HTML', '');
        const opts = { nameFallback, minConfidence, senderName, senderEmail, unsubscribeUrl } as any;

        const logStmt = db().prepare(
          `INSERT INTO sends (draft_name, subject, mode, recipient, status, error, provider, message_id, campaign_id) VALUES (?,?,?,?,?,?,?,?,?)`
        );
        const touch = db().prepare(`UPDATE contacts SET last_sent_at = datetime('now') WHERE email = ?`);
        const log = (...a: any[]) => logStmt.run(...a, campaignId);

        emit({ type: 'start', total: rows.length, mode, dryRun, provider, from: dryRun ? '(dry run)' : fromHeader() });

        if (mode === 'group') {
          const tokens = buildTokens({ email: senderEmail, company: '' } as any, opts);
          const finalHtml = assemble({ html, preheader, signature, tokens });
          const finalSubject = merge(subject, tokens);
          const bcc = rows.map((r) => r.email);

          if (dryRun) {
            emit({ type: 'progress', i: 1, total: 1, recipient: `${bcc.length} on BCC`, status: 'dry-run' });
          } else {
            const res = await sendEmail({
              to: [senderEmail || bcc[0]], bcc, subject: finalSubject,
              html: finalHtml, text: htmlToText(finalHtml), listUnsubscribe: unsubscribeUrl,
            });
              log(name, finalSubject, 'group', `BCC x${bcc.length}`, res.ok ? 'sent' : 'failed', res.error || null, res.provider, res.messageId || null);
            emit({ type: 'progress', i: 1, total: 1, recipient: `${bcc.length} on BCC`, status: res.ok ? 'sent' : 'failed', error: res.error });
          }
          emit({ type: 'done', sent: 1, failed: 0 });
          controller.close(); return;
        }

        let sent = 0, failed = 0;
        for (let i = 0; i < rows.length; i++) {
          const c = rows[i];
          const tokens = buildTokens(c, opts);
          const finalHtml = assemble({ html, preheader, signature, tokens });
          const finalSubject = merge(subject, tokens);

          if (dryRun) {
            sent++;
            emit({ type: 'progress', i: i + 1, total: rows.length, recipient: c.email, name: tokens.__name_used, status: 'dry-run' });
            continue;
          }

          const res = await sendEmail({
            to: [c.email], subject: finalSubject, html: finalHtml,
            text: htmlToText(finalHtml), listUnsubscribe: unsubscribeUrl,
          });
          log(name, finalSubject, 'individual', c.email, res.ok ? 'sent' : 'failed', res.error || null, res.provider, res.messageId || null);
          if (res.ok) touch.run(c.email);
          res.ok ? sent++ : failed++;
          emit({
            type: 'progress', i: i + 1, total: rows.length, recipient: c.email,
            name: tokens.__name_used, status: res.ok ? 'sent' : 'failed', error: res.error,
          });
          if (i < rows.length - 1 && delay > 0) await sleep(delay);
        }

        emit({ type: 'done', sent, failed });
        controller.close();
      } catch (e: any) {
        emit({ type: 'error', message: e?.message || String(e) });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
