"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { goToLogin, useSession } from "@/components/session";
import { LANGUAGES } from "@/content/taxonomy";
import type { PostItem } from "@/lib/social";

export function Composer({ onPosted }: { onPosted: (post: PostItem) => void }) {
  const { user, ready } = useSession();
  const [mode, setMode] = useState<"post" | "poem">("post");
  const [body, setBody] = useState("");
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("uz");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (ready && !user) {
    return (
      <div className="card p-6 text-center">
        <h2 className="font-serif text-xl">Jamoaga qo'shiling</h2>
        <p className="mt-1 text-sm text-ink-3">Shoirlarga obuna bo'ling, she'r va baytlar ulashing, sevganlaringizni saqlang.</p>
        <div className="mt-3 flex justify-center gap-2">
          <Link href="/royxat" className="btn btn-navy text-sm">Ro'yxatdan o'tish</Link>
          <Link href="/kirish" className="btn btn-white text-sm">Kirish</Link>
        </div>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return goToLogin();
    setBusy(true);
    setError("");
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: mode, body, title: mode === "poem" ? title : undefined, language: mode === "poem" ? language : undefined }),
    });
    const d = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok) return setError(d?.error?.message ?? "Yuborilmadi.");
    onPosted(d.post);
    setBody("");
    setTitle("");
  };

  return (
    <form onSubmit={submit} className="card p-4">
      <div className="flex gap-3">
        {user && <Avatar name={user.name} size={42} />}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-1 text-xs" role="group" aria-label="Post turi">
            {(["post", "poem"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-full px-3 py-1 ${mode === m ? "bg-solid text-on-solid" : "bg-cream-2 text-ink-2"}`}
              >
                {m === "post" ? "Fikr yoki bayt" : "O'z she'rim"}
              </button>
            ))}
          </div>
          {mode === "poem" && (
            <div className="flex flex-wrap gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                aria-label="She'r nomi"
                placeholder="She'r nomi"
                className="min-w-0 flex-1 rounded-md border border-sand bg-paper px-3 py-1.5 text-sm text-ink outline-none focus:border-sand-2"
              />
              <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Til" className="rounded-md border border-sand bg-paper px-2 py-1.5 text-sm text-ink-2">
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>
            </div>
          )}
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={mode === "poem" ? 6 : 3}
            maxLength={4000}
            aria-label="Matn"
            placeholder={mode === "poem" ? "Har bir misrani yangi qatordan yozing…" : "Bugun nima o'qiyapsiz? Bayt yoki fikringizni ulashing…"}
            className="w-full resize-y rounded-md border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-sand-2"
          />
          {error && <p className="text-sm text-warn" role="alert">{error}</p>}
          <div className="text-right">
            <button className="btn btn-navy !py-1.5 text-sm" disabled={busy || !body.trim()}>
              {busy ? "Yuborilmoqda…" : "Nashr qilish"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
