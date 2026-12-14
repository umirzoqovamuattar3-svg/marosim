// SQLite: asosiy hujjat (kv), sessiyalar, OTP va tiklash kodlari
// Avval Node'ning ichki SQLite'i (node:sqlite, Node 22.5+) — hech narsa o'rnatish/kompilyatsiya shart emas.
// Eski Node'da better-sqlite3 (optionalDependency) ishlatiladi.
let Database;
try {
  const { DatabaseSync } = (() => { const w = process.emitWarning; process.emitWarning = () => {}; try { return require('node:sqlite'); } finally { process.emitWarning = w; } })();
  Database = class {
    constructor(f) { this.d = new DatabaseSync(f); }
    pragma(x) { this.d.exec('PRAGMA ' + x); }
    exec(x) { this.d.exec(x); }
    prepare(q) { const st = this.d.prepare(q); const n = a => a.map(v => (v === undefined ? null : v));
      return { get: (...a) => st.get(...n(a)), all: (...a) => st.all(...n(a)), run: (...a) => st.run(...n(a)) }; }
    transaction(fn) { return (...a) => { this.d.exec('BEGIN'); try { const r = fn(...a); this.d.exec('COMMIT'); return r; } catch (e) { this.d.exec('ROLLBACK'); throw e; } }; }
    async backup(file) { this.d.exec(`VACUUM INTO '${String(file).replace(/'/g, "''")}'`); }
    close() { this.d.close(); }
  };
} catch (e) { Database = require('better-sqlite3'); }
const fs = require('fs'); const path = require('path');
function open(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file); db.pragma('journal_mode = WAL'); db.pragma('synchronous = NORMAL');
  db.exec(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL, ip TEXT, ua TEXT);
    CREATE INDEX IF NOT EXISTS ix_sess_user ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS codes (kind TEXT NOT NULL, key TEXT NOT NULL, code TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(kind,key));`);
  const g = db.prepare('SELECT v FROM kv WHERE k=?'), s = db.prepare('INSERT INTO kv(k,v,updated) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated=excluded.updated'), d = db.prepare('DELETE FROM kv WHERE k=?');
  return { raw: db, get: k => { const r = g.get(k); return r ? r.v : null; }, set: (k, v) => { s.run(k, v, Date.now()); }, del: k => { d.run(k); } };
}
module.exports = { open };
