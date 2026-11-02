import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { PoemBrowser } from "@/components/lists/poem-browser";
import { metersIndex, poemRow, poemsWithMeter } from "@/lib/corpus";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  const all = metersIndex().map((m) => ({ slug: m.slug }));
  return all.length ? all : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/vazn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = metersIndex().find((x) => x.slug === slug);
  return m ? { title: m.name } : { title: "Vazn" };
}

export default async function Page({ params }: PageProps<"/vazn/[slug]">) {
  const { slug } = await params;
  const meter = metersIndex().find((m) => m.slug === slug);
  if (!meter) notFound();
  const poems = poemsWithMeter(slug);
  return (
    <>
      <PageBanner title={meter.name} subtitle={meter.note} crumbs={[{ href: "/vaznlar", label: "Vaznlar" }, { label: meter.name }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-6">
        <PoemBrowser initial={poems.slice(0, 20).map(poemRow)} total={poems.length} initialHasMore={poems.length > 20} filter={{ vazn: slug }} />
      </section>
    </>
  );
}
