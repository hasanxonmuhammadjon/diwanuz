"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";

type Result = { from: "cyrillic" | "latin" | "new"; latin: string; cyrillic: string; yangi: string; old: string };

const SAMPLE = "Qaro ko'zum, kelu mardumlug' emdi fan qilg'il,\nKo'zum qarosida mardum kibi vatan qilg'il.";
const FROM_LABEL = { cyrillic: "Kirill", latin: "Lotin (1995)", new: "Yangi alifbo (2027)" } as const;

function Output({ title, note, text, rtl = false }: { title: string; note?: string; text: string; rtl?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: the text stays selectable.
    }
  };
  return (
    <section className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg text-navy">{title}</h2>
          {note && <p className="text-xs text-ink-3">{note}</p>}
        </div>
        <button type="button" onClick={copy} disabled={!text} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-sand px-3 py-1 text-xs text-ink-2 hover:bg-cream-2 disabled:opacity-50">
          <Icon name={copied ? "check" : "repost"} size={14} />
          {copied ? "Nusxalandi" : "Nusxa olish"}
        </button>
      </div>
      <p className={`mt-3 min-h-[5rem] whitespace-pre-wrap break-words ${rtl ? "nastaliq text-xl leading-[2.4]" : "verse text-lg leading-relaxed"}`} dir={rtl ? "rtl" : undefined} lang={rtl ? "ota" : undefined}>
        {text}
      </p>
    </section>
  );
}

export function ScriptConverter() {
  const [text, setText] = useState(SAMPLE);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Convert as the reader types, a moment after they pause.
  useEffect(() => {
    if (!text.trim()) return;
    let live = true;
    const t = setTimeout(async () => {
      try {
        const res = await fetch("/api/yozuv", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
        const json = await res.json();
        if (!live) return;
        if (!res.ok) throw new Error(json?.error?.message ?? "Xatolik");
        setResult(json);
        setError(null);
      } catch (err) {
        if (live) setError((err as Error).message);
      }
    }, 350);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [text]);

  const shown = text.trim() ? result : null;
  return (
    <div className="space-y-6">
      <div className="card p-5">
        <label htmlFor="yozuv-input" className="font-serif text-lg text-navy">Matn</label>
        <p className="text-xs text-ink-3">Kirill, lotin yoki yangi alifbodagi o'zbekcha matnni yozing yoki joylashtiring — yozuv o'zi aniqlanadi.</p>
        <textarea
          id="yozuv-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          maxLength={5000}
          className="mt-3 w-full rounded-lg border border-sand bg-cream px-4 py-3 text-lg leading-relaxed text-ink outline-none focus:border-gold"
        />
        <p className="mt-1 text-xs text-ink-3" aria-live="polite">
          {error ? <span className="text-warn">{error}</span> : shown ? `Aniqlangan yozuv: ${FROM_LABEL[shown.from]}` : ""}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Output title="Lotin (amaldagi)" note="1995-yilgi alifbo" text={shown?.latin ?? ""} />
        <Output title="Yangi alifbo" note="2027-yil 22-apreldan: Ö, Ğ, Ş, Ç" text={shown?.yangi ?? ""} />
        <Output title="Kirill" text={shown?.cyrillic ?? ""} />
        <Output title="Eski o'zbek yozuvi" note="Lug'atlar, so'ng imlo qoidalari asosida; qo'lyozmadagi imlodan farq qilishi mumkin" text={shown?.old ?? ""} rtl />
      </div>
    </div>
  );
}
