"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { currentLocale, LOCALES, setLocale } from "@/components/locale";
import { Avatar } from "@/components/avatar";
import { useSession } from "@/components/session";
import { NAV } from "@/content/site";

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the theme set before hydration
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);
  return (
    <button
      type="button"
      aria-label={dark ? "Kunduzgi rejim" : "Tungi rejim"}
      title={dark ? "Kunduzgi rejim" : "Tungi rejim"}
      onClick={() => {
        const next = !dark;
        setDark(next);
        if (next) document.documentElement.dataset.theme = "dark";
        else delete document.documentElement.dataset.theme;
        try {
          localStorage.setItem("theme", next ? "dark" : "light");
        } catch {
          // Private mode: the choice lasts for this page only.
        }
      }}
      className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-[var(--hero-ink)] hover:bg-white/10"
    >
      <Icon name={dark ? "sun" : "moon"} size={17} />
    </button>
  );
}

function WorldMenu() {
  const [open, setOpen] = useState(false);
  const [locale, setCurrent] = useState("uz");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved language is only known in the browser
    setCurrent(currentLocale());
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-label="Til va yurt"
        title="Til va yurt"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-1 rounded-full border border-white/25 px-2.5 text-xs font-semibold uppercase text-[var(--hero-ink)] hover:bg-white/10"
        data-noi18n
      >
        <Icon name="globe" size={16} />
        {locale}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-52 card p-1.5 text-sm shadow-xl">
          <ul data-noi18n>
            {LOCALES.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  onClick={() => setLocale(l.code)}
                  aria-current={l.code === locale}
                  className={`block w-full rounded px-3 py-1.5 text-left hover:bg-cream-2 ${l.code === locale ? "font-semibold text-navy" : "text-ink-2"}`}
                >
                  {l.name}
                </button>
              </li>
            ))}
          </ul>
          <Link href="/davlatlar" className="mt-1 block rounded border-t border-rail px-3 py-2 text-gold hover:bg-cream-2">Turkiy davlatlar</Link>
        </div>
      )}
    </div>
  );
}

/** On a phone the header has no room for the sign-in links; they sit at the top of the menu. */
function MobileAccount({ onNavigate }: { onNavigate: () => void }) {
  const { user, ready } = useSession();
  if (!ready || user) return null;
  return (
    <>
      <Link href="/kirish" onClick={onNavigate} className="px-1 py-1.5 text-sm text-[var(--hero-ink)] hover:underline">
        Kirish
      </Link>
      <Link href="/royxat" onClick={onNavigate} className="rounded-md bg-[#f7efe9] px-3 py-1.5 text-sm font-semibold text-[#3b1715] hover:bg-white">
        Qo'shilish
      </Link>
    </>
  );
}

function UserMenu() {
  const { user, ready, logout } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  if (!ready) return <div className="hidden h-9 w-24 sm:block" />;
  if (!user) {
    return (
      <div className="flex items-center gap-1.5">
        <Link href="/kirish" className="hidden sm:inline-block whitespace-nowrap px-2 py-1.5 text-sm text-[var(--hero-ink)] hover:underline">
          Kirish
        </Link>
        <Link href="/royxat" className="hidden sm:inline-block whitespace-nowrap rounded-md bg-[#f7efe9] px-3 py-1.5 text-sm font-semibold text-[#3b1715] hover:bg-white">
          Qo'shilish
        </Link>
      </div>
    );
  }
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-expanded={open} aria-label="Hisob menyusi" onClick={() => setOpen((o) => !o)} className="block">
        <Avatar name={user.name} size={36} />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 card p-1.5 shadow-xl text-sm">
          <p className="px-3 py-2 font-semibold text-navy truncate">
            {user.name}
            <span className="block text-xs font-normal text-ink-3">@{user.username}</span>
          </p>
          <Link href={`/u/${user.username}`} className="block rounded px-3 py-2 text-ink-2 hover:bg-cream-2">Profilim</Link>
          <Link href="/jamoa?tab=following" className="block rounded px-3 py-2 text-ink-2 hover:bg-cream-2">Obunalarim lentasi</Link>
          <Link href="/sozlamalar" className="block rounded px-3 py-2 text-ink-2 hover:bg-cream-2">Sozlamalar</Link>
          <button type="button" onClick={() => logout()} className="block w-full rounded px-3 py-2 text-left text-warn hover:bg-cream-2">
            Chiqish
          </button>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-40 shadow-md" style={{ background: "var(--header)" }}>
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-4 px-4">
        <Logo />
        <nav className="hidden min-[1200px]:flex items-center gap-0.5 whitespace-nowrap text-[0.9rem]" aria-label="Asosiy menyu">
          {NAV.map((n) =>
            "items" in n ? (
              <div key={n.label} className="group relative">
                <Link href={n.href} className="flex items-center gap-1 rounded px-2.5 py-2 text-[var(--hero-ink)] hover:bg-white/10">
                  {n.label}
                  <Icon name="chevron" size={14} />
                </Link>
                <div className="invisible absolute left-0 top-full z-50 w-56 pt-1 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="card p-1.5 shadow-xl">
                    {n.items.map((i) => (
                      <Link key={i.href + i.label} href={i.href} className="block rounded px-3 py-2 text-sm text-ink-2 hover:bg-cream-2 hover:text-navy">
                        {i.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link key={n.href} href={n.href} className="flex items-center gap-1.5 rounded px-2.5 py-2 text-[var(--hero-ink)] hover:bg-white/10">
                {n.label}
                {"badge" in n && <span className="rounded bg-[#b5654b] px-1.5 py-0.5 text-[0.65rem] font-semibold leading-none text-white">{n.badge}</span>}
              </Link>
            ),
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            aria-label="Qidirish"
            onClick={() => setSearching((s) => !s)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-[var(--hero-ink)] hover:bg-white/10"
          >
            <Icon name="search" size={17} />
          </button>
          <WorldMenu />
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <UserMenu />
          <button
            type="button"
            className="min-[1200px]:hidden grid h-9 w-9 place-items-center rounded-full border border-white/25 text-[var(--hero-ink)]"
            aria-expanded={mobile}
            aria-label="Menyu"
            onClick={() => setMobile((m) => !m)}
          >
            <Icon name={mobile ? "close" : "menu"} size={18} />
          </button>
        </div>
      </div>
      {searching && (
        <form
          role="search"
          className="border-t border-white/15 px-4 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) {
              setSearching(false);
              router.push(`/qidiruv?q=${encodeURIComponent(q.trim())}`);
            }
          }}
        >
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Qidiruv"
            placeholder="She'r, shoir yoki bayt qidiring…"
            className="mx-auto block w-full max-w-2xl rounded-md bg-paper px-4 py-2.5 text-ink outline-none"
          />
        </form>
      )}
      {mobile && (
        <nav className="min-[1200px]:hidden max-h-[75vh] overflow-auto border-t border-white/15 px-4 py-3" aria-label="Mobil menyu">
          <div className="flex items-center gap-2 border-b border-white/15 pb-3 sm:hidden">
            <MobileAccount onNavigate={() => setMobile(false)} />
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </div>
          {NAV.map((n) => (
            <div key={n.label} className="py-1">
              <Link href={n.href} onClick={() => setMobile(false)} className="block py-1.5 font-semibold text-[var(--hero-ink)]">
                {n.label}
              </Link>
              {"items" in n && (
                <div className="grid grid-cols-2 gap-x-3 pb-1">
                  {n.items.map((i) => (
                    <Link key={i.href + i.label} href={i.href} onClick={() => setMobile(false)} className="py-1 text-sm text-[var(--hero-ink)]/80">
                      {i.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
