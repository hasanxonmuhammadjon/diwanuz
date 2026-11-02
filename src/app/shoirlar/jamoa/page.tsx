import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Avatar } from "@/components/avatar";
import { PageBanner } from "@/components/page-banner";
import { communityPoets } from "@/lib/social";

export const metadata: Metadata = { title: "Jamoa shoirlari" };

async function Members() {
  await connection();
  const members = await communityPoets(60);
  if (members.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="font-serif text-xl text-navy">Hali hech kim she'r ulashmagan</p>
        <Link href="/jamoa" className="btn btn-navy mt-4 text-sm">Birinchi bo'ling</Link>
      </div>
    );
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((m) => (
        <li key={m.username}>
          <Link href={`/u/${m.username}`} className="card flex items-center gap-3 p-4 hover:border-sand-2">
            <Avatar name={m.name} size={46} />
            <span>
              <span className="block font-semibold text-navy">{m.name}</span>
              <span className="block text-xs text-ink-3">@{m.username} · {m.poems} she'r</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <>
      <PageBanner title="Jamoa shoirlari" subtitle="Bugungi shoirlar: o'z she'rlarini shu yerda ulashganlar" crumbs={[{ href: "/shoirlar", label: "Shoirlar" }, { label: "Jamoa" }]} />
      <section className="mx-auto max-w-[1180px] px-4 py-8">
        <Suspense fallback={<div className="skeleton h-32 w-full" />}><Members /></Suspense>
      </section>
    </>
  );
}
