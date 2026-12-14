/* Kirish, ro'yxatdan o'tish (SMS tasdiq), parolni tiklash, ochiq taklifnoma sahifasi */
(function(){
const homeFor=r=>({guest:'#/guest',organizer:'#/org',admin:'#/admin'}[r]||'#/');
function authShell(inner,title,sub){
  return `<div class="auth-wrap"><aside class="auth-art"><span class="brand-logo" style="width:56px;height:56px;border-radius:16px">${ic('calendar',30)}</span><h1 style="font-size:38px">${t("Marosim — har bir tadbir uchun yagona tizim")}</h1>
    <div class="col" style="gap:14px;opacity:.9"><div class="row" style="flex-wrap:nowrap">${ic('ticket')} ${t('Bilet sotish va QR orqali kirish')}</div><div class="row" style="flex-wrap:nowrap">${ic('mail')} ${t('Elektron taklifnomalar va javoblar')}</div><div class="row" style="flex-wrap:nowrap">${ic('chart')} ${t('Real vaqt statistikasi va hisobotlar')}</div></div></aside>
    <section class="auth-form"><div class="auth-card"><h2>${title}</h2><p class="muted mb-3">${sub||''}</p>${inner}</div></section></div>`;
}
function setErr(el,msg){ el.classList.add('invalid'); let e=el.closest('.field')?.querySelector('.err'); if(!e){ e=document.createElement('div'); e.className='err'; el.closest('.field').appendChild(e) } e.textContent=t(msg) }
function clearErrs(root){ $$('.invalid',root).forEach(x=>x.classList.remove('invalid')); $$('.field .err',root).forEach(x=>x.remove()) }
function pwStrength(p){ let s=0; if(p.length>=8) s++; if(/[A-Z]/.test(p)&&/[a-z]/.test(p)) s++; if(/\d/.test(p)) s++; if(/[^A-Za-z0-9]/.test(p)||p.length>=12) s++; return s }
function phoneInput(id,val=''){ return `<div class="input-group"><span>+998</span><input id="${id}" inputmode="numeric" autocomplete="tel-national" maxlength="12" placeholder="90 123 45 67" value="${esc(val)}"></div>` }
function bindPhone(inp){ inp.addEventListener('input',()=>{ let d=inp.value.replace(/\D/g,'').slice(0,9); let o=d.slice(0,2); if(d.length>2) o+=' '+d.slice(2,5); if(d.length>5) o+=' '+d.slice(5,7); if(d.length>7) o+=' '+d.slice(7,9); inp.value=o }) }
function nextUrl(q,u){ return q.next? '#'+decodeURIComponent(q.next) : homeFor(u.activeRole) }

Pages.login={ title:()=>t('Kirish'), render(p,q){
  return authShell(`<form id="lf" novalidate>
    <div class="field"><label for="id">${t('Telefon yoki email')}</label><input class="input" id="id" autocomplete="username" placeholder="+998 90 123 45 67 / email@mail.uz"></div>
    <div class="field"><label for="pw">${t('Parol')}</label><div class="input-group"><input id="pw" type="password" autocomplete="current-password" placeholder="••••••••"><button type="button" class="btn sm ghost" id="eye" style="border:0" aria-label="${t("Ko'rsatish")}">${ic('eye',16)}</button></div></div>
    <div class="alert err hidden" id="lerr" role="alert"></div>
    <div class="row between mt-1 mb-2"><label class="check"><input type="checkbox" checked> ${t('Eslab qolish')}</label><a href="#/forgot" class="small bold">${t('Parolni unutdingizmi?')}</a></div>
    <button class="btn block lg" type="submit">${t('Kirish')}</button>
    <p class="center small muted mt-2">${t("Hisobingiz yo'qmi?")} <a href="#/register${q.next?'?next='+q.next:''}" class="bold">${t("Ro'yxatdan o'tish")}</a></p></form>
    ${Store.db.settings.demo===false?'':`<div class="demo-box"><b>${t('Demo hisoblar (tez kirish):')}</b><div class="row mt-1">
      <button class="btn sm soft" data-demo="guest@marosim.uz|Guest123">${ic('user',14)} ${t('Mehmon')}</button>
      <button class="btn sm soft" data-demo="org@marosim.uz|Org12345">${ic('building',14)} ${t('Tashkilotchi')}</button>
      <button class="btn sm soft" data-demo="admin@marosim.uz|Admin123">${ic('shield',14)} ${t('Admin')}</button></div></div>`}`,t('Xush kelibsiz!'),t('Hisobingizga kiring va tadbirlarni boshqaring')) },
  mount(root,p,q){
    const f=$('#lf',root), err=$('#lerr',root);
    $('#eye',root).onclick=()=>{ const i=$('#pw',root); i.type=i.type==='password'?'text':'password' };
    const doLogin=(id,pw)=>{ clearErrs(f); err.classList.add('hidden'); if(!id) return setErr($('#id',root),"Telefon yoki emailni kiriting"); if(!pw) return setErr($('#pw',root).closest('.input-group'),"Parolni kiriting");
      const r=Store.login(id,pw); if(r.err){ err.textContent=t(r.err); err.classList.remove('hidden'); return }
      toast(t('Xush kelibsiz, {n}!',{n:r.user.name.split(' ')[0]})); location.hash=nextUrl(q,r.user); rerender(); };
    f.onsubmit=e=>{ e.preventDefault(); doLogin($('#id',root).value,$('#pw',root).value) };
    $$('[data-demo]',root).forEach(b=>b.onclick=()=>{ const [i,pw]=b.dataset.demo.split('|'); $('#id',root).value=i; $('#pw',root).value=pw; doLogin(i,pw) });
  } };

Pages.register={ title:()=>t("Ro'yxatdan o'tish"), render(p,q){
  return authShell(`<form id="rf" novalidate>
    <div class="role-pick mb-2"><label><input type="radio" name="role" value="guest" checked><b>${t('Mehmon / ishtirokchi')}</b><span class="small muted">${t('Tadbir topaman, bilet olaman')}</span></label><label><input type="radio" name="role" value="organizer"><b>${t('Tashkilotchi')}</b><span class="small muted">${t("Tadbir e'lon qilaman")}</span></label></div>
    <div class="field"><label for="nm">${t('Ism-familiya')}</label><input class="input" id="nm" autocomplete="name" placeholder="${t('Masalan: Aziz Karimov')}"></div>
    <div class="field"><label>${t('Telefon raqami')}</label>${phoneInput('ph')}<div class="hint">${t('SMS-kod yuboriladi')}</div></div>
    <div class="field"><label for="em">Email</label><input class="input" id="em" type="email" autocomplete="email" placeholder="email@mail.uz"></div>
    <div class="field"><label for="pw">${t('Parol')}</label><input class="input" id="pw" type="password" autocomplete="new-password"><div class="pw-meter mt-1"><i id="pwm"></i></div><div class="hint">${t('Kamida 8 ta belgi, harf va raqam')}</div></div>
    <label class="check mb-2"><input type="checkbox" id="agree"> <span>${t('Foydalanish shartlari va maxfiylik siyosatiga roziman')}</span></label>
    <button class="btn block lg" type="submit">${t('Davom etish')}</button>
    <p class="center small muted mt-2">${t('Hisobingiz bormi?')} <a href="#/login" class="bold">${t('Kirish')}</a></p></form>
    <div id="otpBox" class="hidden"></div>`,t("Ro'yxatdan o'tish"),t("1 daqiqada hisob yarating")) },
  mount(root,p,q){
    bindPhone($('#ph',root)); const f=$('#rf',root); let timer=null;
    $('#pw',root).oninput=e=>{ const s=pwStrength(e.target.value); const m=$('#pwm',root); m.style.width=s*25+'%'; m.style.background=['','#e5384f','#e69b00','#1f8bff','#12a66a'][s] };
    f.onsubmit=e=>{ e.preventDefault(); clearErrs(f); let bad=false; const need=(sel,cond,msg)=>{ if(!cond){ setErr($(sel,root).closest('.input-group')||$(sel,root),msg); bad=true } };
      const name=$('#nm',root).value.trim(), digits=$('#ph',root).value.replace(/\D/g,''), em=$('#em',root).value.trim(), pw=$('#pw',root).value;
      need('#nm',name.split(/\s+/).filter(Boolean).length>=2&&name.length>=5,"Ism va familiyani to'liq kiriting"); need('#ph',digits.length===9,"Telefon raqami 9 ta raqamdan iborat bo'lishi kerak");
      need('#em',Store.validate.email(em),"Email noto'g'ri formatda"); need('#pw',Store.validate.pw(pw),"Parol kamida 8 ta belgi, harf va raqamdan iborat bo'lsin");
      if(!$('#agree',root).checked){ toast(t('Shartlarga rozilik bering'),'warn'); bad=true } if(bad) return;
      const phone='+998'+digits; const uq=Store.checkUnique(phone,em); if(uq.err) return setErr(uq.field==='phone'?$('#ph',root).closest('.input-group'):$('#em',root),uq.err);
      const sent=Store.sendOtp(phone); if(sent.err) return toast(t(sent.err),'err');
      if(sent.skip){ const r0=Store.register({name,phone,email:em,pw,role:f.role.value,code:''}); if(r0.err) return toast(t(r0.err),'err'); toast(t("Ro'yxatdan muvaffaqiyatli o'tdingiz!")); if(f.role.value==='organizer') toast(t("Pullik tadbir joylashdan oldin administrator sizni tasdiqlaydi"),'info',5500); location.hash=nextUrl(q,r0.user); rerender(); return }
      let code=sent.demoCode, exp=sent.exp||Date.now()+120000; const role=f.role.value;
      f.classList.add('hidden'); const box=$('#otpBox',root); box.classList.remove('hidden');
      const draw=()=>{ box.innerHTML=`<div class="alert mb-2">${ic('phone')}<div><b>${t('SMS-kod yuborildi')}</b><br><span class="small">+998 ${esc($('#ph',root).value)} ${t('raqamiga 6 xonali kod yuborildi.')}</span></div></div>
        <div class="otp mb-2" id="otp">${[0,1,2,3,4,5].map(i=>`<input inputmode="numeric" maxlength="1" data-i="${i}" aria-label="${i+1}">`).join('')}</div>${code?`<div class="alert warn small mb-2">🧪 ${t('Demo rejim: SMS-kod')} <b class="kbd">${code}</b></div>`:''}
        <div class="center small muted mb-2"><span id="otpT"></span></div><div class="alert err hidden mb-2" id="otpE"></div>
        <button class="btn block lg" id="otpOk">${t('Tasdiqlash')}</button><div class="row mt-2" style="justify-content:center"><button class="btn ghost sm" id="otpBack">${t('Orqaga')}</button><button class="btn ghost sm" id="otpRe" disabled>${t('Qayta yuborish')}</button></div>`;
        const ins=$$('#otp input',box); ins[0].focus();
        ins.forEach((inp,i)=>{ inp.oninput=()=>{ inp.value=inp.value.replace(/\D/g,''); if(inp.value&&ins[i+1]) ins[i+1].focus() }; inp.onkeydown=e=>{ if(e.key==='Backspace'&&!inp.value&&ins[i-1]) ins[i-1].focus() };
          inp.onpaste=e=>{ const d=(e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,6); if(d.length>1){ e.preventDefault(); d.split('').forEach((c,k)=>ins[k]&&(ins[k].value=c)); ins[Math.min(d.length,5)].focus() } } });
        const tick=()=>{ const left=exp-Date.now(); const el=$('#otpT',box); if(!el) return clearInterval(timer); if(left<=0){ el.textContent=t('Kod muddati tugadi'); $('#otpRe',box).disabled=false } else { el.textContent=t('Kod amal qiladi: {t}',{t:fmt.countdown(left)}); $('#otpRe',box).disabled=left>60000 } };
        clearInterval(timer); timer=setInterval(tick,500); tick();
        $('#otpBack',box).onclick=()=>{ clearInterval(timer); box.classList.add('hidden'); f.classList.remove('hidden') };
        $('#otpRe',box).onclick=()=>{ const s2=Store.sendOtp(phone); code=s2.demoCode; exp=s2.exp||Date.now()+120000; toast(t('Yangi kod yuborildi')); draw() };
        $('#otpOk',box).onclick=()=>{ const v=ins.map(i=>i.value).join(''); const er=$('#otpE',box); er.classList.add('hidden');
          if(Date.now()>exp&&!Store.REMOTE){ er.textContent=t('Kod muddati tugagan. Qayta yuboring'); er.classList.remove('hidden'); return }
          if(!Store.REMOTE&&v!==code){ er.textContent=t("Kod noto'g'ri"); er.classList.remove('hidden'); ins.forEach(i=>i.value=''); ins[0].focus(); return }
          const r=Store.register({name,phone,email:em,pw,role,code:v}); if(r.err){ er.textContent=t(r.err); er.classList.remove('hidden'); return }
          clearInterval(timer); toast(t("Ro'yxatdan muvaffaqiyatli o'tdingiz!")); if(role==='organizer') toast(t("Pullik tadbir joylashdan oldin administrator sizni tasdiqlaydi"),'info',5500); location.hash=nextUrl(q,r.user); rerender() };
      }; draw(); };
    return ()=>clearInterval(timer);
  } };

Pages.forgot={ title:()=>t('Parolni tiklash'), render(){
  return authShell(`<div id="s1"><form id="ff" novalidate><div class="field"><label for="id">${t('Telefon yoki email')}</label><input class="input" id="id" placeholder="+998… / email"></div><button class="btn block lg">${t('Tiklash havolasini yuborish')}</button></form></div>
   <div id="s2" class="hidden"><div class="alert ok mb-2">${ic('check')}<div id="sent"></div></div><div class="alert warn small mb-2">🧪 ${t("Demo rejim: havola o'rniga pastdagi tugma ishlaydi")}</div><form id="nf" novalidate><div class="field"><label>${t('Tasdiqlash kodi')}</label><input class="input" id="rc" inputmode="numeric" maxlength="6" placeholder="000000"></div><div class="field"><label>${t('Yangi parol')}</label><input class="input" id="np" type="password" autocomplete="new-password"><div class="hint">${t('Kamida 8 ta belgi, harf va raqam')}</div></div><button class="btn block lg">${t("Parolni o'zgartirish")}</button></form></div>
   <p class="center small mt-3"><a href="#/login" class="bold">← ${t('Kirishga qaytish')}</a></p>`,t('Parolni tiklash'),t("Hisobingizga bog'langan telefon yoki emailni kiriting")) },
  mount(root){ let rq=null, idv=''; const f=$('#ff',root);
    f.onsubmit=e=>{ e.preventDefault(); clearErrs(f); const v=$('#id',root).value; rq=Store.requestReset(v); if(rq.err) return setErr($('#id',root),rq.err); idv=v; const sms=/^[+\d\s]+$/.test(v.trim());
      $('#s1',root).classList.add('hidden'); $('#s2',root).classList.remove('hidden'); $('#sent',root).textContent=t('Tiklash havolasi {w} orqali yuborildi.',{w:sms?'SMS':'email'})+(rq.demoCode&&Store.REMOTE?' 🧪 '+rq.demoCode:'') };
    $('#nf',root).onsubmit=e=>{ e.preventDefault(); const np=$('#np',root).value; if(!Store.validate.pw(np)) return setErr($('#np',root),"Parol kamida 8 ta belgi, harf va raqamdan iborat bo'lsin"); const rr=Store.resetPassword(idv,np,($('#rc',root)||{}).value||rq.demoCode); if(rr.err) return toast(t(rr.err),'err'); toast(t("Parol yangilandi. Endi kirishingiz mumkin")); location.hash='#/login' } } };

/* ---------- Ochiq taklifnoma sahifasi (havola orqali, kirishsiz) ---------- */
Pages.invitePublic={ title:()=>t('Taklifnoma'), render(p){
  const inv=Store.inviteByToken(p.token); if(!inv) return `<div class="container">${emptyState('💌',t('Taklifnoma topilmadi'),t("Havola noto'g'ri yoki eskirgan"),`<a class="btn" href="#/">${t('Bosh sahifaga')}</a>`)}</div>`;
  const e=Store.event(inv.eventId); const g=Store.GRADS[e.cover.g%8];
  const stateBox=()=>inv.status==='yes'?`<div class="alert ok" style="text-align:left">${ic('check')}<div><b>${t('Siz «Keladi» deb javob berdingiz')}</b><div class="small">${t("Kirish uchun shaxsiy QR-kodingiz:")}</div></div></div><div class="qr" style="display:inline-block;margin:16px 0">${qrSVG(Store.inviteCode(inv),190)}</div><div class="small muted">${inv.plus?t("Siz bilan birga {n} kishi kirishi mumkin",{n:inv.plus}):t('Faqat siz uchun')}</div>`
    :inv.status==='no'?`<div class="alert warn" style="text-align:left">${t("Siz «Kelmaydi» deb javob berdingiz. Fikringiz o'zgarsa, quyida qayta javob bering.")}</div>`:'';
  return `<div class="container"><div class="invite-card"><div class="top" style="background:linear-gradient(135deg,${g[0]},${g[1]})"><div style="font-size:48px">${e.cover.emoji}</div><p style="opacity:.85;letter-spacing:.2em;font-size:12px;text-transform:uppercase;margin:10px 0">${t('Siz taklif qilingansiz')}</p><h2>${esc(e.title)}</h2></div>
   <div class="body"><p class="mb-2">${t('Hurmatli')} <b>${esc(inv.name)}</b>!</p><p class="muted mb-3">${esc(e.inviteMsg||e.desc)}</p>
   <dl class="kv" style="text-align:left;max-width:360px;margin:0 auto 20px"><dt>${t('Sana')}</dt><dd>${fmt.dt(e.start)}</dd><dt>${t('Joy')}</dt><dd>${esc(e.venue)}</dd><dt>${t('Manzil')}</dt><dd>${esc(e.address)}, ${esc(e.city)}</dd><dt>${t('Kishi soni')}</dt><dd>${1+inv.plus}</dd></dl>
   ${e.program.length?`<details class="mb-2" style="text-align:left"><summary class="bold" style="cursor:pointer">${t('Dastur')}</summary><div class="timeline mt-2">${e.program.map(x=>`<div class="tl-item"><b>${esc(x.time)}</b> ${esc(x.title)}</div>`).join('')}</div></details>`:''}
   <div id="rsvpState">${stateBox()}</div>
   <div class="row mt-2" style="justify-content:center" id="rsvpBtns"><button class="btn ok lg" data-r="yes">${ic('check')} ${t('Keladi')}</button><button class="btn ghost lg" data-r="no">${t('Kelmaydi')}</button></div>
   <div class="mt-3">${mapBox(e)}</div></div></div></div>` },
  mount(root,p){ $$('[data-r]',root).forEach(b=>b.onclick=()=>{ const inv=Store.respond(p.token,b.dataset.r); toast(b.dataset.r==='yes'?t('Rahmat! Sizni kutamiz 🎉'):t('Javobingiz qabul qilindi')); rerender() }) } };
})();
