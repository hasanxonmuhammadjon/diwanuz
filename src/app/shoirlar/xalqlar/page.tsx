import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { activeLanguages } from "@/lib/corpus";

export const metadata: Metadata = { title: "Xalqlar bo'yicha shoirlar" };

export default function Page() {
  const langs = activeLanguages();
  const branches = [...new Set(langs.map((l) => l.branch))];
  return (
    <>
      <PageBanner title="Turkiy xalqlar" subtitle="Tillar guruhi bo'yicha" crumbs={[{ href: "/shoirlar", label: "Shoirlar" }, { label: "Xalqlar" }]} />
      <div className="mx-auto max-w-[1180px] space-y-8 px-4 py-8">
        {branches.map((b) => (
          <section key={b}>
            <h2 className="section-title">{b} guruhi</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {langs.filter((l) => l.branch === b).map((l) => (
                <li key={l.code}>
                  <Link href={`/xalq/${l.code}`} className="card block p-5 hover:border-sand-2">
                    <span className="block font-serif text-xl font-bold text-navy">{l.name}</span>
                    <span className="block text-sm text-ink-3" dir={l.rtl ? "rtl" : undefined}>{l.native}</span>
                    <span className="mt-2 block text-xs text-gold">{l.poets} shoir · {l.poems} she'r</span>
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
