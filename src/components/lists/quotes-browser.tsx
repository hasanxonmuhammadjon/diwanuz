"use client";

import { useEffect, useRef, useState } from "react";
import { BaytCard } from "@/components/feed/cards";
import type { Bayt } from "@/lib/corpus";

export function QuotesBrowser({ topics }: { topics: { slug: string; name: string }[] }) {
  const [topic, setTopic] = useState("");
  const [items, setItems] = useState<Bayt[] | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const latest = useRef(0);
  const load = async (t: string, p: number) => {
    const request = ++latest.current;
    const res = await fetch(`/api/quotes?page=${p}${t ? `&mavzu=${t}` : ""}`);
    const d = (await res.json()) as { items: Bayt[]; hasMore: boolean };
    if (request !== latest.current) return;
    setItems((cur) => (p === 0 ? d.items : [...(cur ?? []), ...d.items]));
    setHasMore(d.hasMore);
    setPage(p);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on topic change
    load(topic, 0);
  }, [topic]);

  return (
    <div className="space-y-5">
      <div id="mavzular" className="flex scroll-mt-24 flex-wrap gap-1.5" role="group" aria-label="Mavzu">
        {[{ slug: "", name: "Hammasi" }, ...topics].map((t) => (
          <button
            key={t.slug}
            type="button"
            aria-pressed={topic === t.slug}
            onClick={() => setTopic(t.slug)}
            className={`rounded-full border px-3 py-1 text-sm ${topic === t.slug ? "border-solid bg-solid text-on-solid" : "border-sand text-ink-2 hover:border-sand-2"}`}
          >
            {t.name}
          </button>
        ))}
      </div>
      {items === null ? (
        <div className="skeleton h-40 w-full" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((b) => <BaytCard key={b.id} item={b} />)}
        </div>
      )}
      {hasMore && (
        <div className="text-center">
          <button type="button" className="btn btn-white text-sm" onClick={() => load(topic, page + 1)}>Yana ko'rsatish</button>
        </div>
      )}
    </div>
  );
}
