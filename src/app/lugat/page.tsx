import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { LexiconBrowser } from "@/components/lists/lexicon-browser";
import { lexicon } from "@/lib/lexicon";
import { navoiyWordCount } from "@/lib/navoiy-lugat";

export const metadata: Metadata = { title: "She'riy lug'at" };

export default function Page() {
  return (
    <>
      <PageBanner title="She'riy lug'at" subtitle="She'rlardagi so'zlarning ma'nosi va jonli namunalari" crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Lug'at" }]} />
      <section className="mx-auto max-w-[1180px] px-4 pt-6">
        <Link href="/lugat/navoiy" className="card flex flex-wrap items-baseline justify-between gap-2 p-5 hover:border-sand-2">
          <span>
            <span className="block font-serif text-xl text-navy">Navoiy lug'ati</span>
            <span className="text-sm text-ink-2">Navoiy asarlaridagi {navoiyWordCount().toLocaleString("ru-RU")} so'z, eski yozuvdagi shakli bilan</span>
          </span>
          <span className="text-sm text-gold">Harflar bo'yicha →</span>
        </Link>
      </section>
      <section className="mx-auto max-w-[1180px] px-4 py-6"><LexiconBrowser entries={lexicon()} /></section>
    </>
  );
}
