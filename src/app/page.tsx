'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Contact = any; type ListRow = any; type Draft = any;

const api = {
  async get(u: string) { const r = await fetch(u, { cache: 'no-store' }); return r.json(); },
  async post(u: string, b: any, m = 'POST') {
    const r = await fetch(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    return r.json();
  },
  async del(u: string) { const r = await fetch(u, { method: 'DELETE' }); return r.json(); },
};

const CONF_LABEL: Record<string, [string, string]> = {
  field: ['ok', 'on file'],
  high: ['ok', 'derived'],
  medium: ['warn', 'guessed'],
  none: ['bad', 'fallback'],
};

export default function Page() {
  const [tab, setTab] = useState<'compose' | 'templates' | 'contacts' | 'history'>('compose');
  const [tpl, setTpl] = useState<any>({ design: [], copy: [], rules: [], tags: [] });
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [lists, setLists] = useState<ListRow[]>([]);
  const [totalContacts, setTotalContacts] = useState(0);
  const [history, setHistory] = useState<any>({ sends: [], stats: {} });
  const [settings, setSettings] = useState<any>({ values: {}, status: { ready: false, missing: [], provider: '' } });

  // composer
  const [draftId, setDraftId] = useState<number | null>(null);
  const [name, setName] = useState('Untitled campaign');
  const [subject, setSubject] = useState('');
  const [preheader, setPreheader] = useState('');
  const [html, setHtml] = useState('');
  const [mode, setMode] = useState<'visual' | 'html'>('visual');

  // recipients + personalization
  const [activeList, setActiveList] = useState<string>('all');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [nameFallback, setNameFallback] = useState('there');
  const [minConfidence, setMinConfidence] = useState<'field' | 'high' | 'medium'>('medium');
  const [personalizeOn, setPersonalizeOn] = useState(true);
  const [sendMode, setSendMode] = useState<'individual' | 'group'>('individual');

  // preview
  const [preview, setPreview] = useState<any>(null);
  const [pvIndex, setPvIndex] = useState(0);

  // send
  const [sending, setSending] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [prog, setProg] = useState({ i: 0, total: 0, sent: 0, failed: 0 });

  // modals
  const [modal, setModal] = useState<null | 'import' | 'settings' | 'recipients' | 'newlist' | 'copydetail' | 'save'>(null);
  const [copyDetail, setCopyDetail] = useState<any>(null);
  const [toast, setToast] = useState('');

  const editorRef = useRef<HTMLDivElement>(null);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const loadAll = useCallback(async () => {
    const [t, d, l, s] = await Promise.all([
      api.get('/api/templates'), api.get('/api/drafts'), api.get('/api/lists'), api.get('/api/settings'),
    ]);
    setTpl(t); setDrafts(d.drafts || []); setLists(l.lists || []); setTotalContacts(l.total || 0); setSettings(s);
  }, []);

  const loadContacts = useCallback(async (listId = activeList) => {
    const r = await api.get(`/api/contacts?list=${listId}`);
    setContacts(r.contacts || []);
  }, [activeList]);

  useEffect(() => { loadAll(); loadContacts('all'); }, []); // eslint-disable-line
  useEffect(() => { loadContacts(activeList); }, [activeList]); // eslint-disable-line
  useEffect(() => { if (tab === 'history') api.get('/api/history').then(setHistory); }, [tab]);

  // keep contenteditable in sync only when switching source
  useEffect(() => {
    if (mode === 'visual' && editorRef.current && editorRef.current.innerHTML !== html) {
      editorRef.current.innerHTML = html;
    }
  }, [html, mode]);

  const selectedList = useMemo(() => contacts.filter((c) => selected.has(c.id)), [contacts, selected]);

  const refreshPreview = useCallback(async () => {
    const ids = selectedList.slice(0, 40).map((c) => c.id);
    const r = await api.post('/api/preview', {
      subject, html, preheader,
      contactIds: personalizeOn ? ids : [],
      nameFallback, minConfidence,
    });
    setPreview(r);
    setPvIndex((i) => Math.min(i, Math.max(0, (r.items?.length || 1) - 1)));
  }, [subject, html, preheader, selectedList, nameFallback, minConfidence, personalizeOn]);

  useEffect(() => {
    const t = setTimeout(() => { refreshPreview(); }, 350);
    return () => clearTimeout(t);
  }, [refreshPreview]);

  function applyDesign(t: any) {
    setHtml(t.html); setSubject(t.subject || subject); setPreheader(t.preheader || '');
    setName(t.name); setDraftId(null); setTab('compose');
    flash(`Loaded "${t.name}"`);
  }
  function applyCopy(t: any, subjectIdx = 0) {
    setHtml(t.body); setSubject(t.subjects[subjectIdx] || '');
    setName(`${t.author} — ${t.framework}`); setDraftId(null); setTab('compose'); setModal(null);
    flash(`Loaded ${t.author}'s ${t.framework}`);
  }

  async function saveDraft(kind: 'draft' | 'saved_template' = 'draft') {
    const r = await api.post('/api/drafts', { id: draftId, name, subject, preheader, html, kind });
    setDraftId(Number(r.id));
    const d = await api.get('/api/drafts'); setDrafts(d.drafts || []);
    flash(kind === 'saved_template' ? 'Saved to your template library' : 'Draft saved');
  }

  function insertTag(tag: string) {
    if (mode === 'html') { setHtml((h) => h + tag); return; }
    const el = editorRef.current; if (!el) return;
    el.focus();
    document.execCommand('insertText', false, tag);
    setHtml(el.innerHTML);
  }

  async function doSend(dryRun: boolean) {
    if (!selected.size) { flash('Pick recipients first'); return; }
    setSending(true); setLog([]); setProg({ i: 0, total: selected.size, sent: 0, failed: 0 });
    const res = await fetch('/api/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name, subject, preheader, html, mode: sendMode, dryRun,
        contactIds: [...selected], nameFallback, minConfidence,
      }),
    });
    const reader = res.body!.getReader(); const dec = new TextDecoder(); let buf = '';
    let sent = 0, failed = 0;
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop() || '';
      for (const line of lines) {
        if (!line.trim()) continue;
        const e = JSON.parse(line);
        if (e.type === 'error') setLog((L) => [...L, `✖ ${e.message}`]);
        else if (e.type === 'note') setLog((L) => [...L, `• ${e.message}`]);
        else if (e.type === 'start') setLog((L) => [...L, `▸ ${e.dryRun ? 'DRY RUN' : 'SENDING'} · ${e.total} recipient(s) · ${e.mode} · from ${e.from}`]);
        else if (e.type === 'progress') {
          if (e.status === 'failed') failed++; else sent++;
          setProg({ i: e.i, total: e.total, sent, failed });
          const mark = e.status === 'failed' ? '✖' : e.status === 'dry-run' ? '◦' : '✓';
          setLog((L) => [...L, `${mark} ${e.recipient}${e.name ? ` → "${e.name}"` : ''}${e.error ? ` — ${e.error}` : ''}`]);
        } else if (e.type === 'done') {
          setLog((L) => [...L, `▪ finished · ${e.sent} sent · ${e.failed} failed`]);
        }
      }
    }
    setSending(false);
    if (!dryRun) api.get('/api/history').then(setHistory);
  }

  const ready = settings?.status?.ready;
  const pv = preview?.items?.[pvIndex];

  return (
    <div className="app">
      <div className="topbar">
        <div className="logo"><span className="dot" />Inkwell<small>outbound desk</small></div>
        <nav className="nav">
          {(['compose', 'templates', 'contacts', 'history'] as const).map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)}
              {t === 'contacts' && totalContacts ? ` (${totalContacts})` : ''}
            </button>
          ))}
        </nav>
        <div className="spacer" />
        {!!selected.size && <span className="tag acc">{selected.size} selected</span>}
        <div className={`status${ready ? ' ready' : ''}`} title={ready ? 'Provider configured' : 'Missing: ' + (settings.status?.missing || []).join(', ')}>
          <span className="led" />{ready ? `${settings.status.provider} ready` : 'not configured'}
        </div>
        <button className="btn sm" onClick={() => setModal('settings')}>Settings</button>
      </div>

      <div className="main">
        {tab === 'compose' && (
          <>
            {/* ── RAIL ── */}
            <div className="pane rail">
              <div className="pane-head">
                <h3>Drafts & saved</h3><div className="spacer" />
                <button className="btn sm" onClick={() => { setDraftId(null); setName('Untitled campaign'); setSubject(''); setPreheader(''); setHtml(''); }}>New</button>
              </div>
              <div className="scroll">
                {!drafts.length && <div className="empty">Nothing saved yet.<br />Load a template, write it, hit Save.</div>}
                {drafts.map((d) => (
                  <div key={d.id} className={`item${draftId === d.id ? ' on' : ''}`} onClick={() => {
                    setDraftId(d.id); setName(d.name); setSubject(d.subject); setPreheader(d.preheader); setHtml(d.html);
                  }}>
                    <div className="t">
                      {d.name}
                      {d.kind === 'saved_template' && <span className="tag acc">template</span>}
                    </div>
                    <div className="s">{d.subject || <em>no subject</em>}</div>
                    <div className="s" style={{ display: 'flex', gap: 8, marginTop: 5 }}>
                      <button className="btn sm ghost danger" onClick={async (e) => {
                        e.stopPropagation(); await api.del(`/api/drafts?id=${d.id}`);
                        const r = await api.get('/api/drafts'); setDrafts(r.drafts); if (draftId === d.id) setDraftId(null);
                      }}>delete</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pane-head" style={{ borderTop: '1px solid var(--line)', borderBottom: 0 }}>
                <h3>Quick start</h3>
              </div>
              <div style={{ padding: '0 10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button className="btn sm" onClick={() => setTab('templates')}>Browse all templates →</button>
                {tpl.design.slice(0, 3).map((t: any) => (
                  <button key={t.id} className="btn sm ghost" style={{ textAlign: 'left' }} onClick={() => applyDesign(t)}>↳ {t.name}</button>
                ))}
              </div>
            </div>

            {/* ── EDITOR ── */}
            <div className="pane mid">
              <div className="editor-head">
                <div className="field" style={{ marginBottom: 10 }}>
                  <label className="fl">Campaign name (internal)</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="field" style={{ marginBottom: 10 }}>
                  <label className="fl">Subject line</label>
                  <div className="subject-row">
                    <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Quick question about {{company}}" />
                    <span className="tag" title="Keep it under ~45 characters for mobile">{subject.length}</span>
                  </div>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="fl">Preheader — the grey line next to the subject</label>
                  <input type="text" value={preheader} onChange={(e) => setPreheader(e.target.value)} placeholder="One question, then I'll leave you alone." />
                </div>
              </div>

              <div className="modebar">
                <div className="seg">
                  <button className={mode === 'visual' ? 'on' : ''} onClick={() => setMode('visual')}>Visual</button>
                  <button className={mode === 'html' ? 'on' : ''} onClick={() => setMode('html')}>HTML</button>
                </div>
                {mode === 'visual' && (
                  <>
                    {[['bold', 'B'], ['italic', 'I'], ['insertUnorderedList', '• list'], ['createLink', 'link']].map(([cmd, lbl]) => (
                      <button key={cmd} className="btn sm ghost" onMouseDown={(e) => e.preventDefault()} onClick={() => {
                        if (cmd === 'createLink') { const u = prompt('Link URL'); if (u) document.execCommand('createLink', false, u); }
                        else document.execCommand(cmd as string);
                        if (editorRef.current) setHtml(editorRef.current.innerHTML);
                      }}>{lbl}</button>
                    ))}
                  </>
                )}
                <div className="spacer" />
                <button className="btn sm" onClick={() => saveDraft('draft')}>Save draft</button>
                <button className="btn sm" onClick={() => saveDraft('saved_template')}>Save as template</button>
              </div>

              <div className="chips">
                <span style={{ fontSize: 11, color: 'var(--dim)', alignSelf: 'center', paddingRight: 4 }}>INSERT:</span>
                {tpl.tags.map((t: any) => (
                  <span key={t.tag} className="pill-tag" title={t.note} onClick={() => insertTag(t.tag)}>{t.tag}</span>
                ))}
              </div>

              {mode === 'visual' ? (
                <div className="wysiwyg scroll">
                  <div ref={editorRef} contentEditable suppressContentEditableWarning
                    onInput={(e) => setHtml((e.target as HTMLDivElement).innerHTML)} />
                </div>
              ) : (
                <div className="codearea">
                  <textarea value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false}
                    placeholder="<div>Your HTML…</div>" />
                </div>
              )}
            </div>

            {/* ── RIGHT: recipients, personalization, send ── */}
            <div className="pane right">
              <div className="scroll" style={{ padding: 14 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--dim)' }}>Recipients</h3>
                <div className="field">
                  <select value={activeList} onChange={(e) => { setActiveList(e.target.value); setSelected(new Set()); }}>
                    <option value="all">Everyone ({totalContacts})</option>
                    {lists.map((l) => <option key={l.id} value={l.id}>{l.name} ({l.count})</option>)}
                  </select>
                </div>
                <div className="row" style={{ marginBottom: 12 }}>
                  <button className="btn sm" onClick={() => setSelected(new Set(contacts.map((c) => c.id)))}>Select all {contacts.length}</button>
                  <button className="btn sm" onClick={() => setSelected(new Set())}>Clear</button>
                  <button className="btn sm" onClick={() => setModal('recipients')}>Pick…</button>
                </div>

                <h3 style={{ margin: '18px 0 10px', fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--dim)' }}>Personalize</h3>
                <div className="note" style={{ marginBottom: 10 }}>
                  <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer', color: 'var(--ink)', fontWeight: 600 }}>
                    <input type="checkbox" className="chk" checked={personalizeOn} onChange={(e) => setPersonalizeOn(e.target.checked)} />
                    Use each person&apos;s real name
                  </label>
                  <div style={{ paddingTop: 7 }}>
                    Pulls the name from the contact record. If it&apos;s blank, Inkwell derives it from the
                    email address — but only when it can do it honestly. <code>info@</code> never becomes &quot;Info&quot;.
                  </div>
                </div>
                <div className="row">
                  <div className="field">
                    <label className="fl">Trust level</label>
                    <select value={minConfidence} onChange={(e) => setMinConfidence(e.target.value as any)}>
                      <option value="field">Only names on file</option>
                      <option value="high">+ first.last emails</option>
                      <option value="medium">+ single-name emails</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="fl">Fallback word</label>
                    <input type="text" value={nameFallback} onChange={(e) => setNameFallback(e.target.value)} />
                  </div>
                </div>

                {preview?.summary && (
                  <div style={{ marginBottom: 14 }}>
                    <div className="kv"><span>Real names</span><span style={{ color: 'var(--ok)' }}>{preview.summary.realNames}</span></div>
                    <div className="kv"><span>Derived / guessed</span><span style={{ color: 'var(--warn)' }}>{preview.summary.derived}</span></div>
                    <div className="kv"><span>Falling back to &quot;{nameFallback}&quot;</span><span style={{ color: 'var(--dim)' }}>{preview.summary.fallback}</span></div>
                  </div>
                )}

                <h3 style={{ margin: '18px 0 10px', fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--dim)' }}>Delivery</h3>
                <div className="seg" style={{ width: '100%', marginBottom: 10 }}>
                  <button style={{ flex: 1 }} className={sendMode === 'individual' ? 'on' : ''} onClick={() => setSendMode('individual')}>Separate emails</button>
                  <button style={{ flex: 1 }} className={sendMode === 'group' ? 'on' : ''} onClick={() => setSendMode('group')}>One group email</button>
                </div>
                <div className={`note${sendMode === 'group' ? ' warn' : ''}`} style={{ marginBottom: 12 }}>
                  {sendMode === 'individual'
                    ? 'One email per person, each with their own name. Throttled so your domain stays clean. This is what you want for outreach.'
                    : 'A single email with everyone on BCC. No per-person names — merge tags fall back. Fine for an announcement, poison for cold outreach.'}
                </div>

                {pv?.unresolved?.length > 0 && (
                  <div className="note bad" style={{ marginBottom: 12 }}>
                    Unresolved tags will ship as empty: {pv.unresolved.join(' ')}
                  </div>
                )}
                {!ready && (
                  <div className="note warn" style={{ marginBottom: 12 }}>
                    No mail provider yet. Dry run works; real sending needs Settings.
                  </div>
                )}

                <div className="row" style={{ marginBottom: 12 }}>
                  <button className="btn" disabled={sending || !selected.size} onClick={() => doSend(true)}>Dry run</button>
                  <button className="btn pri" disabled={sending || !selected.size || !ready}
                    onClick={() => { if (confirm(`Send "${subject}" to ${selected.size} recipient(s) as ${sendMode === 'group' ? 'ONE group email' : 'separate personalized emails'}?`)) doSend(false); }}>
                    {sending ? 'Sending…' : `Send to ${selected.size || 0}`}
                  </button>
                </div>

                {(sending || log.length > 0) && (
                  <>
                    <div className="bar" style={{ marginBottom: 8 }}><i style={{ width: `${prog.total ? (prog.i / prog.total) * 100 : 0}%` }} /></div>
                    <div className="log">{log.map((l, i) => <div key={i}>{l}</div>)}</div>
                  </>
                )}
              </div>

              <div className="pane-head" style={{ borderTop: '1px solid var(--line)' }}>
                <h3>Preview</h3><div className="spacer" />
                {preview?.items?.length > 1 && (
                  <>
                    <button className="btn sm ghost" onClick={() => setPvIndex((i) => Math.max(0, i - 1))}>←</button>
                    <span className="tag">{pvIndex + 1}/{preview.items.length}</span>
                    <button className="btn sm ghost" onClick={() => setPvIndex((i) => Math.min(preview.items.length - 1, i + 1))}>→</button>
                  </>
                )}
              </div>
              {pv && (
                <div className="pv-meta">
                  <div><span className="lbl">To</span><b>{pv.email}</b></div>
                  <div><span className="lbl">Subject</span>{pv.subject || <em style={{ color: 'var(--dim)' }}>empty</em>}</div>
                  <div style={{ paddingTop: 4 }}>
                    <span className="lbl">Name</span>
                    {pv.nameUsed ? <b style={{ color: 'var(--ok)' }}>{pv.nameUsed}</b> : <span style={{ color: 'var(--dim)' }}>{nameFallback}</span>}
                    {' '}<span className={`tag ${CONF_LABEL[pv.confidence]?.[0]}`}>{CONF_LABEL[pv.confidence]?.[1]}</span>
                    <span style={{ color: 'var(--dim)' }}> — {pv.reason}</span>
                  </div>
                </div>
              )}
              <iframe className="pv-frame" style={{ minHeight: 320 }} srcDoc={pv?.html || '<body style="font:14px -apple-system,sans-serif;color:#94a3b8;padding:24px">Nothing to preview yet.</body>'} />
            </div>
          </>
        )}

        {tab === 'templates' && <TemplatesView tpl={tpl} onDesign={applyDesign} onCopy={(t: any) => { setCopyDetail(t); setModal('copydetail'); }} />}

        {tab === 'contacts' && (
          <ContactsView
            contacts={contacts} lists={lists} activeList={activeList} setActiveList={setActiveList}
            selected={selected} setSelected={setSelected}
            onImport={() => setModal('import')} onNewList={() => setModal('newlist')}
            reload={async () => { await loadContacts(); const l = await api.get('/api/lists'); setLists(l.lists); setTotalContacts(l.total); }}
            onCompose={() => setTab('compose')}
          />
        )}

        {tab === 'history' && <HistoryView history={history} />}
      </div>

      {/* ── MODALS ── */}
      {modal === 'import' && <ImportModal lists={lists} onClose={() => setModal(null)} onDone={async () => {
        setModal(null); await loadContacts(); const l = await api.get('/api/lists'); setLists(l.lists); setTotalContacts(l.total); flash('Contacts imported');
      }} />}
      {modal === 'settings' && <SettingsModal settings={settings} onClose={() => setModal(null)} onSaved={async () => { setSettings(await api.get('/api/settings')); flash('Settings saved'); }} />}
      {modal === 'newlist' && <NewListModal onClose={() => setModal(null)} onDone={async () => { setModal(null); const l = await api.get('/api/lists'); setLists(l.lists); flash('List created'); }} />}
      {modal === 'recipients' && (
        <RecipientModal contacts={contacts} selected={selected} setSelected={setSelected} onClose={() => setModal(null)} />
      )}
      {modal === 'copydetail' && copyDetail && (
        <CopyDetailModal t={copyDetail} onClose={() => setModal(null)} onUse={(i: number) => applyCopy(copyDetail, i)} />
      )}

      {toast && (
        <div style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: 'var(--bg3)', border: '1px solid var(--line2)', padding: '10px 18px', borderRadius: 10, zIndex: 80, fontWeight: 600, boxShadow: '0 10px 30px rgba(0,0,0,.5)' }}>{toast}</div>
      )}
    </div>
  );
}

/* ───────────────────────────── Templates ───────────────────────────── */
const SAMPLE: Record<string, string> = {
  greeting: 'Hi Mike,', first_name: 'Mike', last_name: 'Johnson', full_name: 'Mike Johnson',
  company: 'Robinson Plumbing', city: 'Gresham', trade: 'plumbing', title: 'Owner',
  email: 'mike@robinsonplumbing.com', phone: '(503) 555-0142',
  sender_name: 'Dominic Caldwell', sender_email: 'dominic@dominiccaldwell.com', unsubscribe_url: '#',
};
/** Thumbnails show the email as the reader sees it, not as the source reads. */
const demo = (h: string) =>
  h.replace(/\{\{\s*([a-z_]+)\s*(?:\|\s*([^}]*?))?\s*\}\}/gi,
    (_m, k: string, fb?: string) => SAMPLE[k.toLowerCase()] || (fb ?? '').trim());

function TemplatesView({ tpl, onDesign, onCopy }: any) {
  const [kind, setKind] = useState<'design' | 'copy'>('design');
  return (
    <div className="pane mid">
      <div className="hdr-strip">
        <div className="seg">
          <button className={kind === 'design' ? 'on' : ''} onClick={() => setKind('design')}>Designs ({tpl.design.length})</button>
          <button className={kind === 'copy' ? 'on' : ''} onClick={() => setKind('copy')}>Proven copy ({tpl.copy.length})</button>
        </div>
        <div>
          <h2>{kind === 'design' ? 'Email designs' : 'Copy frameworks from the greats'}</h2>
          <p>{kind === 'design'
            ? 'Table-based and Outlook-safe. Plain Letter outperforms all of them for cold outreach.'
            : 'Structures, not swipe copy. The psychology is the asset — the words are yours to write.'}</p>
        </div>
      </div>
      <div className="scroll" style={{ padding: 18 }}>
        {kind === 'design' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
            {tpl.design.map((t: any) => (
              <div key={t.id} style={{ border: '1px solid var(--line2)', borderRadius: 12, overflow: 'hidden', background: 'var(--bg2)' }}>
                <iframe srcDoc={demo(t.html)} style={{ width: '100%', height: 230, border: 0, background: '#fff' }} />
                <div style={{ padding: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                    <b style={{ fontSize: 14.5 }}>{t.name}</b><span className="tag">{t.category}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--mut)', lineHeight: 1.6, minHeight: 56 }}>{t.blurb}</div>
                  <button className="btn pri sm" style={{ width: '100%', marginTop: 10 }} onClick={() => onDesign(t)}>Use this</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(330px,1fr))', gap: 14, marginBottom: 26 }}>
              {tpl.copy.map((t: any) => (
                <div key={t.id} style={{ border: '1px solid var(--line2)', borderRadius: 12, background: 'var(--bg2)', padding: 15, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: 'var(--acc2)' }}>{t.author}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-.01em', margin: '4px 0 2px' }}>{t.framework}</div>
                  <div style={{ fontSize: 11, color: 'var(--dim)', marginBottom: 9 }}>{t.era}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--mut)', lineHeight: 1.65, flex: 1 }}>{t.principle}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--dim)', borderTop: '1px solid var(--line)', marginTop: 11, paddingTop: 9 }}>
                    <b style={{ color: 'var(--mut)' }}>Use when:</b> {t.useWhen}
                  </div>
                  <button className="btn sm" style={{ width: '100%', marginTop: 11 }} onClick={() => onCopy(t)}>Open &amp; use →</button>
                </div>
              ))}
            </div>
            <div className="note">
              <b style={{ color: 'var(--ink)' }}>House rules</b>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                {tpl.rules.map((r: string, i: number) => <li key={i} style={{ marginBottom: 4 }}>{r}</li>)}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CopyDetailModal({ t, onClose, onUse }: any) {
  const [idx, setIdx] = useState(0);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        <header>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: 'var(--acc2)' }}>{t.author} · {t.era}</div>
            <h2>{t.framework}</h2>
          </div>
          <div className="spacer" /><button className="btn ghost sm" onClick={onClose}>✕</button>
        </header>
        <div className="body">
          <div className="note" style={{ marginBottom: 16 }}>{t.principle}</div>
          <label className="fl">Subject lines — pick one</label>
          <div style={{ marginBottom: 16 }}>
            {t.subjects.map((s: string, i: number) => (
              <label key={i} className="item" style={{ display: 'flex', gap: 9, alignItems: 'center', border: '1px solid var(--line2)', borderRadius: 8, marginBottom: 6, cursor: 'pointer' }}>
                <input type="radio" className="chk" checked={idx === i} onChange={() => setIdx(i)} />
                <span style={{ fontWeight: 600 }}>{s}</span>
              </label>
            ))}
          </div>
          <label className="fl">The structure</label>
          <div style={{ background: '#fff', color: '#0f172a', borderRadius: 10, padding: 20, fontSize: 14 }}
            dangerouslySetInnerHTML={{ __html: demo(t.body) }} />
        </div>
        <footer>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" onClick={() => onUse(idx)}>Load into editor</button>
        </footer>
      </div>
    </div>
  );
}

/* ───────────────────────────── Contacts ───────────────────────────── */
function ContactsView({ contacts, lists, activeList, setActiveList, selected, setSelected, onImport, onNewList, reload, onCompose }: any) {
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<any>(null);
  const shown = contacts.filter((c: any) =>
    !q || [c.email, c.first_name, c.company, c.city, c.trade].filter(Boolean).join(' ').toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: number) => setSelected((s: Set<number>) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  async function addToList(listId: string) {
    if (!listId || !selected.size) return;
    await api.post('/api/lists/members', { listId: Number(listId), contactIds: [...selected] });
    await reload();
  }

  return (
    <>
      <div className="pane rail">
        <div className="pane-head"><h3>Lists</h3><div className="spacer" /><button className="btn sm" onClick={onNewList}>+ New</button></div>
        <div className="scroll">
          <div className={`item${activeList === 'all' ? ' on' : ''}`} onClick={() => setActiveList('all')}>
            <div className="t">Everyone</div><div className="s">{contacts.length} loaded</div>
          </div>
          {lists.map((l: any) => (
            <div key={l.id} className={`item${String(activeList) === String(l.id) ? ' on' : ''}`} onClick={() => setActiveList(String(l.id))}>
              <div className="t">{l.name}<span className="tag">{l.count}</span></div>
              {l.description && <div className="s">{l.description}</div>}
              <button className="btn sm ghost danger" onClick={async (e) => { e.stopPropagation(); if (confirm(`Delete list "${l.name}"? Contacts stay.`)) { await api.del(`/api/lists?id=${l.id}`); if (String(activeList) === String(l.id)) setActiveList('all'); await reload(); } }}>delete list</button>
            </div>
          ))}
        </div>
      </div>

      <div className="pane mid">
        <div className="hdr-strip">
          <div style={{ flex: 1 }}><input type="text" placeholder="Search name, email, company, city…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <button className="btn pri" onClick={onImport}>Import / paste emails</button>
        </div>
        <div className="modebar">
          <button className="btn sm" onClick={() => setSelected(new Set(shown.map((c: any) => c.id)))}>Select all {shown.length}</button>
          <button className="btn sm" onClick={() => setSelected(new Set())}>Clear</button>
          {!!selected.size && (
            <>
              <span className="tag acc">{selected.size} selected</span>
              <select style={{ width: 190 }} defaultValue="" onChange={(e) => { addToList(e.target.value); e.currentTarget.value = ''; }}>
                <option value="">Add selected to list…</option>
                {lists.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <button className="btn sm danger" onClick={async () => {
                if (!confirm(`Delete ${selected.size} contact(s)? This cannot be undone.`)) return;
                await api.del(`/api/contacts?ids=${[...selected].join(',')}`); setSelected(new Set()); await reload();
              }}>Delete</button>
              <button className="btn sm pri" onClick={onCompose}>Write to them →</button>
            </>
          )}
        </div>
        <div className="scroll">
          {!shown.length ? (
            <div className="empty">
              No contacts here yet.<br />Hit <b>Import / paste emails</b> — paste a CSV, a Gmail export, or just a
              messy block of text with addresses in it. Inkwell digs the emails out.
            </div>
          ) : (
            <table className="grid">
              <thead><tr>
                <th style={{ width: 34 }} />
                <th>Email</th><th>Name</th><th>Company</th><th>City</th><th>Trade</th><th>Status</th><th />
              </tr></thead>
              <tbody>
                {shown.map((c: any) => (
                  <tr key={c.id}>
                    <td><input type="checkbox" className="chk" checked={selected.has(c.id)} onChange={() => toggle(c.id)} /></td>
                    <td className="mono">{c.email}</td>
                    <td>
                      {c._name ? <b>{c._name}</b> : <span style={{ color: 'var(--dim)' }}>—</span>}{' '}
                      <span className={`tag ${CONF_LABEL[c._confidence]?.[0]}`} title={c._reason}>{CONF_LABEL[c._confidence]?.[1]}</span>
                    </td>
                    <td>{c.company || <span style={{ color: 'var(--dim)' }}>—</span>}</td>
                    <td>{c.city || <span style={{ color: 'var(--dim)' }}>—</span>}</td>
                    <td>{c.trade || <span style={{ color: 'var(--dim)' }}>—</span>}</td>
                    <td><span className={`tag ${c.status === 'active' ? 'ok' : 'bad'}`}>{c.status}</span></td>
                    <td><button className="btn sm ghost" onClick={() => setEdit(c)}>edit</button></td>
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
            <header><h2>{edit.email}</h2><div className="spacer" /><button className="btn ghost sm" onClick={() => setEdit(null)}>✕</button></header>
            <div className="body">
              <div className="row">
                {['first_name', 'last_name'].map((f) => (
                  <div className="field" key={f}>
                    <label className="fl">{f.replace('_', ' ')}</label>
                    <input type="text" value={edit[f] || ''} onChange={(e) => setEdit({ ...edit, [f]: e.target.value })} />
                  </div>
                ))}
              </div>
              {['company', 'title', 'phone', 'city', 'trade', 'notes'].map((f) => (
                <div className="field" key={f}>
                  <label className="fl">{f}</label>
                  <input type="text" value={edit[f] || ''} onChange={(e) => setEdit({ ...edit, [f]: e.target.value })} />
                </div>
              ))}
              <div className="field">
                <label className="fl">Status</label>
                <select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                  <option value="active">active</option><option value="unsubscribed">unsubscribed</option><option value="bounced">bounced</option>
                </select>
              </div>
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

/* ───────────────────────────── History ───────────────────────────── */
function HistoryView({ history }: any) {
  const s = history.stats || {};
  return (
    <div className="pane mid">
      <div className="hdr-strip">
        <h2>Send log</h2><div className="spacer" />
        <span className="tag">{s.total || 0} total</span>
        <span className="tag ok">{s.sent || 0} sent</span>
        <span className="tag bad">{s.failed || 0} failed</span>
      </div>
      <div className="scroll">
        {!history.sends?.length ? <div className="empty">Nothing sent yet. That is the only number that matters — go change it.</div> : (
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
                  <td style={{ color: 'var(--dim)', fontSize: 12 }}>{r.error || r.message_id || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── Modals ───────────────────────────── */
function ImportModal({ lists, onClose, onDone }: any) {
  const [text, setText] = useState('');
  const [listId, setListId] = useState('');
  const [derive, setDerive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<any>(null);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header><h2>Bring in emails</h2><div className="spacer" /><button className="btn ghost sm" onClick={onClose}>✕</button></header>
        <div className="body">
          <div className="note" style={{ marginBottom: 14 }}>
            Paste anything. A CSV with headers, a contacts export, or a raw blob of text with addresses
            buried in it — Inkwell pulls out the emails and whatever names and companies sit next to them.
            Duplicates merge instead of piling up.
          </div>
          <div className="field">
            <label className="fl">Paste here</label>
            <textarea rows={11} value={text} onChange={(e) => setText(e.target.value)} placeholder={`email,first_name,company,city,trade
mike.johnson@robinsonplumbing.com,Mike,Robinson Plumbing,Gresham,plumbing
info@legacyelectric.com,,Legacy Electric,Hillsboro,electrical

— or just —

Mike Johnson <mike@acme.com>, Acme Plumbing, Gresham
dispatch@brazosair.com`} />
          </div>
          <div className="row">
            <div className="field">
              <label className="fl">Add to list</label>
              <select value={listId} onChange={(e) => setListId(e.target.value)}>
                <option value="">No list — just the book</option>
                {lists.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="fl">Derive names</label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', paddingTop: 8, cursor: 'pointer' }}>
                <input type="checkbox" className="chk" checked={derive} onChange={(e) => setDerive(e.target.checked)} />
                <span style={{ fontSize: 12.5, color: 'var(--mut)' }}>from first.last@ addresses</span>
              </label>
            </div>
          </div>
          {res && <div className="note" style={{ marginTop: 6 }}>Found {res.found} · saved {res.saved}</div>}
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

function NewListModal({ onClose, onDone }: any) {
  const [name, setName] = useState(''); const [description, setDescription] = useState(''); const [err, setErr] = useState('');
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <header><h2>New list</h2><div className="spacer" /><button className="btn ghost sm" onClick={onClose}>✕</button></header>
        <div className="body">
          <div className="field"><label className="fl">Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Columbia County HVAC — round 1" /></div>
          <div className="field"><label className="fl">What it is for</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="License-verified, called first, email second" /></div>
          {err && <div className="note bad">{err}</div>}
        </div>
        <footer>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={!name.trim()} onClick={async () => {
            const r = await api.post('/api/lists', { name, description });
            r.error ? setErr(r.error) : onDone();
          }}>Create</button>
        </footer>
      </div>
    </div>
  );
}

function RecipientModal({ contacts, selected, setSelected, onClose }: any) {
  const [q, setQ] = useState('');
  const shown = contacts.filter((c: any) => !q || [c.email, c._name, c.company].filter(Boolean).join(' ').toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: number) => setSelected((s: Set<number>) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header><h2>Pick recipients</h2><div className="spacer" /><span className="tag acc">{selected.size} selected</span><button className="btn ghost sm" onClick={onClose}>✕</button></header>
        <div className="body" style={{ paddingTop: 14 }}>
          <input type="text" placeholder="Filter…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 12 }} />
          <div style={{ maxHeight: '50vh', overflowY: 'auto', border: '1px solid var(--line2)', borderRadius: 8 }}>
            {shown.map((c: any) => (
              <label key={c.id} className="item" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input type="checkbox" className="chk" checked={selected.has(c.id)} onChange={() => toggle(c.id)} />
                <div style={{ flex: 1 }}>
                  <div className="t">{c._name || c.email} {c.company && <span className="tag">{c.company}</span>}</div>
                  <div className="s">{c.email}</div>
                </div>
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

function SettingsModal({ settings, onClose, onSaved }: any) {
  const [v, setV] = useState<any>(settings.values || {});
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState<any>(null);
  const F = (k: string, label: string, hint = '', type = 'text') => (
    <div className="field" key={k}>
      <label className="fl">{label}</label>
      <input type={type} value={v[k] ?? ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
      {hint && <div style={{ fontSize: 11.5, color: 'var(--dim)', paddingTop: 4 }}>{hint}</div>}
    </div>
  );
  const provider = (v.MAIL_PROVIDER || 'smtp').toLowerCase();
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header><h2>Settings</h2><div className="spacer" />
          <span className={`tag ${settings.status?.ready ? 'ok' : 'bad'}`}>{settings.status?.ready ? 'ready' : 'not configured'}</span>
          <button className="btn ghost sm" onClick={onClose}>✕</button>
        </header>
        <div className="body">
          <div className="field">
            <label className="fl">Provider</label>
            <select value={provider} onChange={(e) => setV({ ...v, MAIL_PROVIDER: e.target.value })}>
              <option value="smtp">Your own mailbox (SMTP / Gmail app password)</option>
              <option value="resend">Resend API</option>
            </select>
            <div style={{ fontSize: 11.5, color: 'var(--dim)', paddingTop: 5 }}>
              Cold outreach from your real mailbox lands better and looks human. Switch to Resend when you
              outgrow Gmail&apos;s daily limit (~500/day) or want tracking.
            </div>
          </div>
          <div className="row">{F('MAIL_FROM_NAME', 'From name')}{F('MAIL_FROM_EMAIL', 'From email')}</div>
          {F('MAIL_REPLY_TO', 'Reply-to', 'Leave blank to use the from address')}
          {provider === 'smtp' ? (
            <>
              <div className="row">{F('SMTP_HOST', 'SMTP host', 'Gmail: smtp.gmail.com')}{F('SMTP_PORT', 'Port', '465 for SSL')}</div>
              {F('SMTP_USER', 'SMTP user', 'Usually your full email address')}
              {F('SMTP_PASS', 'SMTP password', 'Gmail: an App Password, not your login password. Google Account → Security → 2-Step → App passwords.', 'password')}
            </>
          ) : (
            F('RESEND_API_KEY', 'Resend API key', 'Starts with re_ · the sending domain must be verified in Resend', 'password')
          )}
          <div className="row">
            {F('SEND_DELAY_MS', 'Delay between sends (ms)', '2000–5000 keeps you out of the spam folder')}
            {F('MAX_RECIPIENTS_PER_CAMPAIGN', 'Max per campaign', 'A fat-finger guard')}
          </div>
          {F('UNSUBSCRIBE_URL', 'Unsubscribe link', 'A page URL, or mailto:you@domain.com?subject=unsubscribe')}
          <div className="field">
            <label className="fl">Signature HTML (appended to every send)</label>
            <textarea rows={4} value={v.SIGNATURE_HTML ?? ''} onChange={(e) => setV({ ...v, SIGNATURE_HTML: e.target.value })}
              placeholder={'<p>— Dominic Caldwell<br>Dominic Caldwell Digital<br>503-555-0100</p>'} />
          </div>
          {test && <div className={`note ${test.ok ? '' : 'bad'}`}>{test.ok ? '✓ Connection verified — you can send.' : `✖ ${test.error}`}</div>}
          {!settings.status?.ready && !!settings.status?.missing?.length && (
            <div className="note warn" style={{ marginTop: 10 }}>Still missing: {settings.status.missing.join(', ')}</div>
          )}
        </div>
        <footer>
          <button className="btn" onClick={async () => { setBusy(true); await api.post('/api/settings', v); setTest(await api.post('/api/settings', {}, 'PUT')); setBusy(false); await onSaved(); }}>
            {busy ? 'Testing…' : 'Save & test connection'}
          </button>
          <button className="btn pri" onClick={async () => { await api.post('/api/settings', v); await onSaved(); onClose(); }}>Save</button>
        </footer>
      </div>
    </div>
  );
}
