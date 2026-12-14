# «qushimcha_manbalar» papkasi bo'yicha hisobot

Papkada 7 ta PDF maqola va 3 ta havola bor edi. Hammasi o'qib chiqildi; muhim raqamlar maqola matnidan qayta tekshirildi.

## 1. Papkada nima bor

| Fayl nomi | Aslida nima | Asosiy raqamlar | Bizga foydasi |
|---|---|---|---|
| Transkribus va HTR ishlash prinsipi. 2019 | Muehlberger va boshq., «Transforming scholarship in the archives through HTR: Transkribus as a case study», *Journal of Documentation* 75(5), 954–976, 2019 | Bitta xat uchun ~75 sahifa (15 000 so'z) yetadi, ko'p kotibli qo'lyozmaga ko'proq kerak. Xato (CER) 10% dan oshsa, tuzatish qo'lda yozishdan sekin. HTR G'arb yozuvlarida kuchli | 2 400 sahifa va «90% aniqlik» maqsadining asosi |
| Transkribus va HTR ishlash prinsipi. Archival Science. 2022 | Nockels, Gooding, Ames, Terras, Transkribus bo'yicha 381 ta ishning tizimli sharhi, *Archival Science* 22, 367–392, 2022 | Transkribus 2020-yildan pullik (kredit), serveri Insbrukda (Avstriya); modellar G'arb tillarida kuchliroq; o'zbek, chig'atoy qo'lyozmalari yo'q | Analoglardan farq: mahalliy server va ochiq dataset kerakligi |
| Read loyihasi | F. Burke, «Machine learning and big data are unlocking Europe's archives», *Horizon* (Yevropa Ittifoqi), 10.12.2020 | 45 000+ foydalanuvchi, 7 700+ model; Finlyandiya arxivi ~800 000 hujjatni ochdi; birinchi 500 sahifa bepul, keyin 120 sahifa uchun 18 yevro | Yevropa bunday tizimni davlat granti bilan qurgan; narx bo'yicha taqqoslash |
| arab yozuvli 59 ta qo'lyozma. Fors va usmonli turkchada | Smith, Murel, Allen, Miller, «Automatic Collation for Diversifying Corpora…», CHR 2023, CEUR 3558, 206–221 | Bosma matn qo'lyozmaga avtomatik moslangan, AI qo'lda yozilgan satrsiz 60,5% → 80,1% aniqlikka chiqqan (6 842 qo'lda yozilgan satrli modeldan ham yaxshi). Kod va modellar ochiq (Apache-2.0) | **Eng muhim topilma:** Navoiy matni bizda bor, bu usul bilan dataset arzonlashadi |
| O'zbek tilida korpuslar yo'qligi | Sharipov, Mattiev, Sobirov, Baltayev, o'zbek tilining teglangan korpusi, ALTNLP 2022 (CEUR) | O'zbek tili kam resursli; ochiq teglangan korpus yo'q edi; 1 200 gap, 10 000 so'z qo'lda teglangan | Ekspert tasdiqlaydigan veb-belgilash bizning ish tartibimizga o'xshaydi |
| 318-323 | M. I. Yodgorov, «Raqamlashtirish davrida filologiyaning dolzarb muammolari», DOI 10.5281/zenodo.18035763 | Milliy korpus AI ni o'zbek tiliga o'rgatish uchun «hayotiy zarur»; filologning yangi roli — AI ni o'qituvchi va sifatini tekshiruvchi ekspert | Dolzarblik; «talaba tuzatadi, ustoz tasdiqlaydi» g'oyasiga tayanch |
| SIning adabiyotshunoslikka ta'siri | M. A. Rodda, «Reconsidering the computer's role in literary studies through Levison 1964», *BICS* 67, 3–8, 2024 | Yunon va lotin adabiyoti uchun ochiq kutubxonalar (Perseus) va AI loyihalari (PYTHIA, Logion) bor; pullik to'siqsiz nashrlar talabalarga katta imkon beradi | Turkiy mumtoz she'riyat uchun shunday ochiq infratuzilma yo'q, biz yaratamiz |
| Havola: president.uz/uz/lists/view/8582 | Prezident raisligidagi yig'ilish haqida xabar, 21.10.2025 | «O'zbek tili korpusi»ni yaratish zarur; 16 ta superkompyuter uchun 50 mln dollar | Dolzarblik (davlat siyosati) |
| Havola: Hugging Face, Digitaluz/uzbek-language-corpus | Raqamli texnologiyalar vazirligining o'zbek tili korpusi, 1.4-versiya, 2026 | 5,6 mln hujjat, 6,06 mlrd so'z; faqat lotin va kirill; eski yozuv, mumtoz she'riyat alohida yo'q | Bizning o'rnimiz: eski yozuvdagi mumtoz matnlar |
| Havola: Transkribus OttomanTurkish_generic | Usmonli turkcha modeli, Freyburg universiteti, 2023 | 789 sahifa, 201 096 so'z; xato 11,6% | Arab yozuvidagi turkiy model mumkinligi; chig'atoy uchun model yo'q |

Bitta tuzatish: «arab yozuvli 59 ta qo'lyozma. Fors va usmonli turkchada» faylining nomi aniq emas. Sinovdagi 59 ta qo'lyozmaning 41 tasi arabcha, 8 tasi usmonli turkcha, 4 tasi forscha, 6 tasi aralash. Chig'atoy umuman yo'q.

## 2. Loyihada qayerga ishlatildi

**Sayt** (kompyuterda tayyor, hali GitHub'ga yuklanmagan):
- Yangi sahifa **/loyihalar/ilmiy-asos** «Ilmiy asos». 10 ta manbaning har biri uchun «nima deydi» va «bizga nima beradi» yozilgan, havolalari bilan. «Loyihalar» sahifasidan havola qo'yildi.
- **/dataset** sahifasidagi da'vo aniqlashtirildi: «Usmonli turkcha uchun Transkribus'da model bor (789 sahifa, xatosi 11,6%), lekin chig'atoy uchun ochiq model ham, dataset ham hali yo'q.»

**Taqdimot** (`Turkiy-Devon-respublika-bosqichi.pptx` va `.pdf`):
- 5-slayddagi «Bunday ochiq AI hali yo'q» o'rniga «Chig'atoy uchun ochiq AI hali yo'q» yozildi. Usmonli turkcha model borligi sababli eski jumla bahsli edi.
- Yangi zaxira **14-slayd «Xorij tajribasi nima deydi»**. Unda manbali 6 ta raqam bor: 75 sahifa, 10%, 11,6%, 60 → 80%, 2020, 6 mlrd so'z.

**Nutq matni** (`respublika-bosqichi-matni.md`): komissiya so'rashi mumkin bo'lgan 5 ta yangi savol va manbali javob qo'shildi.
- O'zbek korpusi allaqachon bor-ku?
- Nega 2 400 sahifa?
- Nega 90%?
- Datasetni arzonroq yig'ish mumkinmi?
- Bunday AI haqiqatan yo'qmi? (javobi aniqlashtirildi)

**`.gitignore`**: `qushimcha_manbalar/` papkasi GitHub'ga tushmaydi, chunki maqolalarning mualliflik huquqi nashriyotlarda. Saytda faqat iqtibos va havola beriladi.

**Video** o'zgartirilmadi: undagi gaplar («Transkribus pullik, ma'lumot chet elga ketadi», «chig'atoy uchun AI yo'q» ma'nosi) manbalarga zid emas.

## 3. Ehtiyot bo'lish kerak bo'lgan joylar

1. **«O'zbek tilida korpus yo'q» deb endi aytmang.** 2026-yilda davlat 6 mlrd so'zlik korpus chiqargan. To'g'ri gap: «eski yozuvdagi mumtoz matnlar korpusi yo'q».
2. **«Arab yozuvi uchun AI yo'q» deb aytmang.** Usmonli turkcha va umumiy arab yozuvi uchun modellar bor. To'g'ri gap: «chig'atoy uchun ochiq model va dataset yo'q, biz mavjud ochiq modeldan boshlaymiz».
3. **90% aniqlik — o'rgatilgan xatlar uchun maqsad.** Avval ko'rmagan xattotning qo'lyozmasida xato ~20% gacha bo'lishi mumkin (2023-yilgi tadqiqotda eng yaxshi natija 80% aniqlik). Savol bo'lsa shunday javob bering.
4. **Transkribus haqida:** u 2018-yilda bepul edi, 2020-yildan pullik. Yuklangan rasmlar sir saqlanadi, lekin Avstriyadagi serverda ishlanadi. «Ma'lumot oshkor bo'ladi» demang, «chet eldagi serverda ishlanadi» deng.
5. 2022-yilgi sharhning mualliflaridan biri (M. Terras) Transkribus boshqaruvida ishlaydi, sharhdagi ma'lumotlar 2020-yil oktabrgacha. Iqtibos qilganda «2020-yil holatiga ko'ra» deng.

## 4. Keyingi takliflar

1. **Navoiy qo'lyozmalarida avtomatik moslashni sinab ko'rish (2023-yilgi usul).** Princeton, Metropolitan va Berlin skanlari olinadi. Ochiq arab yozuvi modeli (OpenITI/ACDC, Apache-2.0) ular ustida ishga tushiriladi. Natija bizning eski yozuvdagi Navoiy matniga moslanadi va o'quv satrlari avtomatik yig'iladi. Buning uchun GPU kerak. Pilot qilinsa, 2 400 sahifaning qancha qismi qo'lda yozilmasligi o'lchanadi. Bu hozircha taxmin emas, o'lchanishi kerak.
2. **Nusxalar farqi vositasi.** Xuddi shu moslash Navoiy qo'lyozmalari bosma nashrdan qayerda farq qilishini ko'rsatadi. Saytda «matn variantlari» bo'limi bo'lishi mumkin.
3. **Talabnoma** (agar hali tahrir qilish mumkin bo'lsa): 4.8 «analoglar» bo'limiga Muehlberger (2019), Nockels (2022) va Smith (2023) iqtiboslarini qo'shish.
4. **Davlat korpusi bilan hamkorlik.** Turkiy Devon'ning eski yozuvdagi matnini Raqamli texnologiyalar vazirligi korpusiga qo'shimcha sifatida taklif qilish. Bu B2B va davlat bilan ishlash uchun yaxshi dalil.
