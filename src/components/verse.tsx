"use client";

import { useOldScript } from "@/components/reader-prefs";
import { getLanguage } from "@/content/taxonomy";
import { lineToOldScript } from "@/lib/translit/old-script";

/**
 * Verse lines that honour the reader's old-script setting. `old` carries the server's
 * dictionary-checked spelling; without it the lines fall back to sound rules.
 */
export function Verse({ lines, old: oldLines, language, className = "" }: { lines: string[]; old?: string[]; language: string; className?: string }) {
  const [old] = useOldScript();
  const lang = getLanguage(language);
  if (old) {
    return (
      <div className={`nastaliq ${className}`} lang="ota" dir="rtl">
        {(oldLines ?? lines.map((l) => lineToOldScript(l, language, lang?.script ?? "latin"))).map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
    );
  }
  return (
    <div className={className} dir={lang?.rtl ? "rtl" : undefined}>
      {lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
    </div>
  );
}
