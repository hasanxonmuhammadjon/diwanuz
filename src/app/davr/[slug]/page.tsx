import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { PoetGrid } from "@/components/lists/poet-grid";
import { PoemBrowser } from "@/components/lists/poem-browser";
import { activeEras, filterPoems, poemRow, POETS, poetCard } from "@/lib/corpus";
import { getEra } from "@/content/taxonomy";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return activeEras().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/davr/[slug]">): Promise<Metadata> {
  const e = getEra((await params).slug);
  return e ? { title: e.name } : {};
}

export default async function Page({ params }: PageProps<"/davr/[slug]">) {
  const { slug } = await params;
  const era = getEra(slug);
  if (!era) notFound();
  const poets = POETS.filter((p) => p.era === slug);
  const poems = filterPoems({ era: slug });
  return (
    <>
      <PageBanner title={era.name} subtitle={`${era.span} · ${poets.length} shoir`} crumbs={[{ href: "/shoirlar/davrlar", label: "Davrlar" }, { label: era.name }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-8"><PoetGrid poets={poets.map(poetCard)} searchable={poets.length > 9} /></section>
      <section className="mx-auto max-w-[1180px] px-4">
        <PoemBrowser initial={poems.slice(0, 20).map(poemRow)} total={poems.length} initialHasMore={poems.length > 20} filter={{ davr: slug }} />
      </section>
    </>
  );
}
