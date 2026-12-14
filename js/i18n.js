/* i18n: kalit — o'zbekcha matnning o'zi. Rus tili lug'ati js/ru.js da. */
(function(){
  const LS = {
    get(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:v }catch(e){ return LS._m[k]??d } },
    set(k,v){ try{ localStorage.setItem(k,v) }catch(e){ LS._m[k]=v } },
    _m:{}
  };
  window.LS = LS;
  let lang = LS.get('mrs_lang','uz');
  const MONTHS = {
    en:['January','February','March','April','May','June','July','August','September','October','November','December'],
    uz:['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'],
    ru:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
  };
  const MON_S = {
    en:['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],
    uz:['YAN','FEV','MAR','APR','MAY','IYN','IYL','AVG','SEN','OKT','NOY','DEK'],
    ru:['ЯНВ','ФЕВ','МАР','АПР','МАЯ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК']
  };
  const DOW = { en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
                uz:['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'],
                ru:['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'] };
  window.I18N = {
    get lang(){ return lang },
    set(l){ lang=l; LS.set('mrs_lang',l); document.documentElement.lang=l },
    MONTHS, MON_S, DOW
  };
  // t('Matn {n}', {n:5})
  window.t = function(s, p){
    let out = s;
    const D = lang==='ru'? window.RU : lang==='en'? window.EN : null;
    if(D){ if(D[s]!==undefined) out = D[s]; else if(window.__miss) window.__miss.add(s) }
    if(p) out = out.replace(/\{(\w+)\}/g,(m,k)=> p[k]!==undefined?p[k]:m);
    return out;
  };
  // Ma'lumotdagi ikki tilli nomlar (toifalar): {name, nameRu}
  window.tn = (o)=> (lang==='ru' && o.nameRu) ? o.nameRu : (lang==='en' ? (o.nameEn || (window.EN&&window.EN[o.name]) || o.name) : o.name);

  const pad = n=> String(n).padStart(2,'0');
  window.fmt = {
    money(n){ n=Math.round(n||0); return n.toLocaleString('ru-RU').replace(/ /g,' ')+' '+(lang==='ru'?'сум':lang==='en'?'UZS':"so'm") },
    num(n){ return Math.round(n||0).toLocaleString('ru-RU').replace(/ /g,' ') },
    date(ts){ const d=new Date(ts); return d.getDate()+' '+MONTHS[lang][d.getMonth()]+' '+d.getFullYear() },
    dateShort(ts){ const d=new Date(ts); return d.getDate()+' '+MONTHS[lang][d.getMonth()] },
    time(ts){ const d=new Date(ts); return pad(d.getHours())+':'+pad(d.getMinutes()) },
    dt(ts){ return fmt.date(ts)+', '+fmt.time(ts) },
    dow(ts){ return DOW[lang][new Date(ts).getDay()] },
    mon(ts){ return MON_S[lang][new Date(ts).getMonth()] },
    day(ts){ return new Date(ts).getDate() },
    inputDT(ts){ const d=new Date(ts); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes()) },
    inputD(ts){ const d=new Date(ts); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()) },
    ago(ts){
      const s=Math.floor((Date.now()-ts)/1000);
      if(s<60) return t('hozirgina');
      if(s<3600) return t('{n} daqiqa oldin',{n:Math.floor(s/60)});
      if(s<86400) return t('{n} soat oldin',{n:Math.floor(s/3600)});
      return t('{n} kun oldin',{n:Math.floor(s/86400)});
    },
    countdown(ms){ if(ms<0) ms=0; const m=Math.floor(ms/60000), s=Math.floor(ms/1000)%60; return pad(m)+':'+pad(s) },
    phone(p){ const d=String(p||'').replace(/\D/g,''); if(d.length<12) return p||''; return '+'+d.slice(0,3)+' '+d.slice(3,5)+' '+d.slice(5,8)+' '+d.slice(8,10)+' '+d.slice(10,12) },
    pct(a,b){ return b? Math.round(a/b*100):0 }
  };
  window.esc = s=> String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.$ = (s,r=document)=> r.querySelector(s);
  window.$$ = (s,r=document)=> Array.from(r.querySelectorAll(s));
  document.documentElement.lang = lang;
})();
