// B. Hasanov, «Навоий асарлари учун қисқача луғат» (Fan, 1993): words in Navoiy's works.
// The word list and old-script spellings are public (navoiy-lugat-words.json). The definitions are the
// author's text: pages never carry them; /api/lugat hands them out only in the presentation mode
// (src/lib/navoiy-meanings.ts) until the rights holder gives written permission to publish them.

import words from "@/content/corpus/navoiy-lugat-words.json";
import { glossaryLookup } from "@/content/glossary";
import { SUFFIXES } from "@/lib/translit/old-script";
import { normalizeToken } from "@/lib/translit/tokens";

interface Word {
  id: number;
  c: string;
  l: string;
  h?: string;
  alt?: string[];
  a: string | null;
  p: number;
  ok?: number;
}

export interface Gloss {
  /** Dictionary entry id; the definition is fetched by it. Null for the site's own glossary. */
  id: number | null;
  /** Headword as the site writes it (Uzbek Latin). */
  word: string;
  cyrillic: string | null;
  hom: string | null;
  arabic: string | null;
  /** The site's own glossary meaning; dictionary definitions come from /api/lugat. */
  meaning: string | null;
  source: "hasanov" | "glossary";
}

export const NAVOIY_LUGAT_TITLE = "B. Hasanov, «Navoiy asarlari uchun qisqacha lug'at», Toshkent: Fan, 1993";

const WORDS = words as Word[];
const letters = (s: string) => s.replace(/'/g, "").length;
// Short headwords collide with everyday Turkic words (кун "kun!" vs kun "day"), so they are left out.
const MIN_LETTERS = 4;

const byKey = new Map<string, Word[]>();
for (const w of WORDS) {
  if (letters(w.l) < MIN_LETTERS || /[\s-]/.test(w.l)) continue;
  byKey.set(w.l, [...(byKey.get(w.l) ?? []), w]);
}

/** Old-script spellings attested in the dictionary, for the old-script converter. */
export const NAVOIY_SPELLINGS: Record<string, string> = Object.fromEntries(
  [...byKey].flatMap(([key, ws]) => {
    const sure = ws.filter((w) => w.ok && w.a);
    const forms = new Set(sure.map((w) => w.a!.split(" / ")[0]));
    // Homonyms spelt differently cannot be told apart from the Latin alone.
    return forms.size === 1 ? [[key, [...forms][0]]] : [];
  }),
);

function lookup(key: string): Word[] | null {
  const hit = byKey.get(key);
  if (hit) return hit;
  for (const suffix of SUFFIXES) {
    if (key.endsWith(suffix) && letters(key.slice(0, -suffix.length)) >= MIN_LETTERS) {
      const stem = byKey.get(key.slice(0, -suffix.length));
      if (stem) return stem;
    }
  }
  return null;
}

export function glossFor(token: string): Gloss[] | null {
  const key = normalizeToken(token);
  if (!key) return null;
  const found = lookup(key);
  const own = glossaryLookup(token);
  if (!found && !own) return null;
  const out: Gloss[] = (found ?? []).map((w) => ({ id: w.id, word: w.l, cyrillic: w.c, hom: w.h ?? null, arabic: w.a, meaning: null, source: "hasanov" }));
  if (own) out.push({ id: null, word: own.word, cyrillic: null, hom: null, arabic: null, meaning: own.meaning, source: "glossary" });
  return out;
}

/** Glosses for every word of a poem, keyed by normalized token, for the poem reader. */
export function poemGlosses(lines: string[]): Record<string, Gloss[]> {
  const out: Record<string, Gloss[]> = {};
  for (const line of lines) {
    for (const token of line.split(/\s+/)) {
      const key = normalizeToken(token);
      if (!key || key in out) continue;
      const g = glossFor(token);
      if (g) out[key] = g;
    }
  }
  return out;
}

export const navoiyWordCount = () => WORDS.length;

export const NAVOIY_ALPHABET = "а б в г д е ё ж з и й к л м н о п р с т у ф х ц ч ш ъ ь э ю я ў қ ғ ҳ".split(" ");

export interface NavoiyEntry {
  id: number;
  cyrillic: string;
  latin: string;
  hom: string | null;
  arabic: string | null;
}

const firstLetter = (w: Word) => w.c.toLowerCase()[0];

/** Letters of the dictionary in alphabet order, with how many entries each has. */
export function navoiyLetters(): { letter: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const w of WORDS) counts.set(firstLetter(w), (counts.get(firstLetter(w)) ?? 0) + 1);
  return NAVOIY_ALPHABET.filter((l) => counts.has(l)).map((letter) => ({ letter, count: counts.get(letter)! }));
}

export function navoiyByLetter(letter: string): NavoiyEntry[] {
  return WORDS.filter((w) => firstLetter(w) === letter).map((w) => ({
    id: w.id,
    cyrillic: w.c,
    latin: w.l,
    hom: w.h ?? null,
    arabic: w.a,
  }));
}

/** Entry ids under a letter, for fetching their definitions. */
export const navoiyIdsOfLetter = (letter: string) => WORDS.filter((w) => firstLetter(w) === letter).map((w) => w.id);
