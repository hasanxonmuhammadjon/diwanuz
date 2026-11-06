import Link from "next/link";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "Shoirlar",
    links: [
      { href: "/shoirlar/xalqlar", label: "Xalqlar" },
      { href: "/shoirlar/davrlar", label: "Davrlar" },
      { href: "/shoirlar/shoiralar", label: "Shoiralar" },
      { href: "/shoirlar", label: "Barcha shoirlar" },
    ],
  },
  {
    title: "She'rlar",
    links: [
      { href: "/mavzular", label: "Mavzular" },
      { href: "/vaznlar", label: "Vaznlar" },
      { href: "/qofiyalar", label: "Qofiyalar" },
      { href: "/tasodifiy", label: "Tasodifiy she'r" },
    ],
  },
  {
    title: "Jamoa",
    links: [
      { href: "/jamoa", label: "Lenta" },
      { href: "/iqtiboslar", label: "Iqtiboslar" },
      { href: "/lugat", label: "She'riy lug'at" },
      { href: "/royxat", label: "Qo'shilish" },
    ],
  },
  {
    title: "Loyihalar",
    links: [
      { href: "/loyihalar/yozuv", label: "Yozuv o'girgich" },
      { href: "/oqish", label: "Qo'lyozma o'qish" },
      { href: "/kitob", label: "Navoiy kutubxonasi" },
      { href: "/lugat/navoiy", label: "Navoiy lug'ati" },
      { href: "/qolyozmalar", label: "Qo'lyozmalar" },
      { href: "/aruz", label: "Aruz skaneri" },
      { href: "/dataset", label: "Ochiq dataset" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-12" style={{ background: "var(--header)" }}>
      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-12 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-[var(--hero-ink)]/75">
            Turkiy xalqlar she'riyatining ochiq kutubxonasi: bir joyda, ko'p tilda, hamma uchun.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <h3 className="font-sans text-sm font-semibold text-[var(--hero-ink)]">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[var(--hero-ink)]/70 hover:text-[var(--hero-ink)]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1180px] px-4 py-4 text-xs text-[var(--hero-ink)]/60">
          She'r matnlari ochiq manbalardan olingan; har bir she'r sahifasida manbasi ko'rsatilgan.{" "}
          <Link href="/rasmlar" className="underline hover:text-[var(--hero-ink)]">Rasmlar mualliflari</Link>
          {" · "}
          <a href="/taqdimot/Turkiy-Devon-milliy-AI.pdf" target="_blank" rel="noopener" className="underline hover:text-[var(--hero-ink)]">Loyiha taqdimoti (PDF)</a>
          {" · "}
          <a href="/taqdimot/Turkiy-Devon-milliy-AI.pptx" className="underline hover:text-[var(--hero-ink)]">PPTX</a>
        </p>
      </div>
    </footer>
  );
}
