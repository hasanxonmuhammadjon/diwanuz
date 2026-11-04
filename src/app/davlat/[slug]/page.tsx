import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Flag } from "@/components/flag";
import { PageBanner } from "@/components/page-banner";
import { PoetGrid } from "@/components/lists/poet-grid";
import { PoemBrowser } from "@/components/lists/poem-browser";
import { allLines, POEMS, poemRow, POETS, poetCard } from "@/lib/corpus";
import { COUNTRIES, getCountry, getLanguage } from "@/content/taxonomy";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return COUNTRIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/davlat/[slug]">): Promise<Metadata> {
  const c = getCountry((await params).slug);
  return c ? { title: `${c.name} she'riyati` } : {};
}

export default async function Page({ params }: PageProps<"/davlat/[slug]">) {
  const country = getCountry((await params).slug);
  if (!country) notFound();
  const poets = POETS.filter((p) => country.languages.includes(p.language));
  const poems = POEMS.filter((p) => country.languages.includes(p.language) && allLines(p).length > 0);
  return (
    <>
      <PageBanner
        title={`${country.name} she'riyati`}
        lead={<Flag slug={country.slug} height={28} />}
        subtitle={`${country.native} · ${country.languages.map((l) => getLanguage(l)?.name).join(", ")}`}
        crumbs={[{ href: "/davlatlar", label: "Davlatlar" }, { label: country.name }]}
      />
      {poets.length === 0 ? (
        <section className="mx-auto max-w-[1180px] px-4 py-10">
          <div className="card p-10 text-center">
            <p className="font-serif text-xl text-navy">Bu yurt to'plami hali tayyorlanmoqda</p>
            <p className="mt-1 text-sm text-ink-3">Ochiq manbalarda matnlar topilishi bilan shu yerda chiqadi. O'z she'ringiz bo'lsa, jamoada ulashing.</p>
            <Link href="/jamoa" className="btn btn-navy mt-4 text-sm">Jamoaga o'tish</Link>
          </div>
        </section>
      ) : (
        <>
          <section className="mx-auto max-w-[1180px] px-4 py-8"><PoetGrid poets={poets.map(poetCard)} searchable={poets.length > 9} /></section>
          <section className="mx-auto max-w-[1180px] px-4">
            <PoemBrowser
              initial={poems.slice(0, 20).map(poemRow)}
              total={poems.length}
              initialHasMore={poems.length > 20}
              filter={country.languages.length === 1 ? { til: country.languages[0] } : { davlat: country.slug }}
            />
          </section>
        </>
      )}
    </>
  );
}
