"use client";

import { Fragment, useState } from "react";
import { ExplanationView } from "@/components/reader/workspace";
import { Icon } from "@/components/icon";
import { LikeButton, SaveButton } from "@/components/social/buttons";
import { glossaryLookup } from "@/content/glossary";
import type { Explanation } from "@/lib/reading";
import { useOldScript } from "@/components/reader-prefs";
import { latinToCyrillic } from "@/lib/translit/cyrillic";
import { toLatin } from "@/lib/translit/turkic";

type Script = "latin" | "cyrillic" | "arabic";
type View = "asl" | "lotin" | "kirill" | "eski";

function Word({ word, view, gloss }: { word: string; view: View; gloss: boolean }) {
  const shown = view === "kirill" ? latinToCyrillic(word) : word;
  const hit = gloss ? glossaryLookup(word) : null;
  if (!hit) return <>{shown}</>;
  return (
    <span tabIndex={0} className="group relative cursor-help rounded-sm bg-cream-3/70 px-0.5">
      {shown}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-56 -translate-x-1/2 rounded-lg bg-[#3b1715] px-3 py-2 font-sans text-xs leading-snug text-[#fff8f3] shadow-lg group-hover:block group-focus:block"
      >
        <b>{hit.word}</b> — {hit.meaning}
      </span>
    </span>
  );
}

function Line({ text, old, view, script, gloss }: { text: string; old: string; view: View; script: Script; gloss: boolean }) {
  if (view === "eski") return <p>{old}</p>;
  const value = view === "lotin" ? toLatin(text, script) : text;
  return (
    <p>
      {value.split(/(\s+)/).map((part, i) =>
        /^\s*$/.test(part) ? <Fragment key={i}>{part}</Fragment> : <Word key={i} word={part} view={view} gloss={gloss} />,
      )}
    </p>
  );
}

function Explain({ lines, poet }: { lines: string[]; poet: string }) {
  const [state, setState] = useState<{ kind: "idle" | "loading" } | { kind: "done"; data: Explanation } | { kind: "error"; msg: string }>({ kind: "idle" });
  const run = async () => {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, poet }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Xatolik");
      setState({ kind: "done", data: json.explanation });
    } catch (err) {
      setState({ kind: "error", msg: (err as Error).message });
    }
  };
  if (state.kind === "done") {
    return (
      <div className="mx-auto mt-3 max-w-xl rounded-lg border border-rail bg-cream-2 p-4 text-left">
        <ExplanationView data={state.data} />
      </div>
    );
  }
  return (
    <>
      <button type="button" onClick={run} disabled={state.kind === "loading"} className="rounded-full px-2.5 py-1 text-xs font-semibold text-gold hover:bg-cream-3 disabled:opacity-60">
        {state.kind === "loading" ? "Izohlanmoqda…" : "AI izoh"}
      </button>
      {state.kind === "error" && <p className="mt-1 text-xs text-warn">{state.msg}</p>}
    </>
  );
}

export function PoemReader({
  slug,
  stanzas,
  oldStanzas,
  poet,
  language,
  script,
  rtl,
}: {
  slug: string;
  stanzas: string[][];
  oldStanzas: string[][];
  poet: string;
  language: string;
  script: Script;
  rtl: boolean;
}) {
  const [picked, setPicked] = useState<View>("asl");
  const [old, setOld] = useOldScript();
  const [plain, setPlain] = useState(false);
  const view: View = old ? "eski" : picked;
  const setView = (v: View) => {
    setOld(v === "eski");
    if (v !== "eski") setPicked(v);
  };
  const canKirill = language === "uz";
  const canLatin = script !== "latin";
  const gloss = language === "uz" && !plain && view !== "eski";
  const verseRtl = (rtl && view === "asl") || view === "eski";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-rail pb-3">
        {(
          <div className="flex rounded-md border border-sand p-0.5 text-sm" role="group" aria-label="Yozuv">
            <button type="button" aria-pressed={view === "asl"} onClick={() => setView("asl")} className={`rounded px-3 py-1 ${view === "asl" ? "bg-cream-3 text-navy" : "text-ink-3"}`}>
              Asl yozuv
            </button>
            {canLatin && (
              <button type="button" aria-pressed={view === "lotin"} onClick={() => setView("lotin")} className={`rounded px-3 py-1 ${view === "lotin" ? "bg-cream-3 text-navy" : "text-ink-3"}`}>
                Lotincha
              </button>
            )}
            {canKirill && (
              <button type="button" aria-pressed={view === "kirill"} onClick={() => setView("kirill")} className={`rounded px-3 py-1 ${view === "kirill" ? "bg-cream-3 text-navy" : "text-ink-3"}`}>
                Кирилл
              </button>
            )}
            {script !== "arabic" && (
              <button type="button" aria-pressed={view === "eski"} onClick={() => setView("eski")} className={`rounded px-3 py-1 ${view === "eski" ? "bg-cream-3 text-navy" : "text-ink-3"}`}>
                Eski yozuv
              </button>
            )}
          </div>
        )}
        {language === "uz" && (
          <button type="button" aria-pressed={!plain} onClick={() => setPlain((p) => !p)} className="rounded-full border border-sand px-3 py-1 text-sm text-ink-2 hover:bg-cream-2">
            {plain ? "Lug'atni yoqish" : "Lug'atni o'chirish"}
          </button>
        )}
        {view === "lotin" && <p className="text-xs text-ink-3">Avtomatik transliteratsiya.</p>}
        {view === "eski" && <p className="text-xs text-ink-3">Lug'atlar va imlo qoidalari asosida hozirgi matndan tiklangan; qo'lyozmadagi asl imlodan farq qilishi mumkin.</p>}
      </div>
      <ol className="mt-8 space-y-9">
        {stanzas.map((st, i) => {
          const couplet = st.length === 2;
          return (
            <li key={i} id={`b${i}`} className="text-center">
              <div
                className={`${view === "eski" ? "nastaliq" : "verse leading-[2.1]"} ${couplet ? "text-[1.15rem] md:grid md:grid-cols-2 md:gap-x-8 lg:text-[1.2rem]" : "text-[1.3rem] sm:text-[1.4rem]"}`}
                dir={verseRtl ? "rtl" : undefined}
              >
                {st.map((l, k) => (
                  <Line key={k} text={l} old={oldStanzas[i][k]} view={view} script={script} gloss={gloss} />
                ))}
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-0.5 opacity-70 transition-opacity hover:opacity-100 focus-within:opacity-100">
                <LikeButton target={`bayt:${slug}#${i}`} size="sm" />
                <SaveButton target={`bayt:${slug}#${i}`} size="sm" />
                {st.length <= 4 && <Explain lines={st} poet={poet} />}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function PoemActions({ slug, download }: { slug: string; download: string }) {
  const save = () => {
    const url = URL.createObjectURL(new Blob([download], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={save} title="Yuklab olish" aria-label="She'rni yuklab olish" className="inline-flex rounded-full px-2.5 py-1 text-ink-3 hover:bg-cream-3">
        <Icon name="download" size={17} />
      </button>
      <LikeButton target={`poem:${slug}`} />
      <SaveButton target={`poem:${slug}`} />
      <a href="/tasodifiy" title="Tasodifiy she'r" aria-label="Tasodifiy she'r" className="inline-flex rounded-full px-2.5 py-1 text-ink-3 hover:bg-cream-3">
        <Icon name="shuffle" size={17} />
      </a>
    </div>
  );
}
