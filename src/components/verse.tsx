import { getLanguage } from "@/content/taxonomy";

/** Verse lines in the poem's own script; the old-script view lives on the poem page itself. */
export function Verse({ lines, language, className = "" }: { lines: string[]; language: string; className?: string }) {
  const lang = getLanguage(language);
  return (
    <div className={className} dir={lang?.rtl ? "rtl" : undefined}>
      {lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
    </div>
  );
}
