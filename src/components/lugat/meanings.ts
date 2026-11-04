"use client";

import { useEffect, useState } from "react";

// Dictionary definitions are fetched on demand: the server hands them out only in the presentation mode.
const known = new Map<number, string>();
const asked = new Set<number>();
let locked = false;

type Query = { ids: number[] } | { harf: string };

export function useMeanings(query: Query): { meanings: ReadonlyMap<number, string>; locked: boolean } {
  const key = "harf" in query ? `harf:${query.harf}` : `ids:${query.ids.join(",")}`;
  const [, setVersion] = useState(0);

  useEffect(() => {
    if (locked) return;
    const ids = "ids" in query ? query.ids.filter((id) => !asked.has(id)) : null;
    if (ids && ids.length === 0) return;
    let live = true;
    const params = ids ? `ids=${ids.join(",")}` : `harf=${encodeURIComponent((query as { harf: string }).harf)}`;
    fetch(`/api/lugat?${params}`)
      .then((r) => r.json())
      .then((json: { locked?: boolean; meanings?: Record<string, string> }) => {
        if (json.locked) locked = true;
        ids?.forEach((id) => asked.add(id));
        for (const [id, m] of Object.entries(json.meanings ?? {})) known.set(Number(id), m);
        if (live) setVersion((v) => v + 1);
      })
      .catch(() => {
        // Offline or blocked: the card still shows the word and its spelling.
      });
    return () => {
      live = false;
    };
    // `key` captures the query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { meanings: known, locked };
}
