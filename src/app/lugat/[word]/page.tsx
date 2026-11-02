import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { GLOSSARY } from "@/content/glossary";
import { lexiconEntry } from "@/lib/lexicon";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return Object.keys(GLOSSARY).map((word) => ({ word }));
}

export const metadata: Metadata = { title: "She'riy lug'at" };

export default async function Page({ params }: PageProps<"/lugat/[word]">) {
  const entry = lexiconEntry(decodeURIComponent((await params).word));
  if (!entry) notFound();
  return (
    <>
      <PageBanner title={entry.word} subtitle={entry.meaning} crumbs={[{ href: "/lugat", label: "Lug'at" }, { label: entry.word }]} />
      <section className="mx-auto max-w-3xl px-4 py-8">
        <h2 className="section-title !text-xl">She'rlarda</h2>
        {entry.attestations.length === 0 ? (
          <p className="mt-4 text-ink-3">Hozircha to'plamda uchramadi.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {entry.attestations.slice(0, 40).map((a, i) => (
              <li key={i} className="card p-4">
                <p className="verse text-lg">{a.line}</p>
                <p className="mt-1 text-xs text-ink-3">
                  {a.poetName} · <Link href={`/sher/${a.poemSlug}`} className="text-gold hover:underline">{a.poemTitle}</Link>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
