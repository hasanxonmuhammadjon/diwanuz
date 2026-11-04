// Uzbek in its three modern alphabets: Cyrillic (1940), Latin (1995) and the Latin of the 2026 law
// (in force 22 April 2027): Ö Ğ Ş Ç replace oʻ gʻ sh ch, and ng is no longer a letter. Safe for client code.

import { normalizeApostrophes } from "./cyrillic.ts";

const CYR: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ғ: "g'", д: "d", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ў: "o'", ф: "f", х: "x", ҳ: "h", ч: "ch", ш: "sh", ъ: "'", ь: "", э: "e", ю: "yu", я: "ya", ё: "yo",
};
const CYR_VOWELS = "аеёиоуўэюя";

/** Uzbek Cyrillic → Uzbek Latin (1995), with ASCII apostrophes as the site writes them. */
export function uzCyrillicToLatin(text: string): string {
  const chars = [...text];
  return chars
    .map((ch, i) => {
      const lower = ch.toLowerCase();
      const prev = chars[i - 1]?.toLowerCase();
      let mapped = CYR[lower];
      // е is ye at a word start and after a vowel; ц is ts after a vowel, s elsewhere.
      if (lower === "е") mapped = !prev || !/\p{L}/u.test(prev) || CYR_VOWELS.includes(prev) ? "ye" : "e";
      if (lower === "ц") mapped = prev && CYR_VOWELS.includes(prev) ? "ts" : "s";
      if (mapped === undefined) return ch;
      if (ch === lower || !mapped) return mapped;
      const next = chars[i + 1];
      const upper = (c?: string) => !!c && c !== c.toLowerCase();
      // ШАҲАР → SHAHAR, Шаҳар → Shahar; a capital ending a capitalised word too: БИДОЯ → BIDOYA.
      const caps = upper(next) || (!/\p{L}/u.test(next ?? "") && upper(chars[i - 1]));
      return caps ? mapped.toUpperCase() : mapped[0].toUpperCase() + mapped.slice(1);
    })
    .join("");
}

const caseLike = (sample: string, letter: string) => (sample === sample.toLowerCase() ? letter : letter.toUpperCase());

/** Latin (1995) → the 2027 alphabet. */
export function toNewAlphabet(text: string): string {
  return normalizeApostrophes(text)
    .replace(/([Oo])'/g, (_, o) => caseLike(o, "ö"))
    .replace(/([Gg])'/g, (_, g) => caseLike(g, "ğ"))
    .replace(/([Ss])([Hh])/g, (_, s) => caseLike(s, "ş"))
    .replace(/([Cc])([Hh])/g, (_, c) => caseLike(c, "ç"))
    // s'h only kept s and h apart (Is'hoq); with ş as its own letter, sh is simply s + h.
    .replace(/([Ss])'([Hh])/g, "$1$2")
    .replace(/'/g, "ʼ");
}

/** The 2027 alphabet → Latin (1995). */
export function fromNewAlphabet(text: string): string {
  return text
    .replace(/ʼ/g, "'")
    .replace(/([Ss])([Hh])/g, "$1'$2")
    .replace(/[ÖöĞğŞşÇç]/g, (ch) => {
      const lower = ch.toLowerCase();
      const base = { ö: "o'", ğ: "g'", ş: "sh", ç: "ch" }[lower]!;
      return ch === lower ? base : base[0].toUpperCase() + base.slice(1);
    });
}

export type UzScript = "cyrillic" | "latin" | "new";

/** Which Uzbek alphabet a text is in. */
export function detectUzScript(text: string): UzScript {
  if (/\p{Script=Cyrillic}/u.test(text)) return "cyrillic";
  if (/[ÖöĞğŞşÇç]/.test(text)) return "new";
  return "latin";
}
