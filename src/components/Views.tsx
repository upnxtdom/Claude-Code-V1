'use client';
import { useMemo, useState } from 'react';
import { TEMPLATES, CATEGORIES, hydrate } from '@/data/templates';
import { COPY_TEMPLATES, COPY_RULES } from '@/data/copyTemplates';
import { render } from '@/lib/blocks';
import { Theme } from '@/lib/theme';

const api = {
  get: (u: string) => fetch(u, { cache: 'no-store' }).then((r) => r.json()),
  post: (u: string, b: any, m = 'POST') => fetch(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json()),
  del: (u: string) => fetch(u, { method: 'DELETE' }).then((r) => r.json()),
};

const SAMPLE: Record<string, string> = {
  greeting: 'Hi Mike,', first_name: 'Mike', last_name: 'Johnson', full_name: 'Mike Johnson',
  company: 'Robinson Plumbing', city: 'Gresham', trade: 'plumbing', title: 'Owner',
  email: 'mike@robinsonplumbing.com', phone: '(503) 555-0142',
  sender_name: 'Dominic Caldwell', sender_email: 'hello@dominiccaldwell.com',
  unsubscribe_url: '#', cta_url: '#',
};
export const demo = (h: string) =>
  h.replace(/\{\{\s*([a-z_]+)\s*(?:\|\s*([^}]*?))?\s*\}\}/gi, (_m, k: string, fb?: string) => SAMPLE[k.toLowerCase()] ?? (fb ?? '').trim());

/* ── Template gallery ────────────────────────────────────────────────── */
export function Gallery({ theme, onUse, onUseCopy }: { theme: Theme; onUse: (t: any) => void; onUseCopy: (t: any) => void }) {
  const [kind, setKind] = useState<'design' | 'copy'>('design');
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');

  const shown = useMemo(() => TEMPLATES.filter((t) =>
    (cat === 'All' || t.category === cat) &&
    (!q || (t.name + t.blurb + t.tags.join(' ') + t.category).toLowerCase().includes(q.toLowerCase()))
  ), [cat, q]);

  return (
    <div className="pane mid">
      <div className="hdr">
        <div className="seg">
          <button className={kind === 'design' ? 'on' : ''} onClick={() => setKind('design')}>Designs ({TEMPLATES.length})</button>
          <button className={kind === 'copy' ? 'on' : ''} onClick={() => setKind('copy')}>Copy frameworks ({COPY_TEMPLATES.length})</button>
        </div>
        {kind === 'design' && (
          <>
            <select style={{ width: 170 }} value={cat} onChange={(e) => setCat(e.target.value)}>
              <option>All</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input type="text" style={{ maxWidth: 240 }} placeholder="Search templates…" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="sp" />
            <p>Every one of them follows your theme. Change the theme, all {TEMPLATES.length} change.</p>
          </>
        )}
        {kind === 'copy' && <><div className="sp" /><p>Structures from people who sold things for a living. The words are yours to write.</p></>}
      </div>

      <div className="scroll">
        {kind === 'design' ? (
          <div className="gal">
            {shown.map((t) => (
              <div className="tcard" key={t.id}>
                <div className="thumb">
                  <iframe srcDoc={demo(render(hydrate(t.blocks), theme, t.plain))} title={t.name} scrolling="no" />
                </div>
                <div className="meta">
                  <div className="nm">{t.name}<span className="tag">{t.category}</span>{t.plain && <span className="tag info">plain</span>}</div>
                  <div className="bl">{t.blurb}</div>
                  <button className="btn pri xs block" style={{ marginTop: 10 }} onClick={() => onUse(t)}>Use this</button>
                </div>
              </div>
            ))}
            {!shown.length && <div className="empty">Nothing matches that.</div>}
          </div>
        ) : (
          <div style={{ padding: 16 }}>
            <div className="gal" style={{ padding: 0 }}>
              {COPY_TEMPLATES.map((t) => (
                <div className="tcard" key={t.id} style={{ padding: 14 }}>
                  <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: 'var(--acc2)' }}>{t.author}</div>
                  <div style={{ fontSize: 15.5, fontWeight: 700, letterSpacing: '-.01em', margin: '4px 0 2px' }}>{t.framework}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--dim)', marginBottom: 8 }}>{t.era}</div>
                  <div style={{ fontSize: 12, color: 'var(--mut)', lineHeight: 1.6, flex: 1 }}>{t.principle}</div>
                  <div style={{ fontSize: 11, color: 'var(--dim)', borderTop: '1px solid var(--line)', marginTop: 10, paddingTop: 8 }}>
                    <b style={{ color: 'var(--mut)' }}>Use when:</b> {t.useWhen}
                  </div>
                  <button className="btn xs block" style={{ marginTop: 10 }} onClick={() => onUseCopy(t)}>Open &amp; use →</button>
                </div>
              ))}
            </div>
            <div className="note" style={{ marginTop: 18 }}>
              <b style={{ color: 'var(--ink)' }}>House rules</b>
              <ul style={{ margin: '7px 0 0', paddingLeft: 17 }}>
                {COPY_RULES.map((r, i) => <li key={i} style={{ marginBottom: 3 }}>{r}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CopyModal({ t, onClose, onUse }: any) {
  const [idx, setIdx] = useState(0);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
        <header>
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: 'var(--acc2)' }}>{t.author} · {t.era}</div>
            <h2>{t.framework}</h2>
          </div>
          <div className="sp" /><button className="btn gh xs" onClick={onClose}>✕</button>
        </header>
        <div className="bd">
          <div className="note" style={{ marginBottom: 14 }}>{t.principle}</div>
          <label className="fl">Subject line — pick one</label>
          <div style={{ marginBottom: 14 }}>
            {t.subjects.map((s: string, i: number) => (
              <label key={i} style={{ display: 'flex', gap: 9, alignItems: 'center', border: '1px solid var(--line2)', borderRadius: 8, padding: '8px 11px', marginBottom: 6, cursor: 'pointer', background: idx === i ? 'var(--bg3)' : 'transparent' }}>
                <input type="radio" className="chk" checked={idx === i} onChange={() => setIdx(i)} />
                <span style={{ fontWeight: 600 }}>{s}</span>
              </label>
            ))}
          </div>
          <label className="fl">The structure</label>
          <div style={{ background: '#fff', color: '#0f172a', borderRadius: 9, padding: 20, fontSize: 14 }}
            dangerouslySetInnerHTML={{ __html: demo(t.body) }} />
        </div>
        <footer>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" onClick={() => onUse(idx)}>Load into builder</button>
        </footer>
      </div>
    </div>
  );
}

/* ── Contacts ────────────────────────────────────────────────────────── */
const CONF: Record<string, [string, string]> = {
  field: ['ok', 'on file'], high: ['ok', 'derived'], medium: ['warn', 'guessed'], none: ['bad', 'fallback'],
};

export function ContactsView({ contacts, lists, tags, activeList, setActiveList, activeTag, setActiveTag, selected, setSelected, onImport, onNewList, reload, onCompose }: any) {
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<any>(null);
  const [newTag, setNewTag] = useState('');
  const shown = contacts.filter((c: any) => !q || [c.email, c.first_name, c.company, c.city, c.trade, c.tags].filter(Boolean).join(' ').toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: number) => setSelected((s: Set<number>) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <>
      <div className="pane rail">
        <div className="phead"><h3>Lists</h3><div className="sp" /><button className="btn xs" onClick={onNewList}>+ New</button></div>
        <div className="scroll">
          <div className={`item${activeList === 'all' ? ' on' : ''}`} onClick={() => setActiveList('all')}>
            <div className="t">Everyone</div><div className="s">{contacts.length} loaded</div>
          </div>
          {lists.map((l: any) => (
            <div key={l.id} className={`item${String(activeList) === String(l.id) ? ' on' : ''}`} onClick={() => setActiveList(String(l.id))}>
              <div className="t">{l.name}<span className="tag">{l.count}</span></div>
              {l.description && <div className="s">{l.description}</div>}
            </div>
          ))}
          <div className="phead" style={{ borderTop: '1px solid var(--line)' }}><h3>Tags</h3></div>
          <div className="chips" style={{ padding: 10 }}>
            <span className={`tag tagc${!activeTag ? ' acc' : ''}`} onClick={() => setActiveTag('')}>all</span>
            {tags.map((t: any) => (
              <span key={t.name} className={`tag tagc${activeTag === t.name ? ' acc' : ''}`} onClick={() => setActiveTag(activeTag === t.name ? '' : t.name)}>{t.name} {t.count}</span>
            ))}
            {!tags.length && <span style={{ fontSize: 11.5, color: 'var(--dim)' }}>No tags yet. Select contacts and add one.</span>}
          </div>
        </div>
      </div>

      <div className="pane mid">
        <div className="hdr">
          <div style={{ flex: 1 }}><input type="text" placeholder="Search name, email, company, city, tag…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <button className="btn pri" onClick={onImport}>Import / paste emails</button>
        </div>
        <div className="hdr" style={{ padding: '7px 16px' }}>
          <button className="btn xs" onClick={() => setSelected(new Set(shown.map((c: any) => c.id)))}>Select all {shown.length}</button>
          <button className="btn xs" onClick={() => setSelected(new Set())}>Clear</button>
          {!!selected.size && (<>
            <span className="tag acc">{selected.size} selected</span>
            <input type="text" style={{ width: 130 }} placeholder="tag name" value={newTag} onChange={(e) => setNewTag(e.target.value)} />
            <button className="btn xs" disabled={!newTag.trim()} onClick={async () => { await api.post('/api/tags', { contactIds: [...selected], tag: newTag.trim() }); setNewTag(''); await reload(); }}>Add tag</button>
            <select style={{ width: 160 }} defaultValue="" onChange={async (e) => { if (!e.target.value) return; await api.post('/api/lists/members', { listId: Number(e.target.value), contactIds: [...selected] }); e.currentTarget.value = ''; await reload(); }}>
              <option value="">Add to list…</option>
              {lists.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <button className="btn xs dgr" onClick={async () => {
              if (!confirm(`Delete ${selected.size} contact(s)? This cannot be undone.`)) return;
              await api.del(`/api/contacts?ids=${[...selected].join(',')}`); setSelected(new Set()); await reload();
            }}>Delete</button>
            <button className="btn xs pri" onClick={onCompose}>Write to them →</button>
          </>)}
        </div>
        <div className="scroll">
          {!shown.length ? (
            <div className="empty">
              No contacts here yet.<br />Hit <b>Import / paste emails</b> — a CSV, an export, or a messy block of
              text with addresses in it. Outpost digs them out.
            </div>
          ) : (
            <table className="grid">
              <thead><tr><th style={{ width: 32 }} /><th>Email</th><th>Name</th><th>Company</th><th>City</th><th>Tags</th><th>Last sent</th><th>Status</th><th /></tr></thead>
              <tbody>
                {shown.map((c: any) => (
                  <tr key={c.id}>
                    <td><input type="checkbox" className="chk" checked={selected.has(c.id)} onChange={() => toggle(c.id)} /></td>
                    <td className="mono">{c.email}</td>
                    <td>{c._name ? <b>{c._name}</b> : <span style={{ color: 'var(--dim)' }}>—</span>}{' '}
                      <span className={`tag ${CONF[c._confidence]?.[0]}`} title={c._reason}>{CONF[c._confidence]?.[1]}</span></td>
                    <td>{c.company || <span style={{ color: 'var(--dim)' }}>—</span>}</td>
                    <td>{c.city || <span style={{ color: 'var(--dim)' }}>—</span>}</td>
                    <td><div className="chips">{String(c.tags || '').split(',').filter(Boolean).map((t: string) => <span key={t} className="tag">{t}</span>)}</div></td>
                    <td className="mono" style={{ color: 'var(--dim)' }}>{c.last_sent_at ? c.last_sent_at.slice(0, 10) : '—'}</td>
                    <td><span className={`tag ${c.status === 'active' ? 'ok' : 'bad'}`}>{c.status}</span></td>
                    <td><button className="btn xs gh" onClick={() => setEdit(c)}>edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {edit && (
        <div className="scrim" onClick={() => setEdit(null)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <header><h2>{edit.email}</h2><div className="sp" /><button className="btn gh xs" onClick={() => setEdit(null)}>✕</button></header>
            <div className="bd">
              <div className="r">{['first_name', 'last_name'].map((f) => (
                <div className="f" key={f}><label className="fl">{f.replace('_', ' ')}</label>
                  <input type="text" value={edit[f] || ''} onChange={(e) => setEdit({ ...edit, [f]: e.target.value })} /></div>))}</div>
              {['company', 'title', 'phone', 'city', 'trade', 'tags', 'notes'].map((f) => (
                <div className="f" key={f}><label className="fl">{f}</label>
                  <input type="text" value={edit[f] || ''} onChange={(e) => setEdit({ ...edit, [f]: e.target.value })}
                    placeholder={f === 'tags' ? 'comma,separated' : ''} /></div>))}
              <div className="f"><label className="fl">Status</label>
                <select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                  <option value="active">active</option><option value="unsubscribed">unsubscribed</option><option value="bounced">bounced</option>
                </select></div>
            </div>
            <footer>
              <button className="btn" onClick={() => setEdit(null)}>Cancel</button>
              <button className="btn pri" onClick={async () => { await api.post('/api/contacts', edit, 'PATCH'); setEdit(null); await reload(); }}>Save</button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}

/* ── Campaigns ───────────────────────────────────────────────────────── */
export function CampaignsView({ campaigns, history, onOpen, onNew, onDelete, onBrowse }: any) {
  const s = history.stats || {};
  const byStatus = (st: string) => campaigns.filter((c: any) => c.status === st).length;
  return (
    <div className="pane mid">
      <div className="hdr">
        <h2>Campaigns</h2><div className="sp" />
        <button className="btn" onClick={onBrowse}>Browse templates</button>
        <button className="btn pri" onClick={onNew}>New campaign</button>
      </div>
      <div className="scroll">
        <div className="tiles">
          <div className="tile"><div className="v">{s.sent || 0}</div><div className="l">emails sent</div></div>
          <div className="tile"><div className="v" style={{ color: (s.failed || 0) ? 'var(--bad)' : undefined }}>{s.failed || 0}</div><div className="l">failed</div></div>
          <div className="tile"><div className="v">{campaigns.length}</div><div className="l">campaigns</div></div>
          <div className="tile"><div className="v">{byStatus('scheduled')}</div><div className="l">scheduled</div></div>
        </div>
        {!campaigns.length ? (
          <div className="empty">
            No campaigns yet.<br />Start from a template, or build one from blocks.<br /><br />
            <button className="btn pri" onClick={onBrowse}>Browse the {TEMPLATES.length} templates</button>
          </div>
        ) : (
          <table className="grid">
            <thead><tr><th>Name</th><th>Subject</th><th>Status</th><th>Mode</th><th>Updated</th><th /></tr></thead>
            <tbody>
              {campaigns.map((c: any) => (
                <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => onOpen(c)}>
                  <td><b>{c.name}</b>{c.kind === 'template' && <span className="tag acc" style={{ marginLeft: 6 }}>my template</span>}</td>
                  <td style={{ color: 'var(--mut)' }}>{c.subject || <em style={{ color: 'var(--dim)' }}>no subject</em>}</td>
                  <td><span className={`tag ${c.status === 'sent' ? 'ok' : c.status === 'scheduled' ? 'info' : ''}`}>{c.status}</span></td>
                  <td><span className="tag">{c.send_mode}</span></td>
                  <td className="mono" style={{ color: 'var(--dim)' }}>{String(c.updated_at).slice(0, 16)}</td>
                  <td><button className="btn xs gh dgr" onClick={(e) => { e.stopPropagation(); if (confirm(`Delete "${c.name}"?`)) onDelete(c.id); }}>delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ── Reports ─────────────────────────────────────────────────────────── */
export function ReportsView({ history }: any) {
  const s = history.stats || {};
  const rate = s.total ? Math.round(((s.sent || 0) / s.total) * 100) : 0;
  return (
    <div className="pane mid">
      <div className="hdr"><h2>Send log</h2><div className="sp" />
        <span className="tag">{s.total || 0} attempts</span><span className="tag ok">{s.sent || 0} sent</span><span className="tag bad">{s.failed || 0} failed</span></div>
      <div className="scroll">
        <div className="tiles">
          <div className="tile"><div className="v">{s.sent || 0}</div><div className="l">delivered to the server</div></div>
          <div className="tile"><div className="v">{rate}%</div><div className="l">accept rate</div></div>
          <div className="tile"><div className="v" style={{ color: (s.failed || 0) ? 'var(--bad)' : undefined }}>{s.failed || 0}</div><div className="l">failures</div></div>
        </div>
        <div style={{ padding: '0 16px 12px' }}>
          <div className="note">
            These are handoffs to the mail server, not opens. Open tracking needs a pixel and a public URL —
            deliberately left out for now, because tracking pixels hurt cold-outreach deliverability more than
            the data helps.
          </div>
        </div>
        {!history.sends?.length ? <div className="empty">Nothing sent yet. That is the only number that matters.</div> : (
          <table className="grid">
            <thead><tr><th>When</th><th>Recipient</th><th>Subject</th><th>Mode</th><th>Status</th><th>Detail</th></tr></thead>
            <tbody>
              {history.sends.map((r: any) => (
                <tr key={r.id}>
                  <td className="mono" style={{ whiteSpace: 'nowrap' }}>{r.sent_at}</td>
                  <td className="mono">{r.recipient}</td>
                  <td>{r.subject}</td>
                  <td><span className="tag">{r.mode}</span></td>
                  <td><span className={`tag ${r.status === 'sent' ? 'ok' : 'bad'}`}>{r.status}</span></td>
                  <td style={{ color: 'var(--dim)', fontSize: 11.5 }}>{r.error || r.message_id || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function NewListModal({ onClose, onDone }: any) {
  const [name, setName] = useState(''); const [description, setDescription] = useState(''); const [err, setErr] = useState('');
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
        <header><h2>New list</h2><div className="sp" /><button className="btn gh xs" onClick={onClose}>✕</button></header>
        <div className="bd">
          <div className="f"><label className="fl">Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Columbia County HVAC — round 1" /></div>
          <div className="f"><label className="fl">What it is for</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="License-verified, called first, email second" /></div>
          {err && <div className="note bad">{err}</div>}
        </div>
        <footer>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={!name.trim()} onClick={async () => {
            const r = await api.post('/api/lists', { name, description }); r.error ? setErr(r.error) : onDone();
          }}>Create</button>
        </footer>
      </div>
    </div>
  );
}
