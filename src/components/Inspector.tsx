'use client';
import { Block } from '@/lib/blocks';

type P = { block: Block | null; onChange: (patch: any) => void };

const F = ({ label, children, hint }: any) => (
  <div className="f">
    <label className="fl">{label}</label>
    {children}
    {hint && <div style={{ fontSize: 11, color: 'var(--dim)', paddingTop: 4 }}>{hint}</div>}
  </div>
);

const Txt = ({ v, on, ph }: any) => <input type="text" value={v ?? ''} placeholder={ph} onChange={(e) => on(e.target.value)} />;
const Area = ({ v, on, rows = 4, ph }: any) => <textarea rows={rows} value={v ?? ''} placeholder={ph} onChange={(e) => on(e.target.value)} />;
const Pick = ({ v, on, opts }: any) => (
  <div className="seg full">
    {opts.map((o: any) => {
      const [val, lbl] = Array.isArray(o) ? o : [o, o];
      return <button key={val} className={v === val ? 'on' : ''} onClick={() => on(val)}>{lbl}</button>;
    })}
  </div>
);

/** Repeating rows of sub-items (list bullets, columns, stats, social links). */
function Rows({ items, onChange, fields, blank, max = 8 }: any) {
  const set = (i: number, k: string, v: any) => {
    const next = items.map((it: any, j: number) => (j === i ? { ...it, [k]: v } : it));
    onChange(next);
  };
  return (
    <>
      {items.map((it: any, i: number) => (
        <div key={i} style={{ border: '1px solid var(--line2)', borderRadius: 8, padding: 9, marginBottom: 7, background: 'var(--bg3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 7 }}>
            <span className="tag">{i + 1}</span><div className="sp" style={{ flex: 1 }} />
            <button className="btn xs gh" disabled={i === 0} onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }}>↑</button>
            <button className="btn xs gh" disabled={i === items.length - 1} onClick={() => { const n = [...items]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n); }}>↓</button>
            <button className="btn xs gh dgr" onClick={() => onChange(items.filter((_: any, j: number) => j !== i))}>✕</button>
          </div>
          {fields.map((f: any) => (
            <div key={f.k} style={{ marginBottom: 6 }}>
              <label className="fl">{f.label}</label>
              <Txt v={it[f.k]} on={(v: any) => set(i, f.k, v)} ph={f.ph} />
            </div>
          ))}
        </div>
      ))}
      {items.length < max && <button className="btn xs block" onClick={() => onChange([...items, { ...blank }])}>+ Add</button>}
    </>
  );
}

function StrRows({ items, onChange, ph }: any) {
  return (
    <>
      {items.map((it: string, i: number) => (
        <div key={i} style={{ display: 'flex', gap: 5, marginBottom: 5 }}>
          <input type="text" value={it} placeholder={ph} onChange={(e) => onChange(items.map((x: string, j: number) => (j === i ? e.target.value : x)))} />
          <button className="btn xs gh" disabled={i === 0} onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }}>↑</button>
          <button className="btn xs gh dgr" onClick={() => onChange(items.filter((_: string, j: number) => j !== i))}>✕</button>
        </div>
      ))}
      <button className="btn xs block" onClick={() => onChange([...items, ''])}>+ Add line</button>
    </>
  );
}

export default function Inspector({ block: b, onChange: set }: P) {
  if (!b) return (
    <div className="empty">
      Click any part of the email to edit it.<br /><br />
      Or add a block from the left rail.
    </div>
  );

  const ALIGN = [['left', 'Left'], ['center', 'Center'], ['right', 'Right']];

  switch (b.type) {
    case 'brandbar': return (<div className="sect">
      <F label="Your name / logo text"><Txt v={b.title} on={(v: any) => set({ title: v })} /></F>
      <F label="Right-side label" hint="City, issue number, 'Case study' — or leave blank"><Txt v={b.tagline} on={(v: any) => set({ tagline: v })} /></F>
    </div>);

    case 'hero': return (<div className="sect">
      <F label="Eyebrow" hint="Small caps line above the headline"><Txt v={b.eyebrow} on={(v: any) => set({ eyebrow: v })} /></F>
      <F label="Headline"><Area v={b.heading} on={(v: any) => set({ heading: v })} rows={2} /></F>
      <F label="Sub-line"><Area v={b.sub} on={(v: any) => set({ sub: v })} rows={3} /></F>
      <F label="Button label" hint="Leave blank for no button"><Txt v={b.cta} on={(v: any) => set({ cta: v })} /></F>
      <F label="Button link"><Txt v={b.href} on={(v: any) => set({ href: v })} /></F>
      <F label="Align"><Pick v={b.align || 'left'} on={(v: any) => set({ align: v })} opts={ALIGN} /></F>
      <label className="sw"><input type="checkbox" className="chk" checked={!!b.invert} onChange={(e) => set({ invert: e.target.checked })} /> Brand-colour background</label>
    </div>);

    case 'heading': return (<div className="sect">
      <F label="Text"><Area v={b.text} on={(v: any) => set({ text: v })} rows={2} /></F>
      <F label="Size"><Pick v={b.level || 2} on={(v: any) => set({ level: Number(v) })} opts={[[1, 'Large'], [2, 'Medium'], [3, 'Small']]} /></F>
      <F label="Align"><Pick v={b.align || 'left'} on={(v: any) => set({ align: v })} opts={ALIGN} /></F>
    </div>);

    case 'text': return (<div className="sect">
      <F label="Body" hint="HTML allowed: <strong>, <em>, <a href>. Merge tags work here."><Area v={b.html} on={(v: any) => set({ html: v })} rows={9} /></F>
      <F label="Size"><Pick v={b.size || 'md'} on={(v: any) => set({ size: v })} opts={[['sm', 'Small'], ['md', 'Normal'], ['lg', 'Large']]} /></F>
      <F label="Align"><Pick v={b.align || 'left'} on={(v: any) => set({ align: v })} opts={ALIGN} /></F>
    </div>);

    case 'button': return (<div className="sect">
      <F label="Label"><Txt v={b.label} on={(v: any) => set({ label: v })} /></F>
      <F label="Link"><Txt v={b.href} on={(v: any) => set({ href: v })} ph="https://…" /></F>
      <F label="Align"><Pick v={b.align || 'left'} on={(v: any) => set({ align: v })} opts={ALIGN} /></F>
      <label className="sw" style={{ marginBottom: 7 }}><input type="checkbox" className="chk" checked={!!b.full} onChange={(e) => set({ full: e.target.checked })} /> Full width</label>
      <label className="sw"><input type="checkbox" className="chk" checked={!!b.outline} onChange={(e) => set({ outline: e.target.checked })} /> Outline style</label>
    </div>);

    case 'image': return (<div className="sect">
      <F label="Image URL" hint="Host it somewhere public — email clients will not read a local file."><Txt v={b.src} on={(v: any) => set({ src: v })} /></F>
      <F label="Alt text" hint="Shown when images are blocked, which is often"><Txt v={b.alt} on={(v: any) => set({ alt: v })} /></F>
      <F label="Link to"><Txt v={b.href} on={(v: any) => set({ href: v })} /></F>
      <F label="Caption"><Txt v={b.caption} on={(v: any) => set({ caption: v })} /></F>
      <label className="sw"><input type="checkbox" className="chk" checked={!!b.rounded} onChange={(e) => set({ rounded: e.target.checked })} /> Rounded corners</label>
    </div>);

    case 'columns': return (<div className="sect">
      <F label="Columns"><Pick v={b.cols} on={(v: any) => set({ cols: Number(v) })} opts={[[2, 'Two'], [3, 'Three']]} /></F>
      <label className="fl">Content</label>
      <Rows items={b.items} onChange={(items: any) => set({ items })} max={3}
        fields={[{ k: 'icon', label: 'Emoji / icon', ph: '✓' }, { k: 'heading', label: 'Heading' }, { k: 'text', label: 'Text' }]}
        blank={{ heading: '', text: '' }} />
    </div>);

    case 'list': return (<div className="sect">
      <F label="Style"><Pick v={b.style || 'check'} on={(v: any) => set({ style: v })} opts={[['check', '✓'], ['bullet', '•'], ['number', '1.']]} /></F>
      <label className="fl">Lines</label>
      <StrRows items={b.items} onChange={(items: any) => set({ items })} ph="A point worth making" />
    </div>);

    case 'stats': return (<div className="sect">
      <label className="fl">Stats</label>
      <Rows items={b.items} onChange={(items: any) => set({ items })} max={4}
        fields={[{ k: 'value', label: 'Number', ph: '+31' }, { k: 'label', label: 'Label', ph: 'calls / mo' }]}
        blank={{ value: '', label: '' }} />
    </div>);

    case 'quote': return (<div className="sect">
      <F label="Quote"><Area v={b.text} on={(v: any) => set({ text: v })} rows={4} /></F>
      <F label="Who said it"><Txt v={b.attrib} on={(v: any) => set({ attrib: v })} /></F>
    </div>);

    case 'card': return (<div className="sect">
      <F label="Title"><Txt v={b.title} on={(v: any) => set({ title: v })} /></F>
      <F label="Body"><Area v={b.body} on={(v: any) => set({ body: v })} rows={5} /></F>
      <F label="Button label" hint="Blank for no button"><Txt v={b.cta} on={(v: any) => set({ cta: v })} /></F>
      <F label="Button link"><Txt v={b.href} on={(v: any) => set({ href: v })} /></F>
    </div>);

    case 'price': return (<div className="sect">
      <F label="Title"><Txt v={b.title} on={(v: any) => set({ title: v })} /></F>
      <div className="r"><F label="Price"><Txt v={b.price} on={(v: any) => set({ price: v })} /></F>
        <F label="Note"><Txt v={b.note} on={(v: any) => set({ note: v })} ph="half now, half at launch" /></F></div>
      <label className="fl">What is included</label>
      <StrRows items={b.features} onChange={(features: any) => set({ features })} ph="One inclusion" />
      <div style={{ height: 10 }} />
      <F label="Button label"><Txt v={b.cta} on={(v: any) => set({ cta: v })} /></F>
      <F label="Button link"><Txt v={b.href} on={(v: any) => set({ href: v })} /></F>
    </div>);

    case 'spacer': return (<div className="sect">
      <F label={`Height — ${b.size || 24}px`}>
        <input type="range" min={8} max={90} step={2} value={b.size || 24} onChange={(e) => set({ size: Number(e.target.value) })} />
      </F>
    </div>);

    case 'social': return (<div className="sect">
      <label className="fl">Links</label>
      <Rows items={b.items} onChange={(items: any) => set({ items })} max={5}
        fields={[{ k: 'label', label: 'Label', ph: 'Website' }, { k: 'href', label: 'URL' }]} blank={{ label: '', href: '#' }} />
    </div>);

    case 'signoff': return (<div className="sect">
      <F label="Sign-off" hint="HTML allowed"><Area v={b.text} on={(v: any) => set({ text: v })} rows={3} /></F>
    </div>);

    case 'footer': return (<div className="sect">
      <F label="Footer text" hint="The unsubscribe link is added automatically. Put a real postal address here — CAN-SPAM wants one.">
        <Area v={b.text} on={(v: any) => set({ text: v })} rows={4} /></F>
    </div>);

    case 'html': return (<div className="sect">
      <F label="Raw HTML" hint="Goes straight into the email. Keep it table-based if you want Outlook to behave.">
        <textarea className="mono" rows={12} value={b.html} onChange={(e) => set({ html: e.target.value })} /></F>
    </div>);

    case 'divider': return <div className="empty">A hairline rule.<br />Nothing to configure.</div>;
  }
  return null;
}
