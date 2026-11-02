"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "@/components/session";
import type { FeedItem, FeedTab, PostItem } from "@/lib/social";
import { FeedCard } from "./cards";
import { Composer } from "./composer";

const TABS: { id: FeedTab; label: string }[] = [
  { id: "trending", label: "Mashhur" },
  { id: "latest", label: "Yangi" },
  { id: "following", label: "Obunalarim" },
];

export function FeedView() {
  const { user, ready } = useSession();
  const [tab, setTab] = useState<FeedTab>("trending");
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [followed, setFollowed] = useState(0);
  const [busy, setBusy] = useState(false);

  // A signed-in reader lands on their own feed unless the URL asks otherwise.
  useEffect(() => {
    if (!ready) return;
    const asked = new URLSearchParams(window.location.search).get("tab") as FeedTab | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial tab depends on the session
    if (asked && TABS.some((t) => t.id === asked)) setTab(asked);
    else if (user) setTab("following");
  }, [ready, user]);

  // Only the newest request may fill the list; a slow answer for another tab is dropped.
  const latest = useRef(0);
  const load = useCallback(async (t: FeedTab, p: number) => {
    const request = ++latest.current;
    setBusy(true);
    if (p === 0) setItems(null);
    try {
      const res = await fetch(`/api/feed?tab=${t}&page=${p}`);
      const d = (await res.json()) as { items: FeedItem[]; hasMore: boolean; followedPoets: number };
      if (request !== latest.current) return;
      setItems((cur) => (p === 0 ? d.items : [...(cur ?? []), ...d.items]));
      setHasMore(d.hasMore);
      setFollowed(d.followedPoets);
      setPage(p);
    } finally {
      if (request === latest.current) setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on tab change
    load(tab, 0);
  }, [tab, ready, user, load]);

  const prepend = (post: PostItem) => {
    if (tab === "latest") setItems((cur) => [post, ...(cur ?? [])]);
    else setTab("latest");
  };

  const repost = async (post: PostItem) => {
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repostOf: post.id }),
    });
    if (res.ok) prepend((await res.json()).post);
  };

  return (
    <div className="space-y-4">
      <Composer onPosted={prepend} />
      <div className="flex border-b border-rail" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 border-b-2 py-2.5 text-sm font-semibold transition-colors ${tab === t.id ? "border-[var(--sky)] text-navy" : "border-transparent text-ink-3 hover:text-navy"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {items === null ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-40 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyFeed tab={tab} signedIn={!!user} followed={followed} />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <FeedCard
              key={item.type === "bayt" ? `b:${item.id}` : `p:${item.id}`}
              item={item}
              follow={tab !== "following"}
              onRepost={repost}
              onDeleted={(id) => setItems((cur) => (cur ?? []).filter((x) => x.type === "bayt" || x.id !== id))}
            />
          ))}
          {hasMore && (
            <div className="text-center">
              <button type="button" className="btn btn-white text-sm" disabled={busy} onClick={() => load(tab, page + 1)}>
                {busy ? "Yuklanmoqda…" : "Yana ko'rsatish"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyFeed({ tab, signedIn, followed }: { tab: FeedTab; signedIn: boolean; followed: number }) {
  if (tab === "following" && !signedIn) {
    return (
      <div className="card p-8 text-center">
        <p className="font-serif text-xl text-navy">Sizning lentangiz</p>
        <p className="mt-1 text-sm text-ink-3">Kirganingizdan keyin obuna bo'lgan shoirlaringizning baytlari shu yerda chiqadi.</p>
        <Link href="/kirish" className="btn btn-navy mt-4 text-sm">Kirish</Link>
      </div>
    );
  }
  if (tab === "following" && followed === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="font-serif text-xl text-navy">Lentangiz hali bo'sh</p>
        <p className="mt-1 text-sm text-ink-3">Shoirga obuna bo'ling — uning baytlari har kuni shu yerda chiqadi.</p>
        <Link href="/shoirlar" className="btn btn-navy mt-4 text-sm">Shoirlarni ko'rish</Link>
      </div>
    );
  }
  return (
    <div className="card p-8 text-center text-ink-3">
      {tab === "latest" ? "Hali hech kim post yozmagan. Birinchi bo'ling!" : "Hozircha bu yerda hech narsa yo'q."}
    </div>
  );
}
