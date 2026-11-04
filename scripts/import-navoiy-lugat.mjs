// Builds the public word list of B. Hasanov's «Навоий асарлари учун қисқача луғат» (1993) from the
// private OCR dataset: headword, Latin form, old-script spelling and page. Spellings are facts and
// feed the old-script converter; the definitions stay in the private file until the rights holder
// gives written permission (src/lib/navoiy-lugat.ts reads them from there when the file is present).
//   npm run lugat:import -- "foydalanish uchun manbalar/navoiy-lugat/navoiy-lugat.json"

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = process.argv[2];
if (!src) throw new Error("Pass the private navoiy-lugat.json");
const out = path.join(root, "src/content/corpus/navoiy-lugat-words.json");

// The site writes Uzbek with ASCII apostrophes: o' g' and the tutuq she'r.
const ascii = (s) => s.replace(/[ʻʼ‘’`´]/g, "'");

const entries = JSON.parse(readFileSync(src, "utf8"));
const words = entries
  .filter((e) => e.word && e.word !== "[?]")
  .map((e) => {
    // A spelling feeds the converter only when the print and the reading agree.
    const doubtful = (e.unc ?? []).some((u) => /arabic|printed so/i.test(u));
    return {
      id: e.id,
      c: e.word,
      l: ascii(e.latin).toLowerCase(),
      ...(e.hom ? { h: e.hom } : {}),
      ...(e.alt?.length ? { alt: e.alt } : {}),
      a: e.arabic ?? null,
      p: e.page,
      ...(e.arabic && !doubtful ? { ok: 1 } : {}),
    };
  });

writeFileSync(out, JSON.stringify(words));
console.log(`${words.length} so'z, ${words.filter((w) => w.ok).length} ishonchli eski yozuv → ${path.relative(root, out)}`);
