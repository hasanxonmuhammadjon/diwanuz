// Merges the verified Uzbek seed and harvested language files into src/content/corpus/index.json.
//   npm run corpus:import -- <folder with <lang>.json files>
// Rejects anything that would mislead readers: authors who died in 1956 or later (still
// in copyright), poems without a source page, empty stanzas, duplicate slugs.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "src/content/corpus/index.json");
const seedFile = path.join(root, "src/content/corpus/seed-uz.json");
const dir = process.argv[2];

const ERAS = new Set(["qadimgi", "ortaasr", "mumtoz", "xvii-xviii", "xix", "uygonish", "xalq"]);

// Whole languages held back until rights or attribution are cleared; see the import report.
// alt: a 2024 institute edition. tyv: a 1990 institute collection and a doubtful attribution.
// gag: anonymous songs from a 1969–80 fieldwork collection, some possibly 20th-century.
const HOLD_BACK = new Set(["alt", "tyv", "gag"]);

// Latin-script sources sometimes contain Cyrillic look-alikes and the wrong schwa.
const LOOKALIKE = { а: "a", е: "e", о: "o", с: "c", р: "p", х: "x", у: "y", і: "i", ј: "j", ǝ: "ə", Ǝ: "Ə", А: "A", Е: "E", О: "O", С: "C", Р: "P", Х: "X" };
const LATIN_LANGS = new Set(["tr", "az", "tk", "crh", "kaa"]);

// ziyouz.uz serves Uzbek in Cyrillic; the site's Uzbek is Latin (scanner, glossary, old script).
const UZ_CYR = {
  а: "a", б: "b", в: "v", г: "g", ғ: "g'", д: "d", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ў: "o'", ф: "f", х: "x", ҳ: "h", ч: "ch", ш: "sh", ъ: "'", ь: "", э: "e", ю: "yu", я: "ya", ё: "yo", ц: "s",
};
function uzCyrillicToLatin(text) {
  let out = "";
  const chars = [...text];
  chars.forEach((ch, i) => {
    const lower = ch.toLowerCase();
    let mapped = UZ_CYR[lower];
    if (lower === "е") {
      // е is ye at a word start and after a vowel, e elsewhere.
      const prev = chars[i - 1]?.toLowerCase();
      mapped = !prev || !/\p{L}/u.test(prev) || "аоуиэеёюяў".includes(prev) ? "ye" : "e";
    }
    if (mapped === undefined) out += ch;
    else out += ch !== lower && mapped ? mapped[0].toUpperCase() + mapped.slice(1) : mapped;
  });
  return out;
}
const isCyrillic = (s) => /\p{Script=Cyrillic}/u.test(s);
const TOPICS = new Set("ishq hijron vatan hikmat tasavvuf tabiat ijtimoiy gam marsiya madh ozodlik umr dostlik bolalar hajv".split(" "));

const files = [seedFile];
if (dir && existsSync(dir)) {
  for (const f of readdirSync(dir).sort()) if (f.endsWith(".json")) files.push(path.join(dir, f));
}

const poets = new Map();
const poems = new Map();
const report = [];

for (const file of files) {
  const data = JSON.parse(readFileSync(file, "utf8"));
  const lang = data.language;
  if (HOLD_BACK.has(lang)) {
    report.push(`${path.basename(file)}: ushlab turilibdi (huquq yoki muallif aniqlanmagan)`);
    continue;
  }
  let kept = 0;
  const dropped = {};
  const drop = (why) => (dropped[why] = (dropped[why] ?? 0) + 1);

  for (const p of data.poets ?? []) {
    if (poets.has(p.slug)) continue;
    if (p.died && p.died >= 1956) { drop("poet-in-copyright"); continue; }
    // Anonymous folk "poets" have no gender and no real era.
    const folk = p.gender == null || p.gender === "folk";
    const era = folk ? "xalq" : p.era;
    if (!ERAS.has(era)) { drop(`bad-era:${p.era}`); continue; }
    poets.set(p.slug, {
      slug: p.slug,
      name: p.name,
      nameUz: p.nameUz ?? p.name,
      language: lang,
      gender: folk ? null : p.gender === "f" ? "f" : "m",
      born: p.born ?? null,
      died: p.died ?? null,
      ...(p.datesNote ? { datesNote: p.datesNote } : {}),
      birthplace: p.birthplace ?? null,
      era,
      bio: p.bio ?? "",
      bioSourceUrl: p.bioSourceUrl ?? "",
    });
  }

  for (const p of data.poems ?? []) {
    if (poems.has(p.slug)) { drop("duplicate-slug"); continue; }
    if (!poets.has(p.poet)) { drop("unknown-poet"); continue; }
    if (!p.sourceUrl) { drop("no-source"); continue; }
    const toSite = (l) => {
      if (lang === "uz" && isCyrillic(l)) return uzCyrillicToLatin(l);
      // Kazakh sources sometimes type a Latin i inside Cyrillic words.
      if (LATIN_LANGS.has(lang)) return l.replace(/[аеосрхуіјǝƎАЕОСРХ]/g, (c) => LOOKALIKE[c]);
      if (lang === "kk") return l.replace(/(?<=\p{Script=Cyrillic})i|i(?=\p{Script=Cyrillic})/gu, "і");
      return l;
    };
    const stanzas = (p.stanzas ?? [])
      .map((s) => s.map((l) => toSite(String(l).trim())).filter(Boolean))
      .filter((s) => s.length > 0);
    // A source's byline is not a verse line.
    const bare = (x) => String(x ?? "").toLowerCase().replace(/[^\p{L}]/gu, "");
    const owner = poets.get(p.poet);
    while (stanzas.length > 1 && stanzas[0].length === 1 && [owner.name, owner.nameUz].some((n) => bare(n) === bare(stanzas[0][0]))) stanzas.shift();
    if (stanzas.flat().length < 2) { drop("too-short"); continue; }
    poems.set(p.slug, {
      slug: p.slug,
      poet: p.poet,
      language: lang,
      title: toSite(p.title),
      genre: p.genre || "she'r",
      stanzas,
      topics: (p.topics ?? []).filter((t) => TOPICS.has(t)),
      meter: p.meter ?? null,
      collection: p.collection ?? null,
      sourceUrl: p.sourceUrl,
      license: p.license ?? "",
      ...(p.truncated ? { truncated: true } : {}),
    });
    kept++;
  }
  report.push(`${path.basename(file)}: ${kept} she'r${Object.keys(dropped).length ? ` · tashlandi ${JSON.stringify(dropped)}` : ""}`);
}

// A poet with no surviving poems would be an empty page.
const used = new Set([...poems.values()].map((p) => p.poet));
const finalPoets = [...poets.values()].filter((p) => used.has(p.slug));

writeFileSync(out, JSON.stringify({ poets: finalPoets, poems: [...poems.values()] }));
console.log(report.join("\n"));
console.log(`Jami: ${finalPoets.length} shoir, ${poems.size} she'r → ${path.relative(root, out)}`);
