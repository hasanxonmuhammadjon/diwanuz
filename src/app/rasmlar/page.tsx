import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { PageBanner } from "@/components/page-banner";
import credits from "@/content/corpus/portraits.json";
import { getPoet } from "@/lib/corpus";

export const metadata: Metadata = { title: "Rasmlar mualliflari" };

type Credit = { artist: string; license: string; licenseUrl: string; page: string };

// Flags are state symbols in the public domain; only this drawing carries a licence.
const FLAG_CREDITS = [{ name: "Xakasiya bayrog'i", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:Flag_of_Khakassia.svg" }];

export default function Page() {
  const rows = Object.entries(credits as Record<string, Credit>)
    .flatMap(([slug, c]) => {
      const poet = getPoet(slug);
      return poet ? [{ slug, c, name: poet.nameUz }] : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name, "uz"));
  return (
    <>
      <PageBanner title="Rasmlar mualliflari" subtitle="Shoirlar portretlari erkin litsenziyali yoki jamoat mulki bo'lgan rasmlardan olingan" crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Rasmlar" }]} />
      <div className="mx-auto max-w-[1180px] space-y-10 px-4 py-8">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ slug, c, name }) => (
            <li key={slug} id={slug} className="card flex items-center gap-3 p-4 target:border-gold">
              <Avatar name={name} poet={slug} size={52} />
              <span className="min-w-0 text-sm">
                <Link href={`/shoir/${slug}`} className="block font-semibold text-navy hover:underline">{name}</Link>
                {c.artist && <span className="block truncate text-ink-3">{c.artist}</span>}
                <span className="block text-xs text-ink-3">
                  {c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline">{c.license}</a> : c.license}
                  {" · "}
                  <a href={c.page} target="_blank" rel="noreferrer" className="underline">Manba</a>
                </span>
              </span>
            </li>
          ))}
        </ul>
        <section>
          <h2 className="section-title !text-xl">Bayroqlar</h2>
          <p className="mt-2 text-sm text-ink-2">Davlat va hudud bayroqlari rasmiy ramzlar sifatida jamoat mulki hisoblanadi.</p>
          {FLAG_CREDITS.map((f) => (
            <p key={f.name} className="mt-1 text-sm text-ink-3">
              {f.name}: <a href={f.licenseUrl} target="_blank" rel="noreferrer" className="underline">{f.license}</a> · <a href={f.page} target="_blank" rel="noreferrer" className="underline">Manba</a>
            </p>
          ))}
        </section>
      </div>
    </>
  );
}
