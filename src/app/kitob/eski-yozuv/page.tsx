import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import review from "@/content/corpus/navoiy-eski-review.json";
import stats from "@/content/corpus/navoiy-eski-stats.json";
import meta from "@/content/corpus/navoiy-spellings-meta.json";
import { BOOKS } from "@/lib/navoiy-asarlar";

export const metadata: Metadata = {
  title: "Eski yozuv qanday tiklandi",
  description: "Navoiy asarlarining eski oʻzbek yozuvidagi matni: har bir soʻz qaysi lugʻatdan olingani va tekshiruv kutayotgan soʻzlar.",
};

// Where a word's spelling came from, in the order the converter tries them: greens rest on a dictionary
// or the original, gold is an AI suggestion, red a guess.
const SOURCES = [
  { k: "o", label: "Asl matn", note: "Foniy devonining forscha asli (Ganjoor)", color: "var(--navy)" },
  { k: "d", label: "Lugʻatdan", note: "Soʻz lugʻatda butunligicha bor", color: "var(--ok)" },
  { k: "g", label: "Lugʻat oʻzagi + grammatika", note: "Oʻzak lugʻatdan, qoʻshimcha eski imlo qoidasi bilan", color: "color-mix(in srgb, var(--ok) 50%, var(--paper))" },
  { k: "a", label: "AI taklifi", note: "Lugʻatlarda yoʻq; mutaxassis tekshiruvi kutilmoqda", color: "var(--gold)" },
  { k: "r", label: "Taxmin", note: "Lugʻatlarda yoʻq; tovush qoidasi bilan yozilgan", color: "var(--warn)" },
];

const n = (x: number) => x.toLocaleString("ru-RU");

function Bar({ counts }: { counts: Record<string, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return (
    <div className="flex h-3 w-full overflow-hidden rounded-full bg-cream-3" role="img" aria-label={SOURCES.map((s) => `${s.label} ${Math.round((100 * (counts[s.k] ?? 0)) / total)}%`).join(", ")}>
      {SOURCES.map((s) => (counts[s.k] ? <span key={s.k} style={{ width: `${(100 * counts[s.k]) / total}%`, background: s.color }} /> : null))}
    </div>
  );
}

export default function Page() {
  const all = stats.all as Record<string, number>;
  const total = Object.values(all).reduce((a, b) => a + b, 0);
  const pct = (k: string) => Math.round((100 * (all[k] ?? 0)) / total);
  const books = stats.books as Record<string, Record<string, number>>;
  const dictionaries = [
    { name: "P. Shamsiyev, S. Ibrohimov. «Navoiy asarlari lugʻati» (1972)", entries: meta.entries.s, pages: meta.pages.s },
    { name: "E. Fozilov. «Navoiy asarlari lugʻati»", entries: meta.entries.f, pages: meta.pages.f },
    { name: "B. Hasanov. «Navoiy asarlari uchun qisqacha lugʻat» (1993)", entries: meta.entries.h },
    { name: "Foniy devonining forscha asli (Ganjoor) va Vikilugʻat", entries: meta.entries.g },
  ];
  return (
    <>
      <PageBanner
        title="Eski yozuv qanday tiklandi"
        subtitle={`${n(total)} soʻz · ${pct("o") + pct("d") + pct("g")}% lugʻat va asl matn asosida`}
        crumbs={[{ href: "/kitob", label: "Navoiy kutubxonasi" }, { label: "Eski yozuv" }]}
      />
      <div className="mx-auto max-w-[1180px] space-y-10 px-4 py-8">
        <section className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-3 text-[0.95rem] leading-relaxed text-ink-2">
            <p>
              Navoiy asarlari bugun kirill yozuvidagi nashrdan oʻqiladi. Eski oʻzbek yozuvidagi matnni tiklashda har bir soʻz avval lugʻatlardan
              izlandi: Navoiy tiliga oid uchta bosma lugʻat skanerdan oʻqildi, har bir soʻzning kirill va eski yozuvdagi undoshlari bir-biri bilan
              solishtirildi. Soʻz lugʻatda butunligicha boʻlmasa, uning oʻzagi lugʻatdan olindi va qoʻshimchalari eski imlo qoidasi bilan yozildi.
            </p>
            <p>
              Matn bir marta yozib olinib saqlandi: kitob oʻqilayotganda hech narsa «uchib» hisoblanmaydi. Har bir soʻz qayerdan olingani
              belgilangan, kitob oʻqish oynasida «Taxminlarni koʻrsatish» tugmasi lugʻatda yoʻq soʻzlarni ajratib koʻrsatadi. Bu soʻzlar
              mutaxassis tekshiruvi uchun alohida roʻyxatga chiqarilgan; tuzatilgan har bir soʻz butun 20 jildda birdaniga toʻgʻrilanadi.
            </p>
          </div>
          <div className="card p-5">
            <h2 className="font-serif text-lg text-navy">Manbalar</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {dictionaries.map((d) => (
                <li key={d.name} className="flex items-baseline justify-between gap-3">
                  <span className="text-ink-2">{d.name}</span>
                  <span className="shrink-0 tabular-nums text-navy">{n(d.entries)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-rail pt-3 text-xs text-ink-3">Jami {n(meta.words)} xil soʻzning eski yozuvdagi shakli.</p>
          </div>
        </section>

        <section>
          <h2 className="section-title !text-xl">Soʻzlar qayerdan olindi</h2>
          <div className="mt-4">
            <Bar counts={all} />
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {SOURCES.map((s) => (
                <li key={s.k} className="flex items-center gap-2" title={s.note}>
                  <span className="h-3 w-3 rounded-sm" style={{ background: s.color }} />
                  <span className="text-ink-2">{s.label}</span>
                  <span className="tabular-nums text-navy">{pct(s.k)}%</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 grid gap-x-8 gap-y-3 md:grid-cols-2">
            {BOOKS.map((b) => (
              <Link key={b.slug} href={`/kitob/${b.slug}`} className="group grid grid-cols-[10rem_1fr] items-center gap-3 text-sm">
                <span className="truncate text-ink-2 group-hover:text-navy">{b.v}. {b.title}</span>
                <Bar counts={books[b.slug] ?? {}} />
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="section-title !text-xl">Tekshiruv kutayotgan soʻzlar</h2>
            <a href="/navoiy-eski/tekshiruv.csv" download className="text-sm text-gold hover:underline">Toʻliq roʻyxat (CSV)</a>
          </div>
          <p className="mt-1 text-sm text-ink-3">Eng koʻp uchraydiganlari. Har biri tuzatilsa, matnning shuncha joyi birdaniga toʻgʻrilanadi.</p>
          <div className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
            {(review as [string, string, string, number][]).slice(0, 120).map(([word, tag, spelt, count]) => (
              <div key={word} className="flex items-baseline justify-between gap-2 border-b border-rail py-1.5 text-sm">
                <span className="text-ink-2">{word}</span>
                <span className="flex items-baseline gap-2">
                  <span dir="rtl" className="nastaliq text-lg leading-none" style={{ color: tag === "a" ? "var(--gold)" : "var(--warn)" }}>{spelt}</span>
                  <span className="w-12 text-right text-xs tabular-nums text-ink-3">{n(count)}</span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
