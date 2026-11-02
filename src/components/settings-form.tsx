"use client";

import { useEffect, useState } from "react";
import { goToLogin, useSession } from "@/components/session";
import { COUNTRIES } from "@/content/taxonomy";

export function SettingsForm() {
  const { user, ready, setUser } = useSession();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [country, setCountry] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (ready && !user) goToLogin();
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- form starts from the loaded account
      setName(user.name);
      setBio(user.bio);
      setCountry(user.country ?? "");
    }
  }, [ready, user]);

  if (!user) return <div className="skeleton mx-auto mt-10 h-64 max-w-md" />;

  const input = "mt-1 w-full rounded-md border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-sand-2";
  return (
    <form
      className="card mx-auto mt-10 max-w-md space-y-4 p-7"
      onSubmit={async (e) => {
        e.preventDefault();
        const res = await fetch("/api/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, bio, country }),
        });
        const d = await res.json();
        if (res.ok) {
          setUser(d.user);
          setMsg({ ok: true, text: "Saqlandi." });
        } else {
          setMsg({ ok: false, text: d?.error?.message ?? "Saqlanmadi." });
        }
      }}
    >
      <h1 className="font-serif text-3xl">Sozlamalar</h1>
      <label className="block text-sm text-ink-2">
        Ism-familiya
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required className={input} />
      </label>
      <label className="block text-sm text-ink-2">
        O'zingiz haqingizda
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} rows={4} className={input} />
      </label>
      <label className="block text-sm text-ink-2">
        Yurtingiz
        <select value={country} onChange={(e) => setCountry(e.target.value)} className={input}>
          <option value="">Tanlang…</option>
          {COUNTRIES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.native}</option>
          ))}
        </select>
      </label>
      {msg && <p className={`text-sm ${msg.ok ? "text-ok" : "text-warn"}`} role="status">{msg.text}</p>}
      <button className="btn btn-navy">Saqlash</button>
    </form>
  );
}
