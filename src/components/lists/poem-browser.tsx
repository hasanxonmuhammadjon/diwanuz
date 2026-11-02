"use client";

import Link from "next/link";
import { useState } from "react";
import { Verse } from "@/components/verse";
import type { PoemRow } from "@/lib/corpus";

/** Server-filtered, paged poem list. `filter` holds the /api/poems query parameters; give it a `key` per filter. */
export function PoemBrowser({
  initial,
  total,
  filter = {},
  initialHasMore,
  sortable = true,
}: {
  initial: PoemRow[];
  total: number;
  filter?: Record<string, string>;
  initialHasMore: boolean;
  sortable?: boolean;
}) {
  const [rows, setRows] = useState(initial);
  const [count, setCount] = useState(total);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState("title");
  const [loading, setLoading] = useState(false);

  const load = async (nextPage: number, nextSort: string, replace: boolean) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ ...filter, page: String(nextPage), sort: nextSort });
      const res = await fetch(`/api/poems?${qs}`);
      const d = (await res.json()) as { rows: PoemRow[]; hasMore: boolean; total: number };
      setRows((cur) => (replace ? d.rows : [...cur, ...d.rows]));
      setHasMore(d.hasMore);
      setCount(d.total);
      setPage(nextPage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rail px-5 py-3">
        <h2 className="section-title !text-xl">She'rlar <span className="font-sans text-sm font-normal text-ink-3">({count})</span></h2>
        {sortable && (
          <label className="flex items-center gap-2 text-sm text-ink-3">
            Saralash:
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                load(0, e.target.value, true);
              }}
              className="rounded-md border border-sand bg-paper px-2 py-1 text-ink-2"
            >
              <option value="title">Odatiy</option>
              <option value="short">Avval qisqalari</option>
              <option value="long">Avval uzunlari</option>
            </select>
          </label>
        )}
      </div>
      <ul className="divide-y divide-rail">
        {rows.map((r) => (
          <li key={r.slug} className="px-5 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Link href={`/sher/${r.slug}`} className="font-serif text-lg font-bold text-navy hover:underline" dir={r.rtl ? "rtl" : undefined}>
                {r.title}
              </Link>
              <p className="flex flex-wrap gap-x-2 text-xs text-gold">
                <span>{r.bayts} misra</span>
                <span>· {r.genre}</span>
                {r.meter && <span>· {r.meter}</span>}
              </p>
            </div>
            <Verse lines={r.preview} old={r.oldPreview} language={r.language} className="verse mt-1 text-[0.98rem] leading-relaxed text-ink-2" />
            <p className="mt-1.5 text-xs text-ink-3">
              <Link href={`/shoir/${r.poet}`} className="hover:text-navy">{r.poetName}</Link> · {r.languageName}
            </p>
          </li>
        ))}
        {rows.length === 0 && <li className="px-5 py-10 text-center text-ink-3">Bu bo'limda hozircha she'r yo'q.</li>}
      </ul>
      {hasMore && (
        <div className="border-t border-rail p-4 text-center">
          <button type="button" className="btn btn-white text-sm" disabled={loading} onClick={() => load(page + 1, sort, false)}>
            {loading ? "Yuklanmoqda…" : "Yana ko'rsatish"}
          </button>
        </div>
      )}
    </div>
  );
}
