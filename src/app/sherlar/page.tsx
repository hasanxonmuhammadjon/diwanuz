import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { PoemFilters } from "@/components/lists/poem-filters";
import { activeLanguages, GENRES, POEMS, poemRow } from "@/lib/corpus";

export const metadata: Metadata = { title: "Barcha she'rlar" };

export default function PoemsPage() {
  return (
    <>
      <PageBanner title="Barcha she'rlar" subtitle={`${POEMS.length} ta she'r`} crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "She'rlar" }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-6">
        <PoemFilters
          languages={activeLanguages().map((l) => ({ code: l.code, name: l.name }))}
          genres={GENRES}
          initial={POEMS.slice(0, 20).map(poemRow)}
          total={POEMS.length}
        />
      </section>
    </>
  );
}
