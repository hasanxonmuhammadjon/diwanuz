"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Opens the presentation mode with the demo code; `/demo?kod=…` fills and submits it. */
export function DemoForm() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("kod") ?? "");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const tried = useRef(false);

  const submit = async (value: string) => {
    setState("busy");
    try {
      const res = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: value }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Xatolik");
      setState("ok");
    } catch (err) {
      setState("error");
      setMessage((err as Error).message);
    }
  };

  useEffect(() => {
    const fromLink = params.get("kod");
    if (fromLink && !tried.current) {
      tried.current = true;
      void submit(fromLink);
    }
  }, [params]);

  if (state === "ok") {
    return (
      <div className="card space-y-3 p-6">
        <p className="font-serif text-xl text-navy">Taqdimot rejimi yoqildi</p>
        <p className="text-sm text-ink-2">Endi she'rlardagi chizilgan so'zlar va Navoiy lug'ati ma'nolari bilan ko'rinadi.</p>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/sher/uz-navoiy-on-sakiz-ming-olam-oshubi" className="btn-navy rounded-full px-4 py-2">Navoiy g'azalini ochish</Link>
          <Link href="/lugat/navoiy" className="rounded-full border border-sand px-4 py-2 text-ink-2 hover:bg-cream-2">Navoiy lug'ati</Link>
        </div>
      </div>
    );
  }
  return (
    <form
      className="card space-y-4 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        void submit(code);
      }}
    >
      <label htmlFor="demo-code" className="block font-serif text-lg text-navy">Kod</label>
      <input
        id="demo-code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        autoComplete="off"
        className="w-full rounded-lg border border-sand bg-cream px-4 py-2.5 text-lg text-ink outline-none focus:border-gold"
      />
      {state === "error" && <p className="text-sm text-warn">{message}</p>}
      <button type="submit" disabled={state === "busy" || !code.trim()} className="btn-navy rounded-full px-5 py-2 disabled:opacity-60">
        {state === "busy" ? "Tekshirilmoqda…" : "Kirish"}
      </button>
    </form>
  );
}
