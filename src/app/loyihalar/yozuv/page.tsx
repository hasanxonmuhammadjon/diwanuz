import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { ScriptConverter } from "@/components/tools/script-converter";

export const metadata: Metadata = {
  title: "Yozuv o'girgich",
  description: "O'zbekcha matnni kirill, lotin, 2027-yilgi yangi alifbo va eski o'zbek yozuvi o'rtasida o'girish.",
};

export default function Page() {
  return (
    <>
      <PageBanner
        title="Yozuv o'girgich"
        subtitle="Kirill · lotin · yangi alifbo (2027) · eski o'zbek yozuvi"
        crumbs={[{ href: "/loyihalar", label: "Loyihalar" }, { label: "Yozuv o'girgich" }]}
      />
      <div className="mx-auto max-w-[1180px] px-4 py-8">
        <ScriptConverter />
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ink-3">
          Yangi alifbo 2026-yil 21-oktyabrda imzolangan qonun bilan tasdiqlangan va 2027-yil 22-apreldan kuchga kiradi: oʻ, gʻ, sh, ch
          oʻrniga Ö, Ğ, Ş, Ç yoziladi, ng esa alohida harf birikmasi hisoblanmaydi. Eski yozuvda har bir soʻz avval lugʻatlardan
          (jumladan Navoiy asarlari lugʻatidagi 10 mingdan ortiq tasdiqlangan shakldan) izlanadi, topilmasa imlo qoidalari qoʻllanadi.
        </p>
      </div>
    </>
  );
}
