// Writes docs/eski-yozuv-tekshiruv.csv: every Uzbek corpus word with its old-script
// spelling and where that spelling came from, most used first. A reviewer corrects a word
// by adding it to src/content/corpus/old-overrides.json and rebuilding the lexicon.
//   node scripts/export-old-review.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { lineToOldScript } from "../src/lib/translit/old-script.ts";

const root = path.resolve(import.meta.dirname, "..");
const read = (f: string) => JSON.parse(readFileSync(path.join(root, f), "utf8"));
const corpus = read("src/content/corpus/index.json");
const { uz: lexicon, sources } = read("src/content/corpus/old-lexicon.json");

const counts = new Map<string, { n: number; example: string }>();
for (const poem of corpus.poems) {
  if (poem.language !== "uz") continue;
  for (const line of poem.stanzas.flat() as string[]) {
    for (const raw of line.match(/[\p{L}']+/gu) ?? []) {
      const word = raw.toLowerCase().replace(/^'+/, "");
      const hit = counts.get(word);
      if (hit) hit.n++;
      else counts.set(word, { n: 1, example: line });
    }
  }
}

const SUFFIX = /(larning|lardin|lardan|larga|lari|lar|ning|dan|din|durur|dur|g'a|ga|qa|ka|ni|da|ing|im|ung|um|i|ng|m|u|yu|kim|ki)$/;
const esc = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
const rows = [...counts.entries()].sort((a, b) => b[1].n - a[1].n);
let confirmed = 0;
const body = rows.map(([word, { n, example }]) => {
  const stem = word.replace(SUFFIX, "");
  const source = sources[word] ?? (sources[stem] ? `${sources[stem]} (o'zak)` : "tasdiqlanmagan: qoida yoki qo'lda ro'yxat");
  if (sources[word] || sources[stem]) confirmed += n;
  return [word, n, lineToOldScript(word, "uz", "latin", lexicon), source, example].map(esc).join(",");
});
mkdirSync(path.join(root, "docs"), { recursive: true });
writeFileSync(path.join(root, "docs/eski-yozuv-tekshiruv.csv"), `${["so'z", "necha_marta", "eski_yozuv", "manba", "misol_misra"].join(",")}\n${body.join("\n")}\n`);
const total = rows.reduce((a, [, r]) => a + r.n, 0);
console.log(`${rows.length} so'z; lug'at tasdiqlagan ishlatilish: ${Math.round((confirmed * 100) / Math.max(total, 1))}%`);
