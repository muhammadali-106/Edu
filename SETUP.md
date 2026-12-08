# EDUVERSE — Vercel, Supabase va Telegram Bot Sozlash Qo'llanmasi (`SETUP.md`)

Ushbu qo'llanma EDUVERSE platformasini haqiqiy **Telegram Bot**, **Supabase PostgreSQL + Auth** va **Vercel Serverless Functions** bilan ishga tushirish bo'yicha to'liq bosqichma-bosqich ko'rsatmadir.

> **Xavfsizlik eslatmasi:** Agar bot tokeningizni ochiq chatda yuborgan bo'lsangiz, `@BotFather` orqali `/revoke` buyrug'i bilan yangi token oling. Hech qachon `TELEGRAM_BOT_TOKEN` yoki `SUPABASE_SERVICE_ROLE_KEY` qiymatlarini `index.html`, `script.js` yoki GitHub omboriga joylamang.

---

## 1. BotFather orqali Telegram Bot yaratish
1. Telegramda `@BotFather` botini oching.
2. `/newbot` buyrug'ini yuboring.
3. Bot uchun nom (masalan, `EDUVERSE Admin Bot`) va username (masalan, `eduverse_uz_admin_bot`) kiriting.
4. `@BotFather` sizga `TELEGRAM_BOT_TOKEN` beradi (masalan: `123456789:ABC...`).

## 2. Administrator Chat ID ni aniqlash
1. Yaratgan botingizga kirib **Start** (`/start`) tugmasini bosing.
2. `@userinfobot` ga yozing yoki brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` manzilini oching.
3. `chat.id` maydonidagi raqamni ko'chirib oling — bu `TELEGRAM_CHAT_ID` bo'ladi.

## 3. Supabase loyihasini yaratish
1. [supabase.com](https://supabase.com) saytida yangi loyiha yarating.
2. **Project Settings -> API** bo'limidan quyidagilarni nusxalang:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY` (faqat public anon key)
   - `SUPABASE_SERVICE_ROLE_KEY` (faqat Vercel server muhiti uchun)

## 4. Ma'lumotlar bazasi jadvallari va RLS siyosatlarini sozlash
1. Supabase panelida **SQL Editor** bo'limini oching.
2. Loyihadagi `supabase/schema.sql` faylining to'liq matnini nusxalab ishga tushiring.
3. Bu 7 ta jadvalni (`users`, `courses`, `lessons`, `payment_requests`, `purchases`, `lesson_progress`, `reviews`) hamda **Row Level Security (RLS)** qoidalarini avtomatik yaratadi.
4. O'zingizning administrator hisobingizni yaratgach, `users` jadvalida uning `role` ustunini `'admin'` ga o'zgartiring:
   ```sql
   UPDATE public.users SET role = 'admin' WHERE email = 'admin@eduverse.uz';
   ```
5. Himoyalangan video darslar uchun `lessons.protected_video_url` ustuniga faqat xususiy/imzolangan video manzillarini (masalan, Cloudflare Stream, Vimeo Private yoki signed S3 URL) kiriting — ommaviy YouTube videolarni oddiy yashirish orqali xususiy qilib bo'lmaydi.

## 5. Frontend konfiguratsiyasini ulash
`script.js` faylining yuqori qismidagi `SUPABASE_CONFIG` obyektiga o'zingizning **Project URL** va **Anon Key** qiymatlarini kiriting:
```js
const SUPABASE_CONFIG = {
  url: 'https://rqzzajecazxvdlfbzarp.supabase.co',
  anonKey: 'sb_publishable_7wKrwEO_Rfkm7pRySQxN6g_mVU1u1s7'
};
```

## 6. Vercel Environment Variables sozlash
Vercel Dashboard -> **Project Settings -> Environment Variables** bo'limiga quyidagi 5 ta o'zgaruvchini qo'shing:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 7. Vercelga deploy qilish
1. Loyihani GitHub omboriga yuklang (`.env` faylini kiritmang).
2. Vercelda **Add New Project** orqali omborni tanlang va **Deploy** tugmasini bosing.
3. Vercel avtomatik ravishda `index.html`, `style.css`, `script.js` va `/api/*.js` serverless funksiyalarini joylashtiradi.

## 8. Telegram xabarnomalar va to'lov tasdiqlashni tekshirish
1. Saytda yangi o'quvchi sifatida ro'yxatdan o'ting — Telegramga `YANGI RO'YXATDAN O'TISH` xabari kelishini tekshiring.
2. Kursni tanlab **Kursni sotib olish** -> tranzaksiya raqamini yuboring -> Telegramga `EDUVERSE — NEW PAYMENT REQUEST` xabari kelishini va `payment_requests` jadvalida `PENDING` yozuv paydo bo'lishini tekshiring.
3. Admin hisobi bilan Admin Panelga kirib **Tasdiqlash** tugmasini bosing -> `purchases` jadvalida `APPROVED` yozuvi yaratiladi va o'quvchi uchun darslar ochiladi.
4. Boshqa to'lov so'rovini **Rad etish** orqali tekshirib, kurs qulflangan holda qolishini va sabab o'quvchi kabinetida ko'rinishini tasdiqlang.
