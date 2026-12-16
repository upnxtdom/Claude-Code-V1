import nodemailer from 'nodemailer';
import { getSetting } from './db';

export type SendResult = { ok: boolean; messageId?: string; error?: string; provider: string };

function cfg(key: string, envKey = key): string {
  // DB settings (set in the UI) win; .env is the fallback.
  const fromDb = getSetting(key, '');
  if (fromDb) return fromDb;
  return process.env[envKey] || '';
}

export function activeProvider(): 'smtp' | 'resend' | 'none' {
  const p = (cfg('MAIL_PROVIDER') || 'smtp').toLowerCase();
  if (p === 'resend') return cfg('RESEND_API_KEY') ? 'resend' : 'none';
  if (p === 'smtp') return cfg('SMTP_HOST') && cfg('SMTP_USER') ? 'smtp' : 'none';
  return 'none';
}

export function fromHeader(): string {
  const name = cfg('MAIL_FROM_NAME') || '';
  const email = cfg('MAIL_FROM_EMAIL') || cfg('SMTP_USER');
  return name ? `${name} <${email}>` : email;
}

export function providerStatus() {
  const provider = (cfg('MAIL_PROVIDER') || 'smtp').toLowerCase();
  const ready = activeProvider() !== 'none';
  const missing: string[] = [];
  if (provider === 'smtp') {
    if (!cfg('SMTP_HOST')) missing.push('SMTP_HOST');
    if (!cfg('SMTP_USER')) missing.push('SMTP_USER');
    if (!cfg('SMTP_PASS')) missing.push('SMTP_PASS');
  } else {
    if (!cfg('RESEND_API_KEY')) missing.push('RESEND_API_KEY');
  }
  if (!cfg('MAIL_FROM_EMAIL') && !cfg('SMTP_USER')) missing.push('MAIL_FROM_EMAIL');
  return { provider, ready, missing, from: ready ? fromHeader() : '' };
}

let _tx: nodemailer.Transporter | null = null;
let _txKey = '';

function transporter() {
  const key = [cfg('SMTP_HOST'), cfg('SMTP_PORT'), cfg('SMTP_USER'), cfg('SMTP_PASS')].join('|');
  if (_tx && _txKey === key) return _tx;
  _tx = nodemailer.createTransport({
    host: cfg('SMTP_HOST'),
    port: Number(cfg('SMTP_PORT') || 465),
    secure: String(cfg('SMTP_SECURE') || 'true') === 'true',
    auth: { user: cfg('SMTP_USER'), pass: cfg('SMTP_PASS') },
  });
  _txKey = key;
  return _tx;
}

export async function verifyConnection(): Promise<SendResult> {
  const provider = activeProvider();
  if (provider === 'none') return { ok: false, error: 'No provider configured', provider: 'none' };
  if (provider === 'smtp') {
    try {
      await transporter().verify();
      return { ok: true, provider: 'smtp' };
    } catch (e: any) {
      return { ok: false, error: e?.message || String(e), provider: 'smtp' };
    }
  }
  // Resend has no verify endpoint; a key shaped like a key is as far as we go.
  return { ok: cfg('RESEND_API_KEY').startsWith('re_'), provider: 'resend', error: cfg('RESEND_API_KEY').startsWith('re_') ? undefined : 'Key does not look like a Resend key (re_…)' };
}

export type Envelope = {
  to: string[];
  bcc?: string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  listUnsubscribe?: string;
};

export async function sendEmail(env: Envelope): Promise<SendResult> {
  const provider = activeProvider();
  const replyTo = env.replyTo || cfg('MAIL_REPLY_TO') || undefined;
  const headers: Record<string, string> = {};
  if (env.listUnsubscribe) {
    headers['List-Unsubscribe'] = `<${env.listUnsubscribe}>`;
    headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
  }

  if (provider === 'smtp') {
    try {
      const info = await transporter().sendMail({
        from: fromHeader(),
        to: env.to.length ? env.to : undefined,
        bcc: env.bcc?.length ? env.bcc : undefined,
        subject: env.subject,
        html: env.html,
        text: env.text,
        replyTo,
        headers,
      });
      return { ok: true, messageId: info.messageId, provider: 'smtp' };
    } catch (e: any) {
      return { ok: false, error: e?.message || String(e), provider: 'smtp' };
    }
  }

  if (provider === 'resend') {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg('RESEND_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromHeader(),
          to: env.to.length ? env.to : [cfg('MAIL_FROM_EMAIL')],
          bcc: env.bcc?.length ? env.bcc : undefined,
          subject: env.subject,
          html: env.html,
          text: env.text,
          reply_to: replyTo,
          headers: Object.keys(headers).length ? headers : undefined,
        }),
      });
      const body: any = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: body?.message || `HTTP ${res.status}`, provider: 'resend' };
      return { ok: true, messageId: body?.id, provider: 'resend' };
    } catch (e: any) {
      return { ok: false, error: e?.message || String(e), provider: 'resend' };
    }
  }

  return { ok: false, error: 'No mail provider configured. Open Settings.', provider: 'none' };
}

/** Rough plain-text version so you are not sending HTML-only (spam signal). */
export function htmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<head[\s\S]*?<\/head>/gi, '')
    // hidden preheader block and its padding never belong in the text part
    .replace(/<div[^>]*display:\s*none[\s\S]*?<\/div>/gi, '')
    .replace(/&#847;|&zwnj;|&#8204;/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|h1|h2|h3|li)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // a bullet glyph left alone on its line belongs to the line beneath it
    .replace(/^[ \t]*(?:[•✓→]|(\d{1,2})[.)])[ \t]*\n+[ \t]*(?=\S)/gm, (_m, n) => (n ? `${n}. ` : '• '))
    .replace(/\n{3,}/g, '\n\n')
    .split('\n').map((l) => l.trim()).join('\n')
    .trim();
}
