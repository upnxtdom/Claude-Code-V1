'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Block, newBlock } from '@/lib/blocks';
import { DEFAULT_THEME, Theme } from '@/lib/theme';
import { hydrate, TEMPLATES } from '@/data/templates';
import { COPY_TEMPLATES } from '@/data/copyTemplates';
import Inspector from '@/components/Inspector';
import { Palette, Outline, Canvas, ThemePanel } from '@/components/Builder';
import { SendPanel, SettingsModal, ImportModal, PickerModal } from '@/components/Panels';
import { Gallery, CopyModal, ContactsView, CampaignsView, ReportsView, NewListModal } from '@/components/Views';

const api = {
  get: (u: string) => fetch(u, { cache: 'no-store' }).then((r) => r.json()),
  post: (u: string, b: any, m = 'POST') => fetch(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json()),
  del: (u: string) => fetch(u, { method: 'DELETE' }).then((r) => r.json()),
};

/** Turn a legacy HTML copy-framework body into blocks. */
function htmlToBlocks(html: string): Block[] {
  const parts = html.replace(/^<div[^>]*>/, '').replace(/<\/div>\s*$/, '')
    .split(/<\/p>/i).map((s) => s.replace(/<p[^>]*>/i, '').trim()).filter(Boolean);
  return parts.map((h) => ({ ...newBlock('text'), html: h } as Block));
}

export default function Page() {
  const [tab, setTab] = useState<'campaigns' | 'build' | 'templates' | 'contacts' | 'reports'>('campaigns');
  const [railTab, setRailTab] = useState<'blocks' | 'outline'>('blocks');
  const [inspTab, setInspTab] = useState<'content' | 'theme' | 'send'>('content');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  // document
  const [campaignId, setCampaignId] = useState<number | null>(null);
  const [name, setName] = useState('Untitled campaign');
  const [subject, setSubject] = useState('');
  const [preheader, setPreheader] = useState('');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [plain, setPlain] = useState(false);
  const [selected, setSelectedBlock] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  // data
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [lists, setLists] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [totalContacts, setTotalContacts] = useState(0);
  const [history, setHistory] = useState<any>({ sends: [], stats: {} });
  const [settings, setSettings] = useState<any>({ values: {}, status: { ready: false, missing: [], provider: '' } });

  // audience / personalization
  const [activeList, setActiveList] = useState('all');
  const [activeTag, setActiveTag] = useState('');
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [personalizeOn, setPersonalizeOn] = useState(true);
  const [minConfidence, setMinConfidence] = useState('medium');
  const [nameFallback, setNameFallback] = useState('there');
  const [sendMode, setSendMode] = useState<'individual' | 'group'>('individual');
  const [scheduledAt, setScheduledAt] = useState('');

  // preview + send
  const [preview, setPreview] = useState<any>(null);
  const [pvIndex, setPvIndex] = useState(0);
  const [sending, setSending] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [prog, setProg] = useState({ i: 0, total: 0 });

  const [modal, setModal] = useState<null | 'settings' | 'import' | 'picker' | 'newlist' | 'copy'>(null);
  const [copyT, setCopyT] = useState<any>(null);
  const [toast, setToast] = useState('');
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3000); };

  const selBlock = useMemo(() => blocks.find((b) => b.id === selected) || null, [blocks, selected]);

  /* ── loading ── */
  const loadSide = useCallback(async () => {
    const [l, t, s, c, hh] = await Promise.all([
      api.get('/api/lists'), api.get('/api/tags'), api.get('/api/settings'),
      api.get('/api/campaigns'), api.get('/api/history'),
    ]);
    setLists(l.lists || []); setTotalContacts(l.total || 0); setTags(t.tags || []);
    setSettings(s); setCampaigns(c.campaigns || []); setHistory(hh);
  }, []);

  const loadContacts = useCallback(async () => {
    const r = await api.get(`/api/contacts?list=${activeList}`);
    let list = r.contacts || [];
    if (activeTag) list = list.filter((c: any) => String(c.tags || '').split(',').map((s: string) => s.trim()).includes(activeTag));
    setContacts(list);
  }, [activeList, activeTag]);

  useEffect(() => { loadSide(); }, [loadSide]);
  useEffect(() => { loadContacts(); }, [loadContacts]);

  /* ── preview ── */
  const selectedContacts = useMemo(() => contacts.filter((c) => sel.has(c.id)), [contacts, sel]);
  useEffect(() => {
    const t = setTimeout(async () => {
      const r = await api.post('/api/preview', {
        subject, preheader, blocks, theme, plain,
        contactIds: personalizeOn ? selectedContacts.slice(0, 40).map((c) => c.id) : [],
        nameFallback, minConfidence,
      });
      setPreview(r);
      setPvIndex((i) => Math.min(i, Math.max(0, (r.items?.length || 1) - 1)));
    }, 320);
    return () => clearTimeout(t);
  }, [subject, preheader, blocks, theme, plain, selectedContacts, personalizeOn, nameFallback, minConfidence]);

  /* ── block ops ── */
  const mutate = (fn: (b: Block[]) => Block[]) => { setBlocks((b) => fn(b)); setDirty(true); };
  const addBlock = (b: Block) => {
    mutate((list) => {
      const at = selected ? list.findIndex((x) => x.id === selected) + 1 : list.length;
      return [...list.slice(0, at), b, ...list.slice(at)];
    });
    setSelectedBlock(b.id); setInspTab('content'); setRailTab('outline');
  };
  const patchBlock = (patch: any) => mutate((list) => list.map((b) => (b.id === selected ? { ...b, ...patch } as Block : b)));
  const moveBlock = (from: number, to: number) => mutate((list) => {
    const n = [...list]; const [x] = n.splice(from, 1); n.splice(Math.max(0, Math.min(n.length, to)), 0, x); return n;
  });
  const dupBlock = (i: number) => mutate((list) => {
    const copy = { ...list[i], id: newBlock(list[i].type).id } as Block;
    return [...list.slice(0, i + 1), copy, ...list.slice(i + 1)];
  });
  const delBlock = (i: number) => { const id = blocks[i]?.id; mutate((list) => list.filter((_, j) => j !== i)); if (id === selected) setSelectedBlock(null); };

  /* ── documents ── */
  function loadTemplate(t: any) {
    setCampaignId(null); setName(t.name); setSubject(t.subject); setPreheader(t.preheader);
    setBlocks(hydrate(t.blocks)); setPlain(!!t.plain); setSelectedBlock(null); setDirty(true);
    setTab('build'); setInspTab('content'); flash(`Loaded “${t.name}”`);
  }
  function loadCopy(t: any, idx: number) {
    setCampaignId(null); setName(`${t.author} — ${t.framework}`); setSubject(t.subjects[idx]); setPreheader('');
    setBlocks(htmlToBlocks(t.body)); setPlain(true); setSelectedBlock(null); setDirty(true);
    setModal(null); setTab('build'); flash(`Loaded ${t.author}'s ${t.framework}`);
  }
  function openCampaign(c: any) {
    setCampaignId(c.id); setName(c.name); setSubject(c.subject); setPreheader(c.preheader);
    try { setBlocks(JSON.parse(c.blocks)); } catch { setBlocks([]); }
    try { const th = JSON.parse(c.theme); setTheme(th?.brand ? th : DEFAULT_THEME); } catch { setTheme(DEFAULT_THEME); }
    setPlain(!!c.plain); setSendMode(c.send_mode || 'individual'); setSelectedBlock(null); setDirty(false); setTab('build');
  }
  function newCampaign() {
    setCampaignId(null); setName('Untitled campaign'); setSubject(''); setPreheader('');
    setBlocks(hydrate(TEMPLATES.find((t) => t.id === 'blank-plain')!.blocks)); setPlain(true);
    setSelectedBlock(null); setDirty(true); setTab('build');
  }
  async function save(kind: 'campaign' | 'template' = 'campaign', status?: string) {
    const r = await api.post('/api/campaigns', {
      id: campaignId, name, subject, preheader, blocks, theme, plain, kind,
      status: status || 'draft', send_mode: sendMode, scheduled_at: status === 'scheduled' ? scheduledAt : null,
      audience: [...sel],
    });
    setCampaignId(Number(r.id)); setDirty(false);
    setCampaigns((await api.get('/api/campaigns')).campaigns || []);
    flash(kind === 'template' ? 'Saved to your templates' : status === 'scheduled' ? `Scheduled for ${scheduledAt.replace('T', ' ')}` : 'Saved');
  }

  /* ── send ── */
  async function doSend(dryRun: boolean) {
    if (!sel.size) return flash('Pick recipients first');
    if (!dryRun && !confirm(`Send “${subject}” to ${sel.size} recipient(s) as ${sendMode === 'group' ? 'ONE group email' : 'separate personalized emails'}?`)) return;
    setSending(true); setLog([]); setProg({ i: 0, total: sel.size });
    const res = await fetch('/api/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, subject, preheader, blocks, theme, plain, mode: sendMode, dryRun, contactIds: [...sel], nameFallback, minConfidence, campaignId }),
    });
    const rd = res.body!.getReader(); const dec = new TextDecoder(); let buf = '';
    while (true) {
      const { done, value } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop() || '';
      for (const line of lines) {
        if (!line.trim()) continue;
        const e = JSON.parse(line);
        if (e.type === 'error') setLog((L) => [...L, `✖ ${e.message}`]);
        else if (e.type === 'note') setLog((L) => [...L, `• ${e.message}`]);
        else if (e.type === 'start') setLog((L) => [...L, `▸ ${e.dryRun ? 'DRY RUN' : 'SENDING'} · ${e.total} recipient(s) · ${e.mode} · from ${e.from}`]);
        else if (e.type === 'progress') {
          setProg({ i: e.i, total: e.total });
          const m = e.status === 'failed' ? '✖' : e.status === 'dry-run' ? '◦' : '✓';
          setLog((L) => [...L, `${m} ${e.recipient}${e.name ? ` → "${e.name}"` : ''}${e.error ? ` — ${e.error}` : ''}`]);
        } else if (e.type === 'done') setLog((L) => [...L, `▪ finished · ${e.sent} sent · ${e.failed} failed`]);
      }
    }
    setSending(false);
    if (!dryRun) { setHistory(await api.get('/api/history')); await save('campaign', 'sent'); }
  }

  const ready = settings?.status?.ready;
  const pv = preview?.items?.[pvIndex];

  return (
    <div className="app">
      <div className="top">
        <div className="brand"><span className="mark">O</span>Outpost</div>
        <nav className="nav">
          {([['campaigns', 'Campaigns'], ['build', 'Builder'], ['templates', `Templates`], ['contacts', `Contacts${totalContacts ? ` (${totalContacts})` : ''}`], ['reports', 'Reports']] as const).map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k as any)}>{l}</button>
          ))}
        </nav>
        <div className="sp" />
        {dirty && tab === 'build' && <span className="tag warn">unsaved</span>}
        {!!sel.size && <span className="tag acc">{sel.size} recipients</span>}
        <div className={`status${ready ? ' ready' : ''}`} title={ready ? 'Provider configured' : 'Missing: ' + (settings.status?.missing || []).join(', ')}>
          <span className="led" />{ready ? `${settings.status.provider} ready` : 'not configured'}
        </div>
        <button className="btn xs" onClick={() => setModal('settings')}>Settings</button>
      </div>

      <div className="main">
        {tab === 'build' && (<>
          <div className="pane rail">
            <div className="phead">
              <div className="seg">
                <button className={railTab === 'blocks' ? 'on' : ''} onClick={() => setRailTab('blocks')}>Blocks</button>
                <button className={railTab === 'outline' ? 'on' : ''} onClick={() => setRailTab('outline')}>Outline ({blocks.length})</button>
              </div>
            </div>
            <div className="scroll">
              {railTab === 'blocks'
                ? <Palette onAdd={addBlock} />
                : <Outline blocks={blocks} selected={selected} onSelect={setSelectedBlock} onMove={moveBlock} onDup={dupBlock} onDel={delBlock} />}
            </div>
            <div className="sect" style={{ borderTop: '1px solid var(--line)', borderBottom: 0 }}>
              <button className="btn block xs" onClick={() => setTab('templates')}>Browse {TEMPLATES.length} templates →</button>
            </div>
          </div>

          <div className="pane mid canvas">
            <div className="cbar">
              <input type="text" style={{ maxWidth: 190 }} value={name} onChange={(e) => { setName(e.target.value); setDirty(true); }} placeholder="Campaign name" />
              <div className="sp" />
              <div className="seg">
                <button className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')}>Desktop</button>
                <button className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')}>Mobile</button>
              </div>
              <button className="btn xs" onClick={() => save('template')}>Save as template</button>
              <button className="btn xs pri" onClick={() => save('campaign')}>Save</button>
            </div>

            <div className="cbar" style={{ display: 'block', padding: '9px 12px' }}>
              <div className="r" style={{ marginBottom: 6 }}>
                <div style={{ flex: 3 }}>
                  <input type="text" value={subject} onChange={(e) => { setSubject(e.target.value); setDirty(true); }} placeholder="Subject line — {{company}} works here" />
                </div>
                <div style={{ flex: 0, minWidth: 46 }}>
                  <span className="tag" title="Aim under 45 characters so mobile does not truncate it">{subject.length}</span>
                </div>
              </div>
              <input type="text" value={preheader} onChange={(e) => { setPreheader(e.target.value); setDirty(true); }} placeholder="Preheader — the grey line next to the subject in the inbox" />
            </div>

            <div className="cstage" style={{ padding: '18px 16px 40px', flexDirection: 'column', alignItems: 'center' }}>
              <div className={`device ${device}`}>
                <div className="inbox">
                  <div className="hd">
                    <div className="av">{(settings.values?.MAIL_FROM_NAME || 'O')[0].toUpperCase()}</div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="sub">{pv?.subject || subject || 'No subject yet'}</div>
                      <div className="frm">{settings.values?.MAIL_FROM_NAME || 'You'} &lt;{settings.values?.MAIL_FROM_EMAIL || 'you@yourdomain.com'}&gt; — to {pv?.email || 'recipient'}</div>
                      {preheader && <div className="pre" style={{ marginTop: 3 }}>{preheader}</div>}
                    </div>
                  </div>
                </div>
                <Canvas blocks={blocks} theme={theme} plain={plain} selected={selected} onSelect={setSelectedBlock} device="" />
              </div>
            </div>
          </div>

          <div className="pane insp">
            <div className="phead">
              <div className="seg">
                <button className={inspTab === 'content' ? 'on' : ''} onClick={() => setInspTab('content')}>Content</button>
                <button className={inspTab === 'theme' ? 'on' : ''} onClick={() => setInspTab('theme')}>Theme</button>
                <button className={inspTab === 'send' ? 'on' : ''} onClick={() => setInspTab('send')}>Send</button>
              </div>
              <div className="sp" />
              {selBlock && inspTab === 'content' && <span className="tag acc">{selBlock.type}</span>}
            </div>
            <div className="scroll">
              {inspTab === 'content' && <Inspector block={selBlock} onChange={patchBlock} />}
              {inspTab === 'theme' && <ThemePanel theme={theme} setTheme={(t: Theme) => { setTheme(t); setDirty(true); }} plain={plain} setPlain={(v: boolean) => { setPlain(v); setDirty(true); }} />}
              {inspTab === 'send' && (
                <SendPanel
                  lists={lists} tags={tags} contacts={contacts} totalContacts={totalContacts}
                  activeList={activeList} setActiveList={setActiveList} activeTag={activeTag} setActiveTag={setActiveTag}
                  selected={sel} setSelected={setSel} openPicker={() => setModal('picker')}
                  personalizeOn={personalizeOn} setPersonalizeOn={setPersonalizeOn}
                  minConfidence={minConfidence} setMinConfidence={setMinConfidence}
                  nameFallback={nameFallback} setNameFallback={setNameFallback}
                  sendMode={sendMode} setSendMode={setSendMode}
                  preview={preview} pvIndex={pvIndex} ready={ready} sending={sending} log={log} prog={prog}
                  onSend={doSend} onSchedule={() => save('campaign', 'scheduled')}
                  scheduledAt={scheduledAt} setScheduledAt={setScheduledAt}
                />
              )}
            </div>
            {inspTab !== 'send' && preview?.items?.length > 1 && (
              <div className="phead" style={{ borderTop: '1px solid var(--line)', borderBottom: 0 }}>
                <h3>Preview as</h3><div className="sp" />
                <button className="btn gh xs" onClick={() => setPvIndex((i) => Math.max(0, i - 1))}>←</button>
                <span className="tag">{pvIndex + 1}/{preview.items.length}</span>
                <button className="btn gh xs" onClick={() => setPvIndex((i) => Math.min(preview.items.length - 1, i + 1))}>→</button>
              </div>
            )}
          </div>
        </>)}

        {tab === 'campaigns' && (
          <CampaignsView campaigns={campaigns} history={history} onOpen={openCampaign} onNew={newCampaign}
            onBrowse={() => setTab('templates')}
            onDelete={async (id: number) => { await api.del(`/api/campaigns?id=${id}`); setCampaigns((await api.get('/api/campaigns')).campaigns || []); }} />
        )}

        {tab === 'templates' && (
          <Gallery theme={theme} onUse={loadTemplate} onUseCopy={(t: any) => { setCopyT(t); setModal('copy'); }} />
        )}

        {tab === 'contacts' && (
          <ContactsView contacts={contacts} lists={lists} tags={tags}
            activeList={activeList} setActiveList={setActiveList} activeTag={activeTag} setActiveTag={setActiveTag}
            selected={sel} setSelected={setSel}
            onImport={() => setModal('import')} onNewList={() => setModal('newlist')}
            reload={async () => { await loadContacts(); await loadSide(); }}
            onCompose={() => { setTab('build'); setInspTab('send'); }} />
        )}

        {tab === 'reports' && <ReportsView history={history} />}
      </div>

      {modal === 'settings' && <SettingsModal settings={settings} onClose={() => setModal(null)} onSaved={async () => { setSettings(await api.get('/api/settings')); flash('Settings saved'); }} />}
      {modal === 'import' && <ImportModal lists={lists} onClose={() => setModal(null)} onDone={async () => { setModal(null); await loadContacts(); await loadSide(); flash('Contacts imported'); }} />}
      {modal === 'newlist' && <NewListModal onClose={() => setModal(null)} onDone={async () => { setModal(null); await loadSide(); flash('List created'); }} />}
      {modal === 'picker' && <PickerModal contacts={contacts} selected={sel} setSelected={setSel} onClose={() => setModal(null)} />}
      {modal === 'copy' && copyT && <CopyModal t={copyT} onClose={() => setModal(null)} onUse={(i: number) => loadCopy(copyT, i)} />}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
