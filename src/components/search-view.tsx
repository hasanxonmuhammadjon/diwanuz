"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PoetTile } from "@/components/lists/poet-grid";
import { PageBanner } from "@/components/page-banner";
import type { PoemRow, PoetCard } from "@/lib/corpus";

type Result = { poets: PoetCard[]; poems: PoemRow[]; lines: Record<string, string> };

export function SearchView() {
  const [q, setQ] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the query lives in the URL; the page is static
    setQ(initial);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- nothing to search yet
      setResult(null);
      return;
    }
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then(setResult);
      window.history.replaceState(null, "", `/qidiruv?q=${encodeURIComponent(q)}`);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <PageBanner title="Qidiruv" subtitle="Lotin, kirill yoki arab yozuvida yozing — barcha tillardan topiladi" />
      <section className="mx-auto max-w-[1180px] px-4 py-6">
        <input
          autoFocus
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Qidiruv"
          placeholder="Masalan: Navoiy, ishq, Абай, vatan…"
          className="w-full rounded-md border border-sand bg-paper px-4 py-3 text-lg text-ink outline-none focus:border-sand-2"
        />
        {result && (
          <div className="mt-6 space-y-8" aria-live="polite">
            {result.poets.length > 0 && (
              <div>
                <h2 className="section-title !text-xl">Shoirlar</h2>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {result.poets.map((p) => <li key={p.slug}><PoetTile p={p} /></li>)}
                </ul>
              </div>
            )}
            <div>
              <h2 className="section-title !text-xl">She'rlar ({result.poems.length})</h2>
              <ul className="card mt-3 divide-y divide-rail">
                {result.poems.map((r) => (
                  <li key={r.slug} className="px-5 py-3.5">
                    <Link href={`/sher/${r.slug}`} className="font-serif font-bold text-navy hover:underline" dir={r.rtl ? "rtl" : undefined}>{r.title}</Link>
                    <p className="verse mt-0.5 text-ink-2" dir={r.rtl ? "rtl" : undefined}>{result.lines[r.slug] ?? r.preview[0]}</p>
                    <p className="text-xs text-ink-3">{r.poetName} · {r.languageName}</p>
                  </li>
                ))}
                {result.poems.length === 0 && <li className="px-5 py-8 text-center text-ink-3">She'r topilmadi.</li>}
              </ul>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
