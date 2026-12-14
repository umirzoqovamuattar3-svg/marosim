// Foydalanuvchiga ko'rinadigan ma'lumot snapshoti (parol xeshlari, begona shaxsiy ma'lumotlar chiqarilmaydi)
const clone = o => JSON.parse(JSON.stringify(o));
function snapshot(S, me) {
  const db = S.db, now = Date.now();
  const isAdmin = !!me && me.activeRole === 'admin' && me.roles.includes('admin');
  const myEvents = new Set(db.events.filter(e => me && e.orgId === me.id).map(e => e.id));
  const myInv = me ? db.invites.filter(i => i.userId === me.id || (me.phone && i.phone === me.phone)) : [];
  const myTk = me ? db.tickets.filter(t => t.userId === me.id) : [];
  const related = new Set([...myInv.map(i => i.eventId), ...myTk.map(t => t.eventId)]);
  const full = e => isAdmin || myEvents.has(e.id);
  const visible = e => {
    if (full(e)) return true;
    if (e.status !== 'published' && e.status !== 'cancelled') return false;
    if (e.visibility === 'private') return related.has(e.id);
    return true;
  };
  const events = db.events.filter(visible).map(e => {
    if (full(e)) return clone(e);
    const c = clone(e); c.promos = []; c.token = ''; c.broadcasts = []; c.inviteMsg = '';
    const live = db.tickets.filter(t => t.eventId === e.id && t.status !== 'refunded');
    const holds = db.holds.filter(h => h.eventId === e.id && h.expires > now);
    const s = {}, h = {}; live.forEach(t => { s[t.typeId] = (s[t.typeId] || 0) + 1; }); holds.forEach(x => { h[x.typeId] = (h[x.typeId] || 0) + x.qty; });
    c._agg = { s, sa: live.length, h, ha: holds.reduce((a, x) => a + x.qty, 0),
      inv: db.invites.filter(i => i.eventId === e.id && i.status !== 'no').reduce((a, i) => a + 1 + i.plus, 0),
      att: live.filter(t => t.status === 'used').length + db.invites.filter(i => i.eventId === e.id && i.arrivedAt).reduce((a, i) => a + 1 + i.plus, 0) };
    return c;
  });
  const evIds = new Set(events.map(e => e.id));
  // buyers of my events: organizer needs their contacts
  const buyers = new Set(); if (me) db.tickets.forEach(t => { if (myEvents.has(t.eventId)) buyers.add(t.userId); });
  const payOrgs = new Set(me ? db.orders.filter(o => o.userId === me.id && o.status === 'awaiting').map(o => (db.events.find(e => e.id === o.eventId) || {}).orgId) : []);
  const users = db.users.map(u => {
    if (isAdmin || (me && u.id === me.id)) { const c = clone(u); delete c.pw; return c; }
    const c = { id: u.id, name: u.name, roles: u.roles, activeRole: u.activeRole, approved: u.approved, verified: u.verified, createdAt: u.createdAt, blocked: !!u.blocked, org: u.org ? { name: u.org.name, desc: u.org.desc, logo: u.org.logo, links: u.org.links, ...(payOrgs.has(u.id) ? { pay: u.org.pay } : {}) } : undefined, saved: [], following: [], prefs: { off: [] } };
    if (buyers.has(u.id)) { c.phone = u.phone; c.email = u.email; }
    return c;
  });
  const own = x => me && x.userId === me.id;
  const tickets = db.tickets.filter(t => isAdmin || own(t) || myEvents.has(t.eventId));
  const orders = db.orders.filter(o => isAdmin || own(o) || myEvents.has(o.eventId));
  const invites = db.invites.filter(i => isAdmin || myEvents.has(i.eventId) || myInv.includes(i)).map(i => ({ ...i, code: S.inviteCode(i) }));
  const reviews = db.reviews.filter(r => isAdmin || !r.hidden || myEvents.has(r.eventId)).filter(r => evIds.has(r.eventId) || isAdmin || true);
  const threads = me ? db.threads.filter(t => t.guestId === me.id || t.orgId === me.id) : [];
  const notifs = me ? db.notifs.filter(n => n.userId === me.id).slice(-200) : [];
  const holds = me ? db.holds.filter(h => h.userId === me.id) : [];
  return clone({ v: db.v, seq: db.seq, cats: db.cats, settings: db.settings, users, events, tickets, orders, invites, reviews, threads, notifs, holds,
    complaints: isAdmin ? db.complaints : [], audit: isAdmin ? db.audit.slice(-1000) : [], announcements: isAdmin ? (db.announcements || []) : [] });
}
function publicEvent(S, id, token) {
  const e = S.db.events.find(x => x.id === id); if (!e) return null;
  if (e.visibility === 'private' ? e.token !== token : e.status !== 'published' && e.status !== 'cancelled') return null;
  const now = Date.now(); const c = clone(e); c.promos = []; c.token = ''; c.broadcasts = []; c.inviteMsg = '';
  const live = S.db.tickets.filter(t => t.eventId === e.id && t.status !== 'refunded'), holds = S.db.holds.filter(h => h.eventId === e.id && h.expires > now);
  const s = {}, h = {}; live.forEach(t => { s[t.typeId] = (s[t.typeId] || 0) + 1; }); holds.forEach(x => { h[x.typeId] = (h[x.typeId] || 0) + x.qty; });
  c._agg = { s, sa: live.length, h, ha: holds.reduce((a, x) => a + x.qty, 0), inv: S.db.invites.filter(i => i.eventId === e.id && i.status !== 'no').reduce((a, i) => a + 1 + i.plus, 0), att: 0 };
  const o = S.user(e.orgId);
  return { event: c, org: o ? { id: o.id, name: o.name, roles: o.roles, activeRole: o.activeRole, approved: o.approved, verified: o.verified, createdAt: o.createdAt, org: o.org, saved: [], following: [], prefs: { off: [] } } : null };
}
module.exports = { snapshot, publicEvent };
