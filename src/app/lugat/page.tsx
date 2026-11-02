import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { LexiconBrowser } from "@/components/lists/lexicon-browser";
import { lexicon } from "@/lib/lexicon";

export const metadata: Metadata = { title: "She'riy lug'at" };

export default function Page() {
  return (
    <>
      <PageBanner title="She'riy lug'at" subtitle="She'rlardagi so'zlarning ma'nosi va jonli namunalari" crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Lug'at" }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-6"><LexiconBrowser entries={lexicon()} /></section>
    </>
  );
}
