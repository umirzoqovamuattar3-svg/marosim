/* Server bor-yo'qligini aniqlaydi. Server bo'lsa sayt unga ulanadi; bo'lmasa — demo (localStorage) rejim. */
(function(){
  window.__REMOTE=false; window.__OFFLINE=false;
  if(location.protocol==='file:'||/[?&]local=1/.test(location.search)) return;
  try{ const x=new XMLHttpRequest(); x.open('GET','/api/health',false); x.send();
    if(x.status===200&&JSON.parse(x.responseText).mode==='server'){ window.__REMOTE=true; return } }catch(e){}
  // Server javob bermadi: avval kirgan foydalanuvchining saqlangan ma'lumoti bo'lsa — offline ko'rish rejimi (biletlar)
  try{ if(localStorage.getItem('mrs_snap')&&localStorage.getItem('mrs_token')){ window.__REMOTE=true; window.__OFFLINE=true } }catch(e){}
})();
