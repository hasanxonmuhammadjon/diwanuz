import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookReader } from "@/components/books/book-reader";
import { PageBanner } from "@/components/page-banner";
import oldStats from "@/content/corpus/navoiy-eski-stats.json";
import { BOOKS, getBook, isDevon } from "@/lib/navoiy-asarlar";

// Every path is prerendered from generateStaticParams; the reader fetches the pages in the browser.
export const instant = false;

export function generateStaticParams() {
  return BOOKS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/kitob/[slug]">): Promise<Metadata> {
  const b = getBook((await params).slug);
  return b ? { title: `${b.title} — Alisher Navoiy`, description: `Alisher Navoiy. ${b.title} (${b.subtitle}). Mukammal asarlar toʻplami, ${b.v}-jild.` } : {};
}

export default async function Page({ params }: PageProps<"/kitob/[slug]">) {
  const b = getBook((await params).slug);
  if (!b) notFound();
  return (
    <>
      <PageBanner
        title={b.title}
        subtitle={`Alisher Navoiy · ${b.v}-jild · ${b.subtitle}`}
        crumbs={[{ href: "/kitob", label: "Navoiy kutubxonasi" }, { label: b.title }]}
      />
      <div className="mx-auto max-w-[1180px] px-4 py-6">
        <Suspense fallback={<p className="py-16 text-center text-ink-3">Kitob ochilmoqda…</p>}>
          <BookReader slug={b.slug} persian={b.lang === "fa"} devon={isDevon(b.v)} pages={b.pages} toc={b.toc} poems={b.poems} oldStats={(oldStats.books as Record<string, Record<string, number>>)[b.slug]} />
        </Suspense>
      </div>
    </>
  );
}
