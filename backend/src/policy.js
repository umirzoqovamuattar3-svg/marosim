// Har bir RPC metodi uchun ruxsat qoidalari. Store metodlari chaqiruvchiga ishonadi, shuning uchun server tekshiradi.
const S_ = (v, n = 200) => String(v ?? '').slice(0, n);
const err = m => ({ err: m });
function build(engine) {
  const S = engine.S;
  const ev = id => S.db.events.find(e => e.id === id);
  const mine = (me, id) => { const e = ev(id); return e && e.orgId === me.id ? e : null; };
  const org = (me) => me.activeRole === 'organizer' && me.roles.includes('organizer');
  const admin = (me) => me.activeRole === 'admin' && me.roles.includes('admin');
  const NO = err('Ruxsat yo\'q'), E404 = err('Topilmadi');
  // policy(me, args) -> {err} yoki args (tozalangan massiv)
  const P = {
    // --- har qanday kirgan foydalanuvchi ---
    switchRole: { any: 1, f: (me, [r]) => [S_(r, 20)] },
    addRole: { any: 1, f: (me, [r]) => (['guest', 'organizer'].includes(r) ? [r] : NO) },
    updateProfile: { any: 1, f: (me, [p]) => {
      p = p || {}; const o = {};
      if (p.name !== undefined) { o.name = S_(p.name, 80).trim(); if (o.name.length < 5) return err("Ism-familiyani to'liq kiriting"); }
      if (p.email !== undefined) { o.email = S_(p.email, 120).trim(); if (!S.validate.email(o.email)) return err("Email noto'g'ri"); if (S.db.users.some(u => u.id !== me.id && u.email.toLowerCase() === o.email.toLowerCase())) return err("Bu email allaqachon ro'yxatdan o'tgan"); }
      if (p.prefs !== undefined) { const q = p.prefs || {}; o.prefs = { site: !!q.site, sms: !!q.sms, telegram: !!q.telegram, off: Array.isArray(q.off) ? q.off.map(x => S_(x, 30)).slice(0, 30) : [] }; }
      if (p.org !== undefined) { const q = p.org || {}, l = q.links || {}; o.org = { name: S_(q.name, 80), desc: S_(q.desc, 1500), logo: S_(q.logo, 400000), links: { telegram: S_(l.telegram, 120), instagram: S_(l.instagram, 120), web: S_(l.web, 200) }, pay: { card: S_((q.pay || {}).card, 30), holder: S_((q.pay || {}).holder, 60), note: S_((q.pay || {}).note, 200) } }; }
      return [o]; } },
    changePassword: { any: 1, f: (me, [a, b]) => [S_(a, 200), S_(b, 200)] },
    hold: { any: 1, f: (me, [eid, items]) => {
      const e = ev(eid); if (!e || e.status !== 'published') return E404;
      if (e.visibility === 'private' && !S.db.invites.some(i => i.eventId === e.id && (i.userId === me.id || i.phone === me.phone)) && e.orgId !== me.id) return NO;
      if (!Array.isArray(items) || !items.length || items.length > 10) return err('Bilet sonini tanlang');
      const clean = items.map(i => ({ typeId: S_(i.typeId, 40), qty: Math.floor(+i.qty) })).filter(i => i.qty > 0 && i.qty <= 100);
      return clean.length ? [eid, clean] : err('Bilet sonini tanlang'); } },
    releaseHold: { any: 1, f: (me, [g]) => { const h = S.getHold(g); return !h || h.userId === me.id ? [g] : NO; } },
    pay: { any: 1, f: (me, [g, o]) => { const h = S.getHold(g); if (h && h.userId !== me.id) return NO; o = o || {};
      return [g, { promo: S_(o.promo, 40), holders: Array.isArray(o.holders) ? o.holders.slice(0, 100).map(x => S_(x, 80)) : [] }]; } },
    markPaid: { any: 1, f: (me, [id, o]) => { const x = S.db.orders.find(r => r.id === id); o = o || {}; return x && x.userId === me.id ? [id, { ref: S_(o.ref, 60), receipt: typeof o.receipt === 'string' && o.receipt.startsWith('data:image/') ? o.receipt.slice(0, 400000) : '' }] : NO; } },
    cancelOrder: { any: 1, f: (me, [id]) => { const x = S.db.orders.find(r => r.id === id); return x && x.userId === me.id ? [id] : NO; } },
    confirmPayment: { f: (me, [id]) => { const x = S.db.orders.find(r => r.id === id); return x && ((org(me) && mine(me, x.eventId)) || admin(me)) ? [id] : NO; } },
    rejectPayment: { f: (me, [id, why]) => { const x = S.db.orders.find(r => r.id === id); return x && ((org(me) && mine(me, x.eventId)) || admin(me)) ? [id, S_(why, 300)] : NO; } },
    refundTicket: { any: 1, f: (me, [id]) => { const t = S.db.tickets.find(x => x.id === id); return t && t.userId === me.id ? [id] : NO; } },
    addReview: { any: 1, f: (me, [eid, , rating, text]) => { const e = ev(eid); if (!e) return E404; const c = S.canReview(e, me.id); if (!c.ok) return err(c.why); rating = Math.round(+rating); if (!(rating >= 1 && rating <= 5)) return err('Baho 1–5'); return [eid, me.id, rating, S_(text, 2000)]; } },
    openThread: { any: 1, f: (me, [eid, gid]) => { const e = ev(eid); if (!e) return E404; if (e.orgId === me.id) return S.user(gid) ? [eid, gid] : E404; return [eid, me.id]; } },
    sendMsg: { any: 1, f: (me, [th, text]) => { const t = S.db.threads.find(x => x.id === th); if (!t || (t.guestId !== me.id && t.orgId !== me.id)) return NO; text = S_(text, 2000).trim(); return text ? [th, text] : err('Xabar bo\'sh'); } },
    markRead: { any: 1, f: (me, [th]) => [th] },
    markAllRead: { any: 1, f: (me) => [me.id] },
    toggleSave: { any: 1, f: (me, [id]) => [S_(id, 40)] },
    toggleFollow: { any: 1, f: (me, [id]) => [S_(id, 40)] },
    fileComplaint: { any: 1, f: (me, [tt, id, r]) => [S_(tt, 20), S_(id, 40), S_(r, 1000)] },
    checkPromo: { any: 1, f: (me, [e, code, sub]) => { const x = ev(e && e.id ? e.id : e); return x ? [x, S_(code, 40), +sub || 0] : E404; } },
    // --- tashkilotchi ---
    saveEvent: { f: (me, [e, asNew]) => {
      if (!org(me) && !admin(me)) return NO; if (!e || typeof e !== 'object') return err('Noto\'g\'ri ma\'lumot');
      e = JSON.parse(JSON.stringify(e)); delete e._agg;
      if (asNew) { if (!org(me)) return NO; delete e.id; e.broadcasts = []; return [e, true]; }
      const old = admin(me) ? ev(e.id) : (org(me) ? mine(me, e.id) : null); if (!old) return NO;
      for (const k of ['id', 'orgId', 'status', 'token', 'createdAt', 'broadcasts', 'rejectReason', 'moderatedAt', 'moderatedBy']) if (old[k] !== undefined) e[k] = old[k];
      if (e.promos) e.promos = e.promos.slice(0, 50);
      return [e, false]; } },
    submitEvent: { f: (me, [id]) => (org(me) && mine(me, id) ? [id] : NO) },
    deleteEvent: { f: (me, [id]) => (ev(id) && ((org(me) && mine(me, id)) || admin(me)) ? [id] : NO) },
    cancelEvent: { f: (me, [id]) => (ev(id) && ((org(me) && mine(me, id)) || admin(me)) ? [id] : NO) },
    scan: { f: (me, [code, eid]) => (org(me) && mine(me, eid) ? [S_(code, 80), eid] : NO) },
    manualCheckin: { f: (me, [k, id]) => { const o = k === 'inv' || k === 'invite' ? S.db.invites.find(x => x.id === id) : S.db.tickets.find(x => x.id === id); return org(me) && o && mine(me, o.eventId) ? [k, id] : NO; } },
    undoCheckin: { f: (me, [k, id]) => { const o = k === 'inv' || k === 'invite' ? S.db.invites.find(x => x.id === id) : S.db.tickets.find(x => x.id === id); return org(me) && o && mine(me, o.eventId) ? [k, id] : NO; } },
    addInvite: { f: (me, [eid, g]) => { if (!org(me) || !mine(me, eid)) return NO; g = g || {}; const phone = S.normPhone(S_(g.phone, 20)); if (!S.validate.phone(phone)) return err('Telefon noto\'g\'ri'); if (S.db.invites.filter(i => i.eventId === eid).length >= 2000) return err('Mehmonlar chegarasi'); return [eid, { name: S_(g.name, 80).trim() || 'Mehmon', phone, plus: Math.max(0, Math.min(10, Math.floor(+g.plus || 0))) }]; } },
    delInvite: { f: (me, [id]) => { const i = S.db.invites.find(x => x.id === id); return org(me) && i && mine(me, i.eventId) ? [id] : NO; } },
    sendInvites: { f: (me, [eid, ids, ch]) => (org(me) && mine(me, eid) && Array.isArray(ids) ? [eid, ids.map(x => S_(x, 40)), ['sms', 'telegram', 'link'].includes(ch) ? ch : 'link'] : NO) },
    remind: { f: (me, [eid]) => (org(me) && mine(me, eid) ? [eid] : NO) },
    broadcast: { f: (me, [eid, aud, text]) => { text = S_(text, 1500).trim(); return org(me) && mine(me, eid) && text ? [eid, S_(aud, 40) || 'all', text] : NO; } },
    replyReview: { f: (me, [id, text]) => { const r = S.db.reviews.find(x => x.id === id); return org(me) && r && mine(me, r.eventId) ? [id, S_(text, 1500)] : NO; } },
    // --- administrator ---
    moderate: { f: (me, [id, ok, why]) => (admin(me) && ev(id) ? [id, !!ok, S_(why, 500)] : NO) },
    unlockUser: { f: (me, [id]) => (admin(me) && S.user(id) ? [id] : NO) },
    announce: { f: (me, [r, text]) => { text = S_(text, 1000).trim(); return admin(me) && text && ['all', 'guest', 'organizer'].includes(r) ? [r, text] : NO; } },
    blockUser: { f: (me, [id, b]) => (admin(me) && S.user(id) && id !== me.id ? [id, !!b] : NO) },
    setRoles: { f: (me, [id, roles]) => { if (!admin(me) || !S.user(id) || id === me.id || !Array.isArray(roles) || !roles.length) return NO; const r = [...new Set(roles.filter(x => ['guest', 'organizer', 'admin'].includes(x)))]; return r.length ? [id, r] : NO; } },
    approveOrganizer: { f: (me, [id, ok]) => (admin(me) && S.user(id) ? [id, !!ok] : NO) },
    saveCat: { f: (me, [c]) => { if (!admin(me) || !c) return NO; const o = {}; for (const [k, v] of Object.entries(c)) if (['string', 'number', 'boolean'].includes(typeof v)) o[k] = typeof v === 'string' ? S_(v, 60) : v; if (!o.name) return err('Nomi kerak'); return [o]; } },
    delCat: { f: (me, [id]) => (admin(me) ? [S_(id, 20)] : NO) },
    setSettings: { f: (me, [o]) => (admin(me) && o && typeof o === 'object' ? [o] : NO) },
    setCommission: { f: (me, [p]) => { p = +p; return admin(me) && p >= 0 && p <= 50 ? [p] : NO; } },
    resolveComplaint: { f: (me, [id, st, note]) => (admin(me) ? [id, ['dismissed', 'resolved'].includes(st) ? st : 'resolved', S_(note, 1000)] : NO) },
    hideReview: { f: (me, [id, h]) => (admin(me) && S.db.reviews.some(r => r.id === id) ? [id, !!h] : NO) },
    reset: { f: (me) => (admin(me) ? [] : NO) },
  };
  return P;
}
module.exports = { build };
