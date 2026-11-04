// Writes Navoiy's 20 volumes in the old script once, so the reader shows a stored text rather than
// converting on the fly. Every word records where its spelling came from:
//   d  the whole word is in a dictionary (src/content/corpus/navoiy-spellings.json)
//   g  a dictionary stem with suffixes, or the rules for Arabic phrases
//   a  an AI suggestion for a frequent word no dictionary lists, listed for review
//   r  sound rules only: a guess, listed for review
//   o  the Persian original of a Foniy poem (Ganjoor), not a conversion
//   node scripts/navoiy-asarlar/old-script.ts
// Writes public/navoiy-eski/<slug>.json ({pages: [{n, b: [[text, tags] | null]}]}, one tag letter per
// word, blocks in the same order as public/navoiy/<slug>.json), src/content/corpus/navoiy-eski-stats.json
// public/navoiy-eski/tekshiruv.csv (the unconfirmed words by frequency, for reviewers to download) and the top of that list in
// src/content/corpus/navoiy-eski-review.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { lineToOldTagged, type OldWord } from "../../src/lib/translit/old-script.ts";
import { uzCyrillicToLatin } from "../../src/lib/translit/uzbek.ts";

const root = path.resolve(import.meta.dirname, "../..");
const read = (p: string) => JSON.parse(readFileSync(path.join(root, p), "utf8"));

type Block = [string, string];
const index: { slug: string; lang: string }[] = read("src/content/corpus/navoiy-asarlar.json");
const spellings: { w: Record<string, [string, string]>; loans: string[] } = read("src/content/corpus/navoiy-spellings.json");
const lexicon = Object.fromEntries(Object.entries(spellings.w).map(([k, [sp]]) => [k, sp]));
const loans = new Set(spellings.loans);
const persian: Record<string, string> = read("src/content/corpus/persian-spellings.json");
// AI suggestions for frequent Persian words neither Ganjoor nor Wiktionary gave (tagged a).
const persianAi: Record<string, string> = (() => {
  try {
    return read("src/content/corpus/persian-spellings-ai.json");
  } catch {
    return {};
  }
})();
const persianGuesses = new Map<string, { n: number; spelt: string; example: string }>();
const originals: Record<string, Record<string, string>> = read("src/content/corpus/navoiy-fa-lines.json");

const tagOf = (w: OldWord) =>
  w.via === "rule" ? "r" : w.key && spellings.w[w.key]?.[1] === "a" ? "a" : w.via === "exact" ? "d" : "g";

// Persian in Tajik Cyrillic → Persian script: the word from Ganjoor or Wiktionary, else the word with
// its izafa or suffix taken off, else letter rules.
const PER_CONS: Record<string, string> = {
  б: "ب", п: "پ", т: "ت", с: "س", ж: "ژ", ҷ: "ج", ч: "چ", х: "خ", ҳ: "ه", д: "د", з: "ز", р: "ر", ш: "ش", ғ: "غ", қ: "ق", ф: "ف",
  к: "ک", г: "گ", л: "ل", м: "م", н: "ن", в: "و", й: "ی", ъ: "ع",
};
function persianByRules(w: string): string {
  let out = "";
  [...w].forEach((c, i) => {
    const first = i === 0;
    const last = i === w.length - 1;
    if (c === "о") out += first ? "آ" : "ا";
    else if (c === "а") out += first ? "ا" : last ? "ه" : "";
    else if (c === "и") out += first ? "ا" : last ? "ی" : "";
    else if (c === "ӣ") out += "ی";
    else if (c === "у" || c === "ӯ") out += first ? "او" : "و";
    else if (c === "е") out += first ? "ای" : last ? "ه" : "ی";
    else if (c === "э") out += "ا";
    else if (c === "ё") out += "یا";
    else if (c === "я") out += "یا";
    else if (c === "ю") out += "یو";
    else out += PER_CONS[c] ?? c;
  });
  return out;
}

const PER_SUFFIXES: [string, (stem: string) => string][] = [
  ["ҳо", (s) => s + "‌ها"], ["ҳои", (s) => s + "‌های"], ["он", (s) => s + "ان"], ["ро", (s) => s + "را"], ["тар", (s) => s + "تر"],
  ["ам", (s) => s + "م"], ["ат", (s) => s + "ت"], ["аш", (s) => s + "ش"], ["е", (s) => s + "ی"], ["ӣ", (s) => s + "ی"], ["у", (s) => s + " و"], ["ву", (s) => s + " و"],
];
function persianWord(w: string): { text: string; tag: string } {
  if (persian[w]) return { text: persian[w], tag: "d" };
  if (persianAi[w]) return { text: persianAi[w], tag: "a" };
  // Izafa: written as ی only after a vowel (кӯи → کوی), not after a consonant (сари → سر).
  if (w.endsWith("и") && persian[w.slice(0, -1)]) {
    const stem = persian[w.slice(0, -1)];
    return { text: /[اوی]$/.test(stem) ? stem + "ی" : stem, tag: "g" };
  }
  for (const [suf, join] of PER_SUFFIXES) {
    if (w.length > suf.length + 1 && w.endsWith(suf) && persian[w.slice(0, -suf.length)]) return { text: join(persian[w.slice(0, -suf.length)]), tag: "g" };
  }
  for (const pre of ["ме", "на", "би", "ма", "ба"]) {
    if (w.startsWith(pre) && persian[w.slice(pre.length)]) return { text: persianByRules(pre) + persian[w.slice(pre.length)], tag: "g" };
  }
  return { text: persianByRules(w), tag: "r" };
}
function persianLine(line: string): Block {
  let tags = "";
  const text = line.replace(/[А-Яа-яЁёӢӣӮӯҶҷҲҳҚқҒғ]+/g, (m) => {
    const { text, tag } = persianWord(m.toLowerCase());
    tags += tag;
    if (tag === "r") {
      const g = persianGuesses.get(m.toLowerCase()) ?? { n: 0, spelt: text, example: line.slice(0, 120) };
      g.n++;
      persianGuesses.set(m.toLowerCase(), g);
    }
    return text.replace(/ /g, " ");
  })
    // A hyphen in Tajik print joins an Arabic article to its word (айнул-яқин → عین‌الیقین) or two words
    // of a compound, which Persian writes apart.
    .replace(/(?<=ال)-(?=[\u0621-\u06ff])/g, "")
    .replace(/(?<=[\u0621-\u06ff])-(?=[\u0621-\u06ff])/g, " ")
    .replace(/[,;?]/g, (m) => ({ ",": "،", ";": "؛", "?": "؟" })[m]!);
  return [text, tags];
}

function uzbekLine(line: string, guesses: Map<string, Guess>, ref: string): Block {
  const latin = uzCyrillicToLatin(line);
  const { text, words } = lineToOldTagged(latin, lexicon, loans, true);
  words.forEach((w) => {
    const tag = tagOf(w);
    if (tag !== "r" && tag !== "a") return;
    const key = w.latin ?? w.text;
    const g = guesses.get(key) ?? { n: 0, spelt: w.text, ref, tag, example: latin.slice(0, 120) };
    g.n++;
    guesses.set(key, g);
  });
  return [text, words.map(tagOf).join("")];
}

// A line of a Foniy volume is Persian unless it shows Uzbek: the letter ў or Turkic endings and words
// (the volumes end with Navoiy's Turkic appendices, from page 369 of the third).
const PERSIAN_UNTIL: Record<string, number> = { "devoni-foniy-3": 369 };
const UZ_WORDS = /нинг\b|\bбилан\b|\bучун\b|\bэрди\b|\bэмас\b|\bдеб\b|\bбўл|\bқил|\bбу\b|лар\b|дур\b|дин\b|\bни\b|ға\b|га\b/gi;
const FA_WORDS = /\bаст\b|\bки\b|\bба\b|\bаз\b|\bдар\b|ро\b|\bчу\b|\bбо\b|\bман\b|\bту\b|\bзи\b|\bҳаст\b|\bнест\b|\bшуд\b|\bкард\b/gi;
function isPersianLine(text: string, bookLang: string, slug: string, page: number): boolean {
  if (bookLang !== "fa" || page > (PERSIAN_UNTIL[slug] ?? Infinity)) return false;
  if (/[ӣӯҷӢӮҶ]/.test(text)) return true;
  if (/[ўЎ]/.test(text)) return false;
  const uz = text.match(UZ_WORDS)?.length ?? 0;
  const fa = text.match(FA_WORDS)?.length ?? 0;
  return fa >= uz;
}

const stats: Record<string, Record<string, number>> = {};
type Guess = { n: number; spelt: string; ref: string; tag: string; example: string };
const guesses = new Map<string, Guess>();
mkdirSync(path.join(root, "public/navoiy-eski"), { recursive: true });
for (const meta of index) {
  const book: { pages: { n: number; b: [string, string][] }[] } = read(`public/navoiy/${meta.slug}.json`);
  const count: Record<string, number> = { d: 0, g: 0, a: 0, r: 0, o: 0 };
  const pages = book.pages.map((page) => ({
    n: page.n,
    b: page.b.map(([kind, text], i): Block | null => {
      if (kind === "c" || kind === "n" || kind === "s") return null;
      let block: Block;
      const original = originals[meta.slug]?.[`${page.n}:${i}`];
      if (original) block = [original, "o".repeat((original.match(/[ء-يٱ-ۓۺ-ۿ‌]+/g) ?? []).length)];
      else if (isPersianLine(text, meta.lang, meta.slug, page.n)) block = persianLine(text);
      else block = uzbekLine(text, guesses, `${meta.slug} ${page.n}`);
      for (const t of block[1]) count[t]++;
      return block;
    }),
  }));
  stats[meta.slug] = count;
  writeFileSync(path.join(root, `public/navoiy-eski/${meta.slug}.json`), JSON.stringify({ pages }));
  const total = Object.values(count).reduce((a, b) => a + b, 0);
  console.log(meta.slug.padEnd(26), Object.entries(count).map(([k, v]) => `${k} ${((100 * v) / total).toFixed(1)}%`).join("  "));
}

const all = Object.values(stats).reduce((acc, c) => { for (const [k, v] of Object.entries(c)) acc[k] = (acc[k] ?? 0) + v; return acc; }, {} as Record<string, number>);
writeFileSync(path.join(root, "src/content/corpus/navoiy-eski-stats.json"), JSON.stringify({ books: stats, all }, null, 1));
const rows = [...guesses.entries()].sort((a, b) => b[1].n - a[1].n);
writeFileSync(
  path.join(root, "public/navoiy-eski/tekshiruv.csv"),
  "\ufeffSoʻz (lotin),Manba,Hozirgi yozuv,Necha marta,Birinchi uchragan joyi,Misol,Toʻgʻri yozuv\n" +
    rows.map(([w, g]) => `${w},${g.tag === "a" ? "AI taklifi" : "taxmin"},${g.spelt.replace(/\u00a0/g, " ")},${g.n},${g.ref},"${g.example.replace(/"/g, "'")}",`).join("\n") + "\n",
);
// The most frequent unconfirmed words, for the review page.
writeFileSync(
  path.join(root, "src/content/corpus/navoiy-eski-review.json"),
  JSON.stringify(rows.slice(0, 300).map(([w, g]) => [w, g.tag, g.spelt, g.n])),
);
// The Persian words only letter rules spelt, for the AI pass and for review.
const faRows = [...persianGuesses.entries()].sort((a, b) => b[1].n - a[1].n);
writeFileSync(
  path.join(root, "public/navoiy-eski/tekshiruv-fors.csv"),
  "\ufeffSoʻz (tojik kirill),Taxminiy yozuv,Necha marta,Misol,Toʻgʻri yozuv\n" +
    faRows.map(([w, g]) => `${w},${g.spelt.replace(/\u00a0/g, " ")},${g.n},"${g.example.replace(/"/g, "'")}",`).join("\n") + "\n",
);
const total = Object.values(all).reduce((a, b) => a + b, 0);
console.log("ALL", Object.entries(all).map(([k, v]) => `${k} ${((100 * v) / total).toFixed(1)}%`).join("  "), `words ${total}, distinct guesses ${rows.length}`);
