'use client';
import { useState } from 'react';
import { MERGE_TAGS } from '@/lib/personalize';

const api = {
  get: (u: string) => fetch(u, { cache: 'no-store' }).then((r) => r.json()),
  post: (u: string, b: any, m = 'POST') => fetch(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json()),
};

const CONF: Record<string, [string, string]> = {
  field: ['ok', 'on file'], high: ['ok', 'derived'], medium: ['warn', 'guessed'], none: ['bad', 'fallback'],
};

/* ── Audience + personalization + send ───────────────────────────────── */
export function SendPanel(p: any) {
  const {
    lists, tags, contacts, totalContacts, activeList, setActiveList, activeTag, setActiveTag,
    selected, setSelected, openPicker,
    personalizeOn, setPersonalizeOn, minConfidence, setMinConfidence, nameFallback, setNameFallback,
    sendMode, setSendMode, preview, ready, sending, log, prog, onSend, onSchedule, scheduledAt, setScheduledAt,
  } = p;

  const pv = preview?.items?.[p.pvIndex] || null;

  return (
    <>
      <div className="sect">
        <h4>Audience</h4>
        <div className="f">
          <select value={activeList} onChange={(e) => { setActiveList(e.target.value); setSelected(new Set()); }}>
            <option value="all">Everyone ({totalContacts})</option>
            {lists.map((l: any) => <option key={l.id} value={String(l.id)}>{l.name} ({l.count})</option>)}
          </select>
        </div>
        {!!tags.length && (
          <div className="chips" style={{ marginBottom: 9 }}>
            <span className={`tag tagc${!activeTag ? ' acc' : ''}`} onClick={() => setActiveTag('')}>all tags</span>
            {tags.map((t: any) => (
              <span key={t.name} className={`tag tagc${activeTag === t.name ? ' acc' : ''}`} onClick={() => setActiveTag(activeTag === t.name ? '' : t.name)}>
                {t.name} {t.count}
              </span>
            ))}
          </div>
        )}
        <div className="r">
          <button className="btn xs" onClick={() => setSelected(new Set(contacts.map((c: any) => c.id)))}>Select all {contacts.length}</button>
          <button className="btn xs" onClick={() => setSelected(new Set())}>Clear</button>
          <button className="btn xs" onClick={openPicker}>Pick…</button>
        </div>
        <div style={{ paddingTop: 9, fontSize: 12.5, color: 'var(--mut)' }}>
          <b style={{ color: selected.size ? 'var(--acc2)' : 'var(--dim)' }}>{selected.size}</b> selected
        </div>
      </div>

      <div className="sect">
        <h4>Personalize</h4>
        <label className="sw" style={{ color: 'var(--ink)', fontWeight: 600, marginBottom: 8 }}>
          <input type="checkbox" className="chk" checked={personalizeOn} onChange={(e) => setPersonalizeOn(e.target.checked)} />
          Use each person&apos;s real name
        </label>
        <div className="note" style={{ marginBottom: 10, fontSize: 11.5 }}>
          Name comes from the contact record. If it is blank, Outpost derives one from the email address —
          but only when it can do it honestly. <code>info@</code> never becomes &ldquo;Info&rdquo;.
        </div>
        <div className="r">
          <div className="f"><label className="fl">Trust level</label>
            <select value={minConfidence} onChange={(e) => setMinConfidence(e.target.value)}>
              <option value="field">Only names on file</option>
              <option value="high">+ first.last@</option>
              <option value="medium">+ single-name@</option>
            </select></div>
          <div className="f"><label className="fl">Fallback</label>
            <input type="text" value={nameFallback} onChange={(e) => setNameFallback(e.target.value)} /></div>
        </div>
        {preview?.summary && (
          <>
            <div className="kv"><span>Real names</span><b style={{ color: 'var(--ok)' }}>{preview.summary.realNames}</b></div>
            <div className="kv"><span>Derived / guessed</span><b style={{ color: 'var(--warn)' }}>{preview.summary.derived}</b></div>
            <div className="kv"><span>Falling back to &ldquo;{nameFallback}&rdquo;</span><b style={{ color: 'var(--dim)' }}>{preview.summary.fallback}</b></div>
          </>
        )}
        {pv && (
          <div style={{ paddingTop: 9, fontSize: 12 }}>
            <span style={{ color: 'var(--dim)' }}>Previewing </span><b>{pv.email}</b>{' '}
            <span className={`tag ${CONF[pv.confidence]?.[0]}`}>{CONF[pv.confidence]?.[1]}</span>
            <div style={{ color: 'var(--dim)', paddingTop: 3 }}>{pv.reason}</div>
          </div>
        )}
        <div className="chips" style={{ paddingTop: 10 }}>
          {MERGE_TAGS.slice(0, 8).map((t) => (
            <span key={t.tag} className="pill" title={t.note} onClick={() => navigator.clipboard?.writeText(t.tag)}>{t.tag}</span>
          ))}
        </div>
        <div style={{ fontSize: 10.5, color: 'var(--dim)', paddingTop: 5 }}>Click a tag to copy it.</div>
      </div>

      <div className="sect">
        <h4>Delivery</h4>
        <div className="seg full" style={{ marginBottom: 9 }}>
          <button className={sendMode === 'individual' ? 'on' : ''} onClick={() => setSendMode('individual')}>Separate emails</button>
          <button className={sendMode === 'group' ? 'on' : ''} onClick={() => setSendMode('group')}>One group email</button>
        </div>
        <div className={`note${sendMode === 'group' ? ' warn' : ''}`} style={{ marginBottom: 10, fontSize: 11.5 }}>
          {sendMode === 'individual'
            ? 'One email per person, each with their own name, throttled so your domain stays clean. This is what you want for outreach.'
            : 'A single email, everyone on BCC. No per-person names — merge tags fall back. Fine for an announcement, poison for cold outreach.'}
        </div>

        {pv?.unresolved?.length > 0 && (
          <div className="note bad" style={{ marginBottom: 10 }}>Unresolved tags will ship empty: {pv.unresolved.join(' ')}</div>
        )}
        {!ready && <div className="note warn" style={{ marginBottom: 10 }}>No mail provider yet. Dry run works; real sending needs Settings.</div>}

        <div className="r" style={{ marginBottom: 9 }}>
          <button className="btn" disabled={sending || !selected.size} onClick={() => onSend(true)}>Dry run</button>
          <button className="btn pri" disabled={sending || !selected.size || !ready} onClick={() => onSend(false)}>
            {sending ? 'Sending…' : `Send to ${selected.size || 0}`}
          </button>
        </div>
        <div className="r">
          <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
          <button className="btn" disabled={!scheduledAt || !selected.size} onClick={onSchedule}>Schedule</button>
        </div>
        <div style={{ fontSize: 10.5, color: 'var(--dim)', paddingTop: 5 }}>
          Scheduled sends fire while Outpost is running. Keep it open, or run it on a box that stays up.
        </div>

        {(sending || log.length > 0) && (
          <div style={{ paddingTop: 11 }}>
            <div className="bar" style={{ marginBottom: 7 }}><i style={{ width: `${prog.total ? (prog.i / prog.total) * 100 : 0}%` }} /></div>
            <div className="log">{log.map((l: string, i: number) => <div key={i}>{l}</div>)}</div>
          </div>
        )}
      </div>
    </>
  );
}

/* ── Settings ────────────────────────────────────────────────────────── */
export function SettingsModal({ settings, onClose, onSaved }: any) {
  const [v, setV] = useState<any>(settings.values || {});
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState<any>(null);
  const provider = (v.MAIL_PROVIDER || 'smtp').toLowerCase();
  const F = (k: string, label: string, hint = '', type = 'text') => (
    <div className="f" key={k}>
      <label className="fl">{label}</label>
      <input type={type} value={v[k] ?? ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
      {hint && <div style={{ fontSize: 11, color: 'var(--dim)', paddingTop: 4 }}>{hint}</div>}
    </div>
  );
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header><h2>Settings</h2><div className="sp" />
          <span className={`tag ${settings.status?.ready ? 'ok' : 'bad'}`}>{settings.status?.ready ? 'ready' : 'not configured'}</span>
          <button className="btn gh xs" onClick={onClose}>✕</button>
        </header>
        <div className="bd">
          <div className="f">
            <label className="fl">Provider</label>
            <select value={provider} onChange={(e) => setV({ ...v, MAIL_PROVIDER: e.target.value })}>
              <option value="smtp">Your own mailbox (SMTP / Gmail app password)</option>
              <option value="resend">Resend API</option>
            </select>
            <div style={{ fontSize: 11, color: 'var(--dim)', paddingTop: 5 }}>
              Cold outreach from your real mailbox lands better and reads human. Move to Resend when you outgrow
              Gmail&apos;s ~500/day or want click tracking.
            </div>
          </div>
          <div className="r">{F('MAIL_FROM_NAME', 'From name')}{F('MAIL_FROM_EMAIL', 'From email')}</div>
          {F('MAIL_REPLY_TO', 'Reply-to', 'Blank uses the from address')}
          {provider === 'smtp' ? (<>
            <div className="r">{F('SMTP_HOST', 'SMTP host', 'Gmail: smtp.gmail.com')}{F('SMTP_PORT', 'Port', '465 for SSL')}</div>
            {F('SMTP_USER', 'SMTP user', 'Usually your full email address')}
            {F('SMTP_PASS', 'SMTP password', 'Gmail wants an App Password, not your login. Google Account → Security → 2-Step → App passwords.', 'password')}
          </>) : F('RESEND_API_KEY', 'Resend API key', 'Starts with re_ · sending domain must be verified', 'password')}
          <div className="r">
            {F('SEND_DELAY_MS', 'Delay between sends (ms)', '2000–5000 on a warm domain, 8000+ on a cold one')}
            {F('MAX_RECIPIENTS_PER_CAMPAIGN', 'Max per campaign', 'Fat-finger guard')}
          </div>
          {F('UNSUBSCRIBE_URL', 'Unsubscribe link', 'A page URL, or mailto:you@domain.com?subject=unsubscribe')}
          <div className="f">
            <label className="fl">Signature HTML (appended to every send)</label>
            <textarea className="mono" rows={4} value={v.SIGNATURE_HTML ?? ''} onChange={(e) => setV({ ...v, SIGNATURE_HTML: e.target.value })}
              placeholder={'<p>— Dominic Caldwell<br>Dominic Caldwell Digital<br>St Helens, OR</p>'} />
          </div>
          {test && <div className={`note ${test.ok ? 'ok' : 'bad'}`}>{test.ok ? '✓ Connection verified — you can send.' : `✖ ${test.error}`}</div>}
          {!settings.status?.ready && !!settings.status?.missing?.length && (
            <div className="note warn" style={{ marginTop: 9 }}>Still missing: {settings.status.missing.join(', ')}</div>
          )}
        </div>
        <footer>
          <button className="btn" disabled={busy} onClick={async () => { setBusy(true); await api.post('/api/settings', v); setTest(await api.post('/api/settings', {}, 'PUT')); setBusy(false); await onSaved(); }}>
            {busy ? 'Testing…' : 'Save & test connection'}
          </button>
          <button className="btn pri" onClick={async () => { await api.post('/api/settings', v); await onSaved(); onClose(); }}>Save</button>
        </footer>
      </div>
    </div>
  );
}

/* ── Import ──────────────────────────────────────────────────────────── */
export function ImportModal({ lists, onClose, onDone }: any) {
  const [text, setText] = useState('');
  const [listId, setListId] = useState('');
  const [derive, setDerive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<any>(null);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header><h2>Bring in emails</h2><div className="sp" /><button className="btn gh xs" onClick={onClose}>✕</button></header>
        <div className="bd">
          <div className="note" style={{ marginBottom: 13 }}>
            Paste anything — a CSV with headers, an export from another tool, or a raw blob of text with
            addresses buried in it. Outpost pulls out the emails and whatever names and companies sit beside them,
            and merges duplicates instead of piling them up.
          </div>
          <div className="f">
            <label className="fl">Paste here</label>
            <textarea className="mono" rows={11} value={text} onChange={(e) => setText(e.target.value)} placeholder={`email,first_name,company,city,trade
mike.johnson@robinsonplumbing.com,Mike,Robinson Plumbing,Gresham,plumbing
info@legacyelectric.com,,Legacy Electric,Hillsboro,electrical

— or just —

Mike Johnson <mike@acme.com>, Acme Plumbing, Gresham
dispatch@brazosair.com`} />
          </div>
          <div className="r">
            <div className="f"><label className="fl">Add to list</label>
              <select value={listId} onChange={(e) => setListId(e.target.value)}>
                <option value="">No list — just the book</option>
                {lists.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select></div>
            <div className="f"><label className="fl">Derive names</label>
              <label className="sw" style={{ paddingTop: 7 }}>
                <input type="checkbox" className="chk" checked={derive} onChange={(e) => setDerive(e.target.checked)} />
                from first.last@ addresses</label></div>
          </div>
          {res && <div className="note ok">Found {res.found} · saved {res.saved}</div>}
        </div>
        <footer>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={busy || !text.trim()} onClick={async () => {
            setBusy(true);
            const r = await api.post('/api/contacts/import', { text, listId: listId || null, deriveNames: derive });
            setRes(r); setBusy(false); if (r.ok) onDone();
          }}>{busy ? 'Importing…' : 'Import'}</button>
        </footer>
      </div>
    </div>
  );
}

/* ── Recipient picker ────────────────────────────────────────────────── */
export function PickerModal({ contacts, selected, setSelected, onClose }: any) {
  const [q, setQ] = useState('');
  const shown = contacts.filter((c: any) => !q || [c.email, c._name, c.company, c.tags].filter(Boolean).join(' ').toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: number) => setSelected((s: Set<number>) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header><h2>Pick recipients</h2><div className="sp" /><span className="tag acc">{selected.size} selected</span><button className="btn gh xs" onClick={onClose}>✕</button></header>
        <div className="bd">
          <input type="text" placeholder="Filter…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 11 }} />
          <div style={{ maxHeight: '52vh', overflowY: 'auto', border: '1px solid var(--line2)', borderRadius: 8 }}>
            {shown.map((c: any) => (
              <label key={c.id} className="item" style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
                <input type="checkbox" className="chk" checked={selected.has(c.id)} onChange={() => toggle(c.id)} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="t">{c._name || c.email}{c.company && <span className="tag">{c.company}</span>}</div>
                  <div className="s">{c.email}</div>
                </div>
                <span className={`tag ${CONF[c._confidence]?.[0]}`}>{CONF[c._confidence]?.[1]}</span>
              </label>
            ))}
          </div>
        </div>
        <footer>
          <button className="btn" onClick={() => setSelected(new Set(shown.map((c: any) => c.id)))}>Select all shown</button>
          <button className="btn pri" onClick={onClose}>Done</button>
        </footer>
      </div>
    </div>
  );
}
