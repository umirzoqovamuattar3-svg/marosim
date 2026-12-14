/* ==========================================================
   Store — ma'lumotlar qatlami (localStorage). Backend o'rniga.
   Barcha biznes qoidalar shu yerda: bilet band qilish, qaytarish,
   tadbir holatlari, QR tekshiruv, bildirishnomalar, jurnal.
   ========================================================== */
(function(){
const KEY='marosim_db_v4';
const H=3600e3, D=86400e3;

/* ---------- yordamchilar ---------- */
function sha256(str){
  const k=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const rr=(x,n)=>(x>>>n)|(x<<(32-n));
  const bytes=Array.from(new TextEncoder().encode(str)); const l=bytes.length*8;
  bytes.push(0x80); while(bytes.length%64!==56) bytes.push(0);
  for(let i=7;i>=0;i--) bytes.push(i>=4?0:(l>>>(i*8))&255);
  let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  for(let o=0;o<bytes.length;o+=64){
    const w=new Array(64);
    for(let i=0;i<16;i++) w[i]=(bytes[o+i*4]<<24)|(bytes[o+i*4+1]<<16)|(bytes[o+i*4+2]<<8)|bytes[o+i*4+3];
    for(let i=16;i<64;i++){const s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3), s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10); w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
    let [a,b,c,d,e,f,g,hh]=h;
    for(let i=0;i<64;i++){const S1=rr(e,6)^rr(e,11)^rr(e,25), ch=(e&f)^(~e&g), t1=(hh+S1+ch+k[i]+w[i])|0, S0=rr(a,2)^rr(a,13)^rr(a,22), mj=(a&b)^(a&c)^(b&c), t2=(S0+mj)|0; hh=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
    h=[(h[0]+a)|0,(h[1]+b)|0,(h[2]+c)|0,(h[3]+d)|0,(h[4]+e)|0,(h[5]+f)|0,(h[6]+g)|0,(h[7]+hh)|0];
  }
  return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296 } }
const uid=(p)=> p+Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3);
const SECRET=window.__SECRET||'marosim-qr-secret-2026';
const sig=(s)=> sha256(SECRET+s).slice(0,8).toUpperCase();
const hashPw=(p)=> window.__PW? window.__PW.make(p) : sha256('pw:'+p);
const checkPw=(h,p)=> window.__PW? window.__PW.check(h,p) : h===sha256('pw:'+p);
const REMOTE=!!window.__REMOTE;

/* ---------- konstantalar ---------- */
const GRADS=[['#6c47ff','#ff6b4a'],['#d6336c','#7048e8'],['#0ea5e9','#6366f1'],['#10b981','#0ea5e9'],['#f59e0b','#ef4444'],['#111827','#6c47ff'],['#14b8a6','#84cc16'],['#ec4899','#f59e0b']];
const EMOJIS=['💍','🎤','📚','🎵','🎂','🖼️','💪','✨','🎉','🚀','🎭','🍽️','⚽','🎓','💼','🌿'];
const DEF_CATS=[
  {id:'toy',name:"To'y",nameRu:'Свадьба',emoji:'💍',g:1},
  {id:'konf',name:'Konferensiya',nameRu:'Конференция',emoji:'🎤',g:2},
  {id:'sem',name:'Seminar',nameRu:'Семинар',emoji:'📚',g:3},
  {id:'konsert',name:'Konsert',nameRu:'Концерт',emoji:'🎵',g:0},
  {id:'tugilgan',name:"Tug'ilgan kun",nameRu:'День рождения',emoji:'🎂',g:7},
  {id:'korgazma',name:"Ko'rgazma",nameRu:'Выставка',emoji:'🖼️',g:4},
  {id:'trening',name:'Trening',nameRu:'Тренинг',emoji:'💪',g:6},
  {id:'boshqa',name:'Boshqa',nameRu:'Другое',emoji:'✨',g:5},
];
const CITIES=window.REGIONS;
const NOTIF_TYPES=[
  ['ticket',"Bilet sotib olindi"],['invite','Yangi taklifnoma keldi'],['rsvp','Taklifnomaga javob berildi'],
  ['reminder','Tadbirgacha eslatma'],['change',"Tadbir o'zgartirildi yoki bekor qilindi"],['message','Yangi xabar keldi'],['moderation','Tadbir tasdiqlandi yoki rad etildi']
];

/* ---------- seed ---------- */
function seed(){
  const R=rng(2026), now=Date.now();
  const pick=a=>a[Math.floor(R()*a.length)];
  const db={v:4,users:[],events:[],tickets:[],orders:[],invites:[],reviews:[],threads:[],notifs:[],complaints:[],audit:[],holds:[],
    cats:JSON.parse(JSON.stringify(DEF_CATS)),settings:{commission:8},seq:100};
  const U=(o)=>{ const u=Object.assign({id:uid('u'),roles:['guest'],activeRole:'guest',blocked:false,approved:true,failed:0,lockUntil:0,verified:true,
    saved:[],following:[],org:{name:'',desc:'',logo:'',links:{telegram:'',instagram:'',web:''}},prefs:{site:true,sms:true,telegram:false,off:[]},createdAt:now-R()*90*D},o);
    u.pw=hashPw(o.pw); db.users.push(u); return u };
  const admin=U({id:'u_admin',name:'Administrator',phone:'+998901000001',email:'admin@marosim.uz',pw:'Admin123',roles:['admin'],activeRole:'admin'});
  const org1=U({id:'u_org1',name:'Aziz Karimov',phone:'+998901000002',email:'org@marosim.uz',pw:'Org12345',roles:['organizer','guest'],activeRole:'organizer',
    org:{name:'Event Pro Agency',desc:"Toshkentdagi konferensiya, korporativ va to'y tadbirlarini 8 yildan beri professional darajada tashkil etamiz.",logo:'',links:{telegram:'@eventpro_uz',instagram:'@eventpro.uz',web:'eventpro.uz'}}});
  const org2=U({id:'u_org2',name:'Malika Yusupova',phone:'+998901000003',email:'org2@marosim.uz',pw:'Org12345',roles:['organizer','guest'],activeRole:'organizer',
    org:{name:'Samarqand Events',desc:"Musiqa festivallari, ko'rgazmalar va madaniy tadbirlar.",logo:'',links:{telegram:'@samevents',instagram:'@samarqand.events',web:''}}});
  const org3=U({id:'u_org3',name:"Bobur Tursunov",phone:'+998901000004',email:'org3@marosim.uz',pw:'Org12345',roles:['organizer'],activeRole:'organizer',approved:false,
    org:{name:'Yangi Imkoniyat',desc:"Treninglar va seminarlar.",logo:'',links:{telegram:'',instagram:'',web:''}}});
  const guest=U({id:'u_guest',name:'Jasur Aliyev',phone:'+998901000005',email:'guest@marosim.uz',pw:'Guest123'});
  const NM=['Dilnoza Rahimova','Sardor Qodirov','Madina Ergasheva','Otabek Nazarov','Nigora Saidova','Bekzod Xolmatov','Zilola Umarova','Sherzod Yoqubov','Gulnora Abdullayeva','Rustam Ismoilov','Feruza Karimova','Javlon Mirzayev','Shahlo Tojiyeva','Anvar Soliyev'];
  const guests=[guest]; NM.forEach((n,i)=>guests.push(U({id:'u_g'+i,name:n,phone:'+99890'+(2000000+i*7919).toString().slice(0,7),email:'user'+i+'@mail.uz',pw:'Guest123'})));
  U({id:'u_blk',name:'Spam Foydalanuvchi',phone:'+998909999999',email:'spam@mail.uz',pw:'Guest123',blocked:true});

  const C=(id)=>db.cats.find(c=>c.id===id);
  let ei=0;
  const TT=(name,price,qty,s,e)=>({id:'tt'+(++db.seq),name,price,qty,saleStart:s,saleEnd:e});
  const E=(o)=>{ const c=C(o.type); const ev=Object.assign({id:'e'+(++ei),status:'published',visibility:'public',cover:{g:c.g,emoji:c.emoji},img:'',gallery:[],program:[],
    maxPerOrder:5,refundHours:48,promos:[],rejectReason:'',createdAt:now-R()*80*D,token:uid('t'),broadcasts:[],lat:null,lng:null},o);
    ev.city=window.REGION_ALIAS[ev.city]||ev.city; const city=CITIES[ev.city]; if(!city.d.includes(ev.district)) ev.district=city.d[0];
    if(ev.lat==null){ ev.lat=city.ll[0]+(R()-.5)*.04; ev.lng=city.ll[1]+(R()-.5)*.04 }
    if(!ev.img&&window.PHOTOS&&PHOTOS[ev.type]) ev.img=PHOTOS[ev.type][(ei-1)%PHOTOS[ev.type].length];
    db.events.push(ev); return ev };
  const day=(off,h,m=0)=>{ const d=new Date(now+off*D); d.setHours(h,m,0,0); return d.getTime() };

  const e1=E({orgId:org1.id,title:'IT Future Summit 2026',type:'konf',start:day(12,9),end:day(12,18),venue:'Hyatt Regency Tashkent',address:"Navoiy ko'chasi 1A",city:'Toshkent',district:'Shayxontohur',
    desc:"O'zbekistondagi eng yirik IT konferensiyasi: sun'iy intellekt, kiberxavfsizlik, fintech va startaplar bo'yicha 30 dan ortiq ma'ruzachi, panel muhokamalar va networking. Ishtirokchilar uchun qahva-breyk va tushlik kiradi.",
    capacity:400,program:[{time:'09:00',title:"Ro'yxatdan o'tish va kofe",speaker:''},{time:'10:00',title:"Ochilish nutqi: O'zbekiston raqamli kelajagi",speaker:"A. Karimov"},{time:'11:30',title:"Sun'iy intellekt biznesda",speaker:'D. Rahimova'},{time:'13:00',title:'Tushlik va networking',speaker:''},{time:'14:30',title:'Kiberxavfsizlik: yangi tahdidlar',speaker:'S. Qodirov'},{time:'16:30',title:'Startaplar pitchi',speaker:'Mehmon investorlar'}],
    ticketTypes:[TT('Oddiy',150000,250,now-20*D,day(12,8)),TT('VIP',450000,50,now-20*D,day(12,8)),TT('Talaba',80000,100,now-20*D,day(11,23))],
    promos:[{id:'p1',code:'EARLY20',kind:'percent',value:20,expires:day(8,23),limit:50,used:0},{id:'p2',code:'TALABA50',kind:'amount',value:50000,expires:day(10,23),limit:30,used:0}],refundHours:48,cover:{g:2,emoji:'🚀'}});
  const e2=E({orgId:org2.id,title:'Bahor Ohanglari — katta konsert',type:'konsert',start:day(20,19),end:day(20,22,30),venue:'Registon maydoni',address:'Registon ko\'chasi',city:'Samarqand',district:'Registon',
    desc:"Registon maydonida ochiq osmon ostida yetakchi artistlar ishtirokidagi katta bahorgi konsert. Yorug'lik shousi, jonli orkestr va mehmon ijrochilar.",capacity:600,
    program:[{time:'19:00',title:'Eshiklar ochiladi',speaker:''},{time:'19:30',title:'Orkestr chiqishi',speaker:'Samarqand simfonik orkestri'},{time:'20:30',title:'Asosiy konsert',speaker:'Mehmon artistlar'}],
    ticketTypes:[TT('Oddiy',120000,400,now-10*D,day(20,18)),TT('VIP',300000,120,now-10*D,day(20,18)),TT('Fan zone',180000,80,now-10*D,day(20,18))],cover:{g:0,emoji:'🎵'},refundHours:72});
  const e3=E({orgId:org1.id,title:'Startup Pitch Night',type:'sem',start:day(5,18),end:day(5,21),venue:'IT Park Tashkent',address:'Mustaqillik shoh ko\'chasi 44',city:'Toshkent',district:'Yunusobod',
    desc:"Yosh startaplar investorlar oldida 5 daqiqalik pitch taqdim etadi. Tadbir bepul, ro'yxatdan o'tish shart. Eng yaxshi loyiha mukofot oladi.",capacity:200,
    program:[{time:'18:00',title:"Ro'yxatdan o'tish",speaker:''},{time:'18:30',title:'Pitchlar',speaker:'10 ta startap'},{time:'20:15',title:'Investorlar bilan muloqot',speaker:''}],
    ticketTypes:[TT('Bepul kirish',0,200,now-5*D,day(5,17))],refundHours:null,cover:{g:3,emoji:'💡'}});
  const e4=E({orgId:org1.id,title:'Marketing Masterclass: 0 dan 100 gacha',type:'trening',start:day(8,10),end:day(8,17),venue:'Coworking Hub',address:"Amir Temur ko'chasi 108",city:'Toshkent',district:'Mirzo Ulug\'bek',
    desc:"Raqamli marketing bo'yicha 1 kunlik intensiv trening: strategiya, reklama, kontent va analitika. Amaliy mashqlar va sertifikat.",capacity:60,
    program:[{time:'10:00',title:'Strategiya asoslari',speaker:'Z. Umarova'},{time:'12:00',title:'Reklama kanallari',speaker:'Z. Umarova'},{time:'14:00',title:'Tushlik',speaker:''},{time:'15:00',title:'Amaliy keys',speaker:'Jamoa ishi'}],
    ticketTypes:[TT('Standart',250000,45,now-8*D,day(8,9)),TT('Premium (keys + mentor)',450000,15,now-8*D,day(8,9))],cover:{g:6,emoji:'💪'}});
  const e5=E({orgId:org2.id,title:"Ranglar sadosi — rassomlar ko'rgazmasi",type:'korgazma',start:day(3,10),end:day(9,19),venue:"Buxoro san'at muzeyi",address:'Bahouddin Naqshband ko\'chasi',city:'Buxoro',district:'Markaz',
    desc:"Mintaqaning 40 dan ortiq yosh rassomi asarlari bir joyda. Har kuni ekskursiya va ustaxona.",capacity:300,
    program:[{time:'10:00',title:'Ko\'rgazma ochiladi',speaker:''},{time:'15:00',title:'Ekskursiya',speaker:'Kurator'}],
    ticketTypes:[TT('Katta yoshli',40000,200,now-5*D,day(9,18)),TT('Bola / talaba',20000,100,now-5*D,day(9,18))],cover:{g:4,emoji:'🖼️'},refundHours:24});
  const e6=E({orgId:org1.id,title:"Dilnoza va Jasurning to'yi",type:'toy',visibility:'private',start:day(30,17),end:day(30,23),venue:'Versal to\'yxonasi',address:'Chilonzor, 9-kvartal',city:'Toshkent',district:'Chilonzor',
    desc:"Aziz mehmonlarimizni oilaviy shodiyonamizga taklif etamiz! Sizning tashrifingiz biz uchun katta baxt.",capacity:250,
    program:[{time:'17:00',title:'Mehmonlarni kutib olish',speaker:''},{time:'18:00',title:'Nikoh marosimi',speaker:''},{time:'19:00',title:'Ziyofat va raqs',speaker:''}],
    ticketTypes:[],refundHours:null,cover:{g:1,emoji:'💍'}});
  const e7=E({orgId:org1.id,title:"Alisaning 7 yoshlik tug'ilgan kuni",type:'tugilgan',visibility:'private',start:day(9,15),end:day(9,18),venue:'Kids Land',address:'Yunusobod, 4-kvartal',city:'Toshkent',district:'Yunusobod',
    desc:"Alisaning tug'ilgan kuni — o'yinlar, animatorlar va katta tort! Kichkintoylar uchun bayram.",capacity:40,program:[{time:'15:00',title:'Kutib olish va o\'yinlar',speaker:''},{time:'16:30',title:'Tort va sovg\'alar',speaker:''}],ticketTypes:[],refundHours:null,cover:{g:7,emoji:'🎂'}});
  const e8=E({orgId:org1.id,title:'Web Dev Conference 2025',type:'konf',start:day(-40,9),end:day(-40,17),venue:'Inha University',address:"Ziyolilar ko'chasi 9",city:'Toshkent',district:'Yakkasaroy',
    desc:"Frontend va backend dasturchilar uchun yillik konferensiya.",capacity:180,program:[{time:'09:30',title:'React va kelajak',speaker:'O. Nazarov'},{time:'13:00',title:'Performance',speaker:'S. Yoqubov'}],
    ticketTypes:[TT('Oddiy',100000,150,now-80*D,day(-41,23)),TT('VIP',250000,30,now-80*D,day(-41,23))],cover:{g:2,emoji:'💻'}});
  const e9=E({orgId:org2.id,title:'Yoz musiqa festivali',type:'konsert',start:day(-25,18),end:day(-25,23),venue:'Siyob bozori maydoni',address:'Siyob',city:'Samarqand',district:'Siyob',
    desc:"Yozning eng katta musiqa bayrami.",capacity:300,ticketTypes:[TT('Oddiy',90000,250,now-60*D,day(-26,23)),TT('VIP',220000,50,now-60*D,day(-26,23))],cover:{g:0,emoji:'🎸'}});
  const e10=E({orgId:org2.id,title:'AI & Data Seminar',type:'sem',start:day(15,10),end:day(15,16),venue:'Andijon Davlat Universiteti',address:"Universitet ko'chasi 129",city:'Andijon',district:'Markaz',
    desc:"Ma'lumotlar tahlili va sun'iy intellekt asoslari bo'yicha amaliy seminar.",capacity:150,program:[{time:'10:00',title:'Data asoslari',speaker:'M. Yusupova'},{time:'13:00',title:'ML amaliyoti',speaker:'Mehmon mutaxassis'}],
    ticketTypes:[TT('Standart',60000,120,now-3*D,day(15,9)),TT('Talaba',30000,30,now-3*D,day(15,9))],cover:{g:3,emoji:'🤖'}});
  const e11=E({orgId:org2.id,title:'Fintech Forum Central Asia',type:'konf',status:'review',start:day(40,9),end:day(40,18),venue:'Samarqand Congress Center',address:"Mirzo Ulug'bek ko'chasi",city:'Samarqand',district:'Registon',
    desc:"Markaziy Osiyo moliyaviy texnologiyalar forumi: to'lov tizimlari, bank innovatsiyalari va regulyatsiya masalalari. Ma'ruzachilar va investorlar bilan uchrashuv.",capacity:300,
    ticketTypes:[TT('Standart',200000,250,now,day(39,23)),TT('VIP',500000,50,now,day(39,23))],cover:{g:5,emoji:'💳'}});
  const e12=E({orgId:org1.id,title:'Yangi yil korporativi',type:'boshqa',status:'draft',start:day(21,18),end:day(21,23),venue:'',address:'',city:'Toshkent',district:'Yunusobod',desc:'',capacity:100,ticketTypes:[],cover:{g:5,emoji:'🎄'}});
  const e13=E({orgId:org2.id,title:"Qishki hunarmandlar yarmarkasi",type:'korgazma',start:day(-1,10),end:day(2,20),venue:'Farg\'ona shahar bog\'i',address:'Markaziy bog\'',city:"Farg'ona",district:'Markaz',
    desc:"Hunarmandlar mahsulotlari, milliy taomlar va bolalar uchun o'yin maydonchasi. Kirish arzon.",capacity:500,ticketTypes:[TT('Kirish',15000,450,now-10*D,day(2,18))],cover:{g:4,emoji:'🧶'}});
  const e14=E({orgId:org1.id,title:'Tadbir menejerlari uchrashuvi',type:'sem',start:day(18,16),end:day(18,19),venue:'Event Pro ofisi',address:"Bobur ko'chasi 12",city:'Toshkent',district:'Yakkasaroy',
    desc:"Tadbir industriyasi mutaxassislari uchun networking va tajriba almashinuvi.",capacity:80,ticketTypes:[TT('Ishtirokchi',50000,80,now-2*D,day(18,15))],cover:{g:3,emoji:'🤝'}});

  /* sotuvlar (seed) */
  const sellSeed=(ev,tt,n,spread,paidFactor=1)=>{
    let left=n;
    while(left>0){
      const q=Math.min(left,1+Math.floor(R()*3)); left-=q;
      const buyer=pick(guests.slice(1)); const ts=Math.min(now-1000, ev.start-D*(0.2+R()*spread))- R()*D*0.3;
      const orderId='o'+(++db.seq); const ids=[];
      for(let i=0;i<q;i++){
        const tid='t'+(++db.seq);
        const tk={id:tid,eventId:ev.id,typeId:tt.id,userId:buyer.id,orderId,holder:buyer.name,status:'valid',price:tt.price,paid:Math.round(tt.price*paidFactor),createdAt:ts,usedAt:0,code:''};
        tk.code='MRS-'+tid+'-'+sig(tid); db.tickets.push(tk); ids.push(tid);
      }
      db.orders.push({id:orderId,userId:buyer.id,eventId:ev.id,items:[{typeId:tt.id,qty:q,price:tt.price}],subtotal:tt.price*q,discount:Math.round(tt.price*q*(1-paidFactor)),promo:'',total:Math.round(tt.price*q*paidFactor),method:pick(['Click','Payme','Uzcard','Humo']),status:'paid',refunded:0,commissionPct:8,createdAt:ts,ticketIds:ids});
    }
  };
  sellSeed(e1,e1.ticketTypes[0],118,18); sellSeed(e1,e1.ticketTypes[1],27,18); sellSeed(e1,e1.ticketTypes[2],46,18,.85);
  sellSeed(e2,e2.ticketTypes[0],212,9); sellSeed(e2,e2.ticketTypes[1],64,9); sellSeed(e2,e2.ticketTypes[2],38,9);
  sellSeed(e3,e3.ticketTypes[0],146,4); sellSeed(e4,e4.ticketTypes[0],38,7); sellSeed(e4,e4.ticketTypes[1],15,7);
  sellSeed(e5,e5.ticketTypes[0],86,4); sellSeed(e5,e5.ticketTypes[1],33,4);
  sellSeed(e8,e8.ticketTypes[0],112,30); sellSeed(e8,e8.ticketTypes[1],24,30);
  sellSeed(e9,e9.ticketTypes[0],176,25); sellSeed(e9,e9.ticketTypes[1],39,25);
  sellSeed(e10,e10.ticketTypes[0],41,3); sellSeed(e13,e13.ticketTypes[0],210,9); sellSeed(e14,e14.ticketTypes[0],22,2);
  // Jasur (demo mehmon) uchun aniq biletlar
  const addDemo=(ev,tt,q,status)=>{ const orderId='o'+(++db.seq), ids=[]; for(let i=0;i<q;i++){ const tid='t'+(++db.seq); const tk={id:tid,eventId:ev.id,typeId:tt.id,userId:guest.id,orderId,holder:guest.name,status:status||'valid',price:tt.price,paid:tt.price,createdAt:now-2*D,usedAt:status==='used'?ev.start+10*60e3:0,code:''}; tk.code='MRS-'+tid+'-'+sig(tid); db.tickets.push(tk); ids.push(tid)}
    db.orders.push({id:orderId,userId:guest.id,eventId:ev.id,items:[{typeId:tt.id,qty:q,price:tt.price}],subtotal:tt.price*q,discount:0,promo:'',total:tt.price*q,method:'Click',status:'paid',refunded:0,commissionPct:8,createdAt:now-2*D,ticketIds:ids}) };
  addDemo(e1,e1.ticketTypes[0],2); addDemo(e2,e2.ticketTypes[1],1); addDemo(e3,e3.ticketTypes[0],1); addDemo(e8,e8.ticketTypes[0],1,'used');
  // o'tgan tadbirlar: ko'pchilik kelgan
  db.tickets.forEach(tk=>{ const ev=db.events.find(e=>e.id===tk.eventId); if((ev.id===e8.id||ev.id===e9.id) && tk.status==='valid' && R()<.86){ tk.status='used'; tk.usedAt=ev.start+R()*3*H } });
  // bugungi jonli yarmarka — qisman kirgan
  db.tickets.forEach(tk=>{ if(tk.eventId===e13.id && R()<.4){ tk.status='used'; tk.usedAt=now-R()*20*H } });
  db.tickets.forEach(tk=>{ if(tk.eventId===e5.id && R()<.12){ tk.status='used'; tk.usedAt=now-R()*3*H } });
  // sharhlar
  const rv=[[5,"Juda yaxshi tashkil etilgan! Ma'ruzachilar zo'r edi."],[4,"Yoqdi, faqat tushlik biroz kech berildi."],[5,"Networking uchun ajoyib imkoniyat, albatta yana kelaman."],[5,"Eng yaxshi konferensiyalardan biri."],[4,"Dastur boy, ovoz sifati yaxshi bo'lsa yana yaxshi bo'lardi."],[3,"O'rtacha. Joy tor edi."],[5,"Musiqa, yorug'lik — hammasi a'lo!"],[4,"Kirish tez bo'ldi, QR juda qulay."],[5,"Oilam bilan bordik, juda yoqdi."]];
  const usedBy=(evId)=>db.tickets.filter(t=>t.eventId===evId&&t.status==='used').map(t=>t.userId).filter((v,i,a)=>a.indexOf(v)===i);
  [e8,e9].forEach(ev=>{ usedBy(ev.id).slice(0,7).forEach((uid2,i)=>{ const r=rv[(i+ (ev===e9?3:0))%rv.length]; db.reviews.push({id:'r'+(++db.seq),eventId:ev.id,userId:uid2,rating:r[0],text:r[1],at:ev.end+(1+i)*H*5,reply:i===0?'Rahmat! Keyingi tadbirda ko\'rishamiz 🙌':'',replyAt:i===0?ev.end+2*D:0,hidden:false}) }) });
  // taklifnomalar (to'y va tug'ilgan kun)
  const guestNames=['Akmal aka','Shahnoza opa','Davron va oilasi','Laziz','Mohira','Ulug\'bek','Ra\'no','Kamola','Timur','Sevara','Hamid aka','Ozoda','Nodir','Barno','Sanjar','Madina','Eldor','Zebo'];
  guestNames.forEach((n,i)=>{ const iid='i'+(++db.seq); const st=i<8?'yes':i<11?'no':'pending'; db.invites.push({id:iid,eventId:e6.id,name:n,phone:'+99893'+(1000000+i*3571).toString().slice(0,7),plus:i%3===0?2:i%3===1?1:0,status:st,token:'inv'+iid+sig(iid).toLowerCase(),sent:['SMS'],sentAt:now-3*D,remindedAt:0,respondedAt:st==='pending'?0:now-R()*2*D,arrivedAt:0}) });
  ['Madina','Zilola','Shahlo','Feruza','Nigora','Gulnora'].forEach((n,i)=>{ const iid='i'+(++db.seq); db.invites.push({id:iid,eventId:e7.id,name:n+' (ona-bola)',phone:'+99891'+(2000000+i*1713).toString().slice(0,7),plus:1,status:i<4?'yes':'pending',token:'inv'+iid+sig(iid).toLowerCase(),sent:['Telegram'],sentAt:now-D,remindedAt:0,respondedAt:i<4?now-R()*D:0,arrivedAt:0}) });
  // Jasur uchun taklifnoma (hisobiga bog'liq)
  const gi='i'+(++db.seq); db.invites.push({id:gi,eventId:e6.id,name:guest.name,phone:guest.phone,plus:1,status:'pending',token:'inv'+gi+sig(gi).toLowerCase(),sent:['SMS','Telegram'],sentAt:now-D,remindedAt:0,respondedAt:0,arrivedAt:0,userId:guest.id});
  // xabarlar
  db.threads.push({id:'th1',eventId:e1.id,guestId:guest.id,orgId:org1.id,msgs:[{from:guest.id,text:"Assalomu alaykum! VIP bilet egalari uchun alohida kirish eshigi bormi?",at:now-5*H},{from:org1.id,text:"Va alaykum assalom! Ha, VIP uchun alohida kirish va qo'shimcha lounge zonasi bor.",at:now-4*H}],read:{}});
  db.threads.push({id:'th2',eventId:e2.id,guestId:guests[3].id,orgId:org2.id,msgs:[{from:guests[3].id,text:"Konsertga bolalar bilan kirish mumkinmi?",at:now-9*H}],read:{}});
  // bildirishnomalar
  const N=(u,type,text,link,ago)=>db.notifs.push({id:'n'+(++db.seq),userId:u,type,text,link,at:now-ago*H,read:false});
  N(guest.id,'ticket',"IT Future Summit 2026 uchun 2 ta bilet sotib olindi",'#/tickets',20); N(guest.id,'invite',"Dilnoza va Jasurning to'yi taklifnomasi keldi",'#/invitations',24); N(guest.id,'reminder',"Startup Pitch Night 5 kundan keyin boshlanadi",'#/tickets',3);
  N(org1.id,'ticket',"IT Future Summit 2026: yangi bilet sotildi (VIP × 2)",'#/manage/e1',2); N(org1.id,'rsvp',"Akmal aka taklifnomaga «Keladi» deb javob berdi",'#/manage/e6',6); N(org1.id,'message',"Yangi xabar: IT Future Summit 2026",'#/messages',5);
  N(org2.id,'moderation',"«Fintech Forum Central Asia» tekshiruvga yuborildi",'#/manage/e11',30);
  // shikoyatlar
  db.complaints.push({id:'c'+(++db.seq),targetType:'event',targetId:e4.id,reason:"Tavsifda ko'rsatilgan sertifikat haqida ma'lumot aniq emas",by:guests[2].id,at:now-2*D,status:'new',note:''});
  db.complaints.push({id:'c'+(++db.seq),targetType:'review',targetId:db.reviews[2]?.id||'',reason:'Haqorat so\'zlari bor',by:guests[4].id,at:now-D,status:'new',note:''});
  db.audit.push({id:'a1',at:now-3*D,userId:admin.id,action:'Toifa qo\'shildi',detail:'Boshqa'},{id:'a2',at:now-2*D,userId:admin.id,action:'Foydalanuvchi bloklandi',detail:'Spam Foydalanuvchi'},{id:'a3',at:now-D,userId:admin.id,action:'Tadbir tasdiqlandi',detail:'Startup Pitch Night'});
  return db;
}

/* ---------- holat ---------- */
let db=null, session=null, memJSON=null, bc=null;
function raw(){ try{ return localStorage.getItem(KEY) }catch(e){ return memJSON } }
function write(s){ try{ localStorage.setItem(KEY,s) }catch(e){ memJSON=s } }
function emptyDb(){ return {v:4,users:[],events:[],tickets:[],orders:[],invites:[],reviews:[],threads:[],notifs:[],complaints:[],audit:[],holds:[],cats:[],settings:{commission:8},seq:100} }
function load(){ if(REMOTE){ if(!db) db=emptyDb(); return } const r=raw(); if(r){ try{ db=JSON.parse(r); if(db.v===4) return }catch(e){} } db=seed(); persist(true) }
function persist(silent){ if(REMOTE) return; try{ write(JSON.stringify(db)) }catch(e){ UIhook('err',t("Xotira to'ldi. Rasmlarni kichikroq tanlang.")) } if(!silent&&bc) bc.postMessage('upd') }
function UIhook(type,msg){ if(window.toast) window.toast(msg,type) }
function sync(){ if(REMOTE) return; load(); window.dispatchEvent(new Event('mrs:data')) }
if(!REMOTE) try{ bc=new BroadcastChannel('marosim'); bc.onmessage=()=>sync() }catch(e){}
window.addEventListener('storage',e=>{ if(e.key===KEY) sync() });
load();
session = REMOTE? null : LS.get('mrs_session',null);

/* ---------- Store API ---------- */
const S={
  get db(){ return db }, REMOTE, __db(d){ if(d) db=d; return db }, __session(id){ session=id||null }, GRADS, EMOJIS, CITIES, NOTIF_TYPES, sig, hashPw, uid,
  reset(){ try{ localStorage.removeItem(KEY) }catch(e){ memJSON=null } load(); window.dispatchEvent(new Event('mrs:data')) },
  /* --- sessiya --- */
  me(){ return session? db.users.find(u=>u.id===session)||null : null },
  role(){ const u=S.me(); return u? u.activeRole : null },
  user(id){ return db.users.find(u=>u.id===id) },
  org(id){ const u=S.user(id); return u&&u.org&&u.org.name? u.org.name : (u?u.name:'—') },
  login(id,pw){
    id=String(id||'').trim().toLowerCase(); const dig=id.replace(/\D/g,'');
    const u=db.users.find(x=>x.email.toLowerCase()===id || (dig.length>=9 && x.phone.replace(/\D/g,'').endsWith(dig.slice(-9))));
    if(!u) return {err:"Bunday foydalanuvchi topilmadi"};
    if(u.blocked) return {err:"Hisobingiz administrator tomonidan bloklangan"};
    if(u.lockUntil>Date.now()) return {err:t("Ko'p marta noto'g'ri kiritildi. {m} daqiqadan keyin urinib ko'ring",{m:Math.ceil((u.lockUntil-Date.now())/60000)}),locked:true};
    if(!checkPw(u.pw,pw)){ u.failed=(u.failed||0)+1; let msg;
      if(u.failed>=5){ u.lockUntil=Date.now()+15*60e3; u.failed=0; msg="5 marta noto'g'ri parol. Hisob 15 daqiqaga bloklandi" } else msg=t("Parol noto'g'ri. Qolgan urinishlar: {n}",{n:5-u.failed});
      persist(); return {err:msg,locked:u.lockUntil>Date.now()} }
    u.failed=0; persist(); session=u.id; LS.set('mrs_session',u.id); return {user:u};
  },
  logout(){ session=null; LS.set('mrs_session','') ; session=null },
  validate:{
    phone:p=>/^\+998\d{9}$/.test(String(p).replace(/[\s\-()]/g,'')),
    email:e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e),
    pw:p=>p.length>=8&&/[A-Za-z]/.test(p)&&/\d/.test(p),
  },
  normPhone(p){ return String(p).replace(/[\s\-()]/g,'') },
  register(f){
    const phone=S.normPhone(f.phone);
    if(db.users.some(u=>u.phone===phone)) return {err:"Bu telefon raqami allaqachon ro'yxatdan o'tgan",field:'phone'};
    if(db.users.some(u=>u.email.toLowerCase()===f.email.toLowerCase())) return {err:"Bu email allaqachon ro'yxatdan o'tgan",field:'email'};
    const roles=f.role==='organizer'?['organizer','guest']:['guest'];
    const u={id:uid('u'),name:f.name.trim(),phone,email:f.email.trim(),pw:hashPw(f.pw),roles,activeRole:f.role==='organizer'?'organizer':'guest',blocked:false,approved:false,failed:0,lockUntil:0,verified:true,saved:[],following:[],
      org:{name:'',desc:'',logo:'',links:{telegram:'',instagram:'',web:''}},prefs:{site:true,sms:true,telegram:false,off:[]},createdAt:Date.now()};
    if(f.role!=='organizer') u.approved=true;
    db.users.push(u); persist();
    if(f.role==='organizer') db.users.filter(x=>x.roles.includes('admin')).forEach(a=>S.notify(a.id,'moderation',t("Yangi tashkilotchi arizasi: {n}",{n:u.name}),'#/admin/organizers'));
    session=u.id; LS.set('mrs_session',u.id); return {user:u};
  },
  checkUnique(phone,email){ phone=S.normPhone(phone); if(db.users.some(u=>u.phone===phone)) return {err:"Bu telefon raqami allaqachon ro'yxatdan o'tgan",field:'phone'}; if(db.users.some(u=>u.email.toLowerCase()===String(email).toLowerCase())) return {err:"Bu email allaqachon ro'yxatdan o'tgan",field:'email'}; return {ok:true} },
  sendOtp(phone){ const code=String(Math.floor(100000+Math.random()*900000)); S._otp={phone,code,exp:Date.now()+120000}; return {ok:true,demoCode:code,exp:S._otp.exp} },
  requestReset(id){ const u=S.findUser(id); if(!u) return {err:'Foydalanuvchi topilmadi'}; return {ok:true,demoCode:'000000'} },
  changePassword(oldPw,newPw){ const u=S.me(); if(!u) return {err:'Kirish talab qilinadi'}; if(!checkPw(u.pw,oldPw)) return {err:"Joriy parol noto'g'ri"}; if(!S.validate.pw(newPw)) return {err:'Yangi parol talabga mos emas'}; u.pw=hashPw(newPw); persist(); return {ok:true} },
  delInvite(id){ const i=db.invites.find(x=>x.id===id); if(i){ db.invites=db.invites.filter(x=>x.id!==id); persist() } return {ok:true} },
  resetPassword(id,newPw){ id=String(id).trim().toLowerCase(); const dig=id.replace(/\D/g,''); const u=db.users.find(x=>x.email.toLowerCase()===id||(dig.length>=9&&x.phone.replace(/\D/g,'').endsWith(dig.slice(-9)))); if(!u) return {err:"Foydalanuvchi topilmadi"}; u.pw=hashPw(newPw); u.failed=0; u.lockUntil=0; persist(); return {ok:true} },
  findUser(id){ id=String(id).trim().toLowerCase(); const dig=id.replace(/\D/g,''); return db.users.find(x=>x.email.toLowerCase()===id||(dig.length>=9&&x.phone.replace(/\D/g,'').endsWith(dig.slice(-9)))) },
  switchRole(r){ const u=S.me(); if(u&&u.roles.includes(r)){ u.activeRole=r; persist(); return true } return false },
  addRole(r){ const u=S.me(); if(u&&!u.roles.includes(r)){ u.roles.push(r); if(r==='organizer') u.approved=false; persist() } },
  updateProfile(patch){ const u=S.me(); Object.assign(u,patch); persist() },
  /* --- toifalar --- */
  cat(id){ return db.cats.find(c=>c.id===id)||{id,name:id,nameRu:id,emoji:'✨',g:5} },
  /* --- hisoblar --- */
  sold(e,typeId){ if(e._agg) return typeId? (e._agg.s[typeId]||0) : e._agg.sa; return db.tickets.filter(t=>t.eventId===e.id&&t.status!=='refunded'&&(!typeId||t.typeId===typeId)).length },
  held(e,typeId,exceptUser){ const n=Date.now(); if(e._agg){ const own=db.holds.filter(h=>h.eventId===e.id&&h.expires>n&&(!typeId||h.typeId===typeId)&&exceptUser&&h.userId===exceptUser).reduce((s,h)=>s+h.qty,0); return Math.max(0,(typeId?(e._agg.h[typeId]||0):e._agg.ha)-own) } return db.holds.filter(h=>h.eventId===e.id&&h.expires>n&&(!typeId||h.typeId===typeId)&&h.userId!==exceptUser).reduce((s,h)=>s+h.qty,0) },
  invitedCount(e){ if(e._agg) return e._agg.inv; return db.invites.filter(i=>i.eventId===e.id&&i.status!=='no').reduce((s,i)=>s+1+i.plus,0) },
  avail(e,typeId,exceptUser){
    const tt=e.ticketTypes.find(x=>x.id===typeId); if(!tt) return 0;
    const a=tt.qty-S.sold(e,typeId)-S.held(e,typeId,exceptUser);
    const tot=e.capacity-S.sold(e)-S.held(e,null,exceptUser);
    return Math.max(0,Math.min(a,tot));
  },
  seatsLeft(e){ if(e.visibility==='private') return Math.max(0,e.capacity-S.invitedCount(e)); return Math.max(0,Math.min(e.capacity-S.sold(e)-S.held(e), e.ticketTypes.reduce((s,tt)=>s+Math.max(0,tt.qty-S.sold(e,tt.id)-S.held(e,tt.id)),0))) },
  minPrice(e){ return e.ticketTypes.length? Math.min(...e.ticketTypes.map(t=>t.price)) : 0 },
  revenue(e){ if(e._agg) return 0; return db.tickets.filter(t=>t.eventId===e.id&&t.status!=='refunded'&&t.status!=='pending').reduce((s,t)=>s+t.paid,0) },
  attended(e){ if(e._agg) return e._agg.att; return db.tickets.filter(t=>t.eventId===e.id&&t.status==='used').length + db.invites.filter(i=>i.eventId===e.id&&i.arrivedAt).reduce((s,i)=>s+1+i.plus,0) },
  expected(e){ return e.visibility==='private'? S.invitedCount(e) : S.sold(e) },
  displayStatus(e){
    if(e.status==='published'){ const n=Date.now(); if(n>e.end) return 'finished'; if(n>=e.start) return 'live'; return 'published' }
    return e.status; // draft | review | cancelled
  },
  evRating(e){ const r=db.reviews.filter(x=>x.eventId===e.id&&!x.hidden); return r.length? {avg:r.reduce((s,x)=>s+x.rating,0)/r.length,n:r.length}:{avg:0,n:0} },
  orgRating(orgId){ const ids=db.events.filter(e=>e.orgId===orgId).map(e=>e.id); const r=db.reviews.filter(x=>ids.includes(x.eventId)&&!x.hidden); return r.length?{avg:r.reduce((s,x)=>s+x.rating,0)/r.length,n:r.length}:{avg:0,n:0} },
  event(id){ return db.events.find(e=>e.id===id) },
  /* --- qidiruv va filtr --- */
  query(f){
    f=f||{}; const now=Date.now(); const q=(f.q||'').trim().toLowerCase();
    let list=db.events.filter(e=>e.visibility==='public'&&e.status==='published');
    if(!f.past) list=list.filter(e=>e.end>=now);
    if(q.length>=2) list=list.filter(e=>[e.title,S.org(e.orgId),e.venue,e.city,e.district,e.desc,S.cat(e.type).name,S.cat(e.type).nameRu].join(' ').toLowerCase().includes(q));
    if(f.types&&f.types.length) list=list.filter(e=>f.types.includes(e.type));
    if(f.city) list=list.filter(e=>e.city===f.city);
    if(f.district) list=list.filter(e=>e.district===f.district);
    if(f.date){ const d0=new Date(); d0.setHours(0,0,0,0); const s=d0.getTime();
      const rng2={today:[s,s+D],tomorrow:[s+D,s+2*D],week:[s,s+7*D],month:[s,s+31*D],range:[f.from?new Date(f.from).getTime():0,f.to?new Date(f.to).getTime()+D:9e15]}[f.date];
      if(rng2) list=list.filter(e=>e.start<rng2[1]&&e.end>=rng2[0]);
    }
    if(f.free) list=list.filter(e=>S.minPrice(e)===0);
    if(f.pmin!==''&&f.pmin!=null&&!isNaN(f.pmin)) list=list.filter(e=>S.minPrice(e)>=+f.pmin);
    if(f.pmax!==''&&f.pmax!=null&&!isNaN(f.pmax)) list=list.filter(e=>S.minPrice(e)<=+f.pmax);
    if(f.avail) list=list.filter(e=>S.seatsLeft(e)>0);
    if(f.rating) list=list.filter(e=>S.evRating(e).avg>=4);
    const sorts={date:(a,b)=>a.start-b.start,'price-asc':(a,b)=>S.minPrice(a)-S.minPrice(b),'price-desc':(a,b)=>S.minPrice(b)-S.minPrice(a),popular:(a,b)=>S.sold(b)-S.sold(a),rating:(a,b)=>S.evRating(b).avg-S.evRating(a).avg};
    list.sort(sorts[f.sort||'date']); return list;
  },
  /* --- tadbirlar CRUD --- */
  validateEvent(e){
    const er={}; if(!e.title||e.title.trim().length<5||e.title.trim().length>100) er.title="Nomi 5 dan 100 gacha belgi bo'lishi kerak";
    if(!e.start) er.start='Boshlanish sanasini kiriting'; if(!e.end) er.end='Tugash sanasini kiriting'; if(e.start&&e.end&&e.end<=e.start) er.end="Tugash vaqti boshlanishdan keyin bo'lishi kerak";
    if(!e.venue||!e.venue.trim()) er.venue='Joy nomini kiriting'; if(!e.address||!e.address.trim()) er.address='Manzilni kiriting';
    if(!e.desc||e.desc.trim().length<50) er.desc=t("Tavsif kamida 50 belgi bo'lishi kerak (hozir {n})",{n:(e.desc||'').trim().length});
    if(!e.capacity||e.capacity<1) er.capacity="Maksimal mehmonlar sonini kiriting";
    if(e.visibility==='public'){ if(!e.ticketTypes.length) er.tickets="Kamida bitta bilet turi qo'shing"; else { const bad=e.ticketTypes.find(t2=>!t2.name||t2.qty<1||t2.price<0||isNaN(t2.price)); if(bad) er.tickets="Bilet turlarining nomi, narxi va sonini to'ldiring" } }
    return er;
  },
  saveEvent(e,asNew){
    const me=S.me(); e.updatedAt=Date.now();
    if(asNew){ e.id='e'+(++db.seq); e.orgId=me.id; e.createdAt=Date.now(); e.token=uid('t'); e.status='draft'; e.promos=e.promos||[]; e.broadcasts=[]; db.events.push(e) }
    else { const i=db.events.findIndex(x=>x.id===e.id); const old=db.events[i];
      const changed= old.start!==e.start||old.end!==e.end||old.venue!==e.venue||old.address!==e.address;
      db.events[i]=e; if(changed&&old.status==='published') S.notifyParticipants(e,'change',t("«{n}» tadbirida o'zgarish: sana, vaqt yoki joy yangilandi",{n:e.title}),'#/event/'+e.id) }
    persist(); return e;
  },
  submitEvent(id){
    const e=S.event(id), me=S.me(); const er=S.validateEvent(e); if(Object.keys(er).length) return {err:Object.values(er)[0]};
    const paid=e.ticketTypes.some(t2=>t2.price>0);
    if(paid&&!me.approved) return {err:"Pullik tadbir joylashdan oldin administrator sizni tashkilotchi sifatida tasdiqlashi kerak",needApproval:true};
    e.rejectReason='';
    if(e.visibility==='private'){ e.status='published'; S.audit('Tadbir e\'lon qilindi',e.title) }
    else { e.status='review'; db.users.filter(u=>u.roles.includes('admin')).forEach(a=>S.notify(a.id,'moderation',t("«{n}» moderatsiyaga yuborildi",{n:e.title}),'#/admin/events')) }
    persist(); return {ok:true,status:e.status};
  },
  moderate(id,approve,reason){
    const e=S.event(id); if(approve){ e.status='published'; e.rejectReason=''; S.notify(e.orgId,'moderation',t("«{n}» tadbiringiz tasdiqlandi va e'lon qilindi",{n:e.title}),'#/manage/'+e.id); S.audit('Tadbir tasdiqlandi',e.title) }
    else { e.status='draft'; e.rejectReason=reason; S.notify(e.orgId,'moderation',t("«{n}» tadbiringiz rad etildi. Sabab: {r}",{n:e.title,r:reason}),'#/manage/'+e.id); S.audit('Tadbir rad etildi',e.title+' — '+reason) }
    persist();
  },
  hasSales(e){ return db.tickets.some(t2=>t2.eventId===e.id&&t2.status!=='refunded') },
  deleteEvent(id){ const e=S.event(id); if(S.hasSales(e)) return {err:"Bilet sotilgan tadbirni o'chirib bo'lmaydi, faqat bekor qilish mumkin"};
    db.events=db.events.filter(x=>x.id!==id); db.invites=db.invites.filter(i=>i.eventId!==id); db.holds=db.holds.filter(h=>h.eventId!==id); S.audit("Tadbir o'chirildi",e.title); persist(); return {ok:true} },
  cancelEvent(id){
    const e=S.event(id); let n=0, sum=0;
    db.tickets.filter(t2=>t2.eventId===id&&t2.status!=='refunded').forEach(t2=>{ const pend=t2.status==='pending'; t2.status='refunded'; n++; const o=db.orders.find(x=>x.id===t2.orderId); if(pend){ if(o) o.status='rejected'; return } sum+=t2.paid; if(o){ o.refunded=(o.refunded||0)+t2.paid; o.status='refunded' } });
    e.status='cancelled'; S.notifyParticipants(e,'change',t("«{n}» tadbiri bekor qilindi. Pul avtomatik qaytariladi.",{n:e.title}),'#/tickets',true);
    S.audit('Tadbir bekor qilindi',e.title+' — '+n+' ta bilet qaytarildi'); persist(); return {n,sum};
  },
  notifyParticipants(e,type,text,link,includeTicketHolders=true){
    const ids=new Set(); db.tickets.filter(t2=>t2.eventId===e.id&&t2.status!=='refunded'||(t2.eventId===e.id&&type==='change')).forEach(t2=>ids.add(t2.userId));
    db.invites.filter(i=>i.eventId===e.id&&i.userId).forEach(i=>ids.add(i.userId));
    ids.forEach(u=>S.notify(u,type,text,link));
  },
  /* --- promokod --- */
  checkPromo(e,code,subtotal){
    code=String(code||'').trim().toUpperCase(); if(!code) return {discount:0};
    const p=(e.promos||[]).find(x=>x.code.toUpperCase()===code); if(!p) return {err:'Promokod topilmadi'};
    if(p.expires&&p.expires<Date.now()) return {err:'Promokod muddati tugagan'};
    if(p.limit&&p.used>=p.limit) return {err:'Promokod foydalanish limiti tugagan'};
    const d=p.kind==='percent'?Math.round(subtotal*p.value/100):Math.min(p.value,subtotal); return {discount:d,promo:p};
  },
  /* --- band qilish va xarid --- */
  saleState(e,tt){ const n=Date.now(); if(n<tt.saleStart) return 'soon'; if(n>tt.saleEnd) return 'ended'; return 'open' },
  hold(eventId,items){
    const me=S.me(); const e=S.event(eventId); const n=Date.now();
    db.holds=db.holds.filter(h=>h.expires>n&&!(h.userId===me.id&&h.eventId===eventId));
    const total=items.reduce((s,i)=>s+i.qty,0);
    if(total<1) return {err:'Bilet sonini tanlang'}; if(total>e.maxPerOrder) return {err:t("Bitta xaridda eng ko'pi bilan {n} ta bilet",{n:e.maxPerOrder})};
    for(const it of items){ const tt=e.ticketTypes.find(x=>x.id===it.typeId); if(S.saleState(e,tt)!=='open') return {err:'Bu bilet turi hozir sotuvda emas'};
      if(it.qty>S.avail(e,it.typeId,me.id)) return {err:t("Kechirasiz, «{n}» uchun faqat {a} ta o'rin qolgan yoki ular band qilingan",{n:tt.name,a:S.avail(e,it.typeId,me.id)}),race:true} }
    const id='h'+(++db.seq);
    items.forEach(it=>db.holds.push({id:id+it.typeId,gid:id,eventId,typeId:it.typeId,qty:it.qty,userId:me.id,expires:n+10*60e3}));
    persist(); return {id,expires:n+10*60e3};
  },
  getHold(gid){ const n=Date.now(); const hs=db.holds.filter(h=>h.gid===gid&&h.expires>n); return hs.length?{id:gid,eventId:hs[0].eventId,items:hs.map(h=>({typeId:h.typeId,qty:h.qty})),expires:hs[0].expires,userId:hs[0].userId}:null },
  releaseHold(gid){ db.holds=db.holds.filter(h=>h.gid!==gid); persist() },
  pay(gid,opt){
    const me=S.me(); const h=S.getHold(gid); if(!h) return {err:"Band qilish muddati tugadi. Iltimos, qaytadan urinib ko'ring",expired:true};
    const e=S.event(h.eventId); let sub=0; h.items.forEach(it=>{ sub+=e.ticketTypes.find(x=>x.id===it.typeId).price*it.qty });
    const pr=S.checkPromo(e,opt.promo,sub); if(pr.err) return pr;
    const total=sub-pr.discount; const orderId='o'+(++db.seq); const ids=[]; let k=0; const qtyAll=h.items.reduce((s,i)=>s+i.qty,0);
    h.items.forEach(it=>{ const tt=e.ticketTypes.find(x=>x.id===it.typeId); for(let i=0;i<it.qty;i++){ const tid='t'+(++db.seq);
      const tk={id:tid,eventId:e.id,typeId:tt.id,userId:me.id,orderId,holder:(opt.holders&&opt.holders[k])||me.name,status:total>0?'pending':'valid',price:tt.price,paid:Math.round(tt.price-(pr.discount*(tt.price/(sub||1)))),createdAt:Date.now(),usedAt:0,code:''};
      tk.code='MRS-'+tid+'-'+sig(tid); db.tickets.push(tk); ids.push(tid); k++ } });
    if(pr.promo) pr.promo.used++;
    db.orders.push({id:orderId,userId:me.id,eventId:e.id,items:h.items.map(i=>({...i,price:e.ticketTypes.find(x=>x.id===i.typeId).price})),subtotal:sub,discount:pr.discount,promo:pr.promo?pr.promo.code:'',total:total>0?0:total,due:total,claimed:false,method:total===0?'Bepul':"Karta o'tkazma",status:total>0?'awaiting':'paid',refunded:0,commissionPct:db.settings.commission,createdAt:Date.now(),ticketIds:ids});
    db.holds=db.holds.filter(x=>x.gid!==gid);
    if(total>0){ S.notify(me.id,'ticket',t("«{n}»: buyurtma qabul qilindi. To'lovni amalga oshiring va tasdiqlang",{n:e.title}),'#/pay/'+orderId);
      S.notify(e.orgId,'ticket',t("«{n}»: yangi buyurtma — {q} ta bilet, {s}. To'lov tasdiqlanishini kutmoqda",{n:e.title,q:qtyAll,s:fmt.money(total)}),'#/manage/'+e.id) }
    else { S.notify(me.id,'ticket',t("«{n}» uchun {q} ta bilet tayyor",{n:e.title,q:qtyAll}),'#/tickets');
    S.notify(e.orgId,'ticket',t("«{n}»: yangi buyurtma — {q} ta bilet, {s}",{n:e.title,q:qtyAll,s:fmt.money(total)}),'#/manage/'+e.id) }
    persist(); return {ok:true,orderId,ids,awaiting:total>0};
  },
  /* --- to'lovni tasdiqlash (karta o'tkazma) --- */
  payInfo(e){ const o=S.user(e.orgId), p=(o&&o.org&&o.org.pay)||{}, st=db.settings||{};
    if(p.card) return {card:p.card,holder:p.holder||'',note:p.note||'',by:'org'}; return {card:st.payCard||'8600 0000 0000 0000',holder:st.payHolder||'MAROSIM',note:st.payNote||'',by:'platform'} },
  markPaid(orderId,{ref,receipt}={}){ const me=S.me(); const o=db.orders.find(x=>x.id===orderId); if(!o||o.userId!==me.id) return {err:'Buyurtma topilmadi'}; if(o.status!=='awaiting') return {err:"Buyurtma allaqachon ko'rib chiqilgan"};
    o.claimed=true; o.claimedAt=Date.now(); o.ref=String(ref||'').slice(0,60); if(receipt) o.receipt=String(receipt).slice(0,400000); const e=S.event(o.eventId);
    S.notify(e.orgId,'ticket',t("«{n}»: {u} to'lov qilganini bildirdi ({s}). Tasdiqlang",{n:e.title,u:me.name,s:fmt.money(o.due)}),'#/manage/'+e.id); persist(); return {ok:true} },
  confirmPayment(orderId){ const o=db.orders.find(x=>x.id===orderId); if(!o||o.status!=='awaiting') return {err:"Buyurtma topilmadi yoki allaqachon ko'rib chiqilgan"}; const e=S.event(o.eventId);
    o.status='paid'; o.total=o.due; o.paidAt=Date.now(); db.tickets.forEach(x=>{ if(x.orderId===o.id&&x.status==='pending') x.status='valid' });
    S.notify(o.userId,'ticket',t("«{n}»: to'lovingiz tasdiqlandi. {q} ta bilet tayyor",{n:e.title,q:o.ticketIds.length}),'#/tickets'); persist(); return {ok:true} },
  rejectPayment(orderId,reason){ const o=db.orders.find(x=>x.id===orderId); if(!o||o.status!=='awaiting') return {err:"Buyurtma topilmadi yoki allaqachon ko'rib chiqilgan"}; const e=S.event(o.eventId);
    db.tickets.forEach(x=>{ if(x.orderId===o.id&&x.status==='pending') x.status='refunded' }); o.status='rejected'; o.reason=String(reason||'').slice(0,300);
    if(o.promo){ const pr=(e.promos||[]).find(x=>x.code===o.promo); if(pr&&pr.used>0) pr.used-- }
    S.notify(o.userId,'ticket',t("«{n}»: to'lov tasdiqlanmadi, buyurtma bekor qilindi.",{n:e.title})+(o.reason?' '+o.reason:''),'#/tickets'); persist(); return {ok:true} },
  cancelOrder(orderId){ const me=S.me(); const o=db.orders.find(x=>x.id===orderId); if(!o||o.userId!==me.id) return {err:'Buyurtma topilmadi'}; return S.rejectPayment(orderId,t('Xaridor bekor qildi')) },
  awaitingOf(eids){ return db.orders.filter(o=>o.status==='awaiting'&&eids.includes(o.eventId)).sort((a,b)=>a.createdAt-b.createdAt) },
  myTickets(uid2){ return db.tickets.filter(t2=>t2.userId===uid2).sort((a,b)=>b.createdAt-a.createdAt) },
  canRefund(tk){ const e=S.event(tk.eventId); if(tk.status!=='valid'||e.status==='cancelled') return {ok:false,why:'Qaytarib bo\'lmaydi'}; if(e.refundHours==null) return {ok:false,why:"Tashkilotchi bu tadbir uchun qaytarishni ko'zda tutmagan"};
    if(e.start-Date.now()<e.refundHours*H) return {ok:false,why:t("Tadbirdan {h} soat oldingacha qaytarish mumkin edi",{h:e.refundHours})}; return {ok:true} },
  refundTicket(id){ const tk=db.tickets.find(x=>x.id===id); const c=S.canRefund(tk); if(!c.ok) return {err:c.why}; const e=S.event(tk.eventId);
    tk.status='refunded'; const o=db.orders.find(x=>x.id===tk.orderId); if(o){ o.refunded=(o.refunded||0)+tk.paid; o.status=o.ticketIds.every(i=>db.tickets.find(x=>x.id===i).status==='refunded')?'refunded':'partial' }
    S.notify(e.orgId,'ticket',t("«{n}»: bilet qaytarildi ({s})",{n:e.title,s:fmt.money(tk.paid)}),'#/manage/'+e.id); persist(); return {ok:true,sum:tk.paid} },
  /* --- QR tekshiruv --- */
  scan(code,eventId){
    code=String(code||'').trim(); const m=code.match(/^MRS-(.+)-([0-9A-F]{8})$/i);
    if(!m||sig(m[1]).toLowerCase()!==m[2].toLowerCase()) return {r:'invalid',why:"Soxta yoki noto'g'ri kod"};
    const id=m[1];
    if(id.startsWith('I')||id.startsWith('i')&&db.invites.find(x=>x.id===id)){
      const inv=db.invites.find(x=>x.id===id); if(!inv) return {r:'invalid',why:'Taklifnoma topilmadi'};
      if(inv.eventId!==eventId) return {r:'other',why:"Boshqa tadbirning taklifnomasi",title:S.event(inv.eventId)?.title};
      if(inv.status!=='yes') return {r:'invalid',why:"Taklifnoma qabul qilinmagan"};
      if(inv.arrivedAt) return {r:'used',name:inv.name,kind:'Taklifnoma',party:1+inv.plus,at:inv.arrivedAt};
      inv.arrivedAt=Date.now(); persist(); return {r:'ok',name:inv.name,kind:'Taklifnoma',party:1+inv.plus,inv};
    }
    const tk=db.tickets.find(x=>x.id===id); if(!tk) return {r:'invalid',why:'Bilet topilmadi'};
    if(tk.eventId!==eventId) return {r:'other',why:"Boshqa tadbirning bileti",title:S.event(tk.eventId)?.title};
    if(tk.status==='pending') return {r:'invalid',why:"To'lov hali tasdiqlanmagan"};
    if(tk.status==='refunded') return {r:'invalid',why:'Bilet qaytarilgan'};
    const tt=S.event(tk.eventId).ticketTypes.find(x=>x.id===tk.typeId);
    if(tk.status==='used') return {r:'used',name:tk.holder,kind:tt?tt.name:'',at:tk.usedAt,party:1};
    tk.status='used'; tk.usedAt=Date.now(); persist(); return {r:'ok',name:tk.holder,kind:tt?tt.name:'',party:1,ticket:tk};
  },
  manualCheckin(kind,id){ if(kind==='ticket'){ const tk=db.tickets.find(x=>x.id===id); if(tk.status==='valid'){ tk.status='used'; tk.usedAt=Date.now(); persist() } } else { const inv=db.invites.find(x=>x.id===id); if(!inv.arrivedAt){ inv.arrivedAt=Date.now(); persist() } } },
  undoCheckin(kind,id){ if(kind==='ticket'){ const tk=db.tickets.find(x=>x.id===id); if(tk.status==='used'){ tk.status='valid'; tk.usedAt=0; persist() } } else { const inv=db.invites.find(x=>x.id===id); inv.arrivedAt=0; persist() } },
  /* --- taklifnomalar --- */
  invitesOf(eid){ return db.invites.filter(i=>i.eventId===eid) },
  addInvite(eid,{name,phone,plus}){ const iid='i'+(++db.seq); const u=db.users.find(x=>x.phone===S.normPhone(phone));
    const inv={id:iid,eventId:eid,name,phone:S.normPhone(phone),plus:+plus||0,status:'pending',token:'inv'+iid+sig(iid).toLowerCase(),sent:[],sentAt:0,remindedAt:0,respondedAt:0,arrivedAt:0,userId:u?u.id:undefined}; db.invites.push(inv); persist(); return inv },
  sendInvites(eid,ids,channel){ const e=S.event(eid); let n=0; db.invites.filter(i=>i.eventId===eid&&ids.includes(i.id)).forEach(i=>{ if(!i.sent.includes(channel)) i.sent.push(channel); i.sentAt=Date.now(); n++; if(i.userId) S.notify(i.userId,'invite',t("«{n}» taklifnomasi keldi",{n:e.title}),'#/invitations') }); persist(); return n },
  remind(eid){ const e=S.event(eid); let n=0; db.invites.filter(i=>i.eventId===eid&&i.status==='pending'&&!i.remindedAt).forEach(i=>{ i.remindedAt=Date.now(); n++; if(i.userId) S.notify(i.userId,'reminder',t("Eslatma: «{n}» taklifnomasiga javob bering",{n:e.title}),'#/invitations') }); persist(); return n },
  respond(token,status){ const inv=db.invites.find(i=>i.token===token); if(!inv) return null; inv.status=status; inv.respondedAt=Date.now(); const e=S.event(inv.eventId);
    S.notify(e.orgId,'rsvp',t("{n} taklifnomaga «{s}» deb javob berdi",{n:inv.name,s:status==='yes'?t('Keladi'):t('Kelmaydi')}),'#/manage/'+e.id); persist(); return inv },
  inviteByToken(tok){ return db.invites.find(i=>i.token===tok) },
  inviteCode(inv){ if(inv.code) return inv.code; return 'MRS-'+inv.id+'-'+sig(inv.id) },
  /* --- sharhlar --- */
  canReview(e,uid2){ const n=Date.now(); if(!uid2||n<e.end||n>e.end+14*D) return {ok:false,why:n<e.end?'Sharh tadbir tugagandan keyin qoldiriladi':"Sharh qoldirish muddati (14 kun) tugagan"};
    const came=db.tickets.some(x=>x.eventId===e.id&&x.userId===uid2&&x.status==='used')||db.invites.some(i=>i.eventId===e.id&&i.userId===uid2&&i.arrivedAt);
    if(!came) return {ok:false,why:"Faqat tadbirga haqiqatda kelgan (QR skanerlangan) mehmon baho qoldira oladi"};
    if(db.reviews.some(r=>r.eventId===e.id&&r.userId===uid2)) return {ok:false,why:"Siz allaqachon baho qoldirgansiz",done:true}; return {ok:true} },
  addReview(eid,uid2,rating,text){ db.reviews.push({id:'r'+(++db.seq),eventId:eid,userId:uid2,rating,text,at:Date.now(),reply:'',replyAt:0,hidden:false}); const e=S.event(eid); S.notify(e.orgId,'message',t("«{n}» tadbiriga yangi sharh: {r}★",{n:e.title,r:rating}),'#/manage/'+eid); persist() },
  /* --- chat --- */
  threadsFor(u){ return db.threads.filter(th=>th.guestId===u.id||th.orgId===u.id).sort((a,b)=>b.msgs[b.msgs.length-1].at-a.msgs[a.msgs.length-1].at) },
  openThread(eid,guestId){ const e=S.event(eid); let th=db.threads.find(x=>x.eventId===eid&&x.guestId===guestId); if(!th){ th={id:'th'+(++db.seq),eventId:eid,guestId,orgId:e.orgId,msgs:[],read:{}}; db.threads.push(th) } return th },
  sendMsg(thId,text){ const me=S.me(); const th=db.threads.find(x=>x.id===thId); th.msgs.push({from:me.id,text,at:Date.now()}); th.read[me.id]=Date.now(); const to=me.id===th.guestId?th.orgId:th.guestId; S.notify(to,'message',t("Yangi xabar: {n}",{n:me.name}),'#/messages/'+th.id); persist() },
  unreadThreads(u){ return S.threadsFor(u).filter(th=>{ const last=th.msgs[th.msgs.length-1]; return last&&last.from!==u.id&&(th.read[u.id]||0)<last.at }).length },
  markRead(thId){ const th=db.threads.find(x=>x.id===thId); const me=S.me(); if(th&&me){ th.read[me.id]=Date.now(); persist() } },
  broadcast(eid,audience,text){ const e=S.event(eid); const ids=new Set(); db.tickets.filter(x=>x.eventId===eid&&x.status!=='refunded'&&(audience==='all'||x.typeId===audience)).forEach(x=>ids.add(x.userId));
    if(audience==='all') db.invites.filter(i=>i.eventId===eid&&i.userId&&i.status!=='no').forEach(i=>ids.add(i.userId));
    ids.forEach(u=>{ const th=S.openThread(eid,u); th.msgs.push({from:e.orgId,text:'📢 '+text,at:Date.now()}); S.notify(u,'message',t("{o}: ommaviy xabar — «{n}»",{o:S.org(e.orgId),n:e.title}),'#/messages/'+th.id) });
    e.broadcasts=e.broadcasts||[]; e.broadcasts.push({at:Date.now(),text,audience,n:ids.size}); persist(); return ids.size },
  /* --- bildirishnoma --- */
  notify(userId,type,text,link){ const u=S.user(userId); if(!u) return; if(u.prefs&&u.prefs.off&&u.prefs.off.includes(type)) return;
    db.notifs.push({id:'n'+(++db.seq),userId,type,text,link:link||'',at:Date.now(),read:false}); },
  notifsOf(uid2){ return db.notifs.filter(n=>n.userId===uid2).sort((a,b)=>b.at-a.at) },
  markAllRead(uid2){ db.notifs.forEach(n=>{ if(n.userId===uid2) n.read=true }); persist() },
  /* --- reminders: 1 kun va 2 soat qoldi (sahifa ochilganda tekshiriladi) --- */
  runReminders(){ const n=Date.now(); let ch=false;
    db.orders.filter(o=>o.status==='awaiting'&&n-o.createdAt>(o.claimed?48*H:3*H)).forEach(o=>{ S.rejectPayment(o.id,t("To'lov muddati o'tdi")); ch=true });
    db.events.filter(e=>e.status==='published'&&e.start>n).forEach(e=>{ [[D,'1d',"1 kun"],[2*H,'2h','2 soat']].forEach(([ms,tag,lbl])=>{ e._rem=e._rem||{}; if(e.start-n<=ms&&!e._rem[tag]){ e._rem[tag]=1; ch=true;
      const ids=new Set(db.tickets.filter(x=>x.eventId===e.id&&x.status==='valid').map(x=>x.userId)); db.invites.filter(i=>i.eventId===e.id&&i.status==='yes'&&i.userId).forEach(i=>ids.add(i.userId));
      ids.forEach(u=>S.notify(u,'reminder',t("«{n}» tadbirigacha {l} qoldi",{n:e.title,l:t(lbl)}),'#/event/'+e.id)) } }) });
    if(ch) persist() },
  /* --- saqlash / kuzatish --- */
  toggleSave(eid){ const u=S.me(); if(!u) return null; const i=u.saved.indexOf(eid); if(i>=0) u.saved.splice(i,1); else u.saved.push(eid); persist(); return i<0 },
  toggleFollow(oid){ const u=S.me(); const i=u.following.indexOf(oid); if(i>=0) u.following.splice(i,1); else u.following.push(oid); persist(); return i<0 },
  /* --- admin --- */
  audit(action,detail){ const me=S.me(); db.audit.push({id:'a'+(++db.seq),at:Date.now(),userId:me?me.id:'',action,detail:detail||''}) },
  unlockUser(id){ const u=S.user(id); u.failed=0; u.lockUntil=0; S.audit('Hisob qulfi ochildi',u.name); persist() },
  announce(role,text){ const to=db.users.filter(u=>!u.blocked&&(role==='all'||u.roles.includes(role))); to.forEach(u=>S.notify(u.id,'message',text,'#/notifications')); (db.announcements=db.announcements||[]).unshift({id:'a'+(++db.seq),role,text,at:Date.now(),n:to.length}); S.audit("E'lon yuborildi",text.slice(0,60)+' → '+to.length); persist(); return to.length },
  blockUser(id,b){ const u=S.user(id); u.blocked=b; S.audit(b?'Foydalanuvchi bloklandi':'Foydalanuvchi blokdan chiqarildi',u.name); persist() },
  setRoles(id,roles){ const u=S.user(id); u.roles=roles; if(!roles.includes(u.activeRole)) u.activeRole=roles[0]; S.audit('Rollar o\'zgartirildi',u.name+': '+roles.join(', ')); persist() },
  approveOrganizer(id,ok){ const u=S.user(id); u.approved=ok; u.rejected=!ok; S.audit(ok?'Tashkilotchi tasdiqlandi':'Tashkilotchi rad etildi',u.name); S.notify(id,'moderation',ok?"Tashkilotchi sifatida tasdiqlandingiz. Endi pullik tadbir joylashingiz mumkin!":"Tashkilotchi arizangiz rad etildi",'#/org'); persist() },
  saveCat(c){ if(c.id&&db.cats.find(x=>x.id===c.id)){ Object.assign(db.cats.find(x=>x.id===c.id),c); S.audit('Toifa tahrirlandi',c.name) } else { c.id='c'+(++db.seq); db.cats.push(c); S.audit("Toifa qo'shildi",c.name) } persist() },
  delCat(id){ if(db.events.some(e=>e.type===id)) return {err:"Bu toifada tadbirlar bor, o'chirib bo'lmaydi"}; const c=S.cat(id); db.cats=db.cats.filter(x=>x.id!==id); S.audit("Toifa o'chirildi",c.name); persist(); return {ok:true} },
  setSettings(o){ const k=['payCard','payHolder','payNote','contactPhone','contactEmail','contactAddress','telegram','maintenance','maintenanceText']; k.forEach(x=>{ if(o[x]!==undefined) db.settings[x]=typeof o[x]==='string'?o[x].slice(0,200):!!o[x] }); S.audit('Sayt sozlamalari yangilandi',''); persist(); return {ok:true} },
  setCommission(p){ db.settings.commission=p; S.audit('Komissiya o\'zgartirildi',p+'%'); persist() },
  fileComplaint(targetType,targetId,reason){ db.complaints.push({id:'c'+(++db.seq),targetType,targetId,reason,by:S.me().id,at:Date.now(),status:'new',note:''}); db.users.filter(u=>u.roles.includes('admin')).forEach(a=>S.notify(a.id,'moderation',t("Yangi shikoyat keldi"),'#/admin/complaints')); persist() },
  resolveComplaint(id,status,note){ const c=db.complaints.find(x=>x.id===id); c.status=status; c.note=note||''; S.audit('Shikoyat ko\'rib chiqildi',status); persist() },
  hideReview(id,h){ const r=db.reviews.find(x=>x.id===id); r.hidden=h; S.audit(h?'Sharh yashirildi':'Sharh qayta ko\'rsatildi',r.text.slice(0,40)); persist() },
  replyReview(id,text){ const r=db.reviews.find(x=>x.id===id); r.reply=text; r.replyAt=Date.now(); persist() },
  /* --- hisobotlar --- */
  ordersOf(filter){ return db.orders.filter(filter||(()=>true)) },
  salesByDay(evIds,from,to){ const map={}; db.orders.filter(o=>evIds.includes(o.eventId)&&o.createdAt>=from&&o.createdAt<=to).forEach(o=>{ const k=fmt.inputD(o.createdAt); map[k]=map[k]||{n:0,sum:0}; map[k].n+=o.ticketIds.length; map[k].sum+=o.total-(o.refunded||0) }); return map },
  save(){ persist() },
};
window.Store=S;
})();
