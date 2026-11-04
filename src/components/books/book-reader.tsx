"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";
import type { TocEntry } from "@/lib/navoiy-asarlar";
import { latinToCyrillic } from "@/lib/translit/cyrillic";
import { toNewAlphabet, uzCyrillicToLatin } from "@/lib/translit/uzbek";

/** h heading, c chapter numeral, t chapter title, e numbered entry, n poem number, v verse line, p prose, s break between poems. */
type Block = [kind: "h" | "c" | "t" | "e" | "n" | "v" | "p" | "s", text: string];
type Page = { n: number; b: Block[] };
type View = "lotin" | "kirill" | "yangi" | "eski";
type Poem = { p: number; k?: number; first: string };
/** A block in the stored old script: its text and one source letter per word (d, g, a, r, o), or null for numerals and breaks. */
type OldBlock = [text: string, tags: string] | null;

const VIEWS: { id: View; label: string }[] = [
  { id: "lotin", label: "Lotin" },
  { id: "kirill", label: "Кирилл" },
  { id: "yangi", label: "Yangi alifbo" },
  { id: "eski", label: "Eski yozuv" },
];
const PERSIAN_VIEWS: { id: View; label: string }[] = [
  { id: "kirill", label: "Кирилл" },
  { id: "eski", label: "Fors yozuvi" },
];

// One run of letters per word in the stored old script (parts of one word are joined by no-break spaces).
const OLD_WORD = /([\u0621-\u064a\u0671-\u06d3\u06fa-\u06ff\u200c\u00a0]+)/;

/** The stored old-script text, with the words only sound rules spelt marked for the reader to check. */
function OldText({ block, marks }: { block: [string, string]; marks: boolean }) {
  const [text, tags] = block;
  if (!marks || !/[ar]/.test(tags)) return <>{text}</>;
  const parts = text.split(OLD_WORD);
  if ((parts.length - 1) / 2 !== tags.length) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) => {
        const tag = i % 2 === 1 ? tags[(i - 1) / 2] : "";
        if (tag === "r")
          return <span key={i} title="Lugʻatlarda topilmadi: qoida boʻyicha yozilgan" className="underline decoration-warn decoration-dotted decoration-2 underline-offset-[0.5em]">{part}</span>;
        if (tag === "a")
          return <span key={i} title="Lugʻatlarda topilmadi: AI taklifi, mutaxassis tekshiruvi kutilmoqda" className="underline decoration-gold decoration-dotted decoration-2 underline-offset-[0.5em]">{part}</span>;
        return part;
      })}
    </>
  );
}

// The contents panel starts open on a wide screen and folded on a phone.
const WIDE = "(min-width: 1024px)";
const onWidthChange = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

function render(text: string, view: View, persian: boolean): string {
  if (persian || view === "kirill") return text;
  const latin = uzCyrillicToLatin(text);
  return view === "yangi" ? toNewAlphabet(latin) : latin;
}

/** The last entry that starts at or before the page. */
function lastAtOrBefore(starts: { p: number }[], page: number): number {
  let at = -1;
  for (let i = 0; i < starts.length && starts[i].p <= page; i++) at = i;
  return at;
}

function tocLabel(e: TocEntry, persian: boolean): string {
  const t = render(e.t, "lotin", persian);
  return e.c && e.x ? `${t}. ${render(e.x, "lotin", persian)}` : t;
}

/** Every poem of a devon with its first line, the way a devon's index of first lines works. */
function poemsOf(pages: Page[]): Poem[] {
  const out: Poem[] = [];
  let open: { p: number; k?: number } | null = null;
  for (const page of pages) {
    for (const [kind, text] of page.b) {
      if (kind === "h" || kind === "s") open = { p: page.n };
      else if (kind === "n") open = { p: page.n, k: Number(text) };
      else if (kind === "v" && open) {
        out.push({ ...open, first: text });
        open = null;
      } else if (kind !== "v") open = null;
    }
  }
  return out;
}

/** Where the words of the book's old-script text came from, in percent. */
function OldSources({ stats }: { stats: Record<string, number> }) {
  const total = Object.values(stats).reduce((a, b) => a + b, 0) || 1;
  const pct = (k: string) => Math.round((100 * (stats[k] ?? 0)) / total);
  const parts = [
    stats.o ? `asl matndan ${pct("o")}%` : null,
    `lugʻatdan ${pct("d")}%`,
    `lugʻat oʻzagi va grammatika ${pct("g")}%`,
    stats.a ? `AI taklifi ${pct("a")}%` : null,
    `taxmin ${pct("r")}%`,
  ].filter(Boolean);
  return (
    <span>
      Soʻzlar: {parts.join(" · ")}{" "}
      <Link href="/kitob/eski-yozuv" className="text-gold hover:underline">Batafsil</Link>
    </span>
  );
}

function PageBody({ blocks, view, persian, old, marks }: { blocks: Block[]; view: View; persian: boolean; old: OldBlock[] | null; marks: boolean }) {
  const rtl = !!old;
  // In the old script every block keeps the nastaliq face and its tall line height; the serif and
  // verse classes of the Latin page would override both.
  const serif = rtl ? "" : "font-serif";
  return (
    <div data-noi18n dir={rtl ? "rtl" : undefined} className={rtl ? "nastaliq text-[1.35rem]" : persian ? "text-[1.15rem]" : ""}>
      {blocks.map(([kind, raw], i) => {
        const stored = old?.[i];
        const text = stored ? <OldText block={stored} marks={marks} /> : render(raw, view, persian);
        switch (kind) {
          case "h":
            return <h3 key={i} className={`mt-8 text-center ${serif} text-xl font-bold text-navy first:mt-0`}>{text}</h3>;
          case "c":
            return <p key={i} className="mt-10 text-center font-serif text-lg text-gold first:mt-0">{raw}</p>;
          case "t":
            return <p key={i} className={`mx-auto mt-2 max-w-2xl text-center text-[0.98rem] text-ink-2 ${rtl ? "" : "italic leading-relaxed"}`}>{text}</p>;
          case "e":
            return <h4 key={i} className={`mt-6 ${serif} text-lg font-bold text-navy first:mt-0`}>{text}</h4>;
          case "n":
            return <p key={i} className="mt-7 text-center font-sans text-sm font-semibold tabular-nums text-gold first:mt-0">{raw}</p>;
          case "s":
            return <p key={i} aria-hidden="true" className="my-6 text-center font-sans text-xs tracking-[0.8em] text-gold">***</p>;
          case "v":
            return <p key={i} className={rtl ? "text-center" : "verse text-center text-[1.15rem] leading-[1.9]"}>{text}</p>;
          default:
            return <p key={i} className={rtl ? "mt-2 text-justify" : "mt-2 text-justify indent-6 leading-relaxed"}>{text}</p>;
        }
      })}
    </div>
  );
}

export function BookReader({ slug, persian, devon, pages, toc, poems, oldStats }: {
  slug: string;
  persian: boolean;
  /** A devon gets an index of its poems' first lines next to the contents. */
  devon: boolean;
  pages: number[];
  toc: TocEntry[];
  poems: { p: number; k: number }[];
  /** How many words of the stored old script came from each source (d, g, r, o). */
  oldStats?: Record<string, number>;
}) {
  const params = useSearchParams();
  const [book, setBook] = useState<Page[] | null>(null);
  const [failed, setFailed] = useState(false);
  // A link can open the book at a page: ?bet=N.
  const [at, setAt] = useState(() => Math.max(0, pages.indexOf(Number(params.get("bet")))));
  const [view, setView] = useState<View>(persian ? "kirill" : "lotin");
  const [eski, setEski] = useState<Map<number, OldBlock[]> | null>(null);
  const [marks, setMarks] = useState(false);
  const [tab, setTab] = useState<"toc" | "poems">(devon ? "poems" : "toc");
  const wide = useSyncExternalStore(onWidthChange, () => window.matchMedia(WIDE).matches, () => true);
  const [panelToggled, setPanelOpen] = useState<boolean | null>(null);
  const panelOpen = panelToggled ?? wide;
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ n: number; snippet: string }[] | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const page = pages[at];

  useEffect(() => {
    let live = true;
    fetch(`/navoiy/${slug}.json`)
      .then((r) => r.json())
      .then((json: { pages: Page[] }) => live && setBook(json.pages))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [slug]);

  const byNumber = useMemo(() => new Map(book?.map((p) => [p.n, p])), [book]);
  const firstLines = useMemo(() => (devon && book ? poemsOf(book) : []), [devon, book]);

  const go = useCallback(
    (idx: number) => {
      const next = Math.max(0, Math.min(pages.length - 1, idx));
      setAt(next);
      window.history.replaceState(null, "", `?bet=${pages[next]}`);
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [pages],
  );
  const goPage = (n: number) => {
    const idx = pages.findIndex((p) => p >= n);
    go(idx < 0 ? pages.length - 1 : idx);
  };

  // ← and → turn the page unless the reader is typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "ArrowRight") go(at + 1);
      if (e.key === "ArrowLeft") go(at - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, go]);

  // The old script is written once for the whole book (scripts/navoiy-asarlar/old-script.ts) and
  // loaded the first time the reader asks for it.
  const current = byNumber.get(page);
  useEffect(() => {
    if (view !== "eski" || eski) return;
    let live = true;
    fetch(`/navoiy-eski/${slug}.json`)
      .then((r) => r.json())
      .then((json: { pages: { n: number; b: OldBlock[] }[] }) => live && setEski(new Map(json.pages.map((p) => [p.n, p.b]))))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [view, eski, slug]);

  const section = lastAtOrBefore(toc, page);
  const q = filter.trim().toLowerCase();
  const shownToc = toc.map((e, i) => ({ e, i, label: tocLabel(e, persian) })).filter((x) => !q || x.label.toLowerCase().includes(q));
  const shownPoems = firstLines
    .map((p, i) => ({ ...p, i, label: render(p.first, "lotin", persian) }))
    .filter((x) => !q || x.label.toLowerCase().includes(q) || String(x.k) === q);

  // Keep the highlighted line of the contents in view as the pages turn.
  useEffect(() => {
    const ol = list.current;
    const active = ol?.querySelector<HTMLElement>("[aria-current]");
    if (ol && active) ol.scrollTop = active.offsetTop - ol.clientHeight / 3;
  }, [page, tab, book, panelOpen]);

  const search = () => {
    if (!book || query.trim().length < 2) return;
    const needles = [query.trim().toLowerCase(), latinToCyrillic(query.trim()).toLowerCase()];
    const out: { n: number; snippet: string }[] = [];
    for (const p of book) {
      const text = p.b.map(([, t]) => t).join(" ");
      const lower = text.toLowerCase();
      const hit = needles.map((x) => lower.indexOf(x)).find((i) => i >= 0);
      if (hit !== undefined) {
        out.push({ n: p.n, snippet: render(text.slice(Math.max(0, hit - 40), hit + 80), view === "eski" ? "lotin" : view, persian) });
        if (out.length >= 60) break;
      }
    }
    setResults(out);
  };

  const tabClass = (on: boolean) => `rounded px-3 py-1 ${on ? "bg-cream-3 text-navy" : "text-ink-3 hover:text-ink-2"}`;
  return (
    <div ref={top} className="grid scroll-mt-24 gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <aside>
        <details open={panelOpen} onToggle={(e) => setPanelOpen(e.currentTarget.open)} className="card p-4 lg:sticky lg:top-20">
          <summary className="cursor-pointer font-serif text-lg text-navy">Mundarija</summary>
          {devon && (
            <div className="mt-3 flex rounded-md border border-sand p-0.5 text-sm" role="tablist">
              <button type="button" role="tab" aria-selected={tab === "poems"} onClick={() => setTab("poems")} className={tabClass(tab === "poems")}>
                Sheʼrlar {firstLines.length > 0 && <span className="text-xs tabular-nums text-ink-3">{firstLines.length}</span>}
              </button>
              <button type="button" role="tab" aria-selected={tab === "toc"} onClick={() => setTab("toc")} className={tabClass(tab === "toc")}>
                Boʻlimlar <span className="text-xs tabular-nums text-ink-3">{toc.length}</span>
              </button>
            </div>
          )}
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={tab === "poems" ? "Birinchi misra yoki raqam…" : "Mundarijadan izlash…"}
            className="mt-3 w-full rounded-md border border-sand bg-cream px-3 py-1.5 text-sm outline-none focus:border-gold"
          />
          <ol ref={list} data-noi18n className="relative mt-3 max-h-[60vh] space-y-0.5 overflow-y-auto pr-1 text-sm">
            {tab === "toc"
              ? shownToc.map(({ e, i, label }) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => goPage(e.p)}
                      aria-current={i === section ? "true" : undefined}
                      className={`flex w-full items-baseline justify-between gap-2 rounded px-2 py-1 text-left ${i === section ? "bg-cream-3 text-navy" : "text-ink-2 hover:bg-cream-2"} ${e.e || e.c ? "" : "font-semibold"}`}
                    >
                      <span className="line-clamp-2">{label}</span>
                      <span className="shrink-0 text-xs tabular-nums text-ink-3">{e.p}</span>
                    </button>
                  </li>
                ))
              : shownPoems.map((x) => (
                  <li key={x.i}>
                    <button
                      type="button"
                      onClick={() => goPage(x.p)}
                      aria-current={x.p === page ? "true" : undefined}
                      className={`flex w-full items-baseline gap-2 rounded px-2 py-1 text-left ${x.p === page ? "bg-cream-3 text-navy" : "text-ink-2 hover:bg-cream-2"}`}
                    >
                      {x.k !== undefined && <span className="w-8 shrink-0 text-right text-xs tabular-nums text-gold">{x.k}</span>}
                      <span className="line-clamp-1">{x.label}</span>
                    </button>
                  </li>
                ))}
            {tab === "poems" && !book && <li className="px-2 py-1 text-ink-3">Yuklanmoqda…</li>}
          </ol>
          {poems.length > 0 && (
            <form
              className="mt-4 flex items-center gap-2 border-t border-rail pt-3 text-sm"
              onSubmit={(e) => {
                e.preventDefault();
                const k = Number(new FormData(e.currentTarget).get("k"));
                const hit = poems.find((p) => p.k === k);
                if (hit) goPage(hit.p);
              }}
            >
              <label htmlFor="poem-no" className="text-ink-2">Sheʼr №</label>
              <input id="poem-no" name="k" type="number" min={1} className="w-20 rounded-md border border-sand bg-cream px-2 py-1 outline-none focus:border-gold" />
              <button type="submit" className="rounded-full border border-sand px-3 py-1 text-ink-2 hover:bg-cream-2">Ochish</button>
            </form>
          )}
        </details>
      </aside>

      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-md border border-sand p-0.5 text-sm" role="group" aria-label="Yozuv">
            {(persian ? PERSIAN_VIEWS : VIEWS).map((v) => (
              <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} className={tabClass(view === v.id)}>
                {v.label}
              </button>
            ))}
          </div>
          <form
            className="ml-auto flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
          >
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Kitobdan qidirish…" className="w-48 rounded-full border border-sand bg-cream px-4 py-1.5 text-sm outline-none focus:border-gold" />
            <button type="submit" aria-label="Kitobdan qidirish" className="grid h-8 w-8 place-items-center rounded-full border border-sand text-ink-2 hover:bg-cream-2">
              <Icon name="search" size={15} />
            </button>
          </form>
        </div>

        {view === "eski" && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-rail bg-cream-2 px-4 py-2 text-xs text-ink-2">
            {oldStats && <OldSources stats={oldStats} />}
            <label className="ml-auto flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={marks} onChange={(e) => setMarks(e.target.checked)} className="accent-[var(--gold)]" />
              Taxminlarni koʻrsatish
            </label>
            {marks && (
              <span className="flex basis-full justify-end gap-4">
                <span className="underline decoration-gold decoration-dotted decoration-2 underline-offset-4">AI taklifi</span>
                <span className="underline decoration-warn decoration-dotted decoration-2 underline-offset-4">qoida boʻyicha taxmin</span>
              </span>
            )}
          </div>
        )}

        {results && (
          <div className="card p-4 text-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-navy">{results.length ? `${results.length}${results.length >= 60 ? "+" : ""} ta bet topildi` : "Topilmadi"}</p>
              <button type="button" onClick={() => setResults(null)} aria-label="Yopish" className="text-ink-3 hover:text-navy">
                <Icon name="close" size={15} />
              </button>
            </div>
            <ul data-noi18n className="mt-2 max-h-64 space-y-1 overflow-y-auto">
              {results.map((r) => (
                <li key={r.n}>
                  <button type="button" onClick={() => goPage(r.n)} className="w-full rounded px-2 py-1 text-left hover:bg-cream-2">
                    <span className="mr-2 tabular-nums text-gold">{r.n}-bet</span>
                    <span className="text-ink-2">…{r.snippet}…</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <article className="card px-6 py-8 sm:px-12">
          <p className="mb-6 flex items-center justify-between gap-3 border-b border-rail pb-3 text-xs text-ink-3">
            <span data-noi18n className="truncate">{section >= 0 ? tocLabel(toc[section], persian) : ""}</span>
            <span className="shrink-0 tabular-nums">{page}-bet</span>
          </p>
          {failed ? (
            <p className="text-center text-warn">Kitob yuklanmadi. Sahifani yangilab koʻring.</p>
          ) : !current ? (
            <p className="text-center text-ink-3">Yuklanmoqda…</p>
          ) : (
            <>
              <PageBody blocks={current.b} view={view} persian={persian} old={view === "eski" ? eski?.get(page) ?? null : null} marks={marks} />
              {view === "eski" && !eski && <p className="mt-4 text-center text-xs text-ink-3">Eski yozuv yuklanmoqda…</p>}
            </>
          )}
        </article>

        <nav aria-label="Varaqlash" className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className="rounded-full border border-sand px-4 py-2 text-sm text-ink-2 hover:bg-cream-2 disabled:opacity-40">
            ← Oldingi
          </button>
          <form
            className="flex items-center gap-2 text-sm text-ink-3"
            onSubmit={(e) => {
              e.preventDefault();
              goPage(Number(new FormData(e.currentTarget).get("bet")));
            }}
          >
            <label htmlFor="bet">Bet</label>
            <input key={page} id="bet" name="bet" type="number" defaultValue={page} className="w-20 rounded-md border border-sand bg-cream px-2 py-1 text-center tabular-nums text-ink outline-none focus:border-gold" />
            <span className="tabular-nums">/ {pages[pages.length - 1]}</span>
          </form>
          <button type="button" onClick={() => go(at + 1)} disabled={at === pages.length - 1} className="rounded-full border border-sand px-4 py-2 text-sm text-ink-2 hover:bg-cream-2 disabled:opacity-40">
            Keyingi →
          </button>
        </nav>
        <p className="hidden text-center text-xs text-ink-3 sm:block">Klaviaturadagi ← → tugmalari bilan ham varaqlash mumkin.</p>
      </div>
    </div>
  );
}
