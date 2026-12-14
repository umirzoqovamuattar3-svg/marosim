const cfg = require('./config'); const { build } = require('./app');
(async () => {
  const opts = {}; let pg = null;
  if (process.env.DATABASE_URL) { // Supabase / Postgres: vaqtinchalik fayl + doimiy nusxa
    opts.DB_PATH = process.env.DB_PATH || '/tmp/marosim.db';
    const fs = require('fs'); for (const s of ['', '-wal', '-shm']) fs.rmSync(opts.DB_PATH + s, { force: true });
  }
  let app;
  if (process.env.DATABASE_URL) {
    const kvmod = require('./kv'); const tmp = kvmod.open(opts.DB_PATH); // jadvallarni yaratish
    pg = require('./pgsync').create(process.env.DATABASE_URL, tmp.raw);
    try { const had = await pg.pull(); console.log(had ? 'Postgres: ma\'lumot yuklandi' : 'Postgres: bo\'sh baza, yangi yaratiladi'); }
    catch (e) { console.error('Postgres ulanmadi:', e.message); process.exit(1); }
    tmp.raw.close();
  }
  app = build(opts);
  if (pg) { // build() o'z ulanishini ochadi — nusxa shu ulanishdan olinadi
    
    pg = require('./pgsync').create(process.env.DATABASE_URL, app.sql); pg.pull = async () => {};
    await pg.push(true); setInterval(() => pg.push(), 3000).unref();
    var flush = async () => { await pg.push(true); };
  }
  const srv = app.listen(cfg.PORT, () => console.log(`Marosim: http://localhost:${cfg.PORT}   (health: /api/health, rejim: ${cfg.NODE_ENV}${pg ? ', baza: Postgres' : ', baza: SQLite'})`));
  const stop = async () => { srv.close(); try { if (flush) await flush(); } catch (e) {} app.close(); process.exit(0); };
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
})();
