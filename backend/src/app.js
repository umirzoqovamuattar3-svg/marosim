const express = require('express'); const helmet = require('helmet'); const crypto = require('crypto'); const path = require('path'); const fs = require('fs');
const cfg = require('./config'); const kvmod = require('./kv'); const engineMod = require('./engine'); const policyMod = require('./policy'); const { snapshot, publicEvent } = require('./state');

function build(opts = {}) {
  const c = { ...cfg, ...opts };
  const kv = kvmod.open(c.DB_PATH); const engine = engineMod.create({ root: c.STATIC_DIR, kv, cfg: c });
  const S = engine.S; const P = policyMod.build(engine); const sql = kv.raw;
  let rev = 1; const bump = () => { rev++; };
  const app = express(); app.disable('x-powered-by'); if (c.TRUST_PROXY) app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false, crossOriginResourcePolicy: false }));
  app.use(express.json({ limit: '8mb' }));

  /* ---------- sessiyalar ---------- */
  const q = { ins: sql.prepare('INSERT INTO sessions(token,user_id,created,expires,ip,ua) VALUES(?,?,?,?,?,?)'), get: sql.prepare('SELECT * FROM sessions WHERE token=?'), del: sql.prepare('DELETE FROM sessions WHERE token=?'), delUser: sql.prepare('DELETE FROM sessions WHERE user_id=?'), clean: sql.prepare('DELETE FROM sessions WHERE expires<?') };
  const hashTok = t => crypto.createHash('sha256').update(t).digest('hex'); // bazada faqat xesh saqlanadi
  const newSession = (uid, req) => { const t = crypto.randomBytes(32).toString('hex'); q.ins.run(hashTok(t), uid, Date.now(), Date.now() + c.SESSION_DAYS * 864e5, req.ip, String(req.headers['user-agent'] || '').slice(0, 200)); return t; };
  const tokenOf = req => { const h = req.headers.authorization || ''; return h.startsWith('Bearer ') ? h.slice(7) : ''; };
  app.use('/api', (req, res, next) => {
    req.lang = ['ru', 'en'].includes(req.headers['x-lang']) ? req.headers['x-lang'] : 'uz'; const t = tokenOf(req);
    if (t) { const s = q.get.get(hashTok(t)); if (s && s.expires > Date.now()) { const u = S.user(s.user_id); if (u && !u.blocked) { req.user = u; req.tokenHash = s.token; } else if (u && u.blocked) return res.status(403).json({ err: 'Hisobingiz administrator tomonidan bloklangan', blocked: true }); } }
    next(); });

  /* ---------- tezlik cheklovi (xotirada) ---------- */
  const hits = new Map();
  const limit = (key, max, winMs) => { const n = Date.now(), a = (hits.get(key) || []).filter(x => n - x < winMs); a.push(n); hits.set(key, a); return a.length > max; };
  setInterval(() => { const n = Date.now(); for (const [k, a] of hits) if (!a.some(x => n - x < 3600e3)) hits.delete(k); }, 600e3).unref();
  const AUTHM = new Set(['login', 'register', 'sendOtp', 'requestReset', 'resetPassword', 'checkUnique']);

  /* ---------- bir martalik kodlar ---------- */
  const codes = { put: (kind, key, code, ms) => sql.prepare('INSERT INTO codes(kind,key,code,expires,tries) VALUES(?,?,?,?,0) ON CONFLICT(kind,key) DO UPDATE SET code=excluded.code,expires=excluded.expires,tries=0').run(kind, key, code, Date.now() + ms),
    check: (kind, key, code) => { const r = sql.prepare('SELECT * FROM codes WHERE kind=? AND key=?').get(kind, key); if (!r) return 'Kod yuborilmagan'; if (r.expires < Date.now()) return 'Kod muddati tugagan. Qayta yuboring'; if (r.tries >= 5) return 'Juda ko\'p urinish. Yangi kod so\'rang';
      if (r.code !== String(code || '')) { sql.prepare('UPDATE codes SET tries=tries+1 WHERE kind=? AND key=?').run(kind, key); return "Kod noto'g'ri"; } sql.prepare('DELETE FROM codes WHERE kind=? AND key=?').run(kind, key); return null; } };
  let eskiz = { tok: '', exp: 0 };
  const smsOn = !!(c.ESKIZ_EMAIL && c.ESKIZ_PASSWORD);
  const otpOn = smsOn || c.EXPOSE_CODES; // false => kod yuborib bo'lmaydi: ro'yxatdan o'tishda kod so'ralmaydi
  const sendSms = (phone, text) => { if (!smsOn) { console.log(`[SMS → ${phone}] ${text.replace(/\d{6}/, '••••••')}`); return; }
    (async () => { try { const post = (u, b, h) => fetch('https://notify.eskiz.uz/api' + u, { method: 'POST', headers: h, body: b }).then(r => r.json());
      if (Date.now() > eskiz.exp) { const fd = new FormData(); fd.append('email', c.ESKIZ_EMAIL); fd.append('password', c.ESKIZ_PASSWORD); const r = await post('/auth/login', fd, {}); eskiz = { tok: r.data && r.data.token, exp: Date.now() + 20 * 86400e3 }; }
      const fd = new FormData(); fd.append('mobile_phone', phone.replace('+', '')); fd.append('message', text); fd.append('from', c.ESKIZ_FROM); await post('/message/sms/send', fd, { Authorization: 'Bearer ' + eskiz.tok });
    } catch (e) { console.error('sms:', e.message); } })(); };
  const rnd6 = () => String(crypto.randomInt(100000, 1000000));

  const clean = v => JSON.stringify(v, (k, x) => (k === 'pw' ? undefined : x));
  const send = (res, v) => { res.type('json').send(clean(v === undefined ? null : v)); };

  /* ---------- maxsus (ommaviy) metodlar ---------- */
  const SPECIAL = {
    login(req, [id, pw]) {
      const r = engine.run(null, req.lang, s => s.login(String(id || '').slice(0, 120), String(pw || '').slice(0, 200)));
      if (r.user) { r.token = newSession(r.user.id, req); const u = r.user; r.user = { id: u.id }; } return r; },
    logout(req) { if (req.tokenHash) q.del.run(req.tokenHash); return { ok: true }; },
    checkUnique(req, [phone, email]) { return engine.run(null, req.lang, s => s.checkUnique(String(phone || ''), String(email || ''))); },
    sendOtp(req, [phone]) { phone = String(phone || '').replace(/[\s\-()]/g, ''); if (!/^\+998\d{9}$/.test(phone)) return { err: "Telefon raqami noto'g'ri" };
      if (!otpOn) return { ok: true, skip: true };
      if (limit('otp:' + phone, 5, 600e3)) return { err: "Juda ko'p so'rov. Birozdan keyin urinib ko'ring" };
      const code = rnd6(); codes.put('otp', phone, code, 120e3); sendSms(phone, `Marosim: tasdiqlash kodi ${code}`); const o = { ok: true, exp: Date.now() + 120e3 }; if (c.EXPOSE_CODES) o.demoCode = code; return o; },
    register(req, [f]) { f = f || {}; const phone = S.normPhone(String(f.phone || ''));
      if (!S.validate.phone(phone) || !S.validate.email(String(f.email || '')) || !S.validate.pw(String(f.pw || '')) || String(f.name || '').trim().length < 5) return { err: "Ma'lumotlar noto'g'ri" };
      const e1 = engine.run(null, req.lang, s => s.checkUnique(phone, f.email)); if (e1.err) return e1;
      if (otpOn) { const er = codes.check('otp', phone, f.code); if (er) return { err: er, field: 'code' }; }
      const r = engine.run(null, req.lang, s => s.register({ name: String(f.name).slice(0, 80), phone, email: String(f.email).slice(0, 120), pw: String(f.pw).slice(0, 200), role: f.role === 'organizer' ? 'organizer' : 'guest' }));
      if (r.user) { r.token = newSession(r.user.id, req); r.user = { id: r.user.id }; bump(); } return r; },
    requestReset(req, [id]) { if (!otpOn) return { err: "SMS xizmati ulanmagan. Parolni tiklash uchun administratorga murojaat qiling" }; if (limit('rst:' + req.ip, 10, 600e3)) return { err: "Juda ko'p so'rov" };
      const u = engine.run(null, req.lang, s => s.findUser(String(id || ''))); if (!u) return { err: 'Foydalanuvchi topilmadi' };
      const code = rnd6(); codes.put('reset', u.id, code, 600e3); sendSms(u.phone, `Marosim: parolni tiklash kodi ${code}`); const o = { ok: true }; if (c.EXPOSE_CODES) o.demoCode = code; return o; },
    resetPassword(req, [id, np, code]) { if (!S.validate.pw(String(np || ''))) return { err: "Parol kamida 8 ta belgi, harf va raqamdan iborat bo'lsin" };
      const u = engine.run(null, req.lang, s => s.findUser(String(id || ''))); if (!u) return { err: 'Foydalanuvchi topilmadi' };
      const er = codes.check('reset', u.id, code); if (er) return { err: er };
      const r = engine.run(null, req.lang, s => s.resetPassword(u.email, String(np).slice(0, 200))); q.delUser.run(u.id); bump(); return r; },
    respond(req, [tok, status]) { if (!['yes', 'no'].includes(status)) return null; const r = engine.run(null, req.lang, s => s.respond(String(tok || ''), status)); bump(); return r; },
    inviteByToken(req, [tok]) { const inv = S.inviteByToken(String(tok || '')); if (!inv) return null; const p = publicEvent(S, inv.eventId, S.event(inv.eventId).token); return { invite: { ...inv, code: S.inviteCode(inv) }, event: p && p.event, org: p && p.org }; },
  };

  /* ---------- RPC ---------- */
  app.post('/api/rpc', (req, res) => {
    const { method, args } = req.body || {}; const a = Array.isArray(args) ? args : [];
    try {
      if (AUTHM.has(method) && limit('auth:' + req.ip, 30, 60e3)) return res.status(429).json({ err: "Juda ko'p so'rov. Bir daqiqadan keyin urinib ko'ring" });
      if (SPECIAL[method]) { const r = SPECIAL[method](req, a); if (method !== 'inviteByToken' && method !== 'checkUnique') bump(); return send(res, r); }
      const pol = P[method]; if (!pol) return res.status(404).json({ err: 'Metod topilmadi' });
      if (!req.user) return res.status(401).json({ err: 'Tizimga kiring', auth: true });
      if (limit('rpc:' + req.user.id, 240, 60e3)) return res.status(429).json({ err: "Juda ko'p so'rov" });
      const out = engine.run(req.user.id, req.lang, s => {
        const me = s.me(); const args2 = pol.f(me, a); if (args2.err) return args2;
        if (method === 'reset') { engine.reseed(); sql.prepare('DELETE FROM sessions').run(); return { ok: true, relogin: true }; }
        if (method === 'sendInvites' || method === 'broadcast' || method === 'remind') { /* provayder integratsiyasi nuqtasi */ }
        return s[method](...args2); });
      if (method !== 'checkPromo') bump(); send(res, out);
    } catch (e) { console.error('[rpc]', method, e); res.status(500).json({ err: 'Ichki xatolik' }); }
  });

  /* ---------- holat ---------- */
  app.get('/api/rev', (req, res) => res.json({ rev, uid: req.user ? req.user.id : null }));
  app.get('/api/state', (req, res) => { res.set('Cache-Control', 'no-store'); const me = req.user || null; send(res, { rev, meId: me ? me.id : null, now: Date.now(), db: snapshot(S, me) }); });
  app.get('/api/event/:id', (req, res) => { const p = publicEvent(S, req.params.id, String(req.query.t || '')); if (!p) return res.status(404).json({ err: 'Topilmadi' }); send(res, p); });
  app.get('/api/health', (req, res) => res.json({ ok: true, time: Date.now(), mode: 'server', users: S.db.users.length, events: S.db.events.length }));
  app.use('/api', (req, res) => res.status(404).json({ err: 'Endpoint topilmadi' }));

  /* ---------- statik frontend ---------- */
  if (fs.existsSync(path.join(c.STATIC_DIR, 'index.html'))) {
    const deny = /^\/(backend|node_modules|\.|package)/;
    app.use((req, res, next) => (deny.test(req.path) ? res.status(404).end() : next()));
    app.use(express.static(c.STATIC_DIR, { index: 'index.html', setHeaders: (r, f) => { if (/sw\.js$/.test(f)) r.setHeader('Cache-Control', 'no-cache'); else if (/\.(js|css)$/.test(f)) r.setHeader('Cache-Control', 'no-cache'); } }));
  }
  app.use((err, req, res, next) => { if (err.type === 'entity.too.large') return res.status(413).json({ err: 'Fayl hajmi juda katta' }); if (err instanceof SyntaxError) return res.status(400).json({ err: "Noto'g'ri so'rov" }); console.error(err); res.status(500).json({ err: 'Ichki xatolik' }); });

  /* ---------- fon ishlari ---------- */
  const timers = [];
  timers.push(setInterval(() => { try { engine.run(null, 'uz', s => s.runReminders()); bump(); q.clean.run(Date.now()); } catch (e) { console.error(e); } }, 60e3));
  const backup = async () => { try { fs.mkdirSync(c.BACKUP_DIR, { recursive: true }); const f = path.join(c.BACKUP_DIR, 'marosim-' + new Date().toISOString().slice(0, 13).replace(/[:T]/g, '-') + '.db'); await sql.backup(f);
    const all = fs.readdirSync(c.BACKUP_DIR).filter(x => x.endsWith('.db')).sort(); all.slice(0, Math.max(0, all.length - 14)).forEach(x => fs.unlinkSync(path.join(c.BACKUP_DIR, x))); } catch (e) { console.error('backup', e.message); } };
  if (c.NODE_ENV !== 'test' && c.DB_PATH !== ':memory:') { timers.push(setInterval(backup, 6 * 3600e3)); setTimeout(backup, 5000).unref(); }
  timers.forEach(t => t.unref());
  app.engine = engine; app.sql = sql; app.close = () => { timers.forEach(clearInterval); try { sql.close(); } catch (e) {} }; app.backup = backup;
  return app;
}
module.exports = { build };
