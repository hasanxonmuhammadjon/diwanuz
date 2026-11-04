import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { Flag } from "@/components/flag";
import { allCountries } from "@/lib/corpus";

export const metadata: Metadata = { title: "Turkiy davlatlar" };

function Grid({ items }: { items: ReturnType<typeof allCountries> }) {
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => (
        <li key={c.slug}>
          <Link href={`/davlat/${c.slug}`} className="card flex h-full items-start gap-4 p-5 hover:border-sand-2">
            <span className="mt-1.5"><Flag slug={c.slug} height={24} /></span>
            <span className="min-w-0">
              <span className="block font-serif text-xl font-bold text-navy">{c.name}</span>
              <span className="block text-sm text-ink-3">{c.native}</span>
              <span className="mt-2 block text-xs text-gold">
                {c.poems > 0 ? `${c.poets} shoir · ${c.poems} she'r` : "To'plam tayyorlanmoqda"}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  const all = allCountries();
  return (
    <>
      <PageBanner title="Turkiy davlatlar va hududlar" subtitle="O'z yurtingiz adabiyotini tanlang" crumbs={[{ href: "/shoirlar", label: "Shoirlar" }, { label: "Davlatlar" }]} />
      <div className="mx-auto max-w-[1180px] space-y-10 px-4 py-8">
        <section>
          <h2 className="section-title">Turkiy davlatlar</h2>
          <Grid items={all.filter((c) => c.kind === "davlat")} />
        </section>
        <section>
          <h2 className="section-title">Turkiy xalqlar yashaydigan hududlar</h2>
          <Grid items={all.filter((c) => c.kind === "hudud")} />
        </section>
      </div>
    </>
  );
}
