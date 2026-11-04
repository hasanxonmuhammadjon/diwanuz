import type { Metadata } from "next";
import { NavoiyLetters } from "@/components/lists/navoiy-letters";
import { PageBanner } from "@/components/page-banner";
import { NAVOIY_LUGAT_TITLE, navoiyLetters, navoiyWordCount } from "@/lib/navoiy-lugat";

export const metadata: Metadata = { title: "Navoiy lug'ati" };

export default function Page() {
  const letters = navoiyLetters();
  const total = navoiyWordCount().toLocaleString("ru-RU");
  return (
    <>
      <PageBanner title="Navoiy lug'ati" subtitle={`${total} so'z · ${NAVOIY_LUGAT_TITLE}`} crumbs={[{ href: "/lugat", label: "Lug'at" }, { label: "Navoiy lug'ati" }]} />
      <div className="mx-auto max-w-[1180px] space-y-8 px-4 py-8">
        <section>
          <h2 className="section-title !text-xl">Harflar bo'yicha</h2>
          <div className="mt-4">
            <NavoiyLetters letters={letters} />
          </div>
        </section>
        <section className="max-w-3xl text-sm leading-relaxed text-ink-2">
          <p>
            Navoiy asarlarida uchraydigan so'zlar kirill va lotin yozuvida, eski o'zbek yozuvidagi shakli bilan. She'r sahifalarida bu so'zlar
            nozik uzuq chiziq bilan belgilangan — bosilsa, lug'at kartochkasi ochiladi.
          </p>
          <p className="mt-2 text-ink-3">
            Matn bosma nashrdan raqamlashtirildi; har bir soʻzning kirill yozuvi eski yozuvdagi shakli bilan avtomatik solishtirilib, mos kelmaganlari
            qayta tekshirildi. Kitobning o'zidagi bosma xatolari o'zgartirilmagan.
          </p>
        </section>
      </div>
    </>
  );
}
