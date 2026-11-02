"use client";

import { useEffect, useState } from "react";
import type { PoemRow } from "@/lib/corpus";
import { PoemBrowser } from "./poem-browser";

export function PoemFilters({
  languages,
  genres,
  initial,
  total,
}: {
  languages: { code: string; name: string }[];
  genres: string[];
  initial: PoemRow[];
  total: number;
}) {
  const [til, setTil] = useState("");
  const [janr, setJanr] = useState("");
  const [data, setData] = useState({ rows: initial, total, hasMore: total > initial.length });

  // Links such as /sherlar?janr=g'azal arrive with a filter; the page itself stays static.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL
    setJanr(q.get("janr") ?? "");
    setTil(q.get("til") ?? "");
  }, []);

  useEffect(() => {
    if (!til && !janr) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- back to the prerendered list
      setData({ rows: initial, total, hasMore: total > initial.length });
      return;
    }
    const qs = new URLSearchParams();
    if (til) qs.set("til", til);
    if (janr) qs.set("janr", janr);
    fetch(`/api/poems?${qs}`)
      .then((r) => r.json())
      .then((d) => setData({ rows: d.rows, total: d.total, hasMore: d.hasMore }));
  }, [til, janr, initial, total]);

  const filter: Record<string, string> = {};
  if (til) filter.til = til;
  if (janr) filter.janr = janr;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <select aria-label="Til" value={til} onChange={(e) => setTil(e.target.value)} className="rounded-md border border-sand bg-paper px-3 py-2 text-sm text-ink-2">
          <option value="">Barcha tillar</option>
          {languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
        <select aria-label="Janr" value={janr} onChange={(e) => setJanr(e.target.value)} className="rounded-md border border-sand bg-paper px-3 py-2 text-sm text-ink-2">
          <option value="">Barcha janrlar</option>
          {genres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>
      <PoemBrowser key={JSON.stringify(filter) + data.total} initial={data.rows} total={data.total} initialHasMore={data.hasMore} filter={filter} />
    </div>
  );
}
