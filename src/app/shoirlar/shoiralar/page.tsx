import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { PoetGrid } from "@/components/lists/poet-grid";
import { POETS, poetCard } from "@/lib/corpus";

export const metadata: Metadata = { title: "Shoiralar" };

export default function Page() {
  const poets = POETS.filter((p) => p.gender === "f");
  return (
    <>
      <PageBanner title="Shoiralar" subtitle={`${poets.length} ta`} crumbs={[{ href: "/shoirlar", label: "Shoirlar" }, { label: "Shoiralar" }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-8"><PoetGrid poets={poets.map(poetCard)} /></section>
    </>
  );
}
