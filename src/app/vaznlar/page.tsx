import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { metersIndex } from "@/lib/corpus";

export const metadata: Metadata = { title: "Vaznlar" };

export default function Page() {
  const meters = metersIndex();
  const groups = [
    { kind: "aruz", title: "Aruz vaznlari", note: "Aruz skaneri she'rning boshlanishini xatosiz o'qigan hollar (hozircha o'zbek matnlari)." },
    { kind: "manba", title: "Manbada ko'rsatilgan vaznlar", note: "" },
    { kind: "bogin", title: "Bo'g'in soni bo'yicha", note: "Barcha misralari bir xil bo'g'inli she'rlar — barmoq vazniga xos belgi; aruzdagi she'rlar ham shu yerga tushishi mumkin." },
  ].filter((g) => meters.some((m) => m.kind === g.kind));
  return (
    <>
      <PageBanner title="Vazn bo'yicha she'rlar" crumbs={[{ href: "/sherlar", label: "She'rlar" }, { label: "Vaznlar" }]} />
      <div className="mx-auto max-w-[1180px] space-y-8 px-4 py-8">
        {groups.map((g) => (
          <section key={g.kind}>
            <h2 className="section-title">{g.title}</h2>
            {g.note && <p className="mt-1 text-sm text-ink-3">{g.note}</p>}
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {meters.filter((m) => m.kind === g.kind).map((m) => (
                <li key={m.slug}>
                  <Link href={`/vazn/${m.slug}`} className="card flex items-center justify-between gap-3 p-4 hover:border-sand-2">
                    <span className="font-serif font-bold text-navy">{m.name}</span>
                    <span className="text-xs text-ink-3 tabular-nums">{m.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
