"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Flag } from "@/components/flag";
import { Icon } from "@/components/icon";
import { PoetTile } from "@/components/lists/poet-grid";
import { setLocale } from "@/components/locale";
import { useCountry } from "@/components/reader-prefs";
import { useSession } from "@/components/session";
import { FollowPoetButton, PoetFollowers } from "@/components/social/buttons";
import { COUNTRIES, getCountry } from "@/content/taxonomy";
import type { PoetCard } from "@/lib/corpus";

export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className="mx-auto mt-7 flex max-w-2xl items-center rounded-md bg-paper shadow-lg"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/qidiruv?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Qidiruv"
        placeholder="She'r, shoir yoki bayt qidiring…"
        className="min-w-0 flex-1 rounded-md bg-transparent px-5 py-4 text-ink outline-none"
      />
      <button aria-label="Qidirish" className="px-5 py-4 text-gold"><Icon name="search" size={20} /></button>
    </form>
  );
}

interface Live {
  followed: { slug: string; name: string; followers: number }[];
  members: { username: string; name: string; poems: number }[];
}

/** Blocks that depend on what readers do: most-followed poets and community poets. */
export function HomeLive({ spotlight }: { spotlight: { slug: string; name: string; poems: number }[] }) {
  const [live, setLive] = useState<Live | null>(null);

  useEffect(() => {
    fetch("/api/community")
      .then((r) => r.json())
      .then(setLive)
      .catch(() => {});
  }, []);

  // Followed poets first, topped up so the row stays full while the community is young.
  const row = [...(live?.followed ?? []), ...spotlight].filter((p, i, a) => a.findIndex((x) => x.slug === p.slug) === i).slice(0, 8);

  return (
    <>
      <section className="mx-auto max-w-[1180px] px-4 pt-14">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Eng ko'p kuzatilgan shoirlar</h2>
          <Link href="/shoirlar" className="text-sm text-gold hover:underline">Barchasi</Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {row.map((p) => (
            <li key={p.slug} className="text-center">
              <Link href={`/shoir/${p.slug}`} className="block">
                <Avatar name={p.name} poet={p.slug} size={72} />
                <p className="mt-2 text-sm font-semibold leading-snug text-navy">{p.name}</p>
              </Link>
              <p className="mt-0.5 text-xs text-ink-3"><PoetFollowers slug={p.slug} /> obunachi</p>
              <FollowPoetButton slug={p.slug} className="mt-2 !px-3 !py-0.5 text-xs" />
            </li>
          ))}
        </ul>
      </section>
      {live && live.members.length > 0 && (
        <section className="mx-auto max-w-[1180px] px-4 pt-14">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Jamoa shoirlari</h2>
            <Link href="/shoirlar/jamoa" className="text-sm text-gold hover:underline">Barchasi</Link>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {live.members.map((m) => (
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
        </section>
      )}
    </>
  );
}

/** The reader's own corner: pick a country once, its poets stay on the home page. */
export function MyCountry() {
  const { user } = useSession();
  const [stored, setStored] = useCountry();
  const slug = user?.country ?? stored;
  const country = slug ? getCountry(slug) : null;
  const [poets, setPoets] = useState<PoetCard[]>([]);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/poets?davlat=${slug}`)
      .then((r) => r.json())
      .then((d) => setPoets(d.poets));
  }, [slug]);

  if (!country) {
    return (
      <section className="border-b border-rail bg-paper px-4 py-6">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <p className="font-serif font-bold text-navy">Qaysi yurtdansiz?</p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {COUNTRIES.filter((c) => c.kind === "davlat").map((c) => (
              <button key={c.slug} type="button" data-noi18n onClick={() => {
                setStored(c.slug);
                // First choice also sets the interface language; the globe menu can change it.
                try {
                  if (!localStorage.getItem("ui") && c.ui !== "uz") setLocale(c.ui);
                } catch {
                  // Private mode: stay in the current language.
                }
              }} className="inline-flex items-center gap-2 rounded-full border border-sand px-3 py-1 text-sm text-ink-2 hover:border-sand-2 hover:text-navy">
                <Flag slug={c.slug} height={14} />
                {c.native}
              </button>
            ))}
            <Link href="/davlatlar" className="rounded-full px-3 py-1 text-sm text-gold hover:underline">Boshqa…</Link>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="border-b border-rail px-4 py-8">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex items-center justify-between">
          <h2 className="section-title"><Flag slug={country.slug} height={20} />{country.name} shoirlari</h2>
          <Link href={`/davlat/${country.slug}`} className="text-sm text-gold hover:underline">Barchasi</Link>
        </div>
        {poets.length === 0 ? (
          <p className="mt-3 text-sm text-ink-3">Bu yurt to'plami tayyorlanmoqda.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {poets.map((p) => <li key={p.slug}><PoetTile p={p} /></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
