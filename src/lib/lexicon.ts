// The poetic lexicon: each glossary word with its live uses in the corpus.

import { GLOSSARY, glossaryLookup } from "@/content/glossary";
import { allLines, getPoet, POEMS } from "@/lib/corpus";

export interface Attestation {
  line: string;
  poemSlug: string;
  poemTitle: string;
  poetName: string;
}

let index: Map<string, Attestation[]> | null = null;

function build() {
  if (index) return index;
  index = new Map();
  for (const poem of POEMS) {
    if (poem.language !== "uz") continue;
    const poetName = getPoet(poem.poet)?.nameUz ?? "";
    for (const line of allLines(poem)) {
      for (const raw of line.split(/\s+/)) {
        const hit = glossaryLookup(raw);
        if (!hit) continue;
        const list = index.get(hit.word) ?? [];
        if (!list.some((a) => a.line === line)) list.push({ line, poemSlug: poem.slug, poemTitle: poem.title, poetName });
        index.set(hit.word, list);
      }
    }
  }
  return index;
}

export function lexicon() {
  const idx = build();
  return Object.entries(GLOSSARY)
    .map(([word, meaning]) => ({ word, meaning, uses: idx.get(word)?.length ?? 0 }))
    .sort((a, b) => a.word.localeCompare(b.word));
}

export const lexiconEntry = (word: string) => {
  const meaning = GLOSSARY[word];
  return meaning ? { word, meaning, attestations: build().get(word) ?? [] } : null;
};
