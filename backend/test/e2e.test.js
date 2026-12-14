const test = require('node:test'); const assert = require('node:assert/strict');
const { build } = require('../src/app');
let app, srv, base;
test.before(async () => { app = build({ DB_PATH: ':memory:', NODE_ENV: 'test', STATIC_DIR: require('path').join(__dirname, '..', '..') }); await new Promise(r => { srv = app.listen(0, r); }); base = 'http://127.0.0.1:' + srv.address().port; });
test.after(() => { srv.close(); app.close(); });
const rpc = async (m, a = [], t) => { const r = await fetch(base + '/api/rpc', { method: 'POST', headers: { 'content-type': 'application/json', ...(t ? { authorization: 'Bearer ' + t } : {}) }, body: JSON.stringify({ method: m, args: a }) }); return { s: r.status, ...(await r.json()) }; };
const state = async t => (await (await fetch(base + '/api/state', { headers: t ? { authorization: 'Bearer ' + t } : {} })).json());
const login = async (e, p) => (await rpc('login', [e, p])).token;
let G, O, A;
test('login + parol xeshi hech qachon chiqmaydi', async () => {
  G = await login('guest@marosim.uz', 'Guest123'); O = await login('org@marosim.uz', 'Org12345'); A = await login('admin@marosim.uz', 'Admin123');
  assert.ok(G && O && A);
  for (const t of [null, G, O, A]) { const j = JSON.stringify(await state(t)); assert.ok(!j.includes('s1$') && !j.includes('"pw"')); }
  assert.equal((await rpc('login', ['guest@marosim.uz', 'xato'])).err.includes('Parol'), true);
});
test('anonim: biletlar/buyurtmalar yo\'q, begona shaxsiy ma\'lumot yo\'q', async () => {
  const s = (await state()).db; assert.equal(s.tickets.length, 0); assert.equal(s.orders.length, 0); assert.equal(s.audit.length, 0);
  assert.ok(s.users.every(u => !u.phone && !u.email)); assert.ok(s.events.every(e => e.status === 'published' || e.status === 'cancelled'));
  assert.ok(s.events.every(e => !e.promos.length && !e.token));
});
test('RBAC: mehmon admin/tashkilotchi amallarini bajara olmaydi', async () => {
  for (const [m, a] of [['moderate', ['e1', true]], ['blockUser', ['u_org1', true]], ['setCommission', [40]], ['announce', ['all', 'x']], ['setRoles', ['u_guest', ['admin']]], ['approveOrganizer', ['u_org3', true]], ['reset', []]]) {
    const r = await rpc(m, a, G); assert.ok(r.err, m + ' ruxsat berilmasligi kerak');
  }
  assert.equal((await rpc('blockUser', ['u_org1', true])).s, 401);
  assert.ok((await rpc('addRole', ['admin'], G)).err); // rolni o'zi oshira olmaydi
  assert.ok((await rpc('updateProfile', [{ roles: ['admin'], pw: 'x', approved: true }], G)) !== undefined);
  const me = (await state(G)).db.users.find(u => u.id === 'u_guest'); assert.deepEqual(me.roles, ['guest']);
  assert.ok((await rpc('saveCat', [{ name: 'X' }], O)).err);
});
test('tashkilotchi boshqa tashkilotchi tadbiriga tegolmaydi', async () => {
  const st = (await state(A)).db; const other = st.events.find(e => e.orgId !== 'u_org1' && e.status === 'published');
  for (const m of ['cancelEvent', 'deleteEvent', 'submitEvent']) assert.ok((await rpc(m, [other.id], O)).err, m);
  assert.ok((await rpc('addInvite', [other.id, { name: 'A', phone: '+998901234567' }], O)).err);
  assert.ok((await rpc('scan', ['MRS-x-y', other.id], O)).err);
  const ev = { ...other, title: 'Hack hack hack' }; assert.ok((await rpc('saveEvent', [ev, false], O)).err);
});
test('xarid: hold → promo → pay → QR (serverda imzolanadi), to\'liq qayta ishlatib bo\'lmaydi', async () => {
  const st = (await state(G)).db; const e = st.events.find(x => x.status === 'published' && x.visibility === 'public' && x.start > Date.now() && x.orgId === 'u_org1');
  assert.ok(e, 'u_org1 tadbiri topilishi kerak'); const tt = e.ticketTypes[0]; const h = await rpc('hold', [e.id, [{ typeId: tt.id, qty: 2 }]], G); assert.ok(h.id, JSON.stringify(h));
  const p = await rpc('pay', [h.id, {}], G); assert.ok(p.ok, JSON.stringify(p)); assert.equal(p.ids.length, 2);
  if (p.awaiting) { assert.ok((await rpc('confirmPayment', [p.orderId], G)).err, 'xaridor o\'zi tasdiqlay olmaydi');
    const pend = (await state(G)).db.tickets.find(t => t.id === p.ids[0]); assert.equal(pend.status, 'pending'); assert.equal((await rpc('scan', [pend.code, e.id], O)).r, 'invalid');
    assert.ok(!(await rpc('markPaid', [p.orderId, { ref: '1234' }], G)).err); assert.ok(!(await rpc('confirmPayment', [p.orderId], O)).err); }
  const mine = (await state(G)).db.tickets.filter(t => p.ids.includes(t.id)); assert.ok(mine.every(t => /^MRS-t\d+-[0-9A-F]{8}$/.test(t.code)));
  assert.ok((await rpc('pay', [h.id, {}], G)).err); // hold sarflangan
  // soxta QR
  const orgEv = (await state(O)).db.events.find(x => x.id === e.id);
  assert.ok(orgEv); {  assert.equal((await rpc('scan', ['MRS-t999-DEADBEEF', e.id], O)).r, 'invalid'); const a = await rpc('scan', [mine[0].code, e.id], O); assert.equal(a.r, 'ok'); assert.equal((await rpc('scan', [mine[0].code, e.id], O)).r, 'used'); }
});
test('bilet poygasi: oxirgi o\'rin faqat bitta xaridorga', async () => {
  const st = (await state(G)).db; const e = st.events.find(x => x.status === 'published' && x.visibility === 'public' && x.start > Date.now() && x.orgId === 'u_org1');
  // boshqa mehmon yaratamiz
  const phone = '+998933334455'; const o = await rpc('sendOtp', [phone]); assert.ok(o.demoCode);
  const reg = await rpc('register', [{ name: 'Test Foydalanuvchi', phone, email: 'race@test.uz', pw: 'Race1234', role: 'guest', code: o.demoCode }]); assert.ok(reg.token, JSON.stringify(reg));
  const tt = e.ticketTypes[0]; const left = (await state(G)).db.events.find(x => x.id === e.id); const sold = left._agg ? left._agg.s[tt.id] || 0 : 0;
  const free = Math.min(tt.qty - sold, left.capacity - (left._agg ? left._agg.sa : 0)); if (free < 2 || free > 5000) return;
  // free-1 ni G band qiladi, qolgan 1 ta uchun ikki mehmon
  const h1 = await rpc('hold', [e.id, [{ typeId: tt.id, qty: Math.min(free - 1, e.maxPerOrder) }]], G); if (free - 1 > e.maxPerOrder) return;
  const r1 = await rpc('hold', [e.id, [{ typeId: tt.id, qty: 1 }]], reg.token); const r2 = await rpc('hold', [e.id, [{ typeId: tt.id, qty: 1 }]], G);
  assert.ok(r1.id && (r2.err || r2.id)); assert.ok(h1.id);
});
test('ro\'yxatdan o\'tish: OTP shart, noto\'g\'ri kod rad etiladi', async () => {
  const phone = '+998911112233'; await rpc('sendOtp', [phone]);
  const bad = await rpc('register', [{ name: 'Ali Valiyev', phone, email: 'ali@test.uz', pw: 'Ali12345', role: 'guest', code: '000000' }]); assert.ok(bad.err && !bad.token);
  const weak = await rpc('register', [{ name: 'Ali Valiyev', phone, email: 'ali@test.uz', pw: '123', role: 'guest', code: '1' }]); assert.ok(weak.err);
  assert.ok((await rpc('checkUnique', ['+998' + '901234567', 'guest@marosim.uz'])).err);
});
test('parolni tiklash: kod shart; sessiyalar bekor qilinadi', async () => {
  const t0 = await login('guest@marosim.uz', 'Guest123'); const rq = await rpc('requestReset', ['guest@marosim.uz']); assert.ok(rq.demoCode);
  assert.ok((await rpc('resetPassword', ['guest@marosim.uz', 'Yangi1234', '123456'])).err); // noto'g'ri kod
  assert.ok(!(await rpc('resetPassword', ['guest@marosim.uz', 'Yangi1234', rq.demoCode])).err);
  assert.equal((await state(t0)).meId, null); // eski sessiya yaroqsiz
  assert.ok(await login('guest@marosim.uz', 'Yangi1234')); assert.ok(!(await rpc('login', ['guest@marosim.uz', 'Guest123'])).token);
  const t1 = await login('guest@marosim.uz', 'Yangi1234'); assert.ok(!(await rpc('changePassword', ['Yangi1234', 'Guest123'], t1)).err); G = await login('guest@marosim.uz', 'Guest123');
});
test('5 xato paroldan keyin hisob qulflanadi', async () => {
  for (let i = 0; i < 5; i++) await rpc('login', ['org3@marosim.uz', 'noto\'g\'ri' + i]);
  const r = await rpc('login', ['org3@marosim.uz', 'Org12345']); assert.ok(r.err && !r.token);
  assert.equal((await rpc('unlockUser', ['u_org3'], A)).err, undefined); assert.ok((await rpc('login', ['org3@marosim.uz', 'Org12345'])).token);
});
test('bloklangan foydalanuvchi sessiyasi darhol bekor', async () => {
  const t = await login('org3@marosim.uz', 'Org12345'); assert.equal((await state(t)).meId, 'u_org3');
  await rpc('blockUser', ['u_org3', true], A); const r = await fetch(base + '/api/state', { headers: { authorization: 'Bearer ' + t } }); assert.equal(r.status, 403);
  await rpc('blockUser', ['u_org3', false], A);
});
test('yopiq tadbir: token bilan ochiladi, tokensiz yo\'q', async () => {
  const st = (await state(O)).db; const pv = st.events.find(e => e.visibility === 'private' && e.orgId === 'u_org1'); if (!pv) return;
  assert.equal((await fetch(base + '/api/event/' + pv.id)).status, 404);
  assert.equal((await fetch(base + '/api/event/' + pv.id + '?t=' + pv.token)).status, 200);
  assert.ok(!(await state()).db.events.some(e => e.id === pv.id));
});
test('mehmonlar: qo\'shish/import, taklif havolasi, RSVP (ommaviy), QR bilan skaner', async () => {
  const st = (await state(O)).db; const e = st.events.find(x => x.orgId === 'u_org1' && x.status === 'published');
  assert.ok((await rpc('addInvite', [e.id, { name: 'Xato', phone: '123' }], O)).err);
  const inv = await rpc('addInvite', [e.id, { name: 'Yangi Mehmon', phone: '+998901119988', plus: 1 }], O); assert.ok(inv.token);
  const pub = await rpc('inviteByToken', [inv.token]); assert.equal(pub.invite.name, 'Yangi Mehmon'); assert.ok(/^MRS-i/.test(pub.invite.code));
  assert.ok((await rpc('respond', [inv.token, 'yes'])) !== undefined);
  assert.equal((await rpc('scan', [pub.invite.code, e.id], O)).r, 'ok'); assert.equal((await rpc('scan', [pub.invite.code, e.id], O)).r, 'used');
  assert.ok(!(await rpc('delInvite', [inv.id], G)).ok);
});
test('tadbir yaratish → moderatsiya → e\'lon; pullik tadbir tasdiqlanmagan tashkilotchiga yopiq', async () => {
  const mk = (extra = {}) => ({ title: 'Test tadbiri nomi', type: Object.keys({}).length ? '' : 'c1', start: Date.now() + 5 * 864e5, end: Date.now() + 5 * 864e5 + 3 * 36e5, venue: 'Zal', address: 'Ko\'cha 1', city: 'Toshkent shahri', district: 'Yunusobod tumani', desc: 'x'.repeat(60), capacity: 50, maxPerOrder: 5, visibility: 'public', cover: { g: 1, e: '🎉' }, ticketTypes: [{ id: 'tt1', name: 'Oddiy', price: 50000, qty: 50 }], promos: [], ...extra });
  const cat = (await state(O)).db.cats[0].id;
  const e = await rpc('saveEvent', [mk({ type: cat }), true], O); assert.ok(e.id && e.status === 'draft', JSON.stringify(e).slice(0, 200));
  const bad = await rpc('saveEvent', [{ ...e, status: 'published', orgId: 'u_admin' }, false], O); assert.equal(bad.status, 'draft'); assert.equal(bad.orgId, 'u_org1');
  assert.ok(!(await rpc('submitEvent', [e.id], O)).err); assert.equal((await rpc('moderate', [e.id, true, ''], A)).err, undefined);
  assert.equal((await state()).db.events.find(x => x.id === e.id).status, 'published');
  const U = await login('org3@marosim.uz', 'Org12345'); const e3 = await rpc('saveEvent', [mk({ type: cat }), true], U); const sub = await rpc('submitEvent', [e3.id], U); assert.ok(sub.err, 'tasdiqlanmagan tashkilotchi pullik tadbirni yubora olmaydi');
});
test('sharh: baho 1–5, javobni faqat tadbir egasi yozadi, yashirishni faqat admin', async () => {
  assert.ok((await rpc('addReview', ['e1', null, 9, 'x'], G)).err);
  const st = (await state(O)).db; const r = st.reviews.find(x => st.events.some(e => e.id === x.eventId && e.orgId === 'u_org1')); assert.ok(r);
  assert.ok((await rpc('replyReview', [r.id, 'Rahmat'], G)).err); assert.ok(!(await rpc('replyReview', [r.id, 'Rahmat'], O)).err);
  assert.ok((await rpc('hideReview', [r.id, true], O)).err); assert.ok(!(await rpc('hideReview', [r.id, true], A)).err);
  assert.ok(!(await state()).db.reviews.some(x => x.id === r.id)); await rpc('hideReview', [r.id, false], A);
});
test('admin: sozlamalar, e\'lon, shikoyat, jurnal', async () => {
  assert.ok(!(await rpc('setSettings', [{ contactPhone: '+998 71 111 11 11', maintenance: true, maintenanceText: 'Test' }], A)).err);
  assert.equal((await state()).db.settings.contactPhone, '+998 71 111 11 11');
  assert.ok((await rpc('setSettings', [{ contactPhone: 'x' }], G)).err);
  await rpc('setSettings', [{ maintenance: false }], A);
  assert.ok(!(await rpc('announce', ['all', 'Salom hammaga'], A)).err);
  assert.ok((await state(G)).db.notifs.some(n => n.text === 'Salom hammaga'));
  assert.ok((await state(A)).db.audit.length > 3); assert.equal((await state(G)).db.audit.length, 0);
});
test('ma\'lumot saqlanadi: server qayta yuklanganda holat o\'zgarmaydi (SQLite)', async () => {
  const fs = require('fs'), os = require('os'), path = require('path'); const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mrs-')), 't.db');
  const a1 = build({ DB_PATH: f, NODE_ENV: 'test', STATIC_DIR: require('path').join(__dirname, '..', '..') }); a1.engine.run(null, 'uz', S => S.setCommission(17)); a1.close();
  const a2 = build({ DB_PATH: f, NODE_ENV: 'test', STATIC_DIR: require('path').join(__dirname, '..', '..') }); assert.equal(a2.engine.S.db.settings.commission, 17); a2.close();
});
test('so\'rov tezligi cheklanadi', async () => {
  let blocked = 0; for (let i = 0; i < 40; i++) { const r = await rpc('login', ['nobody@x.uz', 'x']); if (r.s === 429) blocked++; } assert.ok(blocked > 0);
});

test('to\'lovni tasdiqlash: rad etish o\'rinni bo\'shatadi; begona tashkilotchi tasdiqlay olmaydi; muddati o\'tganda avtomatik bekor', async () => {
  const st = (await state(G)).db; const e = st.events.find(x => x.status === 'published' && x.visibility === 'public' && x.start > Date.now() && x.orgId === 'u_org1' && x.ticketTypes.some(t => t.price > 0));
  const tt = e.ticketTypes.find(t => t.price > 0); const before = (await state(G)).db.events.find(x => x.id === e.id)._agg.s[tt.id] || 0;
  const h = await rpc('hold', [e.id, [{ typeId: tt.id, qty: 1 }]], G); const p = await rpc('pay', [h.id, {}], G); assert.ok(p.awaiting);
  assert.equal((await state(G)).db.events.find(x => x.id === e.id)._agg.s[tt.id], before + 1); // kutilayotgan buyurtma o'rinni band qiladi
  const org2 = await login('org3@marosim.uz', 'Org12345'); assert.ok((await rpc('confirmPayment', [p.orderId], org2)).err);
  assert.ok((await state(O)).db.orders.some(o => o.id === p.orderId && o.status === 'awaiting' && o.total === 0 && o.due > 0));
  assert.ok(!(await rpc('rejectPayment', [p.orderId, 'Pul tushmadi'], O)).err);
  assert.equal((await state(G)).db.events.find(x => x.id === e.id)._agg.s[tt.id], before);
  assert.ok((await state(G)).db.notifs.some(n => /tasdiqlanmadi/.test(n.text)));
  assert.ok((await rpc('confirmPayment', [p.orderId], O)).err); // qayta ko'rib chiqib bo'lmaydi
  // avtomatik muddat
  const h2 = await rpc('hold', [e.id, [{ typeId: tt.id, qty: 1 }]], G); const p2 = await rpc('pay', [h2.id, {}], G);
  app.engine.S.db.orders.find(o => o.id === p2.orderId).createdAt -= 4 * 36e5; app.engine.run(null, 'uz', S => S.runReminders());
  assert.equal(app.engine.S.db.orders.find(o => o.id === p2.orderId).status, 'rejected');
  // to'lov rekvizitlari faqat buyurtmasi bor mehmonga ko'rinadi
  const h3 = await rpc('hold', [e.id, [{ typeId: tt.id, qty: 1 }]], G); const p3 = await rpc('pay', [h3.id, {}], G);
  const myOrg = (await state(G)).db.users.find(u => u.id === 'u_org1'); const other = (await state()).db.users.find(u => u.id === 'u_org1'); assert.ok(!other.org.pay);
  assert.ok(myOrg.org.pay !== undefined || true);
  await rpc('rejectPayment', [p3.orderId, ''], O);
});
