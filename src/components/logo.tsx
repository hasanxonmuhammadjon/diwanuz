import Link from "next/link";
import { SITE_NAME } from "@/content/site";

export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <Link
      href="/"
      className={`font-serif text-[1.55rem] font-bold italic leading-none tracking-tight whitespace-nowrap ${tone === "light" ? "text-[var(--hero-ink)]" : "text-navy"}`}
      aria-label={`${SITE_NAME} bosh sahifa`}
    >
      {SITE_NAME}
    </Link>
  );
}

/** Reed pen mark, kept for the manuscript assistant. */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M6 26c4-1 8-4 12-9l8-10-2-2-10 8c-5 4-8 8-9 12z" fill="var(--navy)" />
      <path d="M24 5l3 3" stroke="var(--sky)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="7" cy="27" r="2.2" fill="var(--sky)" />
    </svg>
  );
}
