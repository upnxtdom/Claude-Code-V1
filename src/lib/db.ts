import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });

let _db: Database.Database | null = null;

export function db(): Database.Database {
  if (_db) return _db;
  _db = new Database(path.join(DIR, 'inkwell.db'));
  _db.pragma('journal_mode = WAL');
  _db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      first_name TEXT,
      last_name TEXT,
      company TEXT,
      title TEXT,
      phone TEXT,
      city TEXT,
      trade TEXT,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'active',  -- active | unsubscribed | bounced
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS list_members (
      list_id INTEGER NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
      contact_id INTEGER NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
      PRIMARY KEY (list_id, contact_id)
    );

    CREATE TABLE IF NOT EXISTS drafts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      preheader TEXT NOT NULL DEFAULT '',
      html TEXT NOT NULL DEFAULT '',
      kind TEXT NOT NULL DEFAULT 'draft',   -- draft | saved_template
      source TEXT,                          -- which template it came from
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sends (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      draft_name TEXT,
      subject TEXT,
      mode TEXT,              -- individual | group
      recipient TEXT,
      status TEXT,            -- sent | failed | skipped
      error TEXT,
      provider TEXT,
      message_id TEXT,
      sent_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      preheader TEXT NOT NULL DEFAULT '',
      blocks TEXT NOT NULL DEFAULT '[]',
      theme TEXT NOT NULL DEFAULT '{}',
      plain INTEGER NOT NULL DEFAULT 0,
      kind TEXT NOT NULL DEFAULT 'campaign',   -- campaign | template
      status TEXT NOT NULL DEFAULT 'draft',    -- draft | scheduled | sending | sent
      send_mode TEXT NOT NULL DEFAULT 'individual',
      audience TEXT NOT NULL DEFAULT '[]',     -- contact ids captured at schedule time
      scheduled_at TEXT,
      sent_at TEXT,
      stats TEXT NOT NULL DEFAULT '{}',
      source TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);
  // additive migrations — safe to run every boot
  const cols = (t: string) => (_db!.prepare(`PRAGMA table_info(${t})`).all() as any[]).map((c) => c.name);
  const cc = cols('contacts');
  if (!cc.includes('tags')) _db.exec(`ALTER TABLE contacts ADD COLUMN tags TEXT NOT NULL DEFAULT ''`);
  if (!cc.includes('last_sent_at')) _db.exec(`ALTER TABLE contacts ADD COLUMN last_sent_at TEXT`);
  const sc = cols('sends');
  if (!sc.includes('campaign_id')) _db.exec(`ALTER TABLE sends ADD COLUMN campaign_id INTEGER`);

  return _db;
}

export function getSetting(key: string, fallback = ''): string {
  const row = db().prepare('SELECT value FROM settings WHERE key = ?').get(key) as any;
  return row?.value ?? fallback;
}

export function setSetting(key: string, value: string) {
  db().prepare(
    'INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value'
  ).run(key, value);
}
