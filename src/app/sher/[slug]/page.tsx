import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AruzView } from "@/components/aruz-view";
import { Avatar } from "@/components/avatar";
import { PageBanner } from "@/components/page-banner";
import { PoemActions, PoemReader } from "@/components/poem/poem-reader";
import { FollowPoetButton, PoetFollowers, ShareButton } from "@/components/social/buttons";
import { metersForGenre, scanPoem } from "@/lib/aruz/scan";
import { allLines, getPoem, getPoet, lifespan, meterOf, POEMS, poemsOf, toOldLines, writtenInArabicScript } from "@/lib/corpus";
import { poemGlosses } from "@/lib/navoiy-lugat";
import { getEra, getLanguage, getTopic } from "@/content/taxonomy";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return POEMS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sher/[slug]">): Promise<Metadata> {
  const poem = getPoem((await params).slug);
  if (!poem) return {};
  return { title: `${poem.title} — ${getPoet(poem.poet)?.nameUz ?? ""}`, description: allLines(poem).slice(0, 2).join(" / ") };
}

export default async function PoemPage({ params }: PageProps<"/sher/[slug]">) {
  const { slug } = await params;
  const poem = getPoem(slug);
  if (!poem) notFound();
  const poet = getPoet(poem.poet)!;
  const lang = getLanguage(poem.language);
  const era = getEra(poet.era);
  const meter = meterOf(poem);
  const more = poemsOf(poem.poet).filter((p) => p.slug !== slug).slice(0, 6);
  const scan = poem.language === "uz" ? scanPoem(allLines(poem), metersForGenre(poem.genre)) : null;
  const lines = allLines(poem).length;

  return (
    <>
      <PageBanner
        title={poem.title}
        crumbs={[{ href: `/davr/${poet.era}`, label: era?.name ?? "" }, { href: `/shoir/${poet.slug}`, label: poet.nameUz }, { label: poem.title }]}
      />
      <div className="mx-auto grid max-w-[1180px] gap-5 px-4 py-6 lg:grid-cols-[1fr_320px]">
        <article className="card min-w-0 p-5 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="chip">{lines} misra</span>
            <Link href={`/sherlar?janr=${encodeURIComponent(poem.genre)}`} className="chip hover:text-navy">{poem.genre}</Link>
            {meter && (
              <Link href={`/vazn/${meter.slug}`} className="chip hover:text-navy" title={meter.note}>{meter.name}</Link>
            )}
            {poem.topics.map((t) => (
              <Link key={t} href={`/mavzu/${t}`} className="chip hover:text-navy">{getTopic(t)?.name ?? t}</Link>
            ))}
            <span className="ml-auto flex items-center">
              <PoemActions slug={slug} download={`${poem.title}\n${poet.nameUz}\n\n${poem.stanzas.map((st) => st.join("\n")).join("\n\n")}\n`} />
              <ShareButton path={`/sher/${slug}`} />
            </span>
          </div>
          <PoemReader
            slug={slug}
            stanzas={poem.stanzas}
            oldStanzas={writtenInArabicScript(poem) ? poem.stanzas.map((st) => toOldLines(st, poem.language)) : null}
            glosses={poem.language === "uz" ? poemGlosses(allLines(poem)) : {}}
            poet={poet.nameUz} language={poem.language} script={lang?.script ?? "latin"} rtl={!!lang?.rtl} />
          {poem.truncated && <p className="mt-8 text-center text-sm text-ink-3">She'rning boshlang'ich qismi keltirilgan.</p>}
          <p className="mt-10 border-t border-rail pt-4 text-xs text-ink-3">
            <a href={poem.sourceUrl} target="_blank" rel="noreferrer" className="underline">Manba</a>
          </p>
          {scan && scan.best && (
            <details className="mt-6 border-t border-rail pt-4">
              <summary className="cursor-pointer font-serif text-lg font-bold text-navy">Aruz tahlili</summary>
              <div className="mt-4"><AruzView scan={scan} compact /></div>
            </details>
          )}
        </article>
        <aside className="space-y-5">
          <div className="card p-6 text-center">
            <Link href={`/shoir/${poet.slug}`}>
              <Avatar name={poet.nameUz} poet={poet.slug} size={72} />
              <p className="mt-2 font-serif text-xl font-bold text-navy">{poet.nameUz}</p>
            </Link>
            <p className="text-sm text-ink-3">{lang?.name}{lifespan(poet) && ` · ${lifespan(poet)}`}</p>
            <p className="mt-1 text-xs text-ink-3"><PoetFollowers slug={poet.slug} /> obunachi · {poemsOf(poet.slug).length} she'r</p>
            <div className="mt-3"><FollowPoetButton slug={poet.slug} /></div>
          </div>
          {more.length > 0 && (
            <div className="card p-5">
              <h2 className="font-serif text-lg">{poet.nameUz}ning boshqa she'rlari</h2>
              <ul className="mt-2 divide-y divide-rail text-sm">
                {more.map((p) => (
                  <li key={p.slug}><Link href={`/sher/${p.slug}`} className="block py-2 text-ink-2 hover:text-navy">{p.title}</Link></li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
