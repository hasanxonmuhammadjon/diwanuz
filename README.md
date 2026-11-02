# Turkiy Devon

Turkiy xalqlar she'riyati platformasi: shoirlar, she'rlar, baytlar va o'quvchilar jamoasi bitta saytda.

## Imkoniyatlar

| Bo'lim | Nima qiladi |
|---|---|
| `/shoirlar`, `/xalq/*`, `/davr/*`, `/shoir/*` | Shoirlar: xalq, davr, jins bo'yicha; har bir shoirning sahifasi, tarjimai holi, baytlari va she'rlari |
| `/sherlar`, `/mavzular`, `/vaznlar`, `/qofiyalar`, `/sher/*` | She'rlar: mavzu, vazn, qofiya, til va janr bo'yicha; asl yozuv va lotincha ko'rinish |
| `/iqtiboslar`, `/lugat` | Tanlangan baytlar va she'riy lug'at |
| `/jamoa` | Lenta (Mashhur / Yangi / Obunalarim): obuna bo'lingan shoirlarning baytlari va o'quvchilar postlari |
| `/u/*`, `/kirish`, `/royxat`, `/sozlamalar` | Akkaunt va profil: postlar, o'z she'rlari, saqlanganlar, obunalar |
| `/qidiruv` | Barcha tillar va yozuvlar bo'yicha qidiruv |
| `/xizmatlar` | Qo'shimcha xizmatlar: qo'lyozma o'qish (AI), qo'lyozmalar to'plami, aruz skaneri, ochiq dataset |

## Ishga tushirish

```bash
npm install
npm run dev
```

Lokal kompyuterda sozlash shart emas: baza `.data/pg` ichida o'zi yaratiladi.

## Internetga joylash (Vercel)

1. vercel.com/new orqali GitHub repozitoriyasini import qiling.
2. **Storage → Neon (Postgres)** ni ulang: `DATABASE_URL` avtomatik qo'shiladi, jadvallar o'zi yaratiladi.
   Busiz akkauntlar va obunalar saqlanib qolmaydi.
3. Qo'lyozma o'qish va AI izoh uchun **Settings → Environment Variables** ga `GEMINI_API_KEY` qo'shing.

## She'r qo'shish

She'rlar `src/content/corpus/index.json` faylida. Yangi tildagi fayllarni qo'shish:

```bash
npm run corpus:import -- <papka>
```

Papkada `<til-kodi>.json` fayllari bo'ladi. Import vafot etganiga 70 yil to'lmagan mualliflarni (1956-yil va undan keyin vafot etganlarni), manbasiz she'rlarni va takroriy yozuvlarni rad etadi.

## Texnik ma'lumot

- Next.js 16, React 19, Tailwind CSS 4
- Baza: Neon Postgres, lokalda PGlite (bir xil SQL). Sessiyalar httpOnly cookie, parollar scrypt bilan
- Aruz skaneri: `src/lib/aruz/`. Testlar: `npm test`
- AI: Google Gemini, faqat qo'shimcha xizmatlarda
