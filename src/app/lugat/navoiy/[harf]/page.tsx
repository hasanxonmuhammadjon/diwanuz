import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NavoiyLetters } from "@/components/lists/navoiy-letters";
import { NavoiyEntryList } from "@/components/lugat/entry-list";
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
        <NavoiyEntryList letter={letter} entries={entries} />
      </div>
    </>
  );
}
