import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { activeEras } from "@/lib/corpus";

export const metadata: Metadata = { title: "Davrlar bo'yicha shoirlar" };

export default function Page() {
  return (
    <>
      <PageBanner title="Adabiy davrlar" crumbs={[{ href: "/shoirlar", label: "Shoirlar" }, { label: "Davrlar" }]} />
      <ul className="mx-auto grid max-w-[1180px] gap-3 px-4 py-8 sm:grid-cols-2 lg:grid-cols-3">
        {activeEras().map((e) => (
          <li key={e.slug}>
            <Link href={`/davr/${e.slug}`} className="card block p-5 hover:border-sand-2">
              <span className="block font-serif text-xl font-bold text-navy">{e.name}</span>
              <span className="block text-sm text-ink-3">{e.span}</span>
              <span className="mt-2 block text-xs text-gold">{e.poets} shoir</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
