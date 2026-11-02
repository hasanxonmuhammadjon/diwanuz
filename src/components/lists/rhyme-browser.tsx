"use client";

import { useEffect, useState } from "react";
import type { PoemRow } from "@/lib/corpus";
import { PoemBrowser } from "./poem-browser";

export function RhymeBrowser({ rhymes }: { rhymes: { letter: string; count: number }[] }) {
  const [letter, setLetter] = useState(rhymes[0]?.letter ?? "");
  const [data, setData] = useState<{ rows: PoemRow[]; total: number; hasMore: boolean } | null>(null);

  useEffect(() => {
    if (!letter) return;
    let live = true;
    fetch(`/api/poems?qofiya=${encodeURIComponent(letter)}`)
      .then((r) => r.json())
      .then((d) => live && setData({ rows: d.rows, total: d.total, hasMore: d.hasMore }));
    return () => {
      live = false;
    };
  }, [letter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Harf">
        {rhymes.map((r) => (
          <button
            key={r.letter}
            type="button"
            aria-pressed={letter === r.letter}
            onClick={() => setLetter(r.letter)}
            title={`${r.count} ta she'r`}
            className={`h-10 min-w-10 rounded-md border px-2 font-serif text-lg ${letter === r.letter ? "border-solid bg-solid text-on-solid" : "border-sand bg-paper text-navy hover:border-sand-2"}`}
          >
            {r.letter}
          </button>
        ))}
      </div>
      {data && <PoemBrowser key={letter} initial={data.rows} total={data.total} initialHasMore={data.hasMore} filter={{ qofiya: letter }} />}
    </div>
  );
}
