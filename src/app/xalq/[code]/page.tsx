import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { PoetGrid } from "@/components/lists/poet-grid";
import { PoemBrowser } from "@/components/lists/poem-browser";
import { activeLanguages, filterPoems, poemRow, POETS, poetCard } from "@/lib/corpus";
import { getLanguage } from "@/content/taxonomy";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return activeLanguages().map((l) => ({ code: l.code }));
}

export async function generateMetadata({ params }: PageProps<"/xalq/[code]">): Promise<Metadata> {
  const l = getLanguage((await params).code);
  return l ? { title: `${l.name} she'riyati` } : {};
}

export default async function Page({ params }: PageProps<"/xalq/[code]">) {
  const { code } = await params;
  const lang = getLanguage(code);
  const poets = POETS.filter((p) => p.language === code);
  if (!lang || poets.length === 0) notFound();
  const poems = filterPoems({ language: code });
  return (
    <>
      <PageBanner title={`${lang.name} she'riyati`} subtitle={`${lang.native} · ${lang.branch} guruhi · ${poets.length} shoir, ${poems.length} she'r`} crumbs={[{ href: "/shoirlar/xalqlar", label: "Xalqlar" }, { label: lang.name }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-8"><PoetGrid poets={poets.map(poetCard)} searchable={poets.length > 9} /></section>
      <section className="mx-auto max-w-[1180px] px-4">
        <PoemBrowser initial={poems.slice(0, 20).map(poemRow)} total={poems.length} initialHasMore={poems.length > 20} filter={{ til: code }} />
      </section>
    </>
  );
}
