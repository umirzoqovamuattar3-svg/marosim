// Supabase / Postgres: SQLite ish nusxasini doimiy saqlash (Render fayl tizimi vaqtinchalik).
// Ishga tushganda Postgres'dan SQLite'ga yuklanadi, ishlayotganda o'zgarishlar har 3 soniyada Postgres'ga yoziladi.
const crypto = require('crypto');
function create(url, db) {
  const { Pool } = require('pg');
  const ssl = /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false };
  const pool = new Pool({ connectionString: url, ssl, max: 3 });
  let last = '', busy = false;
  const dump = () => JSON.stringify({
    kv: db.prepare('SELECT k,v,updated FROM kv').all(),
    sessions: db.prepare('SELECT * FROM sessions').all(),
    codes: db.prepare('SELECT * FROM codes').all(),
  });
  return {
    async pull() { // Postgres -> SQLite (bo'sh bo'lsa hech narsa qilmaydi)
      await pool.query('CREATE TABLE IF NOT EXISTS marosim_store (id int PRIMARY KEY, data text NOT NULL, updated timestamptz NOT NULL DEFAULT now())');
      const r = await pool.query('SELECT data FROM marosim_store WHERE id=1');
      if (!r.rows.length) return false;
      const d = JSON.parse(r.rows[0].data);
      db.transaction(() => {
        db.exec('DELETE FROM kv; DELETE FROM sessions; DELETE FROM codes;');
        const a = db.prepare('INSERT INTO kv(k,v,updated) VALUES(?,?,?)'); d.kv.forEach(x => a.run(x.k, x.v, x.updated));
        const b = db.prepare('INSERT INTO sessions(token,user_id,created,expires,ip,ua) VALUES(?,?,?,?,?,?)'); d.sessions.forEach(x => b.run(x.token, x.user_id, x.created, x.expires, x.ip, x.ua));
        const c = db.prepare('INSERT INTO codes(kind,key,code,expires,tries) VALUES(?,?,?,?,?)'); d.codes.forEach(x => c.run(x.kind, x.key, x.code, x.expires, x.tries));
      })();
      last = crypto.createHash('sha1').update(dump()).digest('hex');
      return true;
    },
    async push(force) { // SQLite -> Postgres (faqat o'zgargan bo'lsa)
      if (busy && !force) return; busy = true;
      try {
        const s = dump(), h = crypto.createHash('sha1').update(s).digest('hex'); if (h === last) return;
        await pool.query('INSERT INTO marosim_store(id,data,updated) VALUES(1,$1,now()) ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated=now()', [s]);
        last = h;
      } catch (e) { console.error('pg push:', e.message); } finally { busy = false; }
    },
    close: () => pool.end(),
  };
}
module.exports = { create };
