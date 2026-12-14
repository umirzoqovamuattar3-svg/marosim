// Frontend'dagi store.js biznes-mantiqini serverda ishga tushiradi (yagona manba: bir xil qoidalar).
const vm = require('vm'); const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
function create({ root, kv, cfg }) {
  const KEY = 'marosim_db_v4'; const mem = {};
  const noop = () => {};
  const ls = { getItem: k => (k === KEY ? kv.get(KEY) : (mem[k] ?? null)), setItem: (k, v) => { if (k === KEY) kv.set(KEY, v); else mem[k] = String(v); }, removeItem: k => { if (k === KEY) kv.del(KEY); else delete mem[k]; } };
  const ctx = { addEventListener: noop, removeEventListener: noop, dispatchEvent: noop, localStorage: ls, toast: null, document: { documentElement: {}, querySelector: () => null, querySelectorAll: () => [] }, Event: class { constructor(t) { this.type = t; } }, TextEncoder, console, Math, Date, JSON, setTimeout, clearTimeout };
  const win = ctx; ctx.window = ctx; win.__SECRET = cfg.QR_SECRET; win.__PW = {
    make(p) { const salt = crypto.randomBytes(16).toString('hex'); return 's1$' + salt + '$' + crypto.scryptSync(p + cfg.PW_PEPPER, salt, 32).toString('hex'); },
    check(h, p) { const m = /^s1\$([0-9a-f]+)\$([0-9a-f]+)$/.exec(h || ''); if (!m) return false; const x = crypto.scryptSync(p + cfg.PW_PEPPER, m[1], 32); const y = Buffer.from(m[2], 'hex'); return x.length === y.length && crypto.timingSafeEqual(x, y); } };
  vm.createContext(ctx);
  // Ma'lumot bazasini birinchi marta yaratganda demo foydalanuvchi parollari ham salt bilan hash qilinadi
  for (const f of ['js/i18n.js', 'js/regions.js', 'js/ru.js', 'js/en.js', 'js/store.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const S = win.Store, I18N = win.I18N;
  if (!kv.get('bootstrapped')) {
    if (!cfg.SEED_DEMO) { // toza production bazasi: faqat toifalar + bitta administrator
      if (!cfg.ADMIN_EMAIL || !S.validate.pw(cfg.ADMIN_PASSWORD)) { console.error('XATO: ADMIN_EMAIL va kuchli ADMIN_PASSWORD (8+ belgi, harf va raqam) kerak'); process.exit(1); }
      const d = S.db, a = d.users.find(u => u.roles.includes('admin')); const keep = { cats: d.cats, settings: { commission: d.settings.commission, demo: false } };
      Object.keys(d).forEach(k => { if (Array.isArray(d[k])) d[k] = []; }); Object.assign(d, keep);
      Object.assign(a, { name: 'Administrator', email: cfg.ADMIN_EMAIL, phone: cfg.ADMIN_PHONE, pw: win.__PW.make(cfg.ADMIN_PASSWORD), failed: 0, lockUntil: 0 }); d.users.push(a);
      ls.setItem(KEY, JSON.stringify(d));
    } else { S.db.settings.demo = true; ls.setItem(KEY, JSON.stringify(S.db)); }
    kv.set('bootstrapped', '1');
  }
  return { S, I18N, win, KEY,
    run(userId, lang, fn) { I18N.set(lang === 'ru' || lang === 'en' ? lang : 'uz'); S.__session(userId); try { return fn(S); } finally { S.__session(null); } },
    reseed() { if (!cfg.SEED_DEMO) return; S.reset(); S.db.settings.demo = true; ls.setItem(KEY, JSON.stringify(S.db)); },
  };
}
module.exports = { create };
