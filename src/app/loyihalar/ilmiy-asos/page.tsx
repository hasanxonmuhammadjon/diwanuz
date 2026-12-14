import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";

export const metadata: Metadata = {
  title: "Ilmiy asos",
  description: "Turkiy Devon tayangan tadqiqotlar: qoʻlyozmani AI bilan oʻqish (Transkribus tajribasi), oʻzbek tili korpuslari va raqamli filologiya.",
};

type Manba = {
  /** Bibliographic line as the source gives it. */
  nom: string;
  muallif: string;
  nashr: string;
  havola?: string;
  /** What the source says, with its own numbers. */
  deydi: string;
  /** What it gives Turkiy Devon. */
  bizga: string;
};

// Each "deydi" keeps to what the source states; "bizga" is our reading of it.
const BOLIMLAR: { sarlavha: string; izoh: string; manbalar: Manba[] }[] = [
  {
    sarlavha: "Dolzarblik: davlat va til resurslari",
    izoh: "Oʻzbek tili uchun katta korpus endi paydo boʻlmoqda, lekin eski yozuvdagi mumtoz matnlar unda yoʻq.",
    manbalar: [
      {
        nom: "Sunʼiy intellekt texnologiyalarini joriy qilish yangi bosqichga olib chiqiladi",
        muallif: "Oʻzbekiston Respublikasi Prezidentining rasmiy sayti",
        nashr: "21.10.2025, Prezident raisligidagi yigʻilish haqida xabar",
        havola: "https://www.president.uz/uz/lists/view/8582",
        deydi: "«Oʻzbek tili korpusi»ni yaratish zarurligi qayd etilgan; 16 ta superkompyuter sotib olish uchun 50 million dollar ajratilgani aytilgan.",
        bizga: "Eski yozuvdagi mumtoz matnlar korpusi — shu milliy vazifaning tarixiy qismi.",
      },
      {
        nom: "Uzbek Language Corpus, 1.4-versiya",
        muallif: "Oʻzbekiston Respublikasi Raqamli texnologiyalar vazirligi",
        nashr: "Hugging Face, 2026-yil noyabr · ODC-By 1.0",
        havola: "https://huggingface.co/datasets/Digitaluz/uzbek-language-corpus",
        deydi: "5,6 million hujjat, 6,06 milliard soʻz; hujjatlarning 52 foizi lotin, 46 foizi kirill yozuvida. Eski (arab) yozuv va mumtoz sheʼriyat alohida ajratilmagan.",
        bizga: "Zamonaviy til uchun katta korpus bor, eski yozuvdagi mumtoz matn uchun yoʻq. Turkiy Devon shu boʻshliqni toʻldiradi va milliy korpusni toʻldiruvchi qism boʻla oladi.",
      },
      {
        nom: "Raqamlashtirish davrida filologiyaning dolzarb muammolari",
        muallif: "M. I. Yodgorov",
        nashr: "318–323-betlar · DOI 10.5281/zenodo.18035763",
        havola: "https://doi.org/10.5281/zenodo.18035763",
        deydi: "Milliy elektron korpus va lugʻat bazalari «sunʼiy intellekt modellarini mahalliy tilga oʻrgatish uchun ham hayotiy zarur»; filologning yangi roli — AI modellarini oʻqituvchi va matn sifatini nazorat qiluvchi ekspert.",
        bizga: "Model oʻqiydi, talaba tuzatadi, ustoz tasdiqlaydi: loyihadagi ish tartibi aynan shu rolga mos.",
      },
      {
        nom: "Creating a morphological and syntactic tagged corpus for the Uzbek language",
        muallif: "M. Sharipov, J. Mattiev, J. Sobirov, R. Baltayev",
        nashr: "ALTNLP 2022, CEUR Workshop Proceedings · CC BY 4.0",
        deydi: "Oʻzbek tili kam resursli til, ochiq teglangan korpus yoʻq edi. Birinchi bosqichda 1 200 gap va 10 000 soʻz veb-ilovada qoʻlda belgilangan, har matnni ekspert tasdiqlaydi.",
        bizga: "Ekspert tasdiqlaydigan veb-belgilash — bizning dataset ham shunday yigʻiladi, faqat tarixiy qoʻlyozmalar uchun.",
      },
    ],
  },
  {
    sarlavha: "Qoʻlyozmani AI bilan oʻqish (HTR)",
    izoh: "Yevropada bu texnologiya ishlab turibdi; xorijiy tajriba bizning reja va raqamlarimizni asoslaydi.",
    manbalar: [
      {
        nom: "Transforming scholarship in the archives through handwritten text recognition: Transkribus as a case study",
        muallif: "G. Muehlberger, L. Seaward, M. Terras va boshq.",
        nashr: "Journal of Documentation, 75(5), 954–976, 2019 · CC BY 4.0",
        havola: "https://doi.org/10.1108/JD-07-2018-0114",
        deydi: "Bitta xat uchun taxminan 75 sahifa (15 000 soʻz) yetadi, koʻp kotibli toʻplamlarga koʻproq kerak. Belgilar xatosi (CER) 10 foizdan oshsa, natijani tuzatish qoʻlda yozishdan koʻp vaqt oladi. HTR hozircha Gʻarb yozuvlarida kuchli.",
        bizga: "2 400 sahifalik dataset va «xato 10 foizdan past» maqsadi shu tajribaga tayanadi.",
      },
      {
        nom: "Understanding the application of handwritten text recognition technology in heritage contexts: a systematic review of Transkribus in published research",
        muallif: "J. Nockels, P. Gooding, S. Ames, M. Terras",
        nashr: "Archival Science, 22, 367–392, 2022 · CC BY 4.0",
        havola: "https://doi.org/10.1007/s10502-022-09397-0",
        deydi: "2015–2020-yillardagi 381 ta ish tahlil qilingan. Transkribus 2020-yildan pullik (kredit) xizmat, infratuzilmasi Insbrukda (Avstriya); modellar Gʻarb tillarida kuchliroq.",
        bizga: "Oʻzbek va chigʻatoy qoʻlyozmalari bu tadqiqotlarda uchramaydi: mahalliy server va ochiq dataset zarurligi shundan.",
      },
      {
        nom: "Machine learning and big data are unlocking Europe’s archives",
        muallif: "F. Burke",
        nashr: "Horizon — Yevropa Ittifoqi tadqiqot jurnali, 10.12.2020",
        deydi: "Yevropa Ittifoqi moliyalagan READ loyihasi Transkribusni yaratdi: 45 000 dan ortiq foydalanuvchi, 7 700 dan ortiq model. Finlyandiya milliy arxivi 800 000 ga yaqin hujjatni ochdi. Birinchi 500 sahifa bepul, keyin masalan 120 sahifa uchun 18 yevro.",
        bizga: "Yevropa oʻz arxivlari uchun bunday infratuzilmani grant bilan qurdi; Turkiy Devon — Oʻzbekiston qoʻlyozmalari uchun shunday infratuzilma.",
      },
      {
        nom: "Automatic Collation for Diversifying Corpora: Commonly Copied Texts as Distant Supervision for Handwritten Text Recognition",
        muallif: "D. A. Smith, J. Murel, J. P. Allen, M. T. Miller",
        nashr: "CHR 2023, CEUR Workshop Proceedings 3558, 206–221 · CC BY 4.0",
        havola: "https://ceur-ws.org/Vol-3558/paper1708.pdf",
        deydi: "Koʻp koʻchirilgan asarlar (Hofiz devoni, Saʼdiy «Guliston» va boshqalar) qoʻlyozmalari ularning bosma matniga avtomatik moslangan va model qoʻlda yozilgan birorta oʻquv satrisiz oʻqitilgan. 17 kutubxonaning arab, fors va usmonli turkcha qoʻlyozmalarida belgilar aniqligi 60,5 foizdan 80,1 foizga koʻtarilgan — 6 842 qoʻlda yozilgan satr bilan oʻqitilgan modeldan ham yuqori. Kod va modellar ochiq (Apache-2.0).",
        bizga: "Navoiy asarlarining eski yozuvdagi toʻliq matni bizda bor. Shu usul bilan Navoiy qoʻlyozmalari rasmlaridan oʻquv satrlarini avtomatik olish mumkin: datasetning bir qismi arzonlashadi, model esa ochiq bazaviy modeldan boshlanadi.",
      },
      {
        nom: "OttomanTurkish_generic modeli",
        muallif: "M. Matić-Chalkitis, MultiHTR loyihasi, Freyburg universiteti",
        nashr: "Transkribus, 12.11.2023",
        havola: "https://www.transkribus.org/models/ottoman-turkish-generic",
        deydi: "Usmonli turkcha (arab-fors yozuvi) uchun model: 789 sahifa, 201 096 soʻzda oʻqitilgan, belgilar xatosi 11,6 foiz.",
        bizga: "Arab yozuvidagi turkiy qoʻlyozma uchun model qurish mumkin. Lekin chigʻatoy uchun model yoʻq, bu model ham ochiq emas. 2 400 sahifa bilan 10 foizdan past xato maqsadi real.",
      },
    ],
  },
  {
    sarlavha: "Raqamli gumanitar fanlar",
    izoh: "Boshqa mumtoz adabiyotlar uchun ochiq raqamli kutubxonalar allaqachon bor.",
    manbalar: [
      {
        nom: "Reconsidering the computer’s role in literary studies through Levison 1964",
        muallif: "M. A. Rodda",
        nashr: "Bulletin of the Institute of Classical Studies, 67, 3–8, 2024 · ochiq kirish",
        havola: "https://doi.org/10.1093/bics/qbae013",
        deydi: "Yunon va lotin mumtoz matnlari uchun ochiq kutubxonalar (Perseus) va AI loyihalari (PYTHIA, Logion) bor; pullik toʻsiqsiz raqamli nashrlar talabalarga mumtoz matnlar bilan yuqori ilmiy darajada ishlash imkonini beradi.",
        bizga: "Yunon-lotin adabiyoti uchun shunday ochiq infratuzilma bor; turkiy mumtoz sheʼriyat uchun uni Turkiy Devon yaratadi.",
      },
    ],
  },
];

export default function Page() {
  const jami = BOLIMLAR.reduce((n, b) => n + b.manbalar.length, 0);
  return (
    <>
      <PageBanner
        title="Ilmiy asos"
        subtitle={`Loyiha tayangan ${jami} ta manba: nima deydi va bizga nima beradi`}
        crumbs={[{ href: "/", label: "Bosh sahifa" }, { href: "/loyihalar", label: "Loyihalar" }, { label: "Ilmiy asos" }]}
      />
      <div className="mx-auto max-w-[1180px] space-y-10 px-4 py-8">
        {BOLIMLAR.map((b) => (
          <section key={b.sarlavha}>
            <h2 className="section-title !text-xl">{b.sarlavha}</h2>
            <p className="mt-1 text-sm text-ink-3">{b.izoh}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {b.manbalar.map((m) => (
                <article key={m.nom} className="card flex flex-col p-5">
                  <h3 className="font-serif text-lg leading-snug text-navy">
                    {m.havola ? (
                      <a href={m.havola} target="_blank" rel="noopener" className="hover:underline">
                        {m.nom}
                      </a>
                    ) : (
                      m.nom
                    )}
                  </h3>
                  <p className="mt-1 text-xs text-ink-3">
                    {m.muallif} · {m.nashr}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-2">{m.deydi}</p>
                  <p className="mt-3 border-t border-rail pt-3 text-sm leading-relaxed text-ink">
                    <span className="font-semibold text-gold">Bizga: </span>
                    {m.bizga}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ))}
        <p className="text-xs text-ink-3">
          Maqolalarning oʻzi mualliflik huquqi egalariniki, shuning uchun bu yerda faqat iqtibos va havola beriladi. Qoʻlyozma datasetimiz haqida:{" "}
          <Link href="/dataset" className="text-gold hover:underline">
            ochiq dataset
          </Link>
          .
        </p>
      </div>
    </>
  );
}
