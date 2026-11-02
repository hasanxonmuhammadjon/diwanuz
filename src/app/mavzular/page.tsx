import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { activeTopics } from "@/lib/corpus";

export const metadata: Metadata = { title: "Mavzular" };

export default function Page() {
  return (
    <>
      <PageBanner title="Mavzu bo'yicha she'rlar" crumbs={[{ href: "/sherlar", label: "She'rlar" }, { label: "Mavzular" }]} />
      <ul className="mx-auto grid max-w-[1180px] grid-cols-2 gap-3 px-4 py-8 md:grid-cols-4">
        {activeTopics().map((t) => (
          <li key={t.slug}>
            <Link href={`/mavzu/${t.slug}`} className="card block p-5 text-center hover:border-sand-2">
              <span className="block font-serif text-lg font-bold text-navy">{t.name}</span>
              <span className="text-xs text-ink-3">{t.poems} she'r</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
