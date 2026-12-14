import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { Icon } from "@/components/icon";
import { navoiyWordCount } from "@/lib/navoiy-lugat";

export const metadata: Metadata = { title: "Loyihalar" };

const PROJECTS = [
  { href: "/loyihalar/yozuv", icon: "repost", t: "Yozuv o'girgich", d: "Istalgan o'zbekcha matnni kirill, lotin, 2027-yilgi yangi alifbo va eski o'zbek yozuvi o'rtasida o'giradi. Eski yozuv lug'atlar bilan tekshiriladi." },
  { href: "/oqish", icon: "scroll", t: "Qo'lyozma o'qish", d: "Arab yozuvidagi qo'lyozma rasmini yuklang: AI satrlarni topadi, o'qiydi va lotin yozuviga o'giradi. Natijani tuzatib, PAGE XML yoki matn sifatida yuklab olasiz." },
  { href: "/kitob", icon: "book", t: "Navoiy kutubxonasi", d: "Alisher Navoiyning 20 jildlik «Mukammal asarlar toʻplami» kitob shaklida: mundarija yonda, betdan betga varaqlash, kitob ichida qidiruv, lotin, kirill, yangi alifbo va eski yozuvda." },
  { href: "/lugat/navoiy", icon: "quote", t: "Navoiy lug'ati", d: "" },
  { href: "/aruz", icon: "feather", t: "Aruz skaneri", d: "Baytni hijolarga ajratib, mumtoz vaznini aniqlaydi." },
  { href: "/qolyozmalar", icon: "scroll", t: "Qo'lyozmalar to'plami", d: "Jahon kutubxonalaridan ochiq litsenziyali mumtoz qo'lyozmalar." },
  { href: "/dataset", icon: "link", t: "Ochiq dataset", d: "Foydalanuvchilar tuzatgan qo'lyozma satrlari — tadqiqotchilar uchun ochiq." },
  { href: "/loyihalar/ilmiy-asos", icon: "quote", t: "Ilmiy asos", d: "Loyiha tayangan tadqiqotlar: Transkribus tajribasi, o'zbek tili korpuslari va raqamli filologiya — har biri nima deydi va bizga nima beradi." },
];

export default function Page() {
  const words = navoiyWordCount().toLocaleString("ru-RU");
  return (
    <>
      <PageBanner title="Loyihalar" subtitle="Mumtoz merosni o'qish va o'rganish uchun vositalar" crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Loyihalar" }]} />
      <div className="mx-auto grid max-w-[1180px] gap-4 px-4 py-8 md:grid-cols-2">
        {PROJECTS.map((s) => (
          <Link key={s.href} href={s.href} className="card block p-6 hover:border-sand-2">
            <span className="text-gold"><Icon name={s.icon} size={26} /></span>
            <h2 className="mt-3 font-serif text-xl">{s.t}</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">
              {s.d || `Navoiy asarlaridagi ${words} so'z: kirill va lotin yozuvida, eski o'zbek yozuvidagi shakli bilan. She'rlarda so'zni bosib ma'nosini ko'rish mumkin.`}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
