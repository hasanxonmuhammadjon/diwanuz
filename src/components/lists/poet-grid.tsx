"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/avatar";
import { PoetFollowers } from "@/components/social/buttons";
import type { PoetCard } from "@/lib/corpus";
import { foldForSearch } from "@/lib/translit/turkic";

export function PoetTile({ p }: { p: PoetCard }) {
  return (
    <Link href={`/shoir/${p.slug}`} className="card flex h-full items-center gap-3 p-4 transition-colors hover:border-sand-2">
      <Avatar name={p.name} poet={p.slug} size={52} />
      <span className="min-w-0">
        <span className="block font-serif font-bold text-navy leading-snug">{p.name}</span>
        {p.native !== p.name && <span className="block truncate text-xs text-ink-3">{p.native}</span>}
        <span className="mt-0.5 block text-xs text-ink-3">
          {p.languageName}
          {p.years && ` · ${p.years}`}
        </span>
        <span className="mt-0.5 block text-xs text-gold">
          {p.poems} she'r · <PoetFollowers slug={p.slug} /> obunachi
        </span>
      </span>
    </Link>
  );
}

export function PoetGrid({ poets, searchable = true }: { poets: PoetCard[]; searchable?: boolean }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const key = foldForSearch(q);
    return key ? poets.filter((p) => foldForSearch(`${p.name} ${p.native}`).includes(key)) : poets;
  }, [poets, q]);
  return (
    <div>
      {searchable && (
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Shoir qidirish"
          placeholder="Shoir nomini yozing…"
          className="mb-5 w-full max-w-md rounded-md border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-sand-2"
        />
      )}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <li key={p.slug}>
            <PoetTile p={p} />
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="py-8 text-center text-ink-3">Shoir topilmadi.</p>}
    </div>
  );
}
