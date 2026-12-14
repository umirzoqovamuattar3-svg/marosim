/* Ochiq sahifalar: bosh sahifa, tadbirlar ro'yxati (qidiruv+filtr), tadbir sahifasi, tashkilotchi profili */
(function(){
const Pg=window.Pages;

/* ================= BOSH SAHIFA ================= */
const homeData=()=>{ const db=Store.db; const pubAll=db.events.filter(e=>e.visibility==='public'&&['published','live'].includes(Store.displayStatus(e)));
  return {db,pubAll}};
const homeTab=(k)=>{ const now=Date.now(); let l=Store.query({sort:'popular'});
  if(k==='soon') l=Store.query({sort:'date'}); else if(k==='free') l=l.filter(e=>Store.minPrice(e)===0&&e.ticketTypes.length); else if(k==='new') l=l.slice().sort((a,b)=>b.createdAt-a.createdAt);
  return l.slice(0,8) };
Pg.home={ title:()=>t('Bosh sahifa'), render(){
  const {db,pubAll}=homeData(); const me=Store.me();
  const soldAll=db.events.reduce((a,e)=>a+Store.sold(e),0); const orgs=db.users.filter(u=>u.roles.includes('organizer')&&u.approved).length;
  const regs=Object.keys(Store.CITIES); const rcount=r=>pubAll.filter(e=>e.city===r).length;
  const rv=db.reviews.filter(r=>!r.hidden); const avg=rv.length?rv.reduce((s,r)=>s+r.rating,0)/rv.length:0;
  const now=Date.now(); const all=db.events.map(e=>e.id); const sd=Store.salesByDay(all,now-14*864e5,now);
  const pts=[]; for(let i=13;i>=0;i--){ const d=new Date(now-i*864e5); const k=fmt.inputD(d.getTime()); pts.push({l:fmt.dateShort(d.getTime()),v:(sd[k]?.n)||0}) }
  const byType=db.cats.map(c=>({l:tn(c),v:db.tickets.filter(x=>x.status!=='refunded'&&Store.event(x.eventId)?.type===c.id).length})).filter(x=>x.v>0);
  const topRated=db.events.filter(e=>Store.evRating(e).n>0).sort((a,b)=>Store.evRating(b).avg-Store.evRating(a).avg||Store.evRating(b).n-Store.evRating(a).n).slice(0,4);
  const latest=rv.slice().sort((a,b)=>b.at-a.at).slice(0,3);
  const faq=[["Marosim nima?","Marosim — to'y, konferensiya, seminar, konsert va boshqa tadbirlarni bitta joyda yaratish, e'lon qilish, bilet sotish va kirishni QR-kod orqali nazorat qilish platformasi."],["Bilet qanday olinadi?","Tadbirni tanlang, bilet turi va sonini belgilang. Biletlar 10 daqiqaga band qilinadi, to'lovdan so'ng shaxsiy QR-bilet «Mening biletlarim» bo'limida paydo bo'ladi va internetsiz ham ko'rsatiladi."],["Pulni qaytarish mumkinmi?","Ha. Har bir tadbirda tashkilotchi qaytarish qoidasini belgilaydi (masalan, 48 soat oldingacha to'liq). Tadbir bekor qilinsa, barcha xaridorlarga pul avtomatik qaytariladi."],["Yopiq tadbir (to'y, tug'ilgan kun) qanday ishlaydi?","Bilet sotilmaydi. Tashkilotchi mehmonlar ro'yxatini qo'lda yoki Excel orqali qo'shadi va taklifnomani SMS, Telegram yoki havola orqali yuboradi. Mehmon «Keladi» yoki «Kelmaydi» deb javob beradi va shaxsiy QR-kod oladi."],["Tashkilotchi bo'lish uchun nima qilish kerak?","Ro'yxatdan o'tishda «Tashkilotchi» rolini tanlang. Bepul tadbirlarni darhol e'lon qilish mumkin; pullik tadbir joylashdan oldin administrator sizni tasdiqlaydi."],["Ma'lumotlarim xavfsizmi?","Parollar shifrlangan holda saqlanadi, 5 marta xato kiritilsa hisob 15 daqiqaga bloklanadi, QR-kodlar imzolangan (soxtasini aniqlaydi), to'lov esa tashkilotchi tomonidan tasdiqlanadi."]];
  return `<section class="hero"><div class="container hero-grid"><div>
    <span class="badge" style="background:rgba(255,255,255,.15);color:#fff;margin-bottom:18px">✨ ${t("O'zbekistondagi tadbirlar platformasi")}</span>
    <h1>${t("Har bir tadbir — <em>unutilmas</em> marosim")}</h1>
    <p class="lead">${t("To'y, konferensiya, seminar va konsertlar: bilet sotish, elektron taklifnoma va QR-kod orqali kirish nazorati — hammasi bitta joyda.")}</p>
    <form class="searchbar" id="hsearch" role="search"><input class="input" id="hq" placeholder="${t('Tadbir, viloyat yoki tashkilotchi…')}" aria-label="${t('Qidiruv')}"><select class="input" id="hc" aria-label="${t('Viloyat')}"><option value="">${t('Barcha viloyatlar')}</option>${regs.map(c=>`<option>${c}</option>`).join('')}</select><button class="btn lg">${ic('search',18)} ${t('Qidirish')}</button></form>
    <div class="row mt-2" style="gap:8px">${db.cats.slice(0,6).map(c=>`<a class="chip hero-chip" href="#/events?type=${c.id}">${c.emoji} ${esc(tn(c))}</a>`).join('')}</div>
    <div class="row mt-3" style="gap:20px;opacity:.9"><span>✔ ${t('Xavfsiz to\'lov')}</span><span>✔ ${t('QR-bilet')}</span><span>✔ ${t('Pulni qaytarish kafolati')}</span></div></div>
    <div class="hero-art" aria-hidden="true">
      <div class="hp p1"><img src="${HERO_PHOTOS[0]}" alt="" onerror="this.remove()"></div><div class="hp p2"><img src="${HERO_PHOTOS[1]}" alt="" onerror="this.remove()"></div><div class="hp p3"><img src="${HERO_PHOTOS[2]}" alt="" onerror="this.remove()"></div>
      <div class="float-card a"><div class="xs" style="opacity:.8">🎟️ ${t('Bilet sotib olindi')}</div><b>IT Future Summit</b><div class="xs" style="opacity:.8">VIP × 2 · 900 000 ${t("so'm")}</div></div>
      <div class="float-card b"><div class="xs" style="opacity:.8">✅ ${t('Kirish tasdiqlandi')}</div><b>Jasur Aliyev</b><div class="xs" style="opacity:.8">${t('Kelganlar')}: 87 / 150</div></div>
      <div class="float-card c"><div class="xs" style="opacity:.8">💌 ${t('Taklifnoma javobi')}</div><b>${t('Keladi')} · +2 ${t('kishi')}</b></div></div></div></section>
  <div class="container stats-strip"><div class="card"><div><b>${db.events.filter(e=>['published','live','finished'].includes(Store.displayStatus(e))).length}</b><span class="muted small">${t('Tadbirlar')}</span></div><div><b>${fmt.num(soldAll)}</b><span class="muted small">${t('Sotilgan biletlar')}</span></div><div><b>${orgs}</b><span class="muted small">${t('Tashkilotchilar')}</span></div><div><b>${regs.length}</b><span class="muted small">${t('Viloyatlar')}</span></div><div><b>${rv.length?avg.toFixed(1):'—'} ★</b><span class="muted small">${t("O'rtacha reyting")}</span></div></div></div>

  <div class="container">
  <section class="section"><div class="section-h"><div><h2>${t('Tadbirlarni ko\'ring')}</h2><p class="muted">${t('Hozir sotuvda va yaqinlashayotgan tadbirlar')}</p></div><a class="btn ghost" href="#/events">${t('Barchasini ko\'rish')} ${ic('arrow',16)}</a></div>
    <div class="row mb-2" id="htabs" style="gap:8px">${[['pop','Mashhur'],['soon','Yaqin kunlarda'],['free','Bepul'],['new','Yangi qo\'shilgan']].map(([k,l],i)=>`<span class="chip ${i?'':'on'}" data-k="${k}">${t(l)}</span>`).join('')}</div>
    <div class="grid ev4" id="popular">${homeTab('pop').map(e=>evCard(e)).join('')}</div></section>

  <section class="section"><div class="section-h"><div><h2>${t('Toifalar bo\'yicha')}</h2><p class="muted">${t('Qiziqishingizga mos tadbirni toping')}</p></div></div>
    <div class="cat-grid">${db.cats.map(c=>`<a class="cat-photo" href="#/events?type=${c.id}" style="background:linear-gradient(135deg,${Store.GRADS[c.g%8][0]},${Store.GRADS[c.g%8][1]})">${PHOTOS[c.id]?`<img src="${PHOTOS[c.id][0]}" alt="" loading="lazy" onerror="this.remove()">`:''}<i></i><span class="e">${c.emoji}</span><b>${esc(tn(c))}</b><small>${pubAll.filter(e=>e.type===c.id).length} ${t('ta tadbir')}</small></a>`).join('')}</div></section>

  <section class="section"><div class="section-h"><div><h2>${t('Tadbirlar xaritasi')}</h2><p class="muted">${t("Butun O'zbekiston bo'ylab — pin ustiga bosing")}</p></div></div>
    <div class="split" style="grid-template-columns:1.7fr 1fr;align-items:stretch"><div class="rmap huge" data-mode="events"></div>
      <div class="card"><h3 class="mb-2">${t('Viloyatlar bo\'yicha')}</h3><div class="reg-list">${regs.map(r=>`<a href="#/events?city=${encodeURIComponent(r)}"><span>${r}</span><b>${rcount(r)}</b></a>`).join('')}</div></div></div></section>

  <section class="section"><div class="about card"><div><span class="badge">${t('Sayt haqida')}</span><h2 class="mt-1">${t('Marosim nima?')}</h2>
    <p class="mt-2" style="font-size:16px;color:var(--ink-2)">${t("Marosim — O'zbekistonda tadbirlarni boshidan oxirigacha boshqarish uchun yaratilgan yagona platforma. Konferensiya yoki konsert uchun bilet sotish, to'y va tug'ilgan kun uchun elektron taklifnoma yuborish, tadbir kuni esa kirishni telefon kamerasi bilan QR-kod orqali nazorat qilish mumkin.")}</p>
    <ul class="ticks mt-2"><li>${t("Mehmonlar qulay qidiruv, filtr va xarita orqali tadbir topadi")}</li><li>${t("Tashkilotchilar bilet, promokod, mehmonlar va hisobotlarni bir joydan boshqaradi")}</li><li>${t("Administrator tadbirlarni moderatsiya qiladi va tizimni nazorat qiladi")}</li><li>${t("Real vaqtda joylar soni, bildirishnomalar va ichki chat")}</li></ul>
    <div class="row mt-3"><a class="btn" href="${me?'#/events':'#/register'}">${me?t('Tadbirlarni ko\'rish'):t("Ro'yxatdan o'tish")}</a><a class="btn ghost" href="#/login">${t('Kirish')}</a></div></div>
    <div class="roles3"><div class="rc"><span>🎟️</span><b>${t('Mehmon')}</b><p class="small muted">${t("Tadbir qidiradi, bilet sotib oladi, QR-bilet va taklifnomalarni saqlaydi, sharh qoldiradi.")}</p></div>
      <div class="rc"><span>🎤</span><b>${t('Tashkilotchi')}</b><p class="small muted">${t("Tadbir yaratadi, bilet sotadi, mehmonlarni taklif qiladi, QR-skaner va hisobotlardan foydalanadi.")}</p></div>
      <div class="rc"><span>🛡️</span><b>${t('Administrator')}</b><p class="small muted">${t("Foydalanuvchilar va tashkilotchilarni, tadbir va sharhlarni nazorat qiladi, komissiyani belgilaydi.")}</p></div></div></div></section>

  <section class="section"><div class="section-h"><div><h2>${t('Qanday ishlaydi?')}</h2></div></div><div class="grid g3 steps" style="margin-top:20px">
    <div class="step"><h3>${t('Tadbirni toping')}</h3><p class="muted mt-1">${t("Qidiruv va filtrlar yordamida sana, viloyat va narx bo'yicha tanlang.")}</p></div>
    <div class="step"><h3>${t('Bilet oling')}</h3><p class="muted mt-1">${t("Buyurtma bering, kartaga o'tkazma qiling va tashkilotchi tasdiqlagach shaxsiy QR-bilet oling.")}</p></div>
    <div class="step"><h3>${t('QR bilan kiring')}</h3><p class="muted mt-1">${t("Tadbir kuni telefondagi QR-kodni ko'rsating — kirish bir soniyada tasdiqlanadi.")}</p></div></div></section>

  <section class="section"><div class="section-h"><div><h2>${t('Platforma raqamlarda')}</h2><p class="muted">${t('Statistik hisobot: sotuvlar va tadbir turlari')}</p></div></div>
    <div class="split" style="grid-template-columns:1.6fr 1fr"><div class="card"><div class="card-title"><h3>${t('Oxirgi 14 kunda sotilgan biletlar')}</h3></div>${lineChart(pts,{h:240,id:'hl'})}</div><div class="card"><div class="card-title"><h3>${t('Tadbir turlari bo\'yicha biletlar')}</h3></div>${byType.length?donut(byType,{center:fmt.num(soldAll)}):''}</div></div></section>

  <section class="section"><div class="section-h"><div><h2>${t('Sharhlar va reyting')}</h2><p class="muted">${t('Faqat tadbirda qatnashgan mehmonlar baho qoldira oladi')}</p></div></div>
    <div class="split" style="grid-template-columns:1fr 1.4fr;align-items:start"><div class="card"><div class="rate-big"><b>${rv.length?avg.toFixed(1):'—'}</b>${stars(avg,22)}<span class="muted small">${rv.length} ${t('sharh')}</span></div>
      ${[5,4,3,2,1].map(n=>{ const c=rv.filter(r=>r.rating===n).length; return `<div class="bar-row" style="grid-template-columns:24px 1fr 28px"><span>${n}★</span><div class="track"><i style="width:${rv.length?c/rv.length*100:0}%;background:#f5a524"></i></div><b class="small">${c}</b></div>` }).join('')}
      <h4 class="mt-2 mb-1">${t('Eng yuqori baholangan')}</h4>${topRated.map(e=>`<a class="row between" style="padding:6px 0;color:var(--ink)" href="#/event/${e.id}"><span class="nowrap" style="overflow:hidden;text-overflow:ellipsis">${esc(e.title)}</span><b>${Store.evRating(e).avg.toFixed(1)} ★</b></a>`).join('')}</div>
      <div class="col">${latest.map(r=>{ const u=db.users.find(x=>x.id===r.userId), e=Store.event(r.eventId); return `<div class="card review-card"><div class="row between">${stars(r.rating)}<span class="xs muted">${fmt.date(r.at)}</span></div><p class="mt-1">“${esc(r.text)}”</p><div class="small muted mt-1"><b style="color:var(--ink)">${esc((u?.name||'').split(' ')[0])}</b> · <a href="#/event/${e?.id}">${esc(e?.title||'')}</a></div></div>` }).join('')||`<div class="card muted">${t('Hozircha sharhlar yo\'q. Baho faqat tadbirga haqiqatda kelgan mehmonlar tomonidan qoldiriladi.')}</div>`}</div></div></section>

  <section class="section"><div class="section-h"><div><h2>${t('Tashkilotchilar uchun')}</h2><p class="muted">${t('Tadbiringizni to\'liq boshqaring')}</p></div></div><div class="grid g3">
    ${[['ticket','Bilet sotuvi',"Bir nechta bilet turi, promokodlar va real vaqt hisobi."],['mail','Elektron taklifnoma',"To'y va yopiq tadbirlar uchun SMS/Telegram taklifnomalari, Excel orqali mehmonlar ro'yxati."],['qr','QR-skaner',"Telefon kamerasi bilan kirish nazorati: ruxsat, ishlatilgan yoki soxta."],['chart','Statistika',"Sotuv grafigi, kelganlar nisbati, daromad — Excel/PDF ga yuklab oling."],['users','Mehmonlar bilan aloqa',"Ichki chat va ommaviy xabarlar."],['shield','Xavfsizlik',"Himoyalangan QR, tasdiqlangan tashkilotchilar, tashkilotchi tomonidan tasdiqlanadigan to'lov."]].map(f=>`<div class="card"><div class="ico-b">${ic(f[0],22)}</div><h3 class="mt-1">${t(f[1])}</h3><p class="muted mt-1">${t(f[2])}</p></div>`).join('')}</div></section>

  <section class="section"><div class="section-h"><div><h2>${t('Ko\'p beriladigan savollar')}</h2></div></div><div class="faq">${faq.map(([q,a])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join('')}</div></section>

  <section class="section"><div class="cta"><div><h2 style="color:#fff">${t("Tadbiringizni bugun e'lon qiling")}</h2><p style="opacity:.9;margin-top:8px">${t("Ro'yxatdan o'ting, tadbir yarating va birinchi biletni soting.")}</p></div><div class="row"><a class="btn lg" style="background:#fff;color:var(--primary)" href="${me?(Store.role()==='organizer'?'#/create':'#/events'):'#/register'}">${t("Boshlash")}</a></div></div></section></div>` },
  mount(root){ bindSave(root); $('#hsearch',root).onsubmit=e=>{ e.preventDefault(); const q=$('#hq',root).value, c=$('#hc',root).value; location.hash='#/events?'+new URLSearchParams({...(q?{q}:{}),...(c?{city:c}:{})}).toString() };
    $$('#htabs .chip',root).forEach(c=>c.onclick=()=>{ $$('#htabs .chip',root).forEach(x=>x.classList.toggle('on',x===c)); const l=homeTab(c.dataset.k); $('#popular',root).innerHTML=l.length?l.map(e=>evCard(e)).join(''):`<div class="muted" style="grid-column:1/-1;padding:30px;text-align:center">${t('Tadbirlar yo\'q')}</div>`; bindSave($('#popular',root)) }) },
  onData(){ const el=$('#popular'); const k=$('#htabs .chip.on')?.dataset.k||'pop'; if(el){ el.innerHTML=homeTab(k).map(e=>evCard(e)).join(''); bindSave(el) } } };

/* ================= TADBIRLAR RO'YXATI ================= */
const DATES=[['','Istalgan sana'],['today','Bugun'],['tomorrow','Ertaga'],['week','Shu hafta'],['month','Shu oy'],['range','Tanlangan oraliq']];
Pg.events={ title:()=>t('Tadbirlar'), render(p,q){ const me=Store.me();
  return `<div class="container"><div class="page-head"><h1 style="font-size:34px">${t('Tadbirlar')}</h1><p class="muted">${t("Ochiq tadbirlar: bilet sotib oling yoki bepul ro'yxatdan o'ting")}</p></div>
  <div class="row mb-2" style="gap:10px"><div class="input-group grow" style="min-width:240px"><span>${ic('search',18)}</span><input id="fq" placeholder="${t('Tadbir nomi, tashkilotchi, joy yoki kalit so\'z…')}" autocomplete="off"></div>
    <select class="input" id="fsort" style="width:auto" aria-label="${t('Saralash')}"><option value="date">${t('Sana bo\'yicha')}</option><option value="price-asc">${t('Narx: arzondan qimmatga')}</option><option value="price-desc">${t('Narx: qimmatdan arzonga')}</option><option value="popular">${t('Mashhurlik')}</option><option value="rating">${t('Reyting')}</option></select>
    <button class="btn ghost mobile-filter-btn" id="fopen">${ic('filter',16)} ${t('Filtrlar')}</button></div>
  <div class="hint small muted mb-1 hidden" id="qhint">${t('Qidiruv uchun kamida 2 ta harf kiriting')}</div>
  <div class="active-filters" id="chips" aria-live="polite"></div>
  <div class="list-layout"><aside class="filters card" id="filters" aria-label="${t('Filtrlar')}"><div class="row between mb-1"><h3>${t('Filtrlar')}</h3><button class="btn sm ghost mobile-filter-btn" id="fclose">${ic('x',16)}</button></div>
    <div class="filter-group"><h4>${t('Tadbir turi')}</h4><div class="opts" id="ftypes">${Store.db.cats.map(c=>`<label class="check"><input type="checkbox" value="${c.id}"> ${c.emoji} ${esc(tn(c))}</label>`).join('')}</div></div>
    <div class="filter-group"><h4>${t('Sana')}</h4><div class="opts" id="fdate">${DATES.map(d=>`<label class="check"><input type="radio" name="fd" value="${d[0]}" ${d[0]===''?'checked':''}> ${t(d[1])}</label>`).join('')}</div><div class="row mt-1 hidden" id="frange"><input class="input" type="date" id="ffrom" style="width:auto;flex:1"><input class="input" type="date" id="fto" style="width:auto;flex:1"></div></div>
    <div class="filter-group"><h4>${t('Joylashuv')}</h4><div class="col" style="gap:8px"><select class="input" id="fcity"><option value="">${t('Barcha viloyatlar')}</option>${Object.keys(Store.CITIES).map(c=>`<option>${c}</option>`).join('')}</select><select class="input" id="fdist" disabled><option value="">${t('Barcha tumanlar')}</option></select></div></div>
    <div class="filter-group"><h4>${t('Narx')}</h4><div class="opts"><label class="check"><input type="checkbox" id="ffree"> ${t('Faqat bepul')}</label><div class="row" style="flex-wrap:nowrap"><input class="input" id="fpmin" type="number" min="0" step="10000" placeholder="${t('dan')}"><input class="input" id="fpmax" type="number" min="0" step="10000" placeholder="${t('gacha')}"></div></div></div>
    <div class="filter-group"><h4>${t('Qo\'shimcha')}</h4><div class="opts"><label class="check"><input type="checkbox" id="favail"> ${t("Faqat bo'sh o'rinli")}</label><label class="check"><input type="checkbox" id="frate"> ★ ${t('Reyting 4 va undan yuqori')}</label><label class="check"><input type="checkbox" id="fpast"> ${t("O'tgan tadbirlarni ham ko'rsatish")}</label></div></div>
    <div class="row mt-2"><button class="btn block" id="fapply" style="display:none">${t("Natijalarni ko'rsatish")}</button><button class="btn ghost block" id="freset">${t('Filtrlarni tozalash')}</button></div></aside>
  <section><div class="small muted mb-2" id="count" aria-live="polite"></div><div class="grid g3 keep2" id="results" style="grid-template-columns:repeat(auto-fill,minmax(270px,1fr))"></div></section></div></div>` },
  mount(root,p,q){
    const arr=v=>v===undefined?[]:[].concat(v);
    const F={q:q.q||'',types:arr(q.type),date:q.date||'',from:q.from||'',to:q.to||'',city:q.city||'',district:q.district||'',free:!!q.free,pmin:q.pmin||'',pmax:q.pmax||'',avail:!!q.avail,rating:!!q.rating,past:!!q.past,sort:q.sort||'date'};
    const set=(id,v)=>{ const el=$('#'+id,root); if(el) el.value=v };
    const fillDist=()=>{ const sel=$('#fdist',root); const c=Store.CITIES[F.city]; sel.disabled=!c; sel.innerHTML=`<option value="">${t('Barcha tumanlar')}</option>`+(c?c.d.map(d=>`<option ${d===F.district?'selected':''}>${d}</option>`).join(''):'') };
    set('fq',F.q); set('fsort',F.sort); set('fcity',F.city); fillDist(); set('ffrom',F.from); set('fto',F.to); set('fpmin',F.pmin); set('fpmax',F.pmax);
    $('#ffree',root).checked=F.free; $('#favail',root).checked=F.avail; $('#frate',root).checked=F.rating; $('#fpast',root).checked=F.past;
    $$('#ftypes input',root).forEach(i=>i.checked=F.types.includes(i.value)); $$('#fdate input',root).forEach(i=>i.checked=i.value===F.date); $('#frange',root).classList.toggle('hidden',F.date!=='range');
    let first=true;
    const draw=()=>{
      const list=Store.query(F); const c=$('#count',root); const res=$('#results',root);
      $('#qhint',root).classList.toggle('hidden',!(F.q.trim().length===1));
      c.textContent=t('{n} ta tadbir topildi',{n:list.length});
      res.innerHTML=list.length?list.map(e=>evCard(e)).join(''):`<div style="grid-column:1/-1">${emptyState('🔎',t('Hech narsa topilmadi'),t("Filtrlarni o'zgartirib yoki tozalab ko'ring"),`<button class="btn" id="e-reset">${t('Filtrlarni tozalash')}</button>`)}</div>`;
      bindSave(res); $('#e-reset',root)?.addEventListener('click',reset);
      // chips
      const chips=[]; if(F.q.trim().length>=2) chips.push(['q',`"${esc(F.q)}"`]);
      F.types.forEach(tp=>chips.push(['type:'+tp,esc(tn(Store.cat(tp)))])); if(F.date) chips.push(['date',t(DATES.find(d=>d[0]===F.date)[1])+(F.date==='range'&&(F.from||F.to)?` ${F.from||'…'} – ${F.to||'…'}`:'')]);
      if(F.city) chips.push(['city',F.city]); if(F.district) chips.push(['district',F.district]); if(F.free) chips.push(['free',t('Bepul')]);
      if(F.pmin!=='') chips.push(['pmin',t('dan')+' '+fmt.num(F.pmin)]); if(F.pmax!=='') chips.push(['pmax',t('gacha')+' '+fmt.num(F.pmax)]);
      if(F.avail) chips.push(['avail',t("Bo'sh o'rinli")]); if(F.rating) chips.push(['rating','★ 4+']); if(F.past) chips.push(['past',t("O'tganlar bilan")]);
      $('#chips',root).innerHTML=chips.map(c2=>`<span class="chip on" data-chip="${c2[0]}">${c2[1]} <span class="x">×</span></span>`).join('')+(chips.length?`<button class="btn sm ghost" id="chipclear">${t('Barchasini tozalash')}</button>`:'');
      $$('[data-chip]',root).forEach(ch=>ch.onclick=()=>{ const k=ch.dataset.chip; if(k.startsWith('type:')){ F.types=F.types.filter(x=>x!==k.slice(5)); $$('#ftypes input',root).forEach(i=>{ if(i.value===k.slice(5)) i.checked=false }) } else clearKey(k); draw() });
      $('#chipclear',root)?.addEventListener('click',reset);
      setQuery({q:F.q.trim().length>=2?F.q:'',type:F.types,date:F.date,from:F.from,to:F.to,city:F.city,district:F.district,free:F.free?1:'',pmin:F.pmin,pmax:F.pmax,avail:F.avail?1:'',rating:F.rating?1:'',past:F.past?1:'',sort:F.sort==='date'?'':F.sort});
    };
    const clearKey=k=>{ const m={q:()=>{F.q='';set('fq','')},date:()=>{F.date='';F.from=F.to='';$$('#fdate input',root).forEach(i=>i.checked=i.value==='');$('#frange',root).classList.add('hidden')},city:()=>{F.city=F.district='';set('fcity','');fillDist()},district:()=>{F.district='';set('fdist','')},free:()=>{F.free=false;$('#ffree',root).checked=false},pmin:()=>{F.pmin='';set('fpmin','')},pmax:()=>{F.pmax='';set('fpmax','')},avail:()=>{F.avail=false;$('#favail',root).checked=false},rating:()=>{F.rating=false;$('#frate',root).checked=false},past:()=>{F.past=false;$('#fpast',root).checked=false}}; m[k]&&m[k]() };
    const reset=()=>{ ['q','date','city','district','free','pmin','pmax','avail','rating','past'].forEach(clearKey); F.types=[]; $$('#ftypes input',root).forEach(i=>i.checked=false); draw() };
    $('#fq',root).oninput=debounce(e=>{ F.q=e.target.value; draw() },220);
    $('#fsort',root).onchange=e=>{ F.sort=e.target.value; draw() };
    $('#ftypes',root).onchange=()=>{ F.types=$$('#ftypes input:checked',root).map(i=>i.value); draw() };
    $('#fdate',root).onchange=e=>{ F.date=e.target.value; $('#frange',root).classList.toggle('hidden',F.date!=='range'); draw() };
    $('#ffrom',root).onchange=e=>{ F.from=e.target.value; draw() }; $('#fto',root).onchange=e=>{ F.to=e.target.value; draw() };
    $('#fcity',root).onchange=e=>{ F.city=e.target.value; F.district=''; fillDist(); draw() }; $('#fdist',root).onchange=e=>{ F.district=e.target.value; draw() };
    $('#ffree',root).onchange=e=>{ F.free=e.target.checked; draw() }; $('#favail',root).onchange=e=>{ F.avail=e.target.checked; draw() }; $('#frate',root).onchange=e=>{ F.rating=e.target.checked; draw() }; $('#fpast',root).onchange=e=>{ F.past=e.target.checked; draw() };
    $('#fpmin',root).oninput=debounce(e=>{ F.pmin=e.target.value; draw() },300); $('#fpmax',root).oninput=debounce(e=>{ F.pmax=e.target.value; draw() },300);
    $('#freset',root).onclick=reset;
    const fb=$('#filters',root); $('#fopen',root).onclick=()=>{ fb.classList.add('open'); $('#fapply',root).style.display='' }; $('#fclose',root).onclick=()=>fb.classList.remove('open'); $('#fapply',root).onclick=()=>fb.classList.remove('open');
    // dastlabki yuklanish (skeleton)
    $('#results',root).innerHTML=Array(6).fill('<div class="skeleton" style="height:340px"></div>').join('');
    setTimeout(draw,260);
    Pg.events._redraw=draw;
  }, onData(){ Pg.events._redraw&&Pg.events._redraw() } };

/* ================= TADBIR SAHIFASI ================= */
function canSee(e,me){
  if(e.status==='published'||e.status==='cancelled') { if(e.visibility==='public') return true }
  if(!me) return e.visibility==='public'&&e.status!=='draft'&&e.status!=='review';
  if(me.id===e.orgId||me.roles.includes('admin')) return true;
  if(e.visibility==='private'){ if(e.status==='draft') return false; return Store.db.invites.some(i=>i.eventId===e.id&&(i.userId===me.id||i.phone===me.phone)) || route().query.t===e.token }
  return e.status==='published'||e.status==='cancelled';
}
function buyBox(e,sel){
  const me=Store.me(), role=Store.role(), ds=Store.displayStatus(e), left=Store.seatsLeft(e);
  if(e.visibility==='private'){
    const inv=me&&Store.db.invites.find(i=>i.eventId===e.id&&(i.userId===me.id||i.phone===me.phone));
    return `<div class="card buy-box" id="buybox"><h3 class="mb-2">${t('Yopiq tadbir')}</h3><p class="muted small mb-2">${t("Bu tadbir faqat taklif qilinganlar uchun. Bilet sotilmaydi.")}</p>${inv?`<div class="alert ${inv.status==='yes'?'ok':inv.status==='no'?'warn':''} mb-2"><div>${t('Taklifnoma holati')}: <b>${t({pending:'Javob bermagan',yes:'Keladi',no:'Kelmaydi'}[inv.status])}</b></div></div><a class="btn block" href="#/invite/${inv.token}">${t('Taklifnomani ochish')}</a>`:''}
      ${me&&me.id===e.orgId?`<a class="btn block mt-1" href="#/manage/${e.id}/guests">${t('Mehmonlarni boshqarish')}</a>`:''}</div>`;
  }
  let head=`<div class="row between mb-2"><h3>${t('Biletlar')}</h3><span class="seats-live" id="seats">${left>0?t("{n} ta o'rin qoldi",{n:left}):t("Joy qolmadi")}</span></div>`;
  if(e.status==='cancelled') return `<div class="card buy-box" id="buybox">${head}<div class="alert err">${t("Tadbir bekor qilindi. Barcha xaridorlarga pul qaytarildi.")}</div></div>`;
  if(ds==='finished') return `<div class="card buy-box" id="buybox"><div class="alert">${t('Tadbir yakunlangan')}</div></div>`;
  const rows=e.ticketTypes.map(tt=>{ const st=Store.saleState(e,tt); const av=Store.avail(e,tt.id,me?.id); const q=sel[tt.id]||0; const dis=st!=='open'||av<1;
    return `<div class="ticket-row ${dis?'soldout':''}"><div><div class="bold">${esc(tt.name)}</div><div class="small muted">${st==='soon'?t('Sotuv {d} da boshlanadi',{d:fmt.dateShort(tt.saleStart)}):st==='ended'?t('Sotuv tugagan'):av<1?t('Sotilgan'):t("{n} ta qoldi",{n:av})}</div></div>
      <div class="col" style="align-items:flex-end;gap:6px"><b>${tt.price?fmt.money(tt.price):t('Bepul')}</b>${dis?'':`<div class="qty"><button data-m="${tt.id}" aria-label="−">−</button><b>${q}</b><button data-p="${tt.id}" aria-label="+">+</button></div>`}</div></div>` }).join('');
  const total=e.ticketTypes.reduce((s,tt)=>s+(sel[tt.id]||0)*tt.price,0), cnt=Object.values(sel).reduce((a,b)=>a+b,0);
  let action;
  if(!me) action=`<a class="btn block lg" href="#/login?next=${encodeURIComponent('/event/'+e.id)}">${t('Bilet olish uchun kiring')}</a>`;
  else if(role==='admin') action=`<div class="alert small">${t("Administrator bilet sotib olmaydi")}</div>`;
  else if(me.id===e.orgId) action=`<div class="alert small mb-1">${t('Bu sizning tadbiringiz')}</div><a class="btn block" href="#/manage/${e.id}">${t('Boshqarish')}</a>`;
  else if(role==='organizer'&&!me.roles.includes('guest')) action=`<div class="alert small">${t('Bilet sotib olish uchun mehmon rejimiga o\'ting')}</div>`;
  else action=`<button class="btn block lg" id="buyBtn" ${cnt?'':'disabled'}>${total>0?t('Davom etish — {s}',{s:fmt.money(total)}):cnt?t("Bepul ro'yxatdan o'tish"):t('Bilet turini tanlang')}</button>`;
  return `<div class="card buy-box" id="buybox">${head}${rows||`<p class="muted">${t("Biletlar hali qo'shilmagan")}</p>`}<div class="small muted mb-2">${t('Bitta xaridda eng ko\'pi bilan {n} ta bilet.',{n:e.maxPerOrder})} ${e.refundHours==null?t('Pul qaytarilmaydi.'):t("Tadbirdan {h} soat oldingacha pul qaytariladi.",{h:e.refundHours})}</div>${action}
    <div class="small muted center mt-2">🔒 ${t("To'lov karta orqali o'tkazma bilan amalga oshiriladi. Buyurtmadan keyin tashkilotchi rekvizitlari ko'rsatiladi.")}</div></div>`;
}
function reviewsHTML(e,me){
  const list=Store.db.reviews.filter(r=>r.eventId===e.id&&!r.hidden).sort((a,b)=>b.at-a.at);
  const rt=Store.evRating(e); const can=me&&Store.canReview(e,me.id);
  return `<div class="card" id="reviews"><div class="card-title"><h3>${t('Sharhlar va reyting')}</h3>${rt.n?`<div class="row" style="gap:8px">${stars(rt.avg,18)}<b>${rt.avg.toFixed(1)}</b><span class="muted small">(${rt.n})</span></div>`:''}</div>
   ${can&&can.ok?`<div class="card flat mb-2" style="background:var(--surface-2)"><b>${t('Tadbir haqida fikringiz')}</b><div id="rvStars" class="mt-1"></div><textarea class="input mt-1" id="rvText" placeholder="${t('Sharhingiz…')}"></textarea><button class="btn mt-1" id="rvSend">${t('Yuborish')}</button></div>`:(me&&can&&!can.ok&&can.done===undefined&&Store.displayStatus(e)==='finished'?`<div class="alert small mb-2">${ic('info')}<div>${t(can.why)}</div></div>`:'')}
   ${list.length?list.map(r=>{ const u=Store.user(r.userId); return `<div class="review"><div class="row between"><div class="row" style="gap:10px">${avatarOf(u)}<div><b>${esc(u?u.name.split(' ')[0]+' '+(u.name.split(' ')[1]||'')[0]+'.':'—')}</b><div class="xs muted">${fmt.date(r.at)} · <span style="color:var(--ok)">✓ ${t('Tadbirda qatnashgan')}</span></div></div></div>${stars(r.rating)}</div><p class="mt-1">${esc(r.text)}</p>${r.reply?`<div class="reply"><b>${esc(Store.org(e.orgId))}:</b> ${esc(r.reply)}</div>`:''}${me&&me.id===e.orgId&&!r.reply?`<button class="btn sm ghost mt-1" data-reply="${r.id}">${t('Javob yozish')}</button>`:''}${me&&me.id!==e.orgId&&Store.role()!=='admin'?`<button class="btn sm ghost mt-1" data-report="review:${r.id}" style="margin-left:6px">${ic('flag',14)} ${t('Shikoyat')}</button>`:''}</div>` }).join(''):`<p class="muted">${t("Hozircha sharhlar yo'q. Baho faqat tadbirga haqiqatda kelgan mehmonlar tomonidan qoldiriladi.")}</p>`}</div>`;
}
Pg.event={ title:p=>{ const e=Store.event(p.id); return e?e.title:t('Tadbir') }, render(p,q){
  const e=Store.event(p.id), me=Store.me();
  if(!e) return `<div class="container">${emptyState('🔍',t('Tadbir topilmadi'),t("Bu havola noto'g'ri yoki tadbir o'chirilgan"),`<a class="btn" href="#/events">${t('Tadbirlarga')}</a>`)}</div>`;
  if(!canSee(e,me)) return `<div class="container">${emptyState('🔒',t('Yopiq tadbir'),t("Bu tadbir faqat taklifnoma havolasi orqali ochiladi"),`<a class="btn" href="#/events">${t('Ochiq tadbirlar')}</a>`)}</div>`;
  const cat=Store.cat(e.type), org=Store.user(e.orgId), rt=Store.evRating(e), orgRt=Store.orgRating(e.orgId);
  const warn=e.status==='draft'?`<div class="alert warn mb-2">${t("Bu qoralama — faqat siz ko'rasiz.")}${e.rejectReason?` <b>${t('Rad etish sababi')}: ${esc(e.rejectReason)}</b>`:''}</div>`:e.status==='review'?`<div class="alert warn mb-2">${t("Tadbir moderatsiyada — tasdiqlangandan keyin e'lon qilinadi.")}</div>`:'';
  const gallery=e.gallery.length?`<div class="card"><h3 class="mb-2">${t('Rasmlar')}</h3><div class="thumb-row">${e.gallery.map((g,i)=>`<img src="${g}" alt="" data-gal="${i}" style="width:110px;height:80px;object-fit:cover;border-radius:10px;cursor:zoom-in">`).join('')}</div></div>`:'';
  return `<div class="container"><div class="mt-2 small muted"><a href="#/events">${t('Tadbirlar')}</a> / ${esc(tn(cat))}</div>${warn}
  <div class="detail-hero mt-1">${coverEl(e,{tl:`<span class="badge">${cat.emoji} ${esc(tn(cat))}</span>${e.visibility==='private'?`<span class="badge">🔒 ${t('Yopiq')}</span>`:''}`})}</div>
  <div class="detail-layout"><div class="col" style="gap:20px;min-width:0">
    <div class="card"><div class="row between" style="align-items:flex-start"><div style="min-width:0"><div class="row mb-1">${statusBadge(e)}${rt.n?`<span class="rating-pill">${rt.avg.toFixed(1)} <span class="muted small" style="font-weight:600">(${rt.n})</span></span>`:''}</div><h1 style="font-size:clamp(24px,3.4vw,34px)">${esc(e.title)}</h1></div>
      <div class="row no-print"><button class="icon-btn" data-save="${e.id}" title="${t('Saqlash')}">${me&&me.saved.includes(e.id)?'♥':'♡'}</button><button class="icon-btn" id="shareBtn" title="${t('Ulashish')}">${ic('share')}</button><button class="icon-btn" id="icsBtn" title="${t("Kalendarga qo'shish")}">${ic('calendar')}</button></div></div>
      <div class="grid g2 mt-2" style="gap:14px"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${ic('calendar',22)}<div><b>${fmt.dow(e.start)}, ${fmt.date(e.start)}</b><div class="small muted">${fmt.time(e.start)} – ${fmt.time(e.end)}${fmt.inputD(e.start)!==fmt.inputD(e.end)?` (${fmt.dateShort(e.end)})`:''}</div></div></div>
      <div class="row" style="flex-wrap:nowrap;align-items:flex-start">${ic('pin',22)}<div><b>${esc(e.venue)}</b><div class="small muted">${esc(e.address)}, ${esc(e.district)}, ${esc(e.city)}</div></div></div></div></div>
    <div class="card"><h3 class="mb-1">${t('Tavsif')}</h3><p style="white-space:pre-line">${esc(e.desc)||`<span class="muted">${t("Tavsif kiritilmagan")}</span>`}</p></div>
    ${e.program.length?`<div class="card"><h3 class="mb-2">${t('Dastur (kun tartibi)')}</h3><div class="timeline">${e.program.map(x=>`<div class="tl-item"><div class="row" style="gap:10px"><span class="badge primary">${esc(x.time)}</span><b>${esc(x.title)}</b></div>${x.speaker?`<div class="small muted mt-1">🎤 ${esc(x.speaker)}</div>`:''}</div>`).join('')}</div></div>`:''}
    ${gallery}
    <div class="card"><h3 class="mb-2">${t('Joylashuv')}</h3>${mapBox(e)}<div class="small muted mt-1">${esc(e.address)}, ${esc(e.city)}</div></div>
    <div class="card"><div class="row between"><div class="row" style="gap:14px;flex-wrap:nowrap">${avatarOf(org,'lg')}<div><div class="small muted">${t('Tashkilotchi')}</div><h3><a href="#/organizer/${org.id}" style="color:inherit">${esc(Store.org(e.orgId))}</a></h3>${orgRt.n?`<div class="row" style="gap:6px">${stars(orgRt.avg,14)}<span class="small muted">${orgRt.avg.toFixed(1)} (${orgRt.n})</span></div>`:''}</div></div>
      <div class="row no-print">${me&&me.id!==e.orgId&&Store.role()!=='admin'?`<button class="btn ghost" id="askBtn">${ic('msg',16)} ${t('Savol yozish')}</button>`:''}<a class="btn soft" href="#/organizer/${org.id}">${t('Profil')}</a></div></div></div>
    ${reviewsHTML(e,me)}
    ${me&&me.id!==e.orgId&&Store.role()!=='admin'?`<div class="small muted center no-print"><button class="btn sm ghost" data-report="event:${e.id}">${ic('flag',14)} ${t('Tadbir ustidan shikoyat qilish')}</button></div>`:''}
  </div><aside id="buywrap">${buyBox(e,{})}</aside></div></div>`;
  },
  mount(root,p,q){
    const e=Store.event(p.id); if(!e||!canSee(e,Store.me())) return; const sel={}; const me=Store.me();
    const wrap=$('#buywrap',root);
    const drawBuy=()=>{ wrap.innerHTML=buyBox(e,sel); bindBuy() };
    const bindBuy=()=>{
      $$('[data-p]',wrap).forEach(b=>b.onclick=()=>{ const id=b.dataset.p; const cur=sel[id]||0; const tot=Object.values(sel).reduce((a,c)=>a+c,0); if(tot>=e.maxPerOrder) return toast(t("Bitta xaridda eng ko'pi bilan {n} ta bilet",{n:e.maxPerOrder}),'warn'); if(cur+1>Store.avail(e,id,me?.id)) return toast(t("Bunchalik o'rin qolmagan"),'warn'); sel[id]=cur+1; drawBuy() });
      $$('[data-m]',wrap).forEach(b=>b.onclick=()=>{ const id=b.dataset.m; if((sel[id]||0)>0){ sel[id]--; drawBuy() } });
      const buy=$('#buyBtn',wrap); if(buy) buy.onclick=()=>{ const items=Object.entries(sel).filter(([,q2])=>q2>0).map(([typeId,qty])=>({typeId,qty})); const r=Store.hold(e.id,items); if(r.err){ toast(t(r.err),'err',5000); sel={}; Object.keys(sel).forEach(k=>delete sel[k]); drawBuy(); return } toast(t("Biletlar 10 daqiqaga band qilindi"),'info'); location.hash='#/checkout/'+r.id };
    };
    bindBuy(); bindSave(root);
    $('#shareBtn',root)?.addEventListener('click',()=>{ const url=location.href.split('#')[0]+'#/event/'+e.id+(e.visibility==='private'?'?t='+e.token:'');
      modal({title:t('Ulashish'),body:`<div class="share-link"><input class="input" readonly value="${esc(url)}" id="shu"><button class="btn" id="shc">${ic('copy',16)} ${t('Nusxalash')}</button></div><div class="row mt-2"><a class="btn soft" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(e.title)}">Telegram</a><a class="btn soft" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(e.title+' '+url)}">WhatsApp</a><a class="btn soft" href="mailto:?subject=${encodeURIComponent(e.title)}&body=${encodeURIComponent(url)}">Email</a></div>`,onMount:m=>{ $('#shc',m).onclick=()=>copyText(url); $('#shu',m).select() }}) });
    $('#icsBtn',root)?.addEventListener('click',()=>icsDownload(e));
    $('#askBtn',root)?.addEventListener('click',async()=>{ if(!me) return; const th=Store.openThread(e.id,me.id); location.hash='#/messages/'+th.id });
    $$('[data-gal]',root).forEach(im=>im.onclick=()=>modal({title:esc(e.title),body:`<img src="${im.src}" style="width:100%;border-radius:12px">`,wide:true}));
    // sharh
    const rs=$('#rvStars',root); if(rs){ let val=0; starInput(rs,0,v=>val=v); $('#rvSend',root).onclick=()=>{ const txt=$('#rvText',root).value.trim(); if(!val) return toast(t('Yulduzcha bilan baho bering'),'warn'); if(txt.length<5) return toast(t('Sharh matnini yozing'),'warn'); Store.addReview(e.id,me.id,val,txt); toast(t('Sharhingiz uchun rahmat!')); rerender() } }
    $$('[data-reply]',root).forEach(b=>b.onclick=async()=>{ const v=await promptBox({title:t('Sharhga javob'),label:t('Javobingiz'),ok:'Yuborish'}); if(v){ Store.replyReview(b.dataset.reply,v); toast(t('Javob yuborildi')); rerender() } });
    $$('[data-report]',root).forEach(b=>b.onclick=async()=>{ if(!me){ toast(t('Shikoyat uchun tizimga kiring'),'warn'); return } const [tp,id]=b.dataset.report.split(':'); const v=await promptBox({title:t('Shikoyat yuborish'),label:t('Shikoyat sababi'),placeholder:t('Nima noto\'g\'ri?'),ok:'Yuborish'}); if(v){ Store.fileComplaint(tp,id,v); toast(t("Shikoyat administratorga yuborildi")) } });
    const iv=setInterval(()=>{ if(!$('#buywrap')) return clearInterval(iv); const seats=$('#seats'); if(seats){ const left=Store.seatsLeft(e); seats.textContent=left>0?t("{n} ta o'rin qoldi",{n:left}):t("Joy qolmadi") } },4000);
    Pg.event._draw=drawBuy; return ()=>clearInterval(iv);
  },
  onData(){ Pg.event._draw&&Pg.event._draw() } };

/* ================= TASHKILOTCHI PROFILI ================= */
Pg.orgPublic={ title:p=>{ const u=Store.user(p.id); return u?Store.org(p.id):'' }, render(p){
  const u=Store.user(p.id); if(!u||!u.roles.includes('organizer')) return `<div class="container">${emptyState('🔍',t('Tashkilotchi topilmadi'),'',`<a class="btn" href="#/events">${t('Tadbirlar')}</a>`)}</div>`;
  const me=Store.me(); const evs=Store.db.events.filter(e=>e.orgId===u.id&&e.visibility==='public'&&e.status==='published'); const up=evs.filter(e=>e.end>=Date.now()).sort((a,b)=>a.start-b.start), past=evs.filter(e=>e.end<Date.now()).sort((a,b)=>b.start-a.start);
  const rt=Store.orgRating(u.id); const rev=Store.db.reviews.filter(r=>!r.hidden&&Store.event(r.eventId)?.orgId===u.id).sort((a,b)=>b.at-a.at).slice(0,6);
  const foll=me&&me.following.includes(u.id); const L=u.org.links||{};
  return `<div class="container"><div class="card mt-3"><div class="row between" style="align-items:flex-start"><div class="row" style="gap:18px;flex-wrap:nowrap">${avatarOf({...u,activeRole:'organizer'},'lg')}<div><h1 style="font-size:28px">${esc(Store.org(u.id))}</h1><div class="row mt-1">${u.approved?`<span class="badge ok">✓ ${t('Tasdiqlangan tashkilotchi')}</span>`:`<span class="badge warn">${t('Tasdiqlanmagan')}</span>`}${rt.n?`<span class="rating-pill">${rt.avg.toFixed(1)} <span class="muted small" style="font-weight:600">(${rt.n} ${t('sharh')})</span></span>`:''}</div></div></div>
    ${me&&me.id!==u.id&&Store.role()!=='admin'?`<button class="btn ${foll?'ghost':''}" id="follow">${foll?t('Kuzatilmoqda ✓'):t('+ Kuzatish')}</button>`:''}</div>
    <p class="mt-2" style="max-width:720px">${esc(u.org.desc)||`<span class="muted">${t("Tavsif yo'q")}</span>`}</p><div class="row mt-2">${L.telegram?`<span class="badge">✈ ${esc(L.telegram)}</span>`:''}${L.instagram?`<span class="badge">📷 ${esc(L.instagram)}</span>`:''}${L.web?`<span class="badge">${ic('globe',13)} ${esc(L.web)}</span>`:''}</div></div>
  <section class="section"><h2 class="mb-2">${t('Yaqinlashayotgan tadbirlar')}</h2>${up.length?`<div class="grid g3">${up.map(e=>evCard(e)).join('')}</div>`:`<p class="muted">${t("Hozircha rejalashtirilgan tadbirlar yo'q")}</p>`}</section>
  ${past.length?`<section class="section"><h2 class="mb-2">${t("O'tgan tadbirlar")}</h2><div class="grid g3">${past.map(e=>evCard(e,{noSave:true})).join('')}</div></section>`:''}
  ${rev.length?`<section class="section"><h2 class="mb-2">${t('Mehmonlar sharhlari')}</h2><div class="card">${rev.map(r=>`<div class="review"><div class="row between"><b>${esc(Store.user(r.userId)?.name.split(' ')[0]||'')}</b>${stars(r.rating)}</div><div class="xs muted">${esc(Store.event(r.eventId).title)}</div><p class="mt-1">${esc(r.text)}</p></div>`).join('')}</div></section>`:''}</div>` },
  mount(root,p){ bindSave(root); $('#follow',root)?.addEventListener('click',()=>{ const on=Store.toggleFollow(p.id); toast(on?t('Tashkilotchi kuzatuvingizga qo\'shildi'):t('Kuzatuv bekor qilindi')); rerender() }) } };
})();
