import { normalizeApostrophes } from "./cyrillic";

/** A word as dictionaries index it: lowercase, ASCII apostrophes, no surrounding punctuation. */
export function normalizeToken(token: string): string {
  const t = normalizeApostrophes(token).toLowerCase().replace(/^[^\p{L}]+/u, "").replace(/[^\p{L}']+$/u, "");
  // A final apostrophe belongs to o' and g' (zog'); any other one is a quotation mark.
  return /[og]'$/.test(t) ? t : t.replace(/'+$/, "");
}
