import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { BaytCard } from "@/components/feed/cards";
import { Icon } from "@/components/icon";
import { PageBanner } from "@/components/page-banner";
import { PoemBrowser } from "@/components/lists/poem-browser";
import { FollowPoetButton, PoetFollowers } from "@/components/social/buttons";
import { baytOf, getPoet, lifespan, poemRow, poemsOf, POETS, seededShuffle } from "@/lib/corpus";
import { portraitOf } from "@/lib/portraits";
import { getEra, getLanguage } from "@/content/taxonomy";

// Every path is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return POETS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shoir/[slug]">): Promise<Metadata> {
  const p = getPoet((await params).slug);
  return p ? { title: p.nameUz, description: p.bio.slice(0, 160) } : {};
}

export default async function PoetPage({ params }: PageProps<"/shoir/[slug]">) {
  const { slug } = await params;
  const poet = getPoet(slug);
  if (!poet) notFound();
  const poems = poemsOf(slug);
  const lang = getLanguage(poet.language);
  const era = getEra(poet.era);
  const quotes = seededShuffle(poems.filter((p) => p.stanzas[0]?.length <= 4 && p.stanzas[0]?.length >= 2), slug).slice(0, 2).map((p) => baytOf(p, 0)!);

  return (
    <>
      <PageBanner
        title={poet.nameUz}
        crumbs={[{ href: `/xalq/${poet.language}`, label: lang?.name ?? poet.language }, { href: `/davr/${poet.era}`, label: era?.name ?? poet.era }, { label: poet.nameUz }]}
      />
      <div className="mx-auto grid max-w-[1180px] gap-5 px-4 py-6 lg:grid-cols-[1fr_320px]">
        <div className="order-2 min-w-0 space-y-5 lg:order-1">
          {quotes.length > 0 && (
            <section>
              <h2 className="section-title !text-xl">Baytlar</h2>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {quotes.map((b) => <BaytCard key={b.id} item={b} follow={false} />)}
              </div>
            </section>
          )}
          <PoemBrowser initial={poems.slice(0, 20).map(poemRow)} total={poems.length} initialHasMore={poems.length > 20} filter={{ shoir: slug }} />
        </div>
        <aside className="card order-1 h-fit p-6 text-center lg:order-2">
          <Avatar name={poet.nameUz} poet={poet.slug} size={96} />
          {portraitOf(poet.slug) && <Link href={`/rasmlar#${poet.slug}`} className="mt-1 block text-[11px] text-ink-3 hover:underline">Rasm haqida</Link>}
          <h2 className="mt-3 font-serif text-2xl">{poet.nameUz}</h2>
          {poet.name !== poet.nameUz && <p className="text-sm text-ink-3" dir={lang?.rtl ? "rtl" : undefined}>{poet.name}</p>}
          <p className="mt-1 text-sm text-gold">{era?.name}</p>
          <div className="mt-3"><FollowPoetButton slug={slug} /></div>
          {slug === "alisher-navoiy" && (
            <Link href="/kitob" className="mt-3 flex items-center justify-center gap-2 rounded-full border border-sand px-4 py-2 text-sm text-navy hover:bg-cream-2">
              <Icon name="book" size={16} /> Asarlari · 20 jild
            </Link>
          )}
          <dl className="mt-4 grid grid-cols-2 border-t border-rail pt-3">
            <div><dd className="font-semibold tabular-nums text-navy"><PoetFollowers slug={slug} /></dd><dt className="text-xs text-ink-3">obunachi</dt></div>
            <div><dd className="font-semibold tabular-nums text-navy">{poems.length}</dd><dt className="text-xs text-ink-3">she'r</dt></div>
          </dl>
          <dl className="mt-4 space-y-1 border-t border-rail pt-3 text-left text-sm">
            {lifespan(poet) && <div className="flex justify-between gap-3"><dt className="text-ink-3">Yillari</dt><dd className="text-ink-2">{lifespan(poet)}</dd></div>}
            {poet.birthplace && <div className="flex justify-between gap-3"><dt className="text-ink-3">Tug'ilgan joyi</dt><dd className="text-right text-ink-2">{poet.birthplace}</dd></div>}
            <div className="flex justify-between gap-3"><dt className="text-ink-3">Xalq</dt><dd className="text-ink-2"><Link href={`/xalq/${poet.language}`} className="hover:underline">{lang?.name}</Link></dd></div>
          </dl>
          {poet.bio && <p className="mt-4 border-t border-rail pt-3 text-left text-sm leading-relaxed text-ink-2">{poet.bio}</p>}
          {poet.bioSourceUrl && (
            <a href={poet.bioSourceUrl} target="_blank" rel="noreferrer" className="mt-2 block text-left text-xs text-ink-3 underline">Manba</a>
          )}
        </aside>
      </div>
    </>
  );
}
