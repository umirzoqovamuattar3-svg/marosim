# Marosim — Tadbirlar (to'y, konferensiya) tashkil etish platformasi (frontend)

## Ishga tushirish
- `index.html` ni brauzerda oching, yoki papkada: `python3 -m http.server 8000` → http://localhost:8000
- Backend yo'q: barcha ma'lumotlar brauzer `localStorage` da (demo). «Profil → Demo-ma'lumotlarni tiklash» bilan boshlang'ich holatga qaytadi.

## Demo akkauntlar (login sahifasida tez kirish tugmalari bor)
| Rol | Email | Parol |
|---|---|---|
| Administrator | admin@marosim.uz | Admin123 |
| Tashkilotchi (tasdiqlangan, +mehmon) | org@marosim.uz | Org12345 |
| Tashkilotchi (tasdiqlanmagan) | org3@marosim.uz | Org12345 |
| Mehmon | guest@marosim.uz | Guest123 |

## Ishga tushirish (to'liq sayt: frontend + server)

```bash
cd backend
npm install
npm start            # http://localhost:3000  (frontend ham shu serverdan beriladi)
npm test             # 17 ta API/xavfsizlik testi
```

Server ishlayotganda sayt avtomatik unga ulanadi (barcha amallar serverdagi SQLite bazada, bir nechta qurilma va foydalanuvchi bir-birining o'zgarishini ~3 soniyada ko'radi). `index.html` ni serversiz (yoki `file://`) ochsangiz — sayt avvalgidek brauzer ichidagi **demo rejim**da ishlaydi.

**Production uchun** (`backend/.env.example` ga qarang): `NODE_ENV=production`, `QR_SECRET`, `PW_PEPPER`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` majburiy; demo ma'lumot va demo hisoblar yuklanmaydi; SMS-kodlar javobda qaytmaydi (SMS-provayder ulang: `backend/src/app.js` → `sendSms`). HTTPS (Nginx/Caddy) orqasida ishlating va `TRUST_PROXY=1` qo'ying.

**Arxitektura:** biznes-qoidalar (`js/store.js`) serverda ham aynan o'sha kod bilan ishlaydi (`backend/src/engine.js`); `backend/src/policy.js` har bir amal uchun rol/egalik tekshiruvini bajaradi; `backend/src/state.js` har bir foydalanuvchiga faqat unga ko'rinadigan ma'lumotni beradi (parol xeshlari, begona telefon/email, boshqalarning biletlari chiqmaydi). Parollar scrypt+salt+pepper, sessiya tokenlari bazada xesh ko'rinishida, QR imzosi server kaliti bilan. Baza har 6 soatda `backend/data/backups/` ga nusxalanadi.

**Hali demo:** to'lov (Payme/Click) va SMS/Telegram yuborish haqiqiy provayderga ulanmagan — ulanish nuqtalari kodda belgilangan.

## Backend
`backend/` papkasida Node.js + Express + SQLite backend bor (`cd backend && npm install && npm start` → http://localhost:3000 sayt va API birga). Batafsil: `backend/README.md`.

## Xarita va rasmlar
Xaritalar — Leaflet + OpenStreetMap (internet kerak). Viloyat/tumanni tanlasangiz xarita Nominatim orqali shu joyga o'tadi, markerni sudrab aniq joyni belgilash mumkin. Tadbir rasmlari Unsplash'dan yuklanadi; yuklanmasa gradient ko'rinadi. O'z rasmingizni tadbir yaratishda yuklashingiz mumkin.

## Imkoniyatlar
Rollar va ruxsat nazorati; ro'yxatdan o'tish (SMS-kod 2 daqiqa), 5 xato paroldan keyin 15 daqiqa blok, parolni tiklash; tadbir yaratish (5 bosqich), holatlar, ochiq/yopiq tadbirlar; bilet turlari, promokod, 10 daqiqalik band qilish, to'lov (demo), QR-bilet, qaytarish; taklifnomalar (Excel/CSV import, SMS/Telegram/havola, Keladi/Kelmaydi, eslatma); QR-skaner (kamera + qo'lda); dashboardlar; chat va ommaviy xabar; bildirishnomalar; qidiruv/filtr/saralash; sharhlar (faqat kelganlar, 14 kun); statistika va Excel/PDF hisobot; admin panel (foydalanuvchilar, tashkilotchilarni tasdiqlash, moderatsiya, toifalar, komissiya, shikoyatlar, audit jurnali); uz/ru, yorug'/qorong'i rejim, mobil (360px).


## Tillar
O'zbekcha, Русский va English — yuqoridagi UZ / RU / EN tugmalari yoki Profil → Ko'rinish. Barcha matnlar `js/ru.js` va `js/en.js` lug'atlarida (kalit — o'zbekcha matn).

## To'lov (tasdiqlash orqali)
Sayt pulni o'zi yechmaydi. Xaridor buyurtma beradi → tashkilotchining kartasi va to'lov kodi ko'rsatiladi → xaridor pulni o'tkazib «To'lov qildim» ni bosadi → tashkilotchi (yoki admin) tasdiqlaydi → QR-bilet faollashadi. Rad etilsa yoki muddat (3 soat / chek yuborilgan bo'lsa 48 soat) o'tsa, joylar qaytariladi.

## Joylashtirish: GitHub + Supabase + Render
1. **GitHub**: papkani yangi repoga yuklang (`git init && git add . && git commit -m "Marosim" && git push`). `.gitignore` bazani va `.env` ni chiqarib tashlaydi.
2. **Supabase**: yangi loyiha yarating → *Project Settings → Database → Connection string → URI* (pooler, port 5432 yoki 6543). Jadvallarni qo'lda yaratish shart emas — server `marosim_store` jadvalini o'zi yaratadi.
3. **Render**: *New → Blueprint* → GitHub reponi tanlang (`render.yaml` o'qiladi), yoki *New → Web Service* (Build: `npm --prefix backend install --omit=dev`, Start: `node backend/src/server.js`). Muhit o'zgaruvchilari:

| Nomi | Qiymat |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Supabase URI |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | birinchi administrator (parol 8+ belgi, harf+raqam) |
| `QR_SECRET`, `PW_PEPPER` | uzun tasodifiy satrlar (`openssl rand -hex 32`) — **keyin o'zgartirmang** |
| `TRUST_PROXY` | `1` |
| `EXPOSE_CODES` | `false` |
| `ESKIZ_EMAIL`, `ESKIZ_PASSWORD` | (ixtiyoriy) Eskiz.uz SMS — berilsa ro'yxatdan o'tishda va parol tiklashda SMS-kod ishlaydi; berilmasa telefon kodi so'ralmaydi, parol tiklash o'chadi |
| `SEED_DEMO` | `true` faqat demo ko'rsatish uchun |

Eslatma: server **bitta nusxada** ishlashi kerak (Render free yoki 1 instance). Ma'lumot SQLite'da ishlaydi va har 3 soniyada hamda o'chirilganda Supabase'ga nusxalanadi. Free rejada server uxlab qolishi mumkin — ma'lumot Supabase'da saqlanadi. Eskiz SMS ulanmagan bo'lsa sayt kodsiz ro'yxatdan o'tkazadi (telefon tasdiqlanmaydi). Eskiz integratsiyasi kod darajasida yozilgan, lekin haqiqiy hisob bilan sinalmagan.
