const path = require('path');
const prod = process.env.NODE_ENV === 'production';
const need = (k, dev) => { const v = process.env[k]; if (v) return v; if (prod) { console.error(`XATO: production rejimida ${k} o'rnatilishi shart (.env)`); process.exit(1); } return dev; };
module.exports = {
  PORT: +process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DB_PATH: process.env.DB_PATH || path.join(__dirname, '..', 'data', 'marosim.db'),
  // QR imzo kaliti va parol "pepper"i — production da majburiy, dev da tasodifiy emas, lekin ochiq
  QR_SECRET: need('QR_SECRET', 'dev-qr-secret-change-me'),
  PW_PEPPER: need('PW_PEPPER', 'dev-pepper-change-me'),
  // production da demo ma'lumot yuklanmaydi: faqat ADMIN_EMAIL / ADMIN_PASSWORD bilan administrator yaratiladi (SEED_DEMO=true bilan demo qoladi)
  SEED_DEMO: (process.env.SEED_DEMO ?? (prod ? 'false' : 'true')) === 'true',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '', ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '', ADMIN_PHONE: process.env.ADMIN_PHONE || '+998901112233',
  // SMS (Eskiz.uz). Ulanmagan bo'lsa va demo kodlar yopiq bo'lsa — telefon kodi o'tkazib yuboriladi (OTP_MODE=off), parol tiklash o'chadi
  ESKIZ_EMAIL: process.env.ESKIZ_EMAIL || '', ESKIZ_PASSWORD: process.env.ESKIZ_PASSWORD || '', ESKIZ_FROM: process.env.ESKIZ_FROM || '4546',
  SESSION_DAYS: +process.env.SESSION_DAYS || 14,
  // SMS provayder ulanmaguncha kod javobda qaytariladi (faqat development / EXPOSE_CODES=true)
  EXPOSE_CODES: (process.env.EXPOSE_CODES ?? (prod ? 'false' : 'true')) === 'true',
  STATIC_DIR: process.env.STATIC_DIR || path.join(__dirname, '..', '..'),
  TRUST_PROXY: process.env.TRUST_PROXY === '1',
  BACKUP_DIR: process.env.BACKUP_DIR || path.join(__dirname, '..', 'data', 'backups'),
};
