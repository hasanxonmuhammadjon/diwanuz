// Seals the private Navoiy dictionary definitions for the presentation mode, so the hosted site can show
// them to people who enter the demo code while the public repository holds only ciphertext.
// Creates NAVOIY_LUGAT_KEY and DEMO_CODE in .env.local on first run; copy both to the hosting settings.
//   npm run lugat:seal -- "foydalanish uchun manbalar/navoiy-lugat/navoiy-lugat.json"

import { randomBytes } from "node:crypto";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { seal } from "../src/lib/seal.ts";

const root = path.resolve(import.meta.dirname, "..");
const src = process.argv[2];
if (!src) throw new Error("Pass the private navoiy-lugat.json");

const envFile = path.join(root, ".env.local");
let key = process.env.NAVOIY_LUGAT_KEY;
if (!key) {
  key = randomBytes(32).toString("hex");
  appendFileSync(envFile, `\n# Unlocks the sealed Navoiy dictionary definitions (copy to the hosting settings too).\nNAVOIY_LUGAT_KEY=${key}\n`);
  console.log("NAVOIY_LUGAT_KEY .env.local ga yozildi");
}
if (!process.env.DEMO_CODE) {
  appendFileSync(envFile, `# Code that opens the presentation mode at /demo.\nDEMO_CODE=navoiy-${randomBytes(3).toString("hex")}\n`);
  console.log("DEMO_CODE .env.local ga yozildi");
}

const rows = JSON.parse(readFileSync(src, "utf8")) as { id: number; meaning?: string }[];
const meanings = Object.fromEntries(rows.filter((r) => r.meaning).map((r) => [r.id, r.meaning]));
const out = path.join(root, "src/content/corpus/navoiy-lugat-meanings.sealed.json");
writeFileSync(out, JSON.stringify(seal(meanings, key)));
console.log(`${Object.keys(meanings).length} ta maʼno muhrlandi → ${path.relative(root, out)}`);
