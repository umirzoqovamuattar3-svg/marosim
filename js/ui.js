/* UI yordamchilari: ikonlar, toast, modal, kartochkalar, QR, grafiklar, eksport */
(function(){
const P={
home:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
search:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
ticket:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><line x1="13" y1="5" x2="13" y2="7"/><line x1="13" y1="17" x2="13" y2="19"/><line x1="13" y1="11" x2="13" y2="13"/>',
calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
qr:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/>',
chart:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
sliders:'<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
check:'<polyline points="20 6 9 17 4 12"/>',
x:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
upload:'<polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>',
edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
sun:'<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
filter:'<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
send:'<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
dollar:'<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
list:'<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
tag:'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
refresh:'<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
chev:'<polyline points="9 18 15 12 9 6"/>',
arrow:'<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
globe:'<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
info:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
mail:'<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
menu:'<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
layout:'<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
alert:'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><line x1="8" y1="6" x2="8.01" y2="6"/><line x1="12" y1="6" x2="12.01" y2="6"/><line x1="16" y1="6" x2="16.01" y2="6"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/>',
percent:'<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
camera:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
trend:'<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
};
window.ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||''}</svg>`;

/* ---------- toast ---------- */
window.toast=function(msg,type='ok',ms=3600){
  let box=$('#toasts'); if(!box){ box=document.createElement('div'); box.id='toasts'; box.setAttribute('aria-live','polite'); document.body.appendChild(box) }
  const el=document.createElement('div'); el.className='toast '+type; el.innerHTML=`<span>${type==='ok'?'✅':type==='err'?'⛔':type==='warn'?'⚠️':'ℹ️'}</span><span>${esc(msg)}</span>`;
  while(box.children.length>=3) box.firstChild.remove(); box.appendChild(el); setTimeout(()=>{ el.style.opacity=0; el.style.transition='.3s'; setTimeout(()=>el.remove(),300) },ms);
};

/* ---------- modal ---------- */
window.modal=function({title,body,footer='',wide=false,onMount}){
  const ov=document.createElement('div'); ov.className='overlay';
  ov.innerHTML=`<div class="modal ${wide?'wide':''}" role="dialog" aria-modal="true"><div class="modal-h"><h3>${title}</h3><button class="icon-btn" data-x aria-label="${t('Yopish')}">${ic('x')}</button></div><div class="modal-b">${body}</div>${footer?`<div class="modal-f">${footer}</div>`:''}</div>`;
  document.body.appendChild(ov); document.body.style.overflow='hidden';
  const close=()=>{ ov.remove(); if(!$('.overlay')) document.body.style.overflow='' };
  ov.addEventListener('mousedown',e=>{ if(e.target===ov) close() });
  $$('[data-x]',ov).forEach(b=>b.onclick=close);
  const esc2=e=>{ if(e.key==='Escape'){ close(); document.removeEventListener('keydown',esc2) } }; document.addEventListener('keydown',esc2);
  if(onMount) onMount(ov,close); return {el:ov,close};
};
window.confirmBox=function({title,text,ok='Tasdiqlash',cancel='Bekor qilish',danger=false}){
  return new Promise(res=>{ const m=modal({title:esc(title),body:`<p>${text}</p>`,footer:`<button class="btn ghost" data-no>${esc(t(cancel))}</button><button class="btn ${danger?'danger':''}" data-yes>${esc(t(ok))}</button>`});
    $('[data-yes]',m.el).onclick=()=>{ m.close(); res(true) }; $('[data-no]',m.el).onclick=()=>{ m.close(); res(false) };
    $$('[data-x]',m.el).forEach(b=>b.addEventListener('click',()=>res(false))); m.el.addEventListener('mousedown',e=>{ if(e.target===m.el) res(false) }); });
};
window.promptBox=function({title,label,placeholder='',ok='Yuborish',required=true,value='',textarea=true}){
  return new Promise(res=>{ const m=modal({title:esc(title),body:`<div class="field"><label>${esc(label)}</label>${textarea?`<textarea class="input" id="pb" placeholder="${esc(placeholder)}">${esc(value)}</textarea>`:`<input class="input" id="pb" placeholder="${esc(placeholder)}" value="${esc(value)}">`}<div class="err hidden" id="pberr"></div></div>`,footer:`<button class="btn ghost" data-no>${t('Bekor qilish')}</button><button class="btn" data-yes>${esc(t(ok))}</button>`});
    const inp=$('#pb',m.el); inp.focus();
    $('[data-yes]',m.el).onclick=()=>{ const v=inp.value.trim(); if(required&&!v){ $('#pberr',m.el).textContent=t('Maydonni to\'ldiring'); $('#pberr',m.el).classList.remove('hidden'); return } m.close(); res(v) };
    $('[data-no]',m.el).onclick=()=>{ m.close(); res(null) }; $$('[data-x]',m.el).forEach(b=>b.addEventListener('click',()=>res(null))); });
};

/* ---------- vizual elementlar ---------- */
window.stars=(n,size=16)=>{ const full=Math.round(n); return `<span class="stars" aria-label="${n.toFixed(1)}/5">${[1,2,3,4,5].map(i=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${i<=full?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`).join('')}</span>` };
window.starInput=(root,initial=0,onChange)=>{ root.innerHTML=[1,2,3,4,5].map(i=>`<button type="button" data-v="${i}" class="${i<=initial?'on':''}" aria-label="${i}">★</button>`).join(''); root.classList.add('stars','input-stars'); let v=initial;
  root.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; v=+b.dataset.v; $$('button',root).forEach(x=>x.classList.toggle('on',+x.dataset.v<=v)); onChange&&onChange(v) }; return ()=>v };
const PAT='<svg class="pat" viewBox="0 0 200 125" preserveAspectRatio="xMidYMid slice"><circle cx="30" cy="30" r="46" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="30" cy="30" r="30" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="170" cy="100" r="58" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="170" cy="100" r="38" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="110" cy="20" r="4" fill="#fff"/><circle cx="60" cy="100" r="3" fill="#fff"/><circle cx="150" cy="40" r="2.5" fill="#fff"/></svg>';
window.coverEl=function(e,{tl='',tr='',cls=''}={}){
  const g=Store.GRADS[(e.cover?.g||0)%Store.GRADS.length];
  const inner=e.img?`<img src="${e.img}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('has-img');this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><i class="shade"></i><span class="emo fb">${e.cover?.emoji||'✨'}</span>`:`${PAT}<span class="emo">${e.cover?.emoji||'✨'}</span>`;
  return `<div class="cover ${cls}${e.img?' has-img':''}" style="background:linear-gradient(135deg,${g[0]},${g[1]})">${inner}${tl?`<div class="tl">${tl}</div>`:''}${tr?`<div class="tr">${tr}</div>`:''}</div>`;
};
window.statusBadge=function(e){
  const s=Store.displayStatus(e); const m={draft:['Qoralama',''],review:['Tekshiruvda','warn'],published:["E'lon qilingan",'ok'],live:["O'tmoqda",'accent'],finished:['Yakunlangan',''],cancelled:['Bekor qilingan','err']}[s]||['',''];
  return `<span class="badge ${m[1]}">${t(m[0])}</span>`;
};
window.priceLabel=function(e){ if(!e.ticketTypes.length) return `<span class="price">${t('Taklifnoma bilan')}</span>`; const p=Store.minPrice(e); return p===0?`<span class="price" style="color:var(--ok)">${t('Bepul')}</span>`:`<span class="price"><small>${t('dan')}</small> ${fmt.money(p)}</span>` };
window.whenText=e=>{ const same=fmt.inputD(e.start)===fmt.inputD(e.end); return same? `${fmt.date(e.start)}, ${fmt.time(e.start)} – ${fmt.time(e.end)}` : `${fmt.dateShort(e.start)} ${fmt.time(e.start)} – ${fmt.dateShort(e.end)} ${fmt.time(e.end)}` };
window.evCard=function(e,opts={}){
  const me=Store.me(); const saved=me&&me.saved.includes(e.id); const r=Store.evRating(e); const left=Store.seatsLeft(e); const cat=Store.cat(e.type);
  const tl=`<span class="badge">${cat.emoji} ${esc(tn(cat))}</span>`+(Store.displayStatus(e)==='live'?`<span class="badge accent">● ${t("O'tmoqda")}</span>`:'');
  const tr=opts.noSave?'':`<button class="save-btn ${saved?'on':''}" data-save="${e.id}" aria-label="${t('Saqlash')}" title="${t('Saqlash')}">${saved?'♥':'♡'}</button>`;
  return `<a class="ev-card" href="#/event/${e.id}" data-ev="${e.id}">${coverEl(e,{tl,tr})}<div class="ev-body"><div class="ev-date">${fmt.dow(e.start).slice(0,3)}, ${fmt.dateShort(e.start)} · ${fmt.time(e.start)}</div><div class="ev-title">${esc(e.title)}</div>
    <div class="ev-meta">${ic('pin',14)} ${esc(e.venue)}, ${esc(e.city)}</div>
    <div class="ev-meta">${ic('building',14)} ${esc(Store.org(e.orgId))}</div>
    <div class="ev-foot">${priceLabel(e)}<span class="row" style="gap:10px">${r.n?`<span class="rating-pill">${r.avg.toFixed(1)}</span>`:''}${left===0&&e.visibility==='public'?`<span class="badge err">${t("Joy qolmadi")}</span>`:(left<=20?`<span class="badge warn">${t("{n} ta o'rin",{n:left})}</span>`:'')}</span></div></div></a>`;
};
window.bindSave=function(root){
  $$('[data-save]',root).forEach(b=>b.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation();
    if(!Store.me()){ toast(t("Saqlash uchun tizimga kiring"),'warn'); location.hash='#/login?next='+encodeURIComponent(location.hash.slice(1)); return }
    if(Store.role()==='admin'){ toast(t("Administrator tadbirlarni saqlamaydi"),'warn'); return }
    const on=Store.toggleSave(b.dataset.save); b.classList.toggle('on',on); b.textContent=on?'♥':'♡'; toast(on?t('Saqlangan tadbirlarga qo\'shildi'):t('Saqlanganlardan olib tashlandi')) }));
};
window.emptyState=(emoji,title,text,action='')=>`<div class="empty"><div class="big">${emoji}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action?`<div class="mt-2">${action}</div>`:''}</div>`;
window.avatarOf=(u,cls='')=>{ const ini=(u?.name||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase(); return (u?.org?.logo&&u.activeRole==='organizer')?`<span class="avatar ${cls}" style="background:url(${u.org.logo}) center/cover"></span>`:`<span class="avatar ${cls}">${esc(ini)}</span>` };

/* ---------- QR ---------- */
window.qrSVG=function(text,size=150){
  const q=qrcode(0,'M'); q.addData(text); q.make(); const n=q.getModuleCount(); let d='';
  for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(q.isDark(r,c)) d+=`M${c},${r}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n+4} ${n+4}" width="${size}" height="${size}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
};
window.ticketCard=function(tk,{compact=false}={}){
  const e=Store.event(tk.eventId); const tt=e.ticketTypes.find(x=>x.id===tk.typeId); const used=tk.status==='used', ref=tk.status==='refunded', pend=tk.status==='pending';
  return `<div class="ticket ${used||ref||pend?'used':''}" data-tk="${tk.id}"><div class="t-main"><div class="ticket-stripe"></div><div class="row" style="gap:8px;margin-bottom:6px"><span class="badge primary">${esc(tt?tt.name:'')}</span>${used?`<span class="badge ok">✓ ${t('Foydalanilgan')}</span>`:ref?`<span class="badge err">${t('Qaytarilgan')}</span>`:pend?`<span class="badge warn">⏳ ${t("To'lov tasdiqlanmoqda")}</span>`:`<span class="badge ok">${t('Faol')}</span>`}</div>
    <h3 style="margin-bottom:10px">${esc(e.title)}</h3>
    <dl class="kv"><dt>${t('Egasi')}</dt><dd>${esc(tk.holder)}</dd><dt>${t('Sana')}</dt><dd>${fmt.dt(e.start)}</dd><dt>${t('Joy')}</dt><dd>${esc(e.venue)}, ${esc(e.city)}</dd><dt>${t('Bilet №')}</dt><dd class="kbd" style="width:fit-content">${tk.id.toUpperCase()}</dd></dl>
    ${compact?'':`<div class="row mt-2 no-print"><a class="btn sm ghost" href="#/event/${e.id}">${t('Tadbir sahifasi')}</a><button class="btn sm ghost" data-print="${tk.id}">${ic('download',15)} ${t('PDF / chop etish')}</button>${pend?`<a class="btn sm" href="#/pay/${tk.orderId}">${t("To'lov ma'lumotlari")}</a>`:''}${Store.canRefund(tk).ok?`<button class="btn sm danger soft" data-refund="${tk.id}">${t('Qaytarish')}</button>`:''}</div>`}</div>
    <div class="t-qr">${pend?`<div class="center small muted" style="width:150px;padding:20px 6px">🔒<br>${t("QR-kod to'lov tasdiqlangach paydo bo'ladi")}</div>`:`<div class="qr">${qrSVG(tk.code,150)}</div><div class="xs muted center" style="font-family:monospace">${tk.code.slice(0,18)}…</div>`}</div></div>`;
};

/* ---------- grafiklar ---------- */
const PAL=['#6c47ff','#ff6b4a','#12a66a','#1f8bff','#e69b00','#d6336c','#14b8a6','#8a85a3'];
window.PAL=PAL;
window.lineChart=function(pts,{h=220,color='#6c47ff',fmtY=v=>fmt.num(v),id='lc'}={}){
  if(!pts.length) return '';
  const W=640,H=h,pl=46,pr=12,pt=14,pb=28; const max=Math.max(1,...pts.map(p=>p.v)); const nice=(()=>{ const m=Math.pow(10,Math.floor(Math.log10(max))); return Math.ceil(max/m*1.0/ (max/m>5?2:1))*m*(max/m>5?2:1) })();
  const yMax=Math.max(nice,max); const x=i=>pl+(pts.length===1?(W-pl-pr)/2:i*(W-pl-pr)/(pts.length-1)); const y=v=>pt+(H-pt-pb)*(1-v/yMax);
  const path=pts.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(p.v).toFixed(1)).join(' ');
  const area=path+` L${x(pts.length-1).toFixed(1)},${H-pb} L${x(0).toFixed(1)},${H-pb} Z`;
  let grid=''; for(let i=0;i<=4;i++){ const v=yMax*i/4; grid+=`<line class="grid-l" x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl-8}" y="${y(v)+4}" text-anchor="end">${fmtY(v)}</text>` }
  const step=Math.ceil(pts.length/8); const labels=pts.map((p,i)=>i%step===0?`<text x="${x(i)}" y="${H-8}" text-anchor="middle">${esc(p.l)}</text>`:'').join('');
  const dots=pts.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="#fff" stroke="${color}" stroke-width="2"><title>${esc(p.l)}: ${fmtY(p.v)}</title></circle>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#${id})"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${dots}${labels}</svg>`;
};
window.colChart=function(items,{h=200,color='#6c47ff',fmtY=v=>fmt.num(v)}={}){
  const W=640,H=h,pl=46,pb=30,pt=12; const max=Math.max(1,...items.map(i=>i.v)); const bw=Math.min(54,(W-pl-10)/items.length*.6); const gap=(W-pl-10)/items.length;
  let g=''; for(let i=0;i<=4;i++){ const v=max*i/4, y=pt+(H-pt-pb)*(1-i/4); g+=`<line class="grid-l" x1="${pl}" x2="${W-10}" y1="${y}" y2="${y}"/><text x="${pl-8}" y="${y+4}" text-anchor="end">${fmtY(v)}</text>` }
  const bars=items.map((it,i)=>{ const bh=(H-pt-pb)*it.v/max, x=pl+gap*i+(gap-bw)/2, y=H-pb-bh; return `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(bh,1)}" rx="6" fill="${it.c||color}"><title>${esc(it.l)}: ${fmtY(it.v)}</title></rect><text x="${x+bw/2}" y="${H-10}" text-anchor="middle">${esc(it.l)}</text>` }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}${bars}</svg>`;
};
window.donut=function(items,{size=170,center=''}={}){
  const tot=items.reduce((s,i)=>s+i.v,0)||1; const r=60,c=2*Math.PI*r; let off=0;
  const segs=items.map((it,i)=>{ const len=it.v/tot*c; const s=`<circle r="${r}" cx="80" cy="80" fill="none" stroke="${it.c||PAL[i%PAL.length]}" stroke-width="24" stroke-dasharray="${len} ${c-len}" stroke-dashoffset="${-off}" transform="rotate(-90 80 80)"><title>${esc(it.l)}: ${fmt.num(it.v)}</title></circle>`; off+=len; return s }).join('');
  return `<div class="donut-wrap"><svg width="${size}" height="${size}" viewBox="0 0 160 160" role="img"><circle r="${r}" cx="80" cy="80" fill="none" stroke="var(--surface-2)" stroke-width="24"/>${segs}<text x="80" y="86" text-anchor="middle" style="font-size:20px;font-weight:800;fill:var(--ink)">${center}</text></svg>
  <div class="legend">${items.map((it,i)=>`<div><i style="background:${it.c||PAL[i%PAL.length]}"></i>${esc(it.l)} — <b>${fmt.num(it.v)}</b> <span class="muted">(${Math.round(it.v/tot*100)}%)</span></div>`).join('')}</div></div>`;
};
window.hbars=function(items,{money=false}={}){ const max=Math.max(1,...items.map(i=>i.v)); return `<div class="bars">${items.map((it,i)=>`<div class="bar-row"><span class="nowrap" style="overflow:hidden;text-overflow:ellipsis" title="${esc(it.l)}">${esc(it.l)}</span><div class="track"><i style="width:${it.v/max*100}%;background:${it.c||PAL[i%PAL.length]}"></i></div><b class="small" style="text-align:right">${money?fmt.num(it.v):fmt.num(it.v)}</b></div>`).join('')}</div>` };
window.statCard=(icon,k,v,d='',dc='')=>`<div class="stat"><div class="ico">${ic(icon)}</div><div class="k">${k}</div><div class="v" style="${String(v).replace(/<[^>]*>/g,'').length>12?'font-size:21px;margin-top:9px':''}">${v}</div>${d?`<div class="d ${dc}">${d}</div>`:''}</div>`;

/* ---------- eksport ---------- */
window.exportXLSX=function(filename,sheets){
  if(!window.XLSX){ toast(t('Excel kutubxonasi yuklanmadi'),'err'); return }
  const wb=XLSX.utils.book_new();
  sheets.forEach(sh=>{ const ws=XLSX.utils.aoa_to_sheet([sh.head,...sh.rows]); ws['!cols']=sh.head.map((h,i)=>({wch:Math.min(40,Math.max(String(h).length,...sh.rows.map(r=>String(r[i]??'').length))+2)})); XLSX.utils.book_append_sheet(wb,ws,sh.name.slice(0,30)) });
  XLSX.writeFile(wb,filename+'.xlsx'); toast(t('Excel fayl yuklab olindi'));
};
window.printReport=function(title,html){
  const f=document.createElement('iframe'); f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d=f.contentWindow.document; d.open(); d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Arial,sans-serif;color:#111;padding:28px}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 8px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}th{background:#f1eefc}.k{display:inline-block;margin:0 24px 10px 0}.k b{display:block;font-size:20px}small{color:#666}</style></head><body><h1>${esc(title)}</h1><small>Marosim · ${esc(fmt.dt(Date.now()))}</small>${html}</body></html>`); d.close();
  setTimeout(()=>{ try{ f.contentWindow.focus(); f.contentWindow.print() }catch(e){ toast(t('Chop etish ochilmadi'),'err') } setTimeout(()=>f.remove(),2000) },300);
};
window.tableHTML=(head,rows)=>`<table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
window.fileToDataURL=function(file,maxW=900,q=.78){
  return new Promise((res,rej)=>{ const fr=new FileReader(); fr.onerror=rej; fr.onload=()=>{ const img=new Image(); img.onerror=rej; img.onload=()=>{ const k=Math.min(1,maxW/img.width); const c=document.createElement('canvas'); c.width=img.width*k; c.height=img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',q)) }; img.src=fr.result }; fr.readAsDataURL(file) });
};
window.copyText=async(s)=>{ try{ await navigator.clipboard.writeText(s); toast(t('Nusxalandi')) }catch(e){ const ta=document.createElement('textarea'); ta.value=s; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); toast(t('Nusxalandi')) }catch(_){ prompt(t('Nusxalang:'),s) } ta.remove() } };
window.debounce=(fn,ms=250)=>{ let h; return (...a)=>{ clearTimeout(h); h=setTimeout(()=>fn(...a),ms) } };
window.mapBox=function(e,o={}){
  const g=`https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`, y=`https://yandex.com/maps/?pt=${e.lng},${e.lat}&z=16&l=map`, osm=`https://www.openstreetmap.org/?mlat=${e.lat}&mlon=${e.lng}#map=16/${e.lat}/${e.lng}`;
  return `<div class="rmap" data-lat="${e.lat}" data-lng="${e.lng}" data-title="${esc(e.venue||e.title)}" data-addr="${esc([e.address,e.district,e.city].filter(Boolean).join(', '))}" role="img" aria-label="${t('Xarita')}"></div>
  <div class="row mt-1" style="gap:8px"><a class="btn sm" target="_blank" rel="noopener" href="${g}">${ic('pin',15)} Google Maps</a><a class="btn sm ghost" target="_blank" rel="noopener" href="${y}">Yandex Maps</a><a class="btn sm ghost" target="_blank" rel="noopener" href="${osm}">OpenStreetMap</a></div>`;
};
/* Nominatim (OpenStreetMap) orqali manzilni koordinataga aylantirish */
window.geocode=async function(q){
  try{ const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=uz&accept-language=uz&q='+encodeURIComponent(q)); const j=await r.json(); if(!j.length) return null;
    const bb=j[0].boundingbox?j[0].boundingbox.map(Number):null; const span=bb?Math.max(bb[1]-bb[0],bb[3]-bb[2]):0.01; const zoom=span>1?8:span>.3?10:span>.08?12:span>.02?14:16;
    return {lat:+j[0].lat,lng:+j[0].lon,zoom,name:j[0].display_name} }catch(e){ return null } };
// Haqiqiy server (localhost/Render) — OpenStreetMap (Referer yuboriladi). Demo/artifact/fayl rejimida OSM Referer yo'qligi uchun bloklaydi — Esri ishlatiladi (kalit shart emas).
const TILE_OSM={url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',attr:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'};
const TILE_ESRI={url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',attr:'Tiles &copy; Esri'};
const TILEC=()=> (window.__REMOTE||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && location.protocol.startsWith('http') && !/claude\.(ai|com)|anthropic/.test(location.hostname) ? TILE_OSM : TILE_ESRI;
function baseMap(el,lat,lng,zoom,opts={}){
  const m=L.map(el,Object.assign({scrollWheelZoom:false,zoomControl:true},opts)).setView([lat,lng],zoom); L.tileLayer(TILEC().url,{maxZoom:19,attribution:TILEC().attr,referrerPolicy:'origin'}).addTo(m);
  m.on('click',()=>m.scrollWheelZoom.enable()); m.on('mouseout',()=>m.scrollWheelZoom.disable()); setTimeout(()=>m.invalidateSize(),150); return m }
const pinIcon=()=>L.divIcon({className:'pin-i',html:'<svg width="34" height="44" viewBox="0 0 34 44"><path d="M17 43C4 28 3 21 3 16.5a14 14 0 0 1 28 0C31 21 30 28 17 43Z" fill="#ff6b4a" stroke="#fff" stroke-width="2"/><circle cx="17" cy="16.5" r="5.5" fill="#fff"/></svg>',iconSize:[34,44],iconAnchor:[17,43],popupAnchor:[0,-40]});
window.pickMap=function(el,{lat,lng,zoom=12,onPick}){
  if(!window.L){ el.innerHTML='<div class="muted small" style="padding:20px">'+t('Xarita yuklanmadi (internet kerak)')+'</div>'; return {set(){}} }
  el.innerHTML=''; const m=baseMap(el,lat,lng,zoom,{scrollWheelZoom:true}); const mk=L.marker([lat,lng],{draggable:true,icon:pinIcon()}).addTo(m);
  const fire=()=>{ const p=mk.getLatLng(); onPick&&onPick(+p.lat.toFixed(6),+p.lng.toFixed(6)) };
  mk.on('dragend',fire); m.on('click',e=>{ mk.setLatLng(e.latlng); fire() });
  return {map:m,set(la,ln,z){ mk.setLatLng([la,ln]); m.setView([la,ln],z||m.getZoom()); fire() }} };
window.initMaps=function(root=document){
  $$('.rmap:not([data-ready])',root).forEach(el=>{ el.dataset.ready=1;
    if(!window.L){ el.innerHTML='<div class="muted small" style="padding:20px;text-align:center">'+t('Xarita yuklanmadi (internet kerak)')+'</div>'; return }
    if(el.dataset.mode==='events'){ const m=baseMap(el,41.2,64.6,5); const evs=Store.query({}); const pts=[];
      evs.forEach(e=>{ if(e.lat==null) return; pts.push([e.lat,e.lng]); L.marker([e.lat,e.lng],{icon:pinIcon()}).addTo(m).bindPopup(`<b>${esc(e.title)}</b><br>${esc(e.city)} · ${fmt.dateShort(e.start)}<br><a href="#/event/${e.id}">${t('Ochish')} →</a>`) });
      if(pts.length) m.fitBounds(pts,{padding:[30,30],maxZoom:8}); el._map=m; return }
    const lat=+el.dataset.lat,lng=+el.dataset.lng; const m=baseMap(el,lat,lng,+el.dataset.zoom||15);
    L.marker([lat,lng],{icon:pinIcon()}).addTo(m).bindPopup(`<b>${el.dataset.title}</b><br>${el.dataset.addr}`); el._map=m; });
};
new MutationObserver(()=>{ clearTimeout(window.__mapT); window.__mapT=setTimeout(()=>initMaps(),30) }).observe(document.documentElement,{childList:true,subtree:true});
window.icsDownload=function(e){
  const f=ts=>new Date(ts).toISOString().replace(/[-:]|\.\d{3}/g,'');
  const s=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Marosim//UZ\r\nBEGIN:VEVENT\r\nUID:${e.id}@marosim.uz\r\nDTSTAMP:${f(Date.now())}\r\nDTSTART:${f(e.start)}\r\nDTEND:${f(e.end)}\r\nSUMMARY:${e.title}\r\nLOCATION:${e.venue}, ${e.address}, ${e.city}\r\nDESCRIPTION:${(e.desc||'').slice(0,200).replace(/\n/g,' ')}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([s],{type:'text/calendar'})); a.download=e.title.replace(/[^\w]+/g,'_')+'.ics'; document.body.appendChild(a); a.click(); a.remove(); toast(t("Kalendarga qo'shish fayli yuklandi"));
};
})();
