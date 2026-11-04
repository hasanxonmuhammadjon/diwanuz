import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BOOK_GROUPS, BOOKS, isDevon } from "@/lib/navoiy-asarlar";

type Book = { v: number; slug: string; pages: { n: number; b: [string, string][] }[] };
const read = (slug: string) => JSON.parse(readFileSync(path.join(process.cwd(), "public", "navoiy", `${slug}.json`), "utf8")) as Book;

describe("Navoiy's works", () => {
  it("has all 20 volumes, each in one group", () => {
    expect(BOOKS.map((b) => b.v)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(BOOK_GROUPS.flatMap((g) => g.volumes).sort((a, b) => a - b)).toEqual(BOOKS.map((b) => b.v));
    expect(isDevon(1) && isDevon(18) && !isDevon(9)).toBe(true);
  });

  it("indexes exactly the pages the book files hold", () => {
    for (const meta of BOOKS) {
      const book = read(meta.slug);
      expect(book.pages.map((p) => p.n)).toEqual(meta.pages);
      for (const e of meta.toc) expect(meta.pages).toContain(e.p);
    }
  });

  it("keeps the Uzbek translations out of the Persian devon", () => {
    for (const slug of ["devoni-foniy-1", "devoni-foniy-2"]) {
      const uzbek = read(slug).pages.flatMap((p) => p.b).filter(([, t]) => /[ўЎ]/.test(t));
      expect(uzbek).toEqual([]);
    }
  });

  it("stores the old script block for block, with one source letter per word", () => {
    const WORD = /[\u0621-\u064a\u0671-\u06d3\u06fa-\u06ff\u200c\u00a0]+/g;
    let words = 0;
    let tagged = 0;
    for (const meta of BOOKS) {
      const book = read(meta.slug);
      const old = JSON.parse(readFileSync(path.join(process.cwd(), "public", "navoiy-eski", `${meta.slug}.json`), "utf8")) as {
        pages: { n: number; b: ([string, string] | null)[] }[];
      };
      expect(old.pages.map((p) => p.n)).toEqual(book.pages.map((p) => p.n));
      old.pages.forEach((page, i) => {
        expect(page.b.length).toBe(book.pages[i].b.length);
        for (const block of page.b) {
          if (!block) continue;
          expect(block[1]).toMatch(/^[dgaro]*$/);
          words++;
          if ((block[0].match(WORD) ?? []).length === block[1].length) tagged++;
        }
      });
    }
    // Nearly every block lines its words up with their source letters, so the reader can mark them.
    expect(tagged / words).toBeGreaterThan(0.97);
  });
});
