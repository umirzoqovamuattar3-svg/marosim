/* App: router, navigatsiya, ruxsatlar (rollarga asoslangan avtorizatsiya), tema */
(function(){
const Pages={}; window.Pages=Pages;
const ROUTES=[
  ['/','home'],['/login','login'],['/register','register'],['/forgot','forgot'],
  ['/events','events'],['/event/:id','event'],['/organizer/:id','orgPublic'],['/invite/:token','invitePublic'],
  ['/checkout/:hid','checkout'],['/pay/:oid','payOrder'],['/tickets','tickets'],['/invitations','invitations'],['/guest','guestDash'],
  ['/messages','messages'],['/messages/:id','messages'],['/profile','profile'],['/notifications','notifications'],
  ['/org','orgDash'],['/create','eventForm'],['/edit/:id','eventForm'],['/manage/:id','manage'],['/manage/:id/:tab','manage'],
  ['/scanner','scanner'],['/scanner/:id','scanner'],['/reports','reports'],
  ['/admin','admin'],['/admin/:tab','admin'],['/forbidden','forbidden'],
];
/* Kim qaysi sahifaga kira oladi. Ro'yxatda bo'lmagan sahifa — hamma uchun ochiq. */
const ACCESS={
  checkout:['guest','organizer'],payOrder:['guest','organizer'],tickets:['guest','organizer'],invitations:['guest','organizer'],guestDash:['guest'],
  messages:['guest','organizer'],profile:['guest','organizer','admin'],notifications:['guest','organizer','admin'],
  orgDash:['organizer'],eventForm:['organizer','admin'],manage:['organizer','admin'],scanner:['organizer'],reports:['organizer'],admin:['admin'],
};
function parseHash(){
  let h=location.hash.replace(/^#/,'')||'/'; const qi=h.indexOf('?'); let q={}; if(qi>=0){ new URLSearchParams(h.slice(qi+1)).forEach((v,k)=>{ q[k]=q[k]!==undefined?[].concat(q[k],v):v }); h=h.slice(0,qi) }
  for(const [pat,name] of ROUTES){ const a=pat.split('/'), b=h.split('/'); if(a.length!==b.length) continue; const p={}; let ok=true;
    for(let i=0;i<a.length;i++){ if(a[i][0]===':') p[a[i].slice(1)]=decodeURIComponent(b[i]); else if(a[i]!==b[i]){ ok=false; break } }
    if(ok) return {name,params:p,query:q,path:h} }
  return {name:'notfound',params:{},query:q,path:h};
}
let current=null, cleanup=null;
window.route=()=>current;
window.go=(h)=>{ if(location.hash===h) render(); else location.hash=h };
window.setQuery=(q)=>{ const s=new URLSearchParams(); Object.entries(q).forEach(([k,v])=>{ if(Array.isArray(v)) v.forEach(x=>s.append(k,x)); else if(v!==''&&v!=null&&v!==false) s.set(k,v) }); const str=s.toString(); history.replaceState(null,'','#'+current.path+(str?'?'+str:'')) };

function render(){
  if(cleanup){ try{ cleanup() }catch(e){} cleanup=null }
  const r=parseHash(); current=r; const me=Store.me(); const role=Store.role();
  const allow=ACCESS[r.name];
  if(allow){
    if(!me){ location.replace('#/login?next='+encodeURIComponent(location.hash.slice(1))); return }
    if(!allow.includes(role)){ current={name:'forbidden',params:{},query:{from:r.path},path:'/forbidden'}; }
  }
  const page=Pages[current.name]||Pages.notfound;
  const app=$('#app'); app.innerHTML=page.render(current.params,current.query)||'';
  renderChrome(); window.scrollTo(0,0);
  if(page.mount){ const c=page.mount(app,current.params,current.query); if(typeof c==='function') cleanup=c }
  document.title=(page.title?page.title(current.params)+' · ':'')+'Marosim';
}
window.rerender=render;

function navItems(role){
  const a=(href,icon,label,match)=>({href,icon,label,match:match||href});
  if(!role) return [a('#/','home','Bosh sahifa','/'),a('#/events','calendar','Tadbirlar','/events')];
  if(role==='guest') return [a('#/events','calendar','Tadbirlar','/events'),a('#/tickets','ticket','Mening biletlarim','/tickets'),a('#/invitations','mail','Taklifnomalar','/invitations'),a('#/guest','layout','Dashboard','/guest')];
  if(role==='organizer') return [a('#/org','layout','Dashboard','/org'),a('#/create','plus','Tadbir yaratish','/create'),a('#/scanner','qr','QR-skaner','/scanner'),a('#/reports','chart','Hisobotlar','/reports'),a('#/events','calendar','Tadbirlar','/events')];
  return [a('#/admin','shield','Admin panel','/admin'),a('#/events','calendar','Tadbirlar','/events')];
}
function renderChrome(){ renderChrome0(); const st=Store.db.settings||{}; if(st.maintenance&&st.maintenanceText) $('#top').insertAdjacentHTML('afterbegin',`<div class="maint" role="status">⚠️ ${esc(st.maintenanceText)}</div>`) }
function renderChrome0(){
  const me=Store.me(), role=Store.role(); const isAct=m=>current.path===m||(m!=='/'&&current.path.startsWith(m+'/'));
  const items=navItems(role); const unreadN=me?Store.notifsOf(me.id).filter(n=>!n.read).length:0; const unreadM=me?Store.unreadThreads(me):0;
  const roleName={guest:'Mehmon',organizer:'Tashkilotchi',admin:'Administrator'};
  $('#top').innerHTML=`<div class="container"><a class="brand" href="#/"><span class="brand-logo">${ic('calendar',20)}</span>Marosim</a>
    <nav class="nav-links" aria-label="Asosiy">${items.map(i=>`<a href="${i.href}" class="${isAct(i.match)?'active':''}">${t(i.label)}</a>`).join('')}</nav>
    <div class="nav-right">
      <div class="lang-switch" role="group" aria-label="Til"><button data-lang="uz" class="${I18N.lang==='uz'?'on':''}">UZ</button><button data-lang="ru" class="${I18N.lang==='ru'?'on':''}">RU</button><button data-lang="en" class="${I18N.lang==='en'?'on':''}">EN</button></div>
      <button class="icon-btn" id="themeBtn" aria-label="${t('Rejim')}" title="${t('Yorug\' / qorong\'i rejim')}">${document.documentElement.dataset.theme==='dark'?ic('sun'):ic('moon')}</button>
      ${me?`<div class="menu"><button class="icon-btn" id="bellBtn" aria-label="${t('Bildirishnomalar')}">${ic('bell')}${unreadN?`<span class="dot">${unreadN>9?'9+':unreadN}</span>`:''}</button><div class="dropdown hidden" id="bellDd" style="min-width:340px"></div></div>
      ${role!=='admin'?`<a class="icon-btn desk-only" href="#/messages" aria-label="${t('Xabarlar')}" title="${t('Xabarlar')}">${ic('msg')}${unreadM?`<span class="dot">${unreadM}</span>`:''}</a>`:''}
      <div class="menu"><button class="icon-btn" id="userBtn" style="padding:0;border-radius:50%;overflow:hidden" aria-label="${t('Profil')}">${avatarOf(me)}</button><div class="dropdown hidden" id="userDd">
        <div class="head"><div class="bold">${esc(me.name)}</div><div class="small muted">${esc(me.email)}</div><div class="mt-1"><span class="badge primary">${t(roleName[role])}</span></div></div><hr>
        ${me.roles.filter(r=>r!=='admin'&&r!==role).length||(!me.roles.includes('organizer')&&role==='guest')?'':''}
        ${me.roles.includes('organizer')&&me.roles.includes('guest')?`<button class="item" data-switch="${role==='organizer'?'guest':'organizer'}">${ic('refresh',18)} ${role==='organizer'?t('Mehmon rejimiga o\'tish'):t('Tashkilotchi rejimiga o\'tish')}</button>`:''}
        ${role==='guest'&&!me.roles.includes('organizer')?`<button class="item" data-become="1">${ic('building',18)} ${t('Tashkilotchi bo\'lish')}</button>`:''}
        <a href="#/profile">${ic('user',18)} ${t('Profil va sozlamalar')}</a>
        ${role==='guest'?`<a href="#/guest">${ic('layout',18)} ${t('Mehmon dashboardi')}</a>`:role==='organizer'?`<a href="#/org">${ic('layout',18)} ${t('Tashkilotchi dashboardi')}</a>`:`<a href="#/admin">${ic('shield',18)} ${t('Admin panel')}</a>`}
        <hr><button class="item" id="logoutBtn" style="color:var(--err)">${ic('logout',18)} ${t('Chiqish')}</button></div></div>`
      :`<a class="btn ghost sm" href="#/login">${t('Kirish')}</a><a class="btn sm desk-only" href="#/register">${t("Ro'yxatdan o'tish")}</a>`}
    </div></div>`;
  // pastki panel (telefon)
  const bn=(href,icon,label,m,badge)=>`<a href="${href}" class="${isAct(m)?'active':''}">${ic(icon)}<span>${t(label)}</span>${badge?`<span class="dot">${badge}</span>`:''}</a>`;
  let b='';
  if(!role) b=bn('#/','home','Bosh','/')+bn('#/events','calendar','Tadbirlar','/events')+bn('#/login','user','Kirish','/login');
  else if(role==='guest') b=bn('#/events','calendar','Tadbirlar','/events')+bn('#/tickets','ticket','Biletlar','/tickets')+bn('#/invitations','mail','Taklif','/invitations')+bn('#/messages','msg','Xabarlar','/messages',unreadM)+bn('#/profile','user','Profil','/profile');
  else if(role==='organizer') b=bn('#/org','layout','Panel','/org')+bn('#/events','calendar','Tadbirlar','/events')+bn('#/scanner','qr','Skaner','/scanner')+bn('#/messages','msg','Xabarlar','/messages',unreadM)+bn('#/profile','user','Profil','/profile');
  else b=bn('#/admin','shield','Admin','/admin')+bn('#/events','calendar','Tadbirlar','/events')+bn('#/profile','user','Profil','/profile');
  $('#bnav').innerHTML=b;
  $('#foot').innerHTML=`<div class="container"><div class="cols"><div><a class="brand" href="#/"><span class="brand-logo">${ic('calendar',20)}</span>Marosim</a><p class="muted small mt-1" style="max-width:300px">${t("To'y, konferensiya, seminar va konsertlarni onlayn tashkil etish uchun yagona platforma.")}</p></div>
    <div><h4>${t('Platforma')}</h4><a href="#/events">${t('Tadbirlar')}</a><a href="#/register">${t("Tashkilotchi bo'lish")}</a><a href="#/login">${t('Kirish')}</a></div>
    <div><h4>${t('Toifalar')}</h4>${Store.db.cats.slice(0,4).map(c=>`<a href="#/events?type=${c.id}">${c.emoji} ${esc(tn(c))}</a>`).join('')}</div>
    <div><h4>${t('Bog\'lanish')}</h4><a href="#/" onclick="return false">${ic('phone',14)} ${esc(Store.db.settings.contactPhone||'+998 71 200 00 00')}</a><a href="#/" onclick="return false">${ic('mail',14)} ${esc(Store.db.settings.contactEmail||'info@marosim.uz')}</a><a href="#/" onclick="return false">${ic('pin',14)} ${Store.db.settings.contactAddress?esc(Store.db.settings.contactAddress):t('Toshkent, O\'zbekiston')}</a></div></div>
    <div class="row between mt-3 small muted" style="border-top:1px solid var(--line);padding-top:16px"><span>© 2026 Marosim. ${t('Barcha huquqlar himoyalangan.')}</span><span>${t('Kurs ishi: tadbirlar tashkil etish platformasi')}</span></div></div>`;
  bindChrome();
}
function bindChrome(){
  $$('[data-lang]').forEach(b=>b.onclick=()=>{ I18N.set(b.dataset.lang); render() });
  $('#themeBtn').onclick=()=>{ const d=document.documentElement.dataset.theme==='dark'?'light':'dark'; document.documentElement.dataset.theme=d; LS.set('mrs_theme',d); renderChrome() };
  const dds=['bellDd','userDd']; const closeAll=()=>dds.forEach(i=>$('#'+i)?.classList.add('hidden'));
  const tog=(btn,dd,onOpen)=>{ const b=$('#'+btn); if(!b) return; b.onclick=e=>{ e.stopPropagation(); const el=$('#'+dd); const was=el.classList.contains('hidden'); closeAll(); if(was){ el.classList.remove('hidden'); onOpen&&onOpen(el) } } };
  tog('userBtn','userDd'); tog('bellBtn','bellDd',el=>{ const me=Store.me(); const list=Store.notifsOf(me.id).slice(0,8);
    el.innerHTML=`<div class="row between head"><b>${t('Bildirishnomalar')}</b><a class="small" href="#/notifications">${t('Barchasi')}</a></div>`+(list.length?list.map(n=>`<div class="notif-item ${n.read?'':'unread'}" data-link="${esc(n.link)}"><span>${notifIcon(n.type)}</span><div><div>${esc(n.text)}</div><div class="xs muted">${fmt.ago(n.at)}</div></div></div>`).join(''):`<div class="empty small">${t("Hozircha bildirishnoma yo'q")}</div>`)+`<hr><button class="item" id="readAll">${ic('check',16)} ${t("Barchasini o'qilgan deb belgilash")}</button>`;
    $$('.notif-item',el).forEach(n=>n.onclick=()=>{ Store.markAllRead(me.id); if(n.dataset.link) location.hash=n.dataset.link; closeAll(); renderChrome() });
    $('#readAll',el).onclick=ev=>{ ev.stopPropagation(); Store.markAllRead(me.id); renderChrome() } });
  document.onclick=e=>{ if(!e.target.closest('.dropdown')) closeAll() };
  $$('[data-switch]').forEach(b=>b.onclick=()=>{ Store.switchRole(b.dataset.switch); toast(t('Rejim almashtirildi')); location.hash=b.dataset.switch==='organizer'?'#/org':'#/guest'; render() });
  $$('[data-become]').forEach(b=>b.onclick=async()=>{ if(await confirmBox({title:t("Tashkilotchi bo'lish"),text:t("Profilingizga tashkilotchi roli qo'shiladi. Pullik tadbir joylashdan oldin administrator sizni tasdiqlaydi."),ok:"Qo'shish"})){ Store.addRole('organizer'); Store.switchRole('organizer'); toast(t("Tashkilotchi roli qo'shildi")); location.hash='#/org'; render() } });
  $('#logoutBtn')&&($('#logoutBtn').onclick=()=>{ Store.logout(); toast(t('Tizimdan chiqdingiz'),'info'); location.hash='#/'; render() });
}
window.notifIcon=type=>({ticket:'🎟️',invite:'💌',rsvp:'✅',reminder:'⏰',change:'📝',message:'💬',moderation:'🛡️'}[type]||'🔔');

/* ---------- umumiy sahifalar ---------- */
Pages.forbidden={ title:()=>t('Ruxsat yo\'q'), render(p,q){ const me=Store.me(); const other=me&&me.roles.find(r=>r!==Store.role()&&r!=='admin');
  return `<div class="container"><div class="empty" style="padding:90px 20px"><div class="big">🔒</div><h2>${t('Ruxsat yo\'q')}</h2><p class="mb-2">${t("Sizning rolingiz ({r}) bu sahifaga kirish huquqiga ega emas.",{r:t({guest:'Mehmon',organizer:'Tashkilotchi',admin:'Administrator'}[Store.role()])})}</p><div class="row" style="justify-content:center"><a class="btn" href="#/">${t('Bosh sahifaga')}</a>${other?`<button class="btn ghost" data-switch="${other}">${ic('refresh',16)} ${other==='organizer'?t('Tashkilotchi rejimiga o\'tish'):t('Mehmon rejimiga o\'tish')}</button>`:''}</div></div></div>` },
  mount(root){ $$('[data-switch]',root).forEach(b=>b.onclick=()=>{ Store.switchRole(b.dataset.switch); location.hash=b.dataset.switch==='organizer'?'#/org':'#/guest'; render() }) } };
Pages.notfound={ title:()=>'404', render(){ return `<div class="container"><div class="empty" style="padding:90px 20px"><div class="big">🧭</div><h2>404</h2><p class="mb-2">${t('Sahifa topilmadi')}</p><a class="btn" href="#/">${t('Bosh sahifaga')}</a></div></div>` } };
Pages.notifications={ title:()=>t('Bildirishnomalar'), render(){ const me=Store.me(); const list=Store.notifsOf(me.id);
  return `<div class="container" style="max-width:760px"><div class="page-head row between"><h2>${t('Bildirishnomalar')}</h2><button class="btn ghost sm" id="rd">${ic('check',16)} ${t("Barchasini o'qilgan deb belgilash")}</button></div>
  <div class="card pad0">${list.length?list.map(n=>`<a class="notif-item ${n.read?'':'unread'}" style="color:inherit;padding:16px;border-bottom:1px solid var(--line);border-radius:0" href="${esc(n.link||'#/notifications')}"><span style="font-size:22px">${notifIcon(n.type)}</span><div><div>${esc(n.text)}</div><div class="xs muted">${fmt.ago(n.at)} · ${t('sayt')}${me.prefs.sms?' · SMS':''}${me.prefs.telegram?' · Telegram':''}</div></div></a>`).join(''):emptyState('🔔',t('Bildirishnoma yo\'q'),t('Yangi hodisalar shu yerda ko\'rinadi'))}</div></div>` },
  mount(){ $('#rd')?.addEventListener('click',()=>{ Store.markAllRead(Store.me().id); render() }) } };

/* ---------- ishga tushirish ---------- */
document.documentElement.dataset.theme=LS.get('mrs_theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
window.addEventListener('hashchange',render);
window.addEventListener('mrs:data',()=>{ renderChrome(); const pg=Pages[current.name]; if(pg&&pg.onData) pg.onData() });
window.addEventListener('DOMContentLoaded',()=>{ Store.runReminders(); setInterval(()=>Store.runReminders(),60000); render() });
})();
