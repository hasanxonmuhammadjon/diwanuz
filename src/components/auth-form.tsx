"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/components/session";
import { COUNTRIES } from "@/content/taxonomy";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { setUser } = useSession();
  const [fields, setFields] = useState({ login: "", name: "", username: "", email: "", password: "", country: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFields((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    const d = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok) return setError(d?.error?.message ?? "Xatolik yuz berdi.");
    setUser(d.user);
    const next = new URLSearchParams(window.location.search).get("next");
    // Only same-site paths, so a crafted link can't send people elsewhere after login.
    window.location.href = next && next.startsWith("/") && !next.startsWith("//") ? next : "/jamoa";
  };

  const input = "mt-1 w-full rounded-md border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-sand-2";

  return (
    <form onSubmit={submit} className="card mx-auto mt-10 w-full max-w-md space-y-4 p-7 shadow-lg">
      <h1 className="font-serif text-3xl">{mode === "login" ? "Kirish" : "Jamoaga qo'shilish"}</h1>
      <p className="text-sm text-ink-3">
        {mode === "login" ? "Obunalaringiz va saqlaganlaringiz sizni kutmoqda." : "Shoirlarga obuna bo'ling, baytlarni lentangizda o'qing, o'z she'rlaringizni ulashing."}
      </p>
      {mode === "login" ? (
        <label className="block text-sm text-ink-2">
          Foydalanuvchi nomi yoki e-pochta
          <input required autoComplete="username" value={fields.login} onChange={set("login")} className={input} />
        </label>
      ) : (
        <>
          <label className="block text-sm text-ink-2">
            Ism-familiya
            <input required minLength={2} maxLength={60} autoComplete="name" value={fields.name} onChange={set("name")} className={input} />
          </label>
          <label className="block text-sm text-ink-2">
            Foydalanuvchi nomi
            <input required pattern="[A-Za-z0-9_]{3,24}" title="3–24 ta lotin harf, raqam yoki _" autoComplete="username" value={fields.username} onChange={set("username")} className={input} />
          </label>
          <label className="block text-sm text-ink-2">
            E-pochta
            <input required type="email" autoComplete="email" value={fields.email} onChange={set("email")} className={input} />
          </label>
          <label className="block text-sm text-ink-2">
            Yurtingiz
            <select value={fields.country} onChange={set("country")} className={input}>
              <option value="">Tanlang…</option>
              {COUNTRIES.map((c) => (
                <option key={c.slug} value={c.slug}>{c.native}</option>
              ))}
            </select>
          </label>
        </>
      )}
      <label className="block text-sm text-ink-2">
        Parol
        <input required type="password" minLength={mode === "register" ? 8 : undefined} autoComplete={mode === "login" ? "current-password" : "new-password"} value={fields.password} onChange={set("password")} className={input} />
      </label>
      {error && <p className="text-sm text-warn" role="alert">{error}</p>}
      <button className="btn btn-navy w-full" disabled={busy}>
        {busy ? "Kuting…" : mode === "login" ? "Kirish" : "Ro'yxatdan o'tish"}
      </button>
      <p className="text-center text-sm text-ink-3">
        {mode === "login" ? (
          <>Hisobingiz yo'qmi? <Link href="/royxat" className="text-gold hover:underline">Ro'yxatdan o'ting</Link></>
        ) : (
          <>Hisobingiz bormi? <Link href="/kirish" className="text-gold hover:underline">Kiring</Link></>
        )}
      </p>
    </form>
  );
}
