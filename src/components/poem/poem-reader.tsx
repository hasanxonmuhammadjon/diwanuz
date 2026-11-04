"use client";

import { Fragment, useEffect, useState } from "react";
import { useMeanings } from "@/components/lugat/meanings";
import { ExplanationView } from "@/components/reader/workspace";
import { Icon } from "@/components/icon";
import { LikeButton, SaveButton } from "@/components/social/buttons";
import type { Explanation } from "@/lib/reading";
import type { Gloss } from "@/lib/navoiy-lugat";
import { latinToCyrillic } from "@/lib/translit/cyrillic";
import { normalizeToken } from "@/lib/translit/tokens";
import { toLatin } from "@/lib/translit/turkic";
import { toNewAlphabet } from "@/lib/translit/uzbek";

type Script = "latin" | "cyrillic" | "arabic";
type View = "asl" | "lotin" | "kirill" | "yangi" | "eski";
type Glosses = Record<string, Gloss[]>;

const NAVOIY_LUGAT = "B. Hasanov, «Navoiy asarlari uchun qisqacha lug'at» (1993)";

/** Renders **bold** set phrases of a dictionary definition. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>))}</>;
}

function GlossCard({ entries, onClose }: { entries: Gloss[]; onClose: () => void }) {
  const dictionary = entries.filter((g) => g.source === "hasanov");
  const { meanings } = useMeanings({ ids: dictionary.map((g) => g.id!) });
  const fromHasanov = dictionary.some((g) => meanings.has(g.id!));
  const blocks = dictionary.map((g) => ({ ...g, meaning: meanings.get(g.id!) ?? null }));
  // Without the dictionary's definitions, the site's own glossary still explains the word.
  const own = entries.find((g) => g.source === "glossary");
  if (own && !fromHasanov) {
    if (blocks.length) blocks[0].meaning = own.meaning;
    else blocks.push(own);
  }
  return (
    <span
      role="dialog"
      aria-label="Lug'at"
      className="absolute left-1/2 top-full z-20 mt-2 block w-72 -translate-x-1/2 cursor-auto rounded-xl border border-sand bg-paper p-4 text-left font-sans text-sm leading-snug text-ink-2 shadow-lg"
    >
      <span className="flex items-center justify-between gap-2 border-b border-rail pb-2">
        <span className="flex items-center gap-1.5 font-semibold text-navy">
          <Icon name="quote" size={15} />
          Lug'at
        </span>
        <button type="button" onClick={onClose} aria-label="Yopish" className="grid h-7 w-7 place-items-center rounded-full bg-cream-3 text-ink-3 hover:text-navy">
          <Icon name="close" size={14} />
        </button>
      </span>
      {blocks.map((g, i) => (
        <span key={i} className="mt-3 block">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <b className="font-serif text-base text-navy">{g.word}</b>
            {g.hom && <span className="text-xs text-ink-3">{g.hom}</span>}
            {g.arabic && <span className="nastaliq text-lg text-ink" dir="rtl" lang="ota">{g.arabic}</span>}
          </span>
          {g.meaning && <span className="mt-1 block"><Rich text={g.meaning} /></span>}
        </span>
      ))}
      {fromHasanov && <span className="mt-3 block border-t border-rail pt-2 text-xs text-ink-3">{NAVOIY_LUGAT}</span>}
    </span>
  );
}

function Word({ word, view, glosses, open, onOpen }: { word: string; view: View; glosses: Glosses | null; open: boolean; onOpen: (open: boolean) => void }) {
  const shown = view === "kirill" ? latinToCyrillic(word) : view === "yangi" ? toNewAlphabet(word) : word;
  const entries = glosses?.[normalizeToken(word)];
  if (!entries) return <>{shown}</>;
  // Punctuation stays outside the underline: devonavor, → devonavor + ","
  const [, lead, core, trail] = shown.match(/^([^\p{L}]*)(.*?)([^\p{L}']*)$/u) ?? ["", "", shown, ""];
  return (
    <>
    {lead}
    <span className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onOpen(!open)}
        className={`cursor-pointer underline decoration-dashed decoration-1 underline-offset-[0.35em] transition-colors ${open ? "text-navy decoration-gold" : "decoration-sand-2 hover:decoration-gold"}`}
      >
        {core}
      </button>
      {open && <GlossCard entries={entries} onClose={() => onOpen(false)} />}
    </span>
    {trail}
    </>
  );
}

function Line({ id, text, old, view, script, glosses, openId, setOpenId }: {
  id: string; text: string; old: string; view: View; script: Script; glosses: Glosses | null; openId: string | null; setOpenId: (id: string | null) => void;
}) {
  if (view === "eski") return <p>{old}</p>;
  const value = view === "lotin" ? toLatin(text, script) : text;
  return (
    <p>
      {value.split(/(\s+)/).map((part, i) =>
        /^\s*$/.test(part) ? (
          <Fragment key={i}>{part}</Fragment>
        ) : (
          <Word key={i} word={part} view={view} glosses={glosses} open={openId === `${id}:${i}`} onOpen={(o) => setOpenId(o ? `${id}:${i}` : null)} />
        ),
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
  glosses,
  poet,
  language,
  script,
  rtl,
}: {
  slug: string;
  stanzas: string[][];
  /** Old-script lines; null when the poem was not first written in the Arabic script. */
  oldStanzas: string[][] | null;
  glosses: Glosses;
  poet: string;
  language: string;
  script: Script;
  rtl: boolean;
}) {
  const [view, setView] = useState<View>("asl");
  const [plain, setPlain] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const canKirill = language === "uz";
  const canNew = language === "uz";
  const canLatin = script !== "latin";
  const hasGlosses = Object.keys(glosses).length > 0;
  const shownGlosses = hasGlosses && !plain && view !== "eski" ? glosses : null;
  const verseRtl = (rtl && view === "asl") || view === "eski";

  // One card at a time; Escape or a click elsewhere closes it.
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest("[role=dialog]") && !t.closest("button[aria-expanded]")) setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [openId]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-rail pb-3">
        {(
          <div className="flex flex-wrap rounded-md border border-sand p-0.5 text-sm" role="group" aria-label="Yozuv">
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
            {canNew && (
              <button type="button" aria-pressed={view === "yangi"} onClick={() => setView("yangi")} title="2027-yildan amal qiladigan lotin alifbosi" className={`rounded px-3 py-1 ${view === "yangi" ? "bg-cream-3 text-navy" : "text-ink-3"}`}>
                Yangi alifbo
              </button>
            )}
            {oldStanzas && (
              <button type="button" aria-pressed={view === "eski"} onClick={() => setView("eski")} className={`rounded px-3 py-1 ${view === "eski" ? "bg-cream-3 text-navy" : "text-ink-3"}`}>
                Eski yozuv
              </button>
            )}
          </div>
        )}
        {hasGlosses && view !== "eski" && (
          <button type="button" aria-pressed={!plain} onClick={() => setPlain((p) => !p)} className="rounded-full border border-sand px-3 py-1 text-sm text-ink-2 hover:bg-cream-2">
            {plain ? "Lug'atni yoqish" : "Lug'atni o'chirish"}
          </button>
        )}
        {view === "lotin" && <p className="text-xs text-ink-3">Avtomatik transliteratsiya.</p>}
        {view === "yangi" && <p className="text-xs text-ink-3">2026-yil 21-oktyabrdagi qonun bilan tasdiqlangan alifbo: Ö, Ğ, Ş, Ç.</p>}
        {hasGlosses && !plain && view !== "eski" && <p className="text-xs text-ink-3">Chizilgan soʻzni bosing — maʼnosi chiqadi.</p>}
        {view === "eski" && <p className="text-xs text-ink-3">Lug'atlar va imlo qoidalari asosida hozirgi matndan tiklangan; qo'lyozmadagi asl imlodan farq qilishi mumkin.</p>}
      </div>
      <ol className="mt-8 space-y-9">
        {stanzas.map((st, i) => {
          return (
            <li key={i} id={`b${i}`} className="text-center">
              <div
                className={`${view === "eski" ? "nastaliq" : "verse leading-[1.9]"} text-[1.25rem] sm:text-[1.35rem]`}
                dir={verseRtl ? "rtl" : undefined}
              >
                {st.map((l, k) => (
                  <Line key={k} id={`${i}.${k}`} text={l} old={oldStanzas?.[i][k] ?? l} view={view} script={script} glosses={shownGlosses} openId={openId} setOpenId={setOpenId} />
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
