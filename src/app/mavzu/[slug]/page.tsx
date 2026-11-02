import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { PoemBrowser } from "@/components/lists/poem-browser";
import { activeTopics, filterPoems, poemRow } from "@/lib/corpus";
import { getTopic } from "@/content/taxonomy";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return activeTopics().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/mavzu/[slug]">): Promise<Metadata> {
  const t = getTopic((await params).slug);
  return t ? { title: `${t.name} haqida she'rlar` } : {};
}

export default async function Page({ params }: PageProps<"/mavzu/[slug]">) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();
  const poems = filterPoems({ topic: slug });
  return (
    <>
      <PageBanner title={`${topic.name} she'rlari`} subtitle={topic.mood} crumbs={[{ href: "/mavzular", label: "Mavzular" }, { label: topic.name }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-6">
        <PoemBrowser initial={poems.slice(0, 20).map(poemRow)} total={poems.length} initialHasMore={poems.length > 20} filter={{ mavzu: slug }} />
      </section>
    </>
  );
}
