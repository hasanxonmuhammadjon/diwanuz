import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { RhymeBrowser } from "@/components/lists/rhyme-browser";
import { rhymesIndex } from "@/lib/corpus";

export const metadata: Metadata = { title: "Qofiya bo'yicha she'rlar" };

export default function Page() {
  return (
    <>
      <PageBanner title="Qofiya bo'yicha she'rlar" subtitle="Birinchi baytning oxirgi harfi bo'yicha" crumbs={[{ href: "/sherlar", label: "She'rlar" }, { label: "Qofiyalar" }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-6"><RhymeBrowser rhymes={rhymesIndex()} /></section>
    </>
  );
}
