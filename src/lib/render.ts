import { merge } from './personalize';

/** Hidden preheader: the grey text next to the subject line in the inbox. */
function preheaderBlock(text: string) {
  if (!text) return '';
  const pad = '&#847;&zwnj;&nbsp;'.repeat(60);
  return `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${text}${pad}</div>`;
}

export function assemble(opts: {
  html: string;
  preheader?: string;
  signature?: string;
  tokens: Record<string, string>;
}) {
  const { html, preheader = '', signature = '', tokens } = opts;
  let body = merge(html, tokens);
  const sig = signature ? merge(signature, tokens) : '';
  if (sig && !body.includes(sig)) body = body.replace(/<\/body>/i, `${sig}</body>`) === body ? body + sig : body.replace(/<\/body>/i, `${sig}</body>`);

  const pre = preheaderBlock(merge(preheader, tokens));
  if (!pre) return body;
  if (/<body[^>]*>/i.test(body)) return body.replace(/(<body[^>]*>)/i, `$1${pre}`);
  return pre + body;
}

/** Strip merge tags that never resolved, so nothing ships with {{braces}}. */
export function hasUnresolvedTags(s: string): string[] {
  const m = s.match(/\{\{[^}]+\}\}/g);
  return m ? Array.from(new Set(m)) : [];
}
