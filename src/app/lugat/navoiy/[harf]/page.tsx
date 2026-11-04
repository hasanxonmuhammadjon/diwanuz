import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NavoiyLetters } from "@/components/lists/navoiy-letters";
import { PageBanner } from "@/components/page-banner";
import { NAVOIY_LUGAT_TITLE, navoiyByLetter, navoiyLetters } from "@/lib/navoiy-lugat";

// Every letter is prerendered from generateStaticParams, so there is no slow first load to stream around.
export const instant = false;

export function generateStaticParams() {
  return navoiyLetters().map(({ letter }) => ({ harf: letter }));
}

export async function generateMetadata({ params }: PageProps<"/lugat/navoiy/[harf]">): Promise<Metadata> {
  return { title: `Navoiy lug'ati: ${decodeURIComponent((await params).harf).toUpperCase()}` };
}

/** Renders **bold** set phrases of a definition. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>;
}

export default async function Page({ params }: PageProps<"/lugat/navoiy/[harf]">) {
  const letter = decodeURIComponent((await params).harf);
  const letters = navoiyLetters();
  if (!letters.some((l) => l.letter === letter)) notFound();
  const entries = navoiyByLetter(letter);
  return (
    <>
      <PageBanner
        title={`${letter.toUpperCase()} harfi`}
        subtitle={`${entries.length} so'z · ${NAVOIY_LUGAT_TITLE}`}
        crumbs={[{ href: "/lugat", label: "Lug'at" }, { href: "/lugat/navoiy", label: "Navoiy lug'ati" }, { label: letter.toUpperCase() }]}
      />
      <div className="mx-auto max-w-[1180px] space-y-6 px-4 py-8">
        <NavoiyLetters letters={letters} current={letter} />
        <ul className="divide-y divide-rail rounded-lg border border-rail bg-paper">
          {entries.map((e) => (
            <li key={e.id} id={`s${e.id}`} className="grid gap-x-6 gap-y-1 px-5 py-3 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-serif text-lg font-bold text-navy">{e.latin}</span>
                {e.hom && <span className="text-xs text-ink-3">{e.hom}</span>}
                <span className="text-sm text-ink-3">{e.cyrillic}</span>
                {e.arabic && <span className="nastaliq text-xl text-ink" dir="rtl" lang="ota">{e.arabic}</span>}
              </div>
              <p className="self-center text-sm leading-relaxed text-ink-2">
                {e.meaning ? <Rich text={e.meaning} /> : <span className="text-ink-3">Lugʻatning {e.page}-beti</span>}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
