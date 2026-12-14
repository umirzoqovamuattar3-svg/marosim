# Marosim backend

Express + SQLite (better-sqlite3). Frontend'dagi `js/store.js` biznes-mantiqi serverda `vm` ichida ishlaydi (yagona manba).

| Endpoint | Vazifa |
|---|---|
| `POST /api/rpc {method,args}` | barcha amallar; `Authorization: Bearer <token>`; rol/egalik tekshiruvi `src/policy.js` da |
| `GET /api/state` | foydalanuvchiga ko'rinadigan ma'lumot snapshoti |
| `GET /api/rev` | o'zgarishlarni kuzatish (polling) |
| `GET /api/event/:id?t=token` | yopiq tadbirni havola tokeni bilan ochish |
| `GET /api/health` | holat |

Ochiq metodlar: `login, register, sendOtp, checkUnique, requestReset, resetPassword, respond, inviteByToken`. Qolganlari tizimga kirishni talab qiladi.

`npm start`, `npm test`, `npm run seed` (bazani o'chirish — demo qayta yaratiladi). Sozlamalar: `.env.example`.
