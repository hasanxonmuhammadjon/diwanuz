import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { QuotesBrowser } from "@/components/lists/quotes-browser";
import { activeTopics } from "@/lib/corpus";

export const metadata: Metadata = { title: "Iqtiboslar" };

export default function Page() {
  return (
    <>
      <PageBanner title="Iqtiboslar" subtitle="She'rlardan tanlangan baytlar; har kuni yangicha tartibda" crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Iqtiboslar" }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-6"><QuotesBrowser topics={activeTopics().map((t) => ({ slug: t.slug, name: t.name }))} /></section>
    </>
  );
}
