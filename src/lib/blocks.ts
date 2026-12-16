import { PLACEHOLDER_IMG } from '@/lib/placeholder';
import { Theme } from './theme';

// ── Block model ───────────────────────────────────────────────────────────
export type Align = 'left' | 'center' | 'right';

export type Block =
  | { id: string; type: 'hero'; eyebrow?: string; heading: string; sub?: string; cta?: string; href?: string; invert?: boolean; align?: Align }
  | { id: string; type: 'heading'; text: string; level?: 1 | 2 | 3; align?: Align }
  | { id: string; type: 'text'; html: string; align?: Align; size?: 'sm' | 'md' | 'lg' }
  | { id: string; type: 'button'; label: string; href: string; align?: Align; full?: boolean; outline?: boolean }
  | { id: string; type: 'image'; src: string; alt?: string; href?: string; rounded?: boolean; caption?: string }
  | { id: string; type: 'columns'; cols: 2 | 3; items: { icon?: string; heading?: string; text?: string }[] }
  | { id: string; type: 'list'; items: string[]; style?: 'bullet' | 'check' | 'number' }
  | { id: string; type: 'stats'; items: { value: string; label: string }[] }
  | { id: string; type: 'quote'; text: string; attrib?: string }
  | { id: string; type: 'card'; title?: string; body: string; cta?: string; href?: string }
  | { id: string; type: 'price'; title: string; price: string; note?: string; features: string[]; cta?: string; href?: string }
  | { id: string; type: 'brandbar'; title: string; tagline?: string }
  | { id: string; type: 'divider' }
  | { id: string; type: 'spacer'; size?: number }
  | { id: string; type: 'social'; items: { label: string; href: string }[] }
  | { id: string; type: 'footer'; text: string }
  | { id: string; type: 'signoff'; text: string }
  | { id: string; type: 'html'; html: string };

export type BlockType = Block['type'];

export const BLOCK_LIBRARY: { type: BlockType; label: string; hint: string }[] = [
  { type: 'brandbar', label: 'Brand bar', hint: 'Your name across the top' },
  { type: 'hero', label: 'Hero', hint: 'Big headline + button' },
  { type: 'heading', label: 'Heading', hint: 'Section title' },
  { type: 'text', label: 'Text', hint: 'A paragraph' },
  { type: 'button', label: 'Button', hint: 'One clear action' },
  { type: 'image', label: 'Image', hint: 'Photo or screenshot' },
  { type: 'columns', label: 'Columns', hint: '2 or 3 side by side' },
  { type: 'list', label: 'List', hint: 'Bullets, checks or numbers' },
  { type: 'stats', label: 'Stat row', hint: 'Numbers in boxes' },
  { type: 'quote', label: 'Quote', hint: 'Testimonial' },
  { type: 'card', label: 'Panel', hint: 'Boxed callout' },
  { type: 'price', label: 'Price box', hint: 'Offer with features' },
  { type: 'divider', label: 'Divider', hint: 'Hairline rule' },
  { type: 'spacer', label: 'Spacer', hint: 'Breathing room' },
  { type: 'social', label: 'Social', hint: 'Text links' },
  { type: 'signoff', label: 'Sign-off', hint: '— your name' },
  { type: 'footer', label: 'Footer', hint: 'Address + unsubscribe' },
  { type: 'html', label: 'Raw HTML', hint: 'Escape hatch' },
];

let seq = 0;
export const uid = () => `b${Date.now().toString(36)}${(seq++).toString(36)}`;

export function newBlock(type: BlockType): Block {
  const id = uid();
  switch (type) {
    case 'brandbar': return { id, type, title: '{{sender_name}}', tagline: '' };
    case 'hero': return { id, type, eyebrow: '', heading: 'A headline worth the open', sub: 'One sentence that earns the next paragraph.', cta: 'See what I mean', href: '#', align: 'left' };
    case 'heading': return { id, type, text: 'Section heading', level: 2, align: 'left' };
    case 'text': return { id, type, html: 'Write here. Merge tags like {{greeting}} and {{company}} work anywhere.', align: 'left', size: 'md' };
    case 'button': return { id, type, label: 'Book ten minutes', href: '#', align: 'left' };
    case 'image': return { id, type, src: PLACEHOLDER_IMG, alt: '', rounded: true };
    case 'columns': return { id, type, cols: 2, items: [{ heading: 'First', text: 'A short line.' }, { heading: 'Second', text: 'A short line.' }] };
    case 'list': return { id, type, items: ['First point', 'Second point', 'Third point'], style: 'check' };
    case 'stats': return { id, type, items: [{ value: '+31', label: 'calls / mo' }, { value: '1.2s', label: 'load time' }, { value: '14', label: 'days to live' }] };
    case 'quote': return { id, type, text: 'It paid for itself in the first month.', attrib: 'A customer, somewhere real' };
    case 'card': return { id, type, title: 'Worth knowing', body: 'A boxed point that should not get skimmed past.', cta: '', href: '#' };
    case 'price': return { id, type, title: 'The Call-Getter Site', price: '$1,500', note: 'half now, half at launch', features: ['Built to get calls, not awards', 'Google listing fixed and matched', 'Live in 14 days or you stop paying'], cta: 'Claim a slot', href: '#' };
    case 'divider': return { id, type };
    case 'spacer': return { id, type, size: 24 };
    case 'social': return { id, type, items: [{ label: 'Website', href: '#' }, { label: 'LinkedIn', href: '#' }] };
    case 'signoff': return { id, type, text: '— {{sender_name}}' };
    case 'footer': return { id, type, text: '{{sender_name}} · {{sender_email}}<br>Reply STOP and I will take you off this list myself.' };
    case 'html': return { id, type, html: '<p>Raw HTML</p>' };
  }
}

// ── Renderer ──────────────────────────────────────────────────────────────
const esc = (s = '') => s;  // template authors supply trusted HTML

function pad(t: Theme) { return `padding-left:32px;padding-right:32px;`; }

function btn(t: Theme, label: string, href: string, align: Align = 'left', full = false, outline = false) {
  const bg = outline ? 'transparent' : t.brand;
  const fg = outline ? t.brand : t.onBrand;
  const bd = outline ? `border:2px solid ${t.brand};` : '';
  const inner = `<a href="${href}" style="display:${full ? 'block' : 'inline-block'};padding:14px 28px;font:600 16px/1 ${t.font};color:${fg};text-decoration:none;border-radius:${t.btnRadius}px;${bd}text-align:center;">${label}</a>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" ${full ? 'width="100%"' : ''} align="${align}" style="${full ? 'width:100%;' : ''}">
<tr><td align="center" bgcolor="${outline ? 'transparent' : t.brand}" style="border-radius:${t.btnRadius}px;">${inner}</td></tr></table>`;
}

function row(t: Theme, inner: string, extra = '') {
  return `<tr><td class="px" style="${pad(t)}${extra}">${inner}</td></tr>`;
}

export function renderBlock(block: Block, t: Theme): string {
  // A missing field renders as nothing, never the string "undefined".
  const b: any = new Proxy(block as any, {
    get: (o, k) => { const v = (o as any)[k]; return v == null ? '' : v; },
  });
  const H = (n: number) => [34, 24, 19][n - 1] || 24;
  switch (b.type) {
    case 'brandbar':
      return row(t, `<table role="presentation" width="100%"><tr>
<td style="font:${t.headWeight} 16px/1.2 ${t.headFont};color:${t.heading};letter-spacing:${t.tracking};">${b.title}</td>
${b.tagline ? `<td align="right" style="font:600 11px/1 ${t.font};color:${t.muted};text-transform:uppercase;letter-spacing:.09em;">${b.tagline}</td>` : ''}
</tr></table><div style="height:1px;background:${t.line};margin-top:16px;"></div>`, 'padding-top:26px;padding-bottom:0;');

    case 'hero': {
      const inv = b.invert;
      const fg = inv ? t.onBrand : t.heading;
      const sub = inv ? 'rgba(255,255,255,.82)' : t.muted;
      const inner = `${b.eyebrow ? `<div style="font:700 11px/1 ${t.font};letter-spacing:.11em;text-transform:uppercase;color:${inv ? 'rgba(255,255,255,.75)' : t.brand};padding-bottom:12px;">${b.eyebrow}</div>` : ''}
<h1 class="h1" style="margin:0;font:${t.headWeight} ${H(1)}px/1.18 ${t.headFont};color:${fg};letter-spacing:${t.tracking};">${b.heading}</h1>
${b.sub ? `<p style="margin:13px 0 0;font:17px/1.6 ${t.font};color:${sub};">${b.sub}</p>` : ''}
${b.cta ? `<div style="padding-top:24px;">${btn(t, b.cta, b.href || '#', b.align || 'left', false, !!inv)}</div>` : ''}`;
      return `<tr><td class="px" align="${b.align || 'left'}" style="${pad(t)}padding-top:34px;padding-bottom:30px;${inv ? `background:${t.brand};` : ''}">${inner}</td></tr>`;
    }

    case 'heading':
      return row(t, `<h${b.level || 2} style="margin:0;font:${t.headWeight} ${H(b.level || 2)}px/1.25 ${t.headFont};color:${t.heading};letter-spacing:${t.tracking};text-align:${b.align || 'left'};">${b.text}</h${b.level || 2}>`, 'padding-top:24px;padding-bottom:10px;');

    case 'text': {
      const fs = b.size === 'lg' ? 18 : b.size === 'sm' ? 14 : 16;
      return row(t, `<div style="font:${fs}px/1.68 ${t.font};color:${t.ink};text-align:${b.align || 'left'};">${b.html}</div>`, 'padding-top:8px;padding-bottom:12px;');
    }

    case 'button':
      return row(t, btn(t, b.label, b.href, b.align || 'left', b.full, b.outline), 'padding-top:14px;padding-bottom:18px;');

    case 'image': {
      const img = `<img src="${b.src}" alt="${b.alt || ''}" width="${t.width - 64}" style="display:block;width:100%;max-width:${t.width - 64}px;height:auto;border:0;${b.rounded ? `border-radius:${Math.max(6, t.radius - 4)}px;` : ''}">`;
      return row(t, (b.href ? `<a href="${b.href}">${img}</a>` : img) +
        (b.caption ? `<div style="font:13px/1.5 ${t.font};color:${t.muted};padding-top:8px;text-align:center;">${b.caption}</div>` : ''),
        'padding-top:14px;padding-bottom:14px;');
    }

    case 'columns': {
      const w = Math.floor(100 / b.cols);
      const cells = b.items.slice(0, b.cols).map((it, i) => `
<td class="stack" width="${w}%" valign="top" style="padding:0 ${i === b.cols - 1 ? 0 : 10}px 0 ${i === 0 ? 0 : 10}px;">
${it.icon ? `<div style="font-size:24px;line-height:1;padding-bottom:8px;">${it.icon}</div>` : ''}
${it.heading ? `<div style="font:${t.headWeight} 16px/1.35 ${t.headFont};color:${t.heading};padding-bottom:6px;">${it.heading}</div>` : ''}
${it.text ? `<div style="font:14.5px/1.6 ${t.font};color:${t.muted};">${it.text}</div>` : ''}
</td>`).join('');
      return row(t, `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cells}</tr></table>`, 'padding-top:16px;padding-bottom:16px;');
    }

    case 'list': {
      const rows = b.items.map((it, i) => {
        const mark = b.style === 'number' ? `${i + 1}.` : b.style === 'bullet' ? '•' : '✓';
        return `<tr><td valign="top" width="26" style="font:${b.style === 'check' ? '700 ' : ''}15px/1.65 ${t.font};color:${b.style === 'check' ? t.brand : t.muted};padding:3px 0;">${mark}</td>
<td style="font:15.5px/1.65 ${t.font};color:${t.ink};padding:3px 0;">${it}</td></tr>`;
      }).join('');
      return row(t, `<table role="presentation" cellpadding="0" cellspacing="0" width="100%">${rows}</table>`, 'padding-top:10px;padding-bottom:14px;');
    }

    case 'stats': {
      const w = Math.floor(100 / Math.max(1, b.items.length));
      const cells = b.items.map((s, i) => `<td class="stack" width="${w}%" style="padding:0 ${i === b.items.length - 1 ? 0 : 6}px 0 ${i === 0 ? 0 : 6}px;">
<div style="background:${t.soft};border-radius:${Math.max(6, t.radius - 4)}px;padding:18px 10px;text-align:center;">
<div style="font:800 27px/1 ${t.headFont};color:${t.brand};">${s.value}</div>
<div style="font:600 11px/1.4 ${t.font};color:${t.muted};text-transform:uppercase;letter-spacing:.07em;padding-top:7px;">${s.label}</div>
</div></td>`).join('');
      return row(t, `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cells}</tr></table>`, 'padding-top:16px;padding-bottom:16px;');
    }

    case 'quote':
      return row(t, `<div style="padding:18px 20px;background:${t.soft};border-left:3px solid ${t.brand};border-radius:0 ${Math.max(4, t.radius - 6)}px ${Math.max(4, t.radius - 6)}px 0;">
<div style="font:italic 16px/1.65 ${t.font};color:${t.ink};">“${b.text}”</div>
${b.attrib ? `<div style="font:600 13px/1.5 ${t.font};color:${t.muted};padding-top:10px;">— ${b.attrib}</div>` : ''}
</div>`, 'padding-top:14px;padding-bottom:14px;');

    case 'card':
      return row(t, `<div style="border:1px solid ${t.line};border-radius:${Math.max(6, t.radius - 4)}px;padding:20px 22px;background:${t.soft};">
${b.title ? `<div style="font:${t.headWeight} 17px/1.3 ${t.headFont};color:${t.heading};padding-bottom:8px;">${b.title}</div>` : ''}
<div style="font:15.5px/1.65 ${t.font};color:${t.ink};">${b.body}</div>
${b.cta ? `<div style="padding-top:16px;">${btn(t, b.cta, b.href || '#')}</div>` : ''}
</div>`, 'padding-top:14px;padding-bottom:14px;');

    case 'price':
      return row(t, `<div style="background:${t.soft};border-radius:${Math.max(6, t.radius - 2)}px;padding:22px 24px;">
<div style="font:${t.headWeight} 20px/1.25 ${t.headFont};color:${t.heading};letter-spacing:${t.tracking};">${b.title}</div>
<div style="padding-top:10px;"><span style="font:800 34px/1 ${t.headFont};color:${t.heading};">${b.price}</span>${b.note ? `<span style="font:500 14px/1 ${t.font};color:${t.muted};"> &nbsp;${b.note}</span>` : ''}</div>
<div style="height:1px;background:${t.line};margin:17px 0;"></div>
${b.features.map((f) => `<div style="font:15px/1.6 ${t.font};color:${t.ink};padding:4px 0;"><span style="color:${t.brand};font-weight:700;">✓</span>&nbsp;&nbsp;${f}</div>`).join('')}
${b.cta ? `<div style="padding-top:18px;">${btn(t, b.cta, b.href || '#', 'left', true)}</div>` : ''}
</div>`, 'padding-top:14px;padding-bottom:14px;');

    case 'divider':
      return row(t, `<div style="height:1px;background:${t.line};"></div>`, 'padding-top:12px;padding-bottom:12px;');

    case 'spacer':
      return `<tr><td style="height:${b.size || 24}px;line-height:${b.size || 24}px;font-size:0;">&nbsp;</td></tr>`;

    case 'social':
      return row(t, `<div style="text-align:center;font:14px/1.6 ${t.font};color:${t.muted};">${b.items.map((s) => `<a href="${s.href}" style="color:${t.brand};text-decoration:none;font-weight:600;">${s.label}</a>`).join(' &nbsp;·&nbsp; ')}</div>`, 'padding-top:14px;padding-bottom:14px;');

    case 'signoff':
      return row(t, `<div style="font:16px/1.7 ${t.font};color:${t.ink};">${b.text}</div>`, 'padding-top:16px;padding-bottom:20px;');

    case 'footer':
      return row(t, `<div style="font:12.5px/1.7 ${t.font};color:${t.muted};text-align:center;">${b.text}<br><a href="{{unsubscribe_url}}" style="color:${t.muted};text-decoration:underline;">Unsubscribe</a></div>`, 'padding-top:20px;padding-bottom:28px;');

    case 'html':
      return row(t, b.html, 'padding-top:8px;padding-bottom:8px;');
  }
}

function shellCard(t: Theme, body: string, extraHead = '', extraBody = ''): string {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<title>&nbsp;</title>
<style>
@media only screen and (max-width:${t.width + 40}px){
  .wrap{width:100%!important}
  .px{padding-left:22px!important;padding-right:22px!important}
  .h1{font-size:27px!important;line-height:1.22!important}
  .stack{display:block!important;width:100%!important;padding:0 0 16px 0!important}
}
a{color:${t.brand}}
</style>${extraHead}</head>
<body style="margin:0;padding:0;background:${t.bg};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${t.bg};">
<tr><td align="center" style="padding:26px 12px;">
<table role="presentation" class="wrap" width="${t.width}" cellpadding="0" cellspacing="0" border="0" style="width:${t.width}px;max-width:${t.width}px;background:${t.panel};border-radius:${t.radius}px;overflow:hidden;${t.radius ? `border:1px solid ${t.line};` : ''}">
${body}
</table>
</td></tr></table>${extraBody}
</body></html>`;
}

function shellPlain(t: Theme, body: string, extraHead = '', extraBody = ''): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>&nbsp;</title>
<style>@media only screen and (max-width:640px){.px{padding-left:0!important;padding-right:0!important}.stack{display:block!important;width:100%!important}}
a{color:${t.brand}}</style>${extraHead}</head>
<body style="margin:0;padding:20px;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="left">
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:${t.width}px;">
${body}
</table>
</td></tr></table>${extraBody}
</body></html>`;
}

export function renderEmail(blocks: Block[], t: Theme): string {
  return shellCard(t, blocks.map((b) => renderBlock(b, t)).join('\n'));
}

/** Plain-letter mode: no card, no chrome — looks like a person typed it. */
export function renderPlain(blocks: Block[], t: Theme): string {
  return shellPlain(t, blocks.map((b) => renderBlock(b, t)).join('\n'));
}

export function render(blocks: Block[], t: Theme, plain = false): string {
  return plain ? renderPlain(blocks, t) : renderEmail(blocks, t);
}

// ── Editable canvas ───────────────────────────────────────────────────────
// Byte-for-byte the same markup the recipient gets, with each block tagged so
// a click inside the iframe selects it. What you edit is literally what ships.
export function renderEditable(blocks: Block[], t: Theme, plain: boolean, selectedId?: string): string {
  const body = blocks.length
    ? blocks.map((b) => `<tbody data-bid="${b.id}"${b.id === selectedId ? ' class="sel"' : ''}>${renderBlock(b, t)}</tbody>`).join('\n')
    : `<tr><td style="padding:80px 24px;text-align:center;font:15px/1.8 ${t.font};color:${t.muted};">This email is empty.<br>Add a block from the left, or start from a template.</td></tr>`;

  const head = `
<style>
  [data-bid]{outline:2px dashed transparent;outline-offset:-2px}
  [data-bid]:hover{outline-color:${t.brand};cursor:pointer}
  [data-bid].sel{outline:2px solid ${t.brand};outline-offset:-2px}
</style>`;

  const script = `
<script>
(function(){
  function post(kind, bid){ parent.postMessage({ __outpost: kind, bid: bid }, '*'); }
  document.addEventListener('click', function(e){
    var el = e.target && e.target.closest ? e.target.closest('[data-bid]') : null;
    e.preventDefault(); e.stopPropagation();
    post('select', el ? el.getAttribute('data-bid') : null);
  }, true);
})();
<\/script>`;

  return plain ? shellPlain(t, body, head, script) : shellCard(t, body, head, script);
}
