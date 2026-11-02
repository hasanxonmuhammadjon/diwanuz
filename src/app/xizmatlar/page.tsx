import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { Icon } from "@/components/icon";

export const metadata: Metadata = { title: "Xizmatlar" };

const SERVICES = [
  { href: "/oqish", icon: "scroll", t: "Qo'lyozma o'qish", d: "Arab yozuvidagi qo'lyozma rasmini yuklang: AI satrlarni topadi, o'qiydi va lotin yozuviga o'giradi. Natijani tuzatib, eksport qilishingiz mumkin." },
  { href: "/qolyozmalar", icon: "quote", t: "Qo'lyozmalar to'plami", d: "Jahon kutubxonalaridan ochiq litsenziyali mumtoz qo'lyozmalar." },
  { href: "/aruz", icon: "feather", t: "Aruz skaneri", d: "Baytni hijolarga ajratib, mumtoz vaznini aniqlaydi." },
  { href: "/dataset", icon: "link", t: "Ochiq dataset", d: "Foydalanuvchilar tuzatgan qo'lyozma satrlari — tadqiqotchilar uchun ochiq." },
];

export default function Page() {
  return (
    <>
      <PageBanner title="Qo'shimcha xizmatlar" crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Xizmatlar" }]} />
      <div className="mx-auto grid max-w-[1180px] gap-4 px-4 py-8 md:grid-cols-2">
        {SERVICES.map((s) => (
          <Link key={s.href} href={s.href} className="card block p-6 hover:border-sand-2">
            <span className="text-gold"><Icon name={s.icon} size={26} /></span>
            <h2 className="mt-3 font-serif text-xl">{s.t}</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">{s.d}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
