// B. Hasanov, «Навоий асарлари учун қисқача луғат» (Fan, 1993): words in Navoiy's works.
// The word list and old-script spellings are public (navoiy-lugat-words.json). The definitions are the
// author's text: they load only from the private dataset, when it is present on this machine, until the
// rights holder gives written permission to publish them. Server-only.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import words from "@/content/corpus/navoiy-lugat-words.json";
import { glossaryLookup } from "@/content/glossary";
import { SUFFIXES } from "@/lib/translit/old-script";
import { normalizeToken } from "@/lib/translit/tokens";
import { uzCyrillicToLatin } from "@/lib/translit/uzbek";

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
  /** Headword as the site writes it (Uzbek Latin). */
  word: string;
  cyrillic: string | null;
  hom: string | null;
  arabic: string | null;
  /** Definition with **bold** set phrases; null when only the public word list is available. */
  meaning: string | null;
  page: number | null;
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

const PRIVATE_FILE = process.env.NAVOIY_LUGAT_FILE ?? path.join(process.cwd(), "foydalanish uchun manbalar", "navoiy-lugat", "navoiy-lugat.json");
const meanings: Map<number, string> = (() => {
  try {
    if (!existsSync(PRIVATE_FILE)) return new Map();
    const rows = JSON.parse(readFileSync(PRIVATE_FILE, "utf8")) as { id: number; meaning: string }[];
    // The book is in Cyrillic; the site reads in Latin.
    return new Map(rows.map((r) => [r.id, uzCyrillicToLatin(r.meaning)]));
  } catch {
    return new Map();
  }
})();

/** True when the private definitions are loaded (local demo); false on the public site. */
export const hasNavoiyMeanings = () => meanings.size > 0;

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
  const out: Gloss[] = (found ?? []).map((w) => ({
    word: w.l,
    cyrillic: w.c,
    hom: w.h ?? null,
    arabic: w.a,
    meaning: meanings.get(w.id) ?? null,
    page: w.p,
    source: "hasanov",
  }));
  if (own && !out.some((g) => g.meaning)) {
    out.push({ word: own.word, cyrillic: null, hom: null, arabic: null, meaning: own.meaning, page: null, source: "glossary" });
  }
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
  page: number;
  meaning: string | null;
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
    page: w.p,
    meaning: meanings.get(w.id) ?? null,
  }));
}
