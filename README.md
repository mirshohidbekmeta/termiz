# THERMORA — internet-do'kon

HTML + CSS + Vanilla JS sayt va Telegram buyurtma uchun bitta Vercel Serverless funksiya (`api/order.js`). Framework yo'q, build bosqichi yo'q.

## Ichida nima bor
- **25 ta mahsulot**, 31 ta rasm (asl fayllar `assets/images/` ichida; bir mahsulotning turli rakursdagi rasmlari bitta sahifada galereya bo'lib chiqadi).
- Sahifalar: bosh sahifa, katalog (qidiruv, filtr, saralash), mahsulot sahifasi, savatcha, sevimlilar, buyurtma berish, muvaffaqiyat sahifasi, biz haqimizda, aloqa, FAQ, ma'lumot sahifalari (yetkazib berish, to'lov, qaytarish, maxfiylik, shartlar), 404.
- Uch til (UZ/RU/EN), tun/kun rejimi, LocalStorage (savatcha, sevimlilar, til, rejim), toast, modal, back-to-top, mobil menyu.

## Papkalar
```
index.html products.html product.html cart.html wishlist.html checkout.html success.html
about.html contact.html faq.html info.html 404.html
css/style.css          — barcha stillar (tokenlar, temalar, responsive, animatsiya)
js/config.js           — telefon, email, manzil, ijtimoiy tarmoq havolalari
js/i18n.js             — tarjimalar
js/core.js             — tema, til, savatcha, sevimlilar, header/footer
js/pages.js            — sahifalar, filtrlar, checkout
data/products.json     — mahsulotlar (server shundan narxni oladi)
data/products.js       — shu ma'lumotning brauzer nusxasi
api/order.js           — Telegramga yuboruvchi serverless funksiya
vercel.json  .env.example
```

## Lokal ishga tushirish
Saytni ko'rish uchun:
```bash
python3 -m http.server 8000     # keyin http://localhost:8000
```
Buyurtma yuborishni lokal sinash uchun Vercel CLI kerak: `npm i -g vercel`, so'ng `vercel dev`.
Oddiy static serverda `/api/order` yo'q, shuning uchun buyurtma yuborilmaydi va sayt **xato xabarini** ko'rsatadi (muvaffaqiyat sahifasi faqat server "ok" qaytarsa chiqadi).

## Telegram botni sozlash
1. Telegramda **@BotFather** ga `/newbot` yozing, bot yarating va **token**ni oling.
2. Botga yoki o'zingiz yaratgan guruhga `/start` yozing (guruh bo'lsa, botni guruhga qo'shing).
3. **Chat ID** olish: botga xabar yozing, so'ng brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching va `"chat":{"id":...}` qiymatini oling (guruh ID odatda `-100...` bilan boshlanadi).
4. Vercelda ikkita o'zgaruvchi qo'shing (pastga qarang): `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.

Token faqat serverda saqlanadi, frontend kodida yo'q.

## GitHub + Vercel
1. Papkani GitHub repozitoriyga yuklang (`git init && git add . && git commit -m "THERMORA" && git push`).
2. [vercel.com](https://vercel.com) > **Add New > Project** > repozitoriyni tanlang. Framework: **Other**, build command va output directory bo'sh qoladi.
3. **Settings > Environment Variables** ga `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni qo'shing, so'ng **Redeploy** qiling.
4. Saytda test buyurtma bering: Telegramga xabar kelishi kerak.

## Nimani o'zgartirish kerak
- **Narxlar, nomlar, chegirmalar, reyting:** `data/products.json` va `data/products.js` (ikkalasida bir xil bo'lsin). `old` — eski narx (faqat haqiqiy chegirma bo'lsa kiriting).
- **Aloqa va ijtimoiy tarmoqlar:** `js/config.js`. Bo'sh maydonlar saytda ko'rinmaydi.
- **Matnlar:** `js/i18n.js`.

## Muhim eslatmalar
- Narxlar, chegirmalar, reytinglar va mijoz sharhlari **namunaviy**. Ularni haqiqiy ma'lumot bilan almashtiring.
- Texnik xususiyatlar (hajm, quvvat, material) rasmdan aniqlab bo'lmagani uchun yozilmagan.
- Ba'zi rasmlarda boshqa brendlar (Sonifer, Braun, Kenwood, Starbucks, Kozim), "Chinni Bazar" suv belgisi va personajlar ko'rinadi. Ularni o'z mahsulotingiz sifatida sotishdan oldin huquqlarini tekshiring yoki o'zingizning rasmlaringiz bilan almashtiring.
- Rasmlar kichik (ko'pi 200–600 px). Sifatliroq rasm bilan almashtirsangiz, `assets/images/` dagi fayl nomini saqlang.
- Onlayn to'lov ulanmagan: to'lov buyurtma tasdiqlanganda kelishiladi.
