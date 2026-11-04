import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { BOOK_GROUPS, BOOKS, totalBookPages } from "@/lib/navoiy-asarlar";

export const metadata: Metadata = {
  title: "Navoiy kutubxonasi",
  description: "Alisher Navoiyning 20 jildlik «Mukammal asarlar toʻplami» — kitob shaklida, bet-bet oʻqish uchun.",
};

export default function Page() {
  const pages = totalBookPages().toLocaleString("ru-RU");
  return (
    <>
      <PageBanner
        title="Navoiy kutubxonasi"
        subtitle={`Alisher Navoiy · Mukammal asarlar toʻplami · 20 jild · ${pages} bet`}
        crumbs={[{ href: "/", label: "Bosh sahifa" }, { href: "/shoir/alisher-navoiy", label: "Alisher Navoiy" }, { label: "Kitoblar" }]}
      />
      <div className="mx-auto max-w-[1180px] space-y-10 px-4 py-8">
        {BOOK_GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="section-title !text-xl">{g.title}</h2>
            <p className="mt-1 text-sm text-ink-3">{g.note}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.volumes.map((v) => {
                const b = BOOKS.find((x) => x.v === v)!;
                return (
                  <Link key={b.slug} href={`/kitob/${b.slug}`} className="card group flex gap-4 p-5 hover:border-sand-2">
                    <span className="grid h-20 w-14 shrink-0 place-items-center rounded-sm border border-sand bg-cream-3 font-serif text-lg text-gold shadow-sm group-hover:border-gold">
                      {v}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-serif text-lg leading-snug text-navy">{b.title}</span>
                      <span className="mt-0.5 block text-sm text-ink-2">{b.subtitle}</span>
                      <span className="mt-2 block text-xs tabular-nums text-ink-3">
                        {b.pages.length} bet
                        {b.poems.length > 0 && ` · ${b.poems.length} sheʼr`}
                        {b.lang === "fa" && " · forscha"}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
        <section className="max-w-3xl border-t border-rail pt-6 text-sm leading-relaxed text-ink-2">
          <p>
            Matn «Fan» nashriyotining 20 jildlik «Mukammal asarlar toʻplami» (1987–2003) dan olindi. Kitoblarda faqat Navoiyning oʻz matni
            bor: nashrga zamonaviy muharrirlar qoʻshgan soʻzboshi, izoh va sharhlar, koʻrsatkichlar hamda forsiy sheʼrlarning oʻzbekcha
            tarjimalari kiritilmagan.
          </p>
          <p className="mt-2 text-ink-3">
            Oʻzbekcha asarlarni lotin, kirill, 2027-yilgi yangi alifbo va eski oʻzbek yozuvida, forsiy devonni esa fors yozuvidagi aslida
            oʻqish mumkin. Mundarija har doim yonda turadi, betlar tugma yoki klaviatura strelkalari bilan varaqlanadi.
          </p>
          <p className="mt-3">
            <Link href="/kitob/eski-yozuv" className="text-gold hover:underline">Eski yozuvdagi matn qanday tiklandi →</Link>
          </p>
        </section>
      </div>
    </>
  );
}
