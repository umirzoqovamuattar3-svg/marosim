/* Serverga ulanish qatlami. Store metodlari avvalgidek sinxron ishlaydi, lekin amallar serverda bajariladi. */
(function(){
  if(!window.__REMOTE) return;
  const S=window.Store; const TK='mrs_token', CK='mrs_snap';
  let token=LS.get(TK,''), rev=0, offline=!!window.__OFFLINE, uidSeen=null;
  const OFFMSG="Serverga ulanib bo'lmadi. Internetni tekshiring — amal bajarilmadi";

  function xhr(method,url,body){
    if(offline&&url!=='/api/state'&&!url.startsWith('/api/rev')) return {offline:true,err:OFFMSG};
    try{ const x=new XMLHttpRequest(); x.open(method,url,false); x.setRequestHeader('X-Lang',I18N.lang); if(token) x.setRequestHeader('Authorization','Bearer '+token);
      if(body!==undefined){ x.setRequestHeader('Content-Type','application/json') } x.send(body!==undefined?JSON.stringify(body):null);
      let j=null; try{ j=JSON.parse(x.responseText) }catch(e){}
      if(x.status===0) throw new Error('net'); setOffline(false);
      if(j===null&&x.status>=500) return {err:"Server xatosi"}; return j===null?{err:'Xatolik ('+x.status+')',status:x.status}:(x.status>=400&&j&&!j.err?{...j,err:'Xatolik ('+x.status+')',status:x.status}:j);
    }catch(e){ setOffline(true); return {offline:true,err:OFFMSG} }
  }
  function setOffline(v){ if(offline===v) return; offline=v; bar(); }
  function bar(){ let b=document.getElementById('offBar'); if(!offline){ b&&b.remove(); return }
    if(!document.body) return addEventListener('DOMContentLoaded',bar); if(b) return; b=document.createElement('div'); b.id='offBar'; b.setAttribute('role','status');
    b.textContent=t("Offline rejim: oxirgi saqlangan ma'lumot ko'rsatilmoqda. Biletlaringizni ko'rishingiz mumkin."); document.body.prepend(b); }

  function apply(d){ S.__db(d.db); S.__session(d.meId); rev=d.rev; uidSeen=d.meId; if(token&&!d.meId){ token=''; LS.set(TK,'') }
    try{ if(d.meId){ const s=JSON.stringify(d); if(s.length<4.5e6) localStorage.setItem(CK,s); else localStorage.removeItem(CK) } else localStorage.removeItem(CK) }catch(e){} }
  function refresh(){ const d=xhr('GET','/api/state'); if(d&&d.db){ apply(d); return true } return false }
  function fromCache(){ try{ const d=JSON.parse(localStorage.getItem(CK)); if(d&&d.db){ S.__db(d.db); S.__session(d.meId); return true } }catch(e){} return false }

  if(offline){ fromCache() } else if(!refresh()){ setOffline(true); fromCache() }

  const rpc=(m,args)=>xhr('POST','/api/rpc',{method:m,args});
  const authFail=r=>{ if(r&&r.auth){ token=''; LS.set(TK,''); refresh(); } return r };
  // oddiy: server natijasini qaytaradi va holatni yangilaydi
  const MUT=['switchRole','addRole','updateProfile','changePassword','hold','releaseHold','pay','refundTicket','markPaid','cancelOrder','confirmPayment','rejectPayment','addReview','openThread','sendMsg','markRead','markAllRead','toggleSave','toggleFollow','fileComplaint',
    'saveEvent','submitEvent','deleteEvent','cancelEvent','scan','manualCheckin','undoCheckin','addInvite','delInvite','sendInvites','remind','broadcast','replyReview',
    'moderate','unlockUser','announce','blockUser','setRoles','approveOrganizer','saveCat','delCat','setCommission','setSettings','resolveComplaint','hideReview'];
  MUT.forEach(m=>{ S[m]=(...a)=>{ const r=authFail(rpc(m,a)); if(r&&r.offline){ if(window.toast) window.toast(t(OFFMSG),'err'); return {err:OFFMSG} } if(!(r&&r.err&&!r.race&&!r.expired)||true) refresh(); return r } });
  const saveEv=S.saveEvent; S.saveEvent=(e,asNew)=>{ const r=saveEv(e,asNew); return r&&r.id? (S.event(r.id)||r) : r };
  const openTh=S.openThread; S.openThread=(a,b)=>{ const r=openTh(a,b); return r&&r.id? (S.db.threads.find(x=>x.id===r.id)||r):r };
  S.checkPromo=(e,code,sub)=>{ const r=rpc('checkPromo',[{id:e.id},code,sub]); if(r&&r.promo){ r.promo=(e.promos||[]).find(p=>p.code===r.promo.code)||r.promo } return r };
  ['checkUnique','sendOtp','requestReset','resetPassword'].forEach(m=>{ S[m]=(...a)=>rpc(m,a) });
  S.login=(id,pw)=>{ const r=rpc('login',[id,pw]); if(r&&r.token){ token=r.token; LS.set(TK,token); refresh(); return {user:S.me()} } return r||{err:OFFMSG} };
  S.register=f=>{ const r=rpc('register',[f]); if(r&&r.token){ token=r.token; LS.set(TK,token); refresh(); return {user:S.me()} } return r||{err:OFFMSG} };
  S.logout=()=>{ if(!offline) rpc('logout',[]); token=''; LS.set(TK,''); try{ localStorage.removeItem(CK) }catch(e){} refresh(); S.__session(null) };
  S.reset=()=>{ const r=rpc('reset',[]); token=''; LS.set(TK,''); refresh(); window.dispatchEvent(new Event('mrs:data')); return r };
  S.respond=(tk,st)=>{ const r=rpc('respond',[tk,st]); refresh(); return r };
  S.runReminders=()=>{}; S.save=()=>console.warn('Store.save(): serverli rejimda ishlatilmaydi');
  const merge=(arr,o)=>{ if(o&&!arr.some(x=>x.id===o.id)) arr.push(o) };
  S.inviteByToken=tok=>{ const r=rpc('inviteByToken',[tok]); if(!r||!r.invite) return undefined; merge(S.db.events,r.event); merge(S.db.users,r.org); merge(S.db.invites,r.invite); return S.db.invites.find(i=>i.id===r.invite.id) };
  const ev0=S.event, tried=new Set();
  S.event=id=>{ let e=ev0(id); if(e||offline) return e; const m=/[?&]t=([^&]+)/.exec(location.hash); const tk=m?decodeURIComponent(m[1]):''; const k=id+'|'+tk; if(tried.has(k)) return e; tried.add(k);
    const r=xhr('GET','/api/event/'+encodeURIComponent(id)+(tk?'?t='+encodeURIComponent(tk):'')); if(r&&r.event){ merge(S.db.events,r.event); merge(S.db.users,r.org) } return ev0(id) };

  // real vaqtga yaqin yangilanish (3 soniyada bir marta rev tekshiriladi)
  let busy=false;
  async function poll(){ if(busy) return; busy=true;
    try{ if(offline){ const h=await fetch('/api/health',{cache:'no-store'}); if(h.ok){ offline=false; bar(); await pull() } return }
      const r=await fetch('/api/rev',{cache:'no-store',headers:token?{Authorization:'Bearer '+token}:{}}); const j=await r.json(); setOffline(false);
      if(j.rev!==rev||(j.uid||null)!==(uidSeen||null)) await pull(); }
    catch(e){ setOffline(true) } finally{ busy=false } }
  async function pull(){ const r=await fetch('/api/state',{cache:'no-store',headers:{'X-Lang':I18N.lang,...(token?{Authorization:'Bearer '+token}:{})}}); const d=await r.json(); if(d&&d.db){ apply(d); window.dispatchEvent(new Event('mrs:data')) } }
  setInterval(()=>{ if(!document.hidden) poll() },3000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) poll() }); addEventListener('online',poll);
  bar();
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)) addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
