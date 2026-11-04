import Link from "next/link";
import type { ReactNode } from "react";

export function PageBanner({
  title,
  subtitle,
  lead,
  crumbs = [],
}: {
  title: string;
  subtitle?: string;
  /** Shown before the title, e.g. a country flag. */
  lead?: ReactNode;
  crumbs?: { href?: string; label: string }[];
}) {
  return (
    <div className="mx-auto mt-5 max-w-[1180px] px-4">
      <div className="rounded-lg px-6 py-6 sm:px-8" style={{ background: "var(--header)" }}>
        {crumbs.length > 0 && (
          <nav aria-label="Yo'l" className="flex flex-wrap gap-x-2 text-xs text-[var(--hero-ink)]/75">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex gap-2">
                {i > 0 && <span aria-hidden="true">›</span>}
                {c.href ? <Link href={c.href} className="hover:underline">{c.label}</Link> : <span>{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="mt-1 flex items-center gap-3 font-serif text-3xl sm:text-4xl !text-[var(--hero-ink)]">{lead}{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[var(--hero-ink)]/80">{subtitle}</p>}
      </div>
    </div>
  );
}
