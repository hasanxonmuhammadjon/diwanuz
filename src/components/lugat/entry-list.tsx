"use client";

import { Fragment } from "react";
import { useMeanings } from "@/components/lugat/meanings";
import type { NavoiyEntry } from "@/lib/navoiy-lugat";

/** Renders **bold** set phrases of a definition. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>))}</>;
}

export function NavoiyEntryList({ letter, entries }: { letter: string; entries: NavoiyEntry[] }) {
  const { meanings } = useMeanings({ harf: letter });
  return (
    <ul className="divide-y divide-rail rounded-lg border border-rail bg-paper">
      {entries.map((e) => {
        const meaning = meanings.get(e.id);
        return (
          <li key={e.id} id={`s${e.id}`} className="grid gap-x-6 gap-y-1 px-5 py-3 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-serif text-lg font-bold text-navy">{e.latin}</span>
              {e.hom && <span className="text-xs text-ink-3">{e.hom}</span>}
              <span className="text-sm text-ink-3">{e.cyrillic}</span>
              {e.arabic && <span className="nastaliq text-xl text-ink" dir="rtl" lang="ota">{e.arabic}</span>}
            </div>
            {meaning && <p className="self-center text-sm leading-relaxed text-ink-2"><Rich text={meaning} /></p>}
          </li>
        );
      })}
    </ul>
  );
}
