"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { PoetTile } from "@/components/lists/poet-grid";
import { FollowUserButton } from "@/components/social/buttons";
import type { PoetCard } from "@/lib/corpus";
import type { FeedItem, Profile, ProfileTab } from "@/lib/social";
import { FeedCard } from "./cards";

const TABS: { id: ProfileTab; label: string }[] = [
  { id: "posts", label: "Postlar" },
  { id: "poems", label: "Devon" },
  { id: "favorites", label: "Saqlanganlar" },
  { id: "poets", label: "Obuna shoirlar" },
];

export function ProfileView({ username }: { username: string }) {
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [tab, setTab] = useState<ProfileTab>("posts");
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [poets, setPoets] = useState<PoetCard[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    fetch(`/api/users/${encodeURIComponent(username)}`)
      .then((r) => (r.ok ? r.json() : { profile: null }))
      .then((d) => setProfile(d.profile));
  }, [username]);

  const latest = useRef(0);
  const load = useCallback(
    async (t: ProfileTab, p: number) => {
      const request = ++latest.current;
      if (p === 0) setItems(null);
      const res = await fetch(`/api/users/${encodeURIComponent(username)}/items?tab=${t}&page=${p}`);
      const d = (await res.json()) as { items: FeedItem[]; poets: PoetCard[]; hasMore: boolean };
      if (request !== latest.current) return;
      setItems((cur) => (p === 0 ? d.items : [...(cur ?? []), ...d.items]));
      setPoets(d.poets);
      setHasMore(d.hasMore);
      setPage(p);
    },
    [username],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on tab change
    load(tab, 0);
  }, [tab, load]);

  if (profile === undefined) return <div className="skeleton h-48 w-full" />;
  if (profile === null) {
    return (
      <div className="card p-10 text-center">
        <p className="font-serif text-xl text-navy">Foydalanuvchi topilmadi</p>
        <Link href="/jamoa" className="btn btn-white mt-4 text-sm">Jamoaga qaytish</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
      <aside className="card h-fit p-6 text-center">
        <Avatar name={profile.name} size={88} />
        <h1 className="mt-3 font-serif text-2xl">{profile.name}</h1>
        <p className="text-sm text-ink-3">@{profile.username}</p>
        <div className="mt-3">
          {profile.isViewer ? (
            <Link href="/sozlamalar" className="btn btn-white !rounded-full !py-1.5 text-sm">Profilni tahrirlash</Link>
          ) : (
            <FollowUserButton username={profile.username} initial={profile.followedByViewer} />
          )}
        </div>
        <dl className="mt-4 grid grid-cols-3 border-t border-rail pt-3 text-center">
          {[
            [profile.followers, "obunachi"],
            [profile.following, "obuna"],
            [profile.poems, "she'r"],
          ].map(([n, l]) => (
            <div key={String(l)}>
              <dd className="font-semibold text-navy tabular-nums">{n}</dd>
              <dt className="text-xs text-ink-3">{l}</dt>
            </div>
          ))}
        </dl>
        {profile.bio && <p className="mt-4 whitespace-pre-line text-left text-sm leading-relaxed text-ink-2">{profile.bio}</p>}
      </aside>
      <div className="min-w-0 space-y-4">
        <div className="flex overflow-x-auto border-b border-rail" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold ${tab === t.id ? "border-[var(--sky)] text-navy" : "border-transparent text-ink-3 hover:text-navy"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "poets" ? (
          poets.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {poets.map((p) => (
                <li key={p.slug}><PoetTile p={p} /></li>
              ))}
            </ul>
          ) : (
            <p className="card p-8 text-center text-ink-3">Hali shoirlarga obuna bo'linmagan.</p>
          )
        ) : items === null ? (
          <div className="skeleton h-40 w-full" />
        ) : items.length === 0 ? (
          <p className="card p-8 text-center text-ink-3">Bu bo'lim hozircha bo'sh.</p>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <FeedCard
                key={item.type === "bayt" ? `b:${item.id}` : `p:${item.id}`}
                item={item}
                onDeleted={(id) => setItems((cur) => (cur ?? []).filter((x) => x.type === "bayt" || x.id !== id))}
              />
            ))}
            {hasMore && (
              <div className="text-center">
                <button type="button" className="btn btn-white text-sm" onClick={() => load(tab, page + 1)}>Yana ko'rsatish</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
