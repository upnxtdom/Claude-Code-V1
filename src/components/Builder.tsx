'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Block, BLOCK_LIBRARY, newBlock, renderEditable } from '@/lib/blocks';
import { Theme, THEME_PRESETS, FONT_STACKS } from '@/lib/theme';

/* ── Palette ─────────────────────────────────────────────────────────── */
export function Palette({ onAdd }: { onAdd: (b: Block) => void }) {
  return (
    <div className="pal">
      {BLOCK_LIBRARY.map((b) => (
        <button key={b.type} onClick={() => onAdd(newBlock(b.type))} title={b.hint}>
          <div className="bt">{b.label}</div>
          <div className="bh">{b.hint}</div>
        </button>
      ))}
    </div>
  );
}

/* ── Outline (reorder by drag) ───────────────────────────────────────── */
const LABEL: Record<string, string> = Object.fromEntries(BLOCK_LIBRARY.map((b) => [b.type, b.label]));
const summarize = (b: Block): string => {
  const a = b as any;
  const s = a.heading || a.text || a.title || a.label || a.html || (a.items ? a.items.map((i: any) => i.heading || i.value || i.label || i).join(', ') : '');
  return String(s).replace(/<[^>]+>/g, '').slice(0, 42);
};

export function Outline({ blocks, selected, onSelect, onMove, onDup, onDel }: any) {
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  if (!blocks.length) return <div className="empty">No blocks yet.</div>;
  return (
    <div className="ol">
      {blocks.map((b: Block, i: number) => (
        <div key={b.id}
          className={`olrow${selected === b.id ? ' on' : ''}${drag === i ? ' drag' : ''}${over === i ? ' over' : ''}`}
          draggable
          onDragStart={() => setDrag(i)}
          onDragOver={(e) => { e.preventDefault(); setOver(i); }}
          onDragLeave={() => setOver((o) => (o === i ? null : o))}
          onDrop={() => { if (drag !== null && drag !== i) onMove(drag, i); setDrag(null); setOver(null); }}
          onDragEnd={() => { setDrag(null); setOver(null); }}
          onClick={() => onSelect(b.id)}>
          <span className="ix">{String(i + 1).padStart(2, '0')}</span>
          <span className="nm">
            <b>{LABEL[b.type] || b.type}</b>
            <span style={{ color: 'var(--dim)' }}>{summarize(b) ? ` · ${summarize(b)}` : ''}</span>
          </span>
          <span className="ctl">
            <button title="Up" disabled={i === 0} onClick={(e) => { e.stopPropagation(); onMove(i, i - 1); }}>↑</button>
            <button title="Down" disabled={i === blocks.length - 1} onClick={(e) => { e.stopPropagation(); onMove(i, i + 1); }}>↓</button>
            <button title="Duplicate" onClick={(e) => { e.stopPropagation(); onDup(i); }}>⧉</button>
            <button title="Delete" onClick={(e) => { e.stopPropagation(); onDel(i); }}>✕</button>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Canvas ──────────────────────────────────────────────────────────── */
export function Canvas({ blocks, theme, plain, selected, onSelect, device }: any) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState(700);
  const doc = useMemo(() => renderEditable(blocks, theme, plain, selected), [blocks, theme, plain, selected]);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data?.__outpost === 'select') onSelect(e.data.bid || null);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [onSelect]);

  // grow the iframe to its content so the page scrolls, not the frame
  useEffect(() => {
    const t = setInterval(() => {
      const d = ref.current?.contentDocument;
      if (d?.body) {
        const next = Math.max(360, d.body.scrollHeight + 8);
        setH((prev) => (Math.abs(prev - next) > 4 ? next : prev));
      }
    }, 320);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="cstage">
      <div className={`device ${device}`}>
        <iframe ref={ref} srcDoc={doc} style={{ height: h }} title="canvas" />
      </div>
    </div>
  );
}

/* ── Theme panel ─────────────────────────────────────────────────────── */
const COLOR_FIELDS: [keyof Theme, string][] = [
  ['brand', 'Brand / buttons'], ['heading', 'Headings'], ['ink', 'Body text'],
  ['muted', 'Muted text'], ['bg', 'Page background'], ['panel', 'Card background'],
  ['soft', 'Tint blocks'], ['line', 'Borders'],
];

export function ThemePanel({ theme, setTheme, plain, setPlain }: any) {
  return (
    <>
      <div className="sect">
        <h4>Presets</h4>
        <div className="themes">
          {THEME_PRESETS.map((p) => (
            <div key={p.id} className={`thm${theme.id === p.id ? ' on' : ''}`} onClick={() => setTheme({ ...p })}>
              <div className="sw3"><i style={{ background: p.brand }} /><i style={{ background: p.panel }} /><i style={{ background: p.bg }} /></div>
              <div className="nm">{p.name}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="sect">
        <h4>Layout</h4>
        <div className="f">
          <label className="fl">Style</label>
          <div className="seg full">
            <button className={!plain ? 'on' : ''} onClick={() => setPlain(false)}>Designed card</button>
            <button className={plain ? 'on' : ''} onClick={() => setPlain(true)}>Plain letter</button>
          </div>
          <div style={{ fontSize: 11, color: 'var(--dim)', paddingTop: 5 }}>
            Plain letter strips the card and the background. For cold outreach it reliably beats anything designed.
          </div>
        </div>
        <div className="r">
          <div className="f"><label className="fl">Width {theme.width}px</label>
            <input type="range" min={480} max={720} step={20} value={theme.width} onChange={(e) => setTheme({ ...theme, width: Number(e.target.value) })} /></div>
          <div className="f"><label className="fl">Corners {theme.radius}px</label>
            <input type="range" min={0} max={24} step={1} value={theme.radius} onChange={(e) => setTheme({ ...theme, radius: Number(e.target.value), btnRadius: Math.min(Number(e.target.value), 12) })} /></div>
        </div>
      </div>

      <div className="sect">
        <h4>Type</h4>
        <div className="f"><label className="fl">Body font</label>
          <select value={Object.keys(FONT_STACKS).find((k) => FONT_STACKS[k] === theme.font) || 'System'}
            onChange={(e) => setTheme({ ...theme, font: FONT_STACKS[e.target.value] })}>
            {Object.keys(FONT_STACKS).map((k) => <option key={k} value={k}>{k}</option>)}
          </select></div>
        <div className="f"><label className="fl">Heading font</label>
          <select value={Object.keys(FONT_STACKS).find((k) => FONT_STACKS[k] === theme.headFont) || 'System'}
            onChange={(e) => setTheme({ ...theme, headFont: FONT_STACKS[e.target.value] })}>
            {Object.keys(FONT_STACKS).map((k) => <option key={k} value={k}>{k}</option>)}
          </select></div>
        <div className="f"><label className="fl">Heading weight</label>
          <div className="seg full">
            {[600, 700, 800].map((w) => (
              <button key={w} className={theme.headWeight === w ? 'on' : ''} onClick={() => setTheme({ ...theme, headWeight: w })}>
                {w === 600 ? 'Medium' : w === 700 ? 'Bold' : 'Heavy'}
              </button>
            ))}
          </div></div>
        <div className="note" style={{ fontSize: 11 }}>
          Only web-safe fonts here on purpose. A custom font fails silently in Outlook and half your list reads
          something you never designed.
        </div>
      </div>

      <div className="sect">
        <h4>Colours</h4>
        {COLOR_FIELDS.map(([k, label]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 7 }}>
            <input type="color" style={{ width: 42, flex: '0 0 42px' }} value={(theme as any)[k]} onChange={(e) => setTheme({ ...theme, [k]: e.target.value, id: 'custom', name: 'Custom' })} />
            <div style={{ flex: 1, fontSize: 12.5 }}>{label}</div>
            <input type="text" style={{ width: 86, fontFamily: 'var(--mono)', fontSize: 11 }} value={(theme as any)[k]}
              onChange={(e) => setTheme({ ...theme, [k]: e.target.value, id: 'custom', name: 'Custom' })} />
          </div>
        ))}
      </div>
    </>
  );
}
