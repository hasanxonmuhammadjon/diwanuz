"use client";

import Link from "next/link";
import { useState } from "react";
import { foldForSearch } from "@/lib/translit/turkic";

export function LexiconBrowser({ entries }: { entries: { word: string; meaning: string; uses: number }[] }) {
  const [q, setQ] = useState("");
  const key = foldForSearch(q);
  const shown = key ? entries.filter((e) => foldForSearch(`${e.word} ${e.meaning}`).includes(key)) : entries;
  return (
    <div>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Lug'atdan qidirish"
        placeholder="So'z yoki ma'no yozing…"
        className="mb-5 w-full max-w-md rounded-md border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-sand-2"
      />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => (
          <li key={e.word}>
            <Link href={`/lugat/${encodeURIComponent(e.word)}`} className="card block h-full p-4 hover:border-sand-2">
              <span className="block font-serif text-lg font-bold text-navy">{e.word}</span>
              <span className="block text-sm text-ink-2">{e.meaning}</span>
              {e.uses > 0 && <span className="mt-1 block text-xs text-gold">{e.uses} ta misrada</span>}
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="py-8 text-center text-ink-3">So'z topilmadi.</p>}
    </div>
  );
}
