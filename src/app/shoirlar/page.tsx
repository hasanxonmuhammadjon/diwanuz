import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { PoetGrid } from "@/components/lists/poet-grid";
import { POETS, poetCard } from "@/lib/corpus";

export const metadata: Metadata = { title: "Barcha shoirlar" };

export default function PoetsPage() {
  return (
    <>
      <PageBanner title="Barcha shoirlar" subtitle={`${POETS.length} ta shoir va muallif`} crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Shoirlar" }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-8"><PoetGrid poets={POETS.map(poetCard)} /></section>
    </>
  );
}
