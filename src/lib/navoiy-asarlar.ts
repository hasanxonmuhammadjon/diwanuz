// Alisher Navoiy's works from the 20-volume «Мукаммал асарлар тўплами» (Fan, 1987–2003), Navoiy's own
// text only (scripts/navoiy-asarlar/extract.py). This index holds titles and contents; the reader fetches
// each book's pages from public/navoiy/<slug>.json.

import books from "@/content/corpus/navoiy-asarlar.json";

export interface TocEntry {
  /** Page the section starts on. */
  p: number;
  /** Heading as printed (Cyrillic). */
  t: string;
  /** Set on doston chapters (t is the Roman numeral) and numbered entries. */
  c?: 1;
  e?: 1;
  /** A chapter's descriptive title. */
  x?: string;
}

export interface BookMeta {
  v: number;
  slug: string;
  title: string;
  subtitle: string;
  lang: "uz" | "fa";
  pages: number[];
  chars: number;
  toc: TocEntry[];
  poems: { p: number; k: number }[];
}

export const BOOKS = books as BookMeta[];
export const getBook = (slug: string) => BOOKS.find((b) => b.slug === slug);

/** devon: the books are collections of short poems, read through an index of first lines. */
export const BOOK_GROUPS: { title: string; note: string; volumes: number[]; devon?: true }[] = [
  { title: "Ilk devonlar", note: "Shoir oʻzi tuzgan dastlabki devonlar", volumes: [1, 2], devon: true },
  { title: "Xazoyin ul-maoniy", note: "Toʻrt devondan iborat «Maʼnolar xazinasi»", volumes: [3, 4, 5, 6], devon: true },
  { title: "Xamsa", note: "Besh doston", volumes: [7, 8, 9, 10, 11] },
  { title: "Doston va tazkiralar", note: "Lison ut-tayr, Majolis un-nafois, Nasoyim ul-muhabbat", volumes: [12, 13, 17] },
  { title: "Nasriy asarlar", note: "Axloqiy, ilmiy va tarixiy risolalar, maktublar", volumes: [14, 15, 16] },
  { title: "Devoni Foniy", note: "Forsiy devon (Foniy taxallusi bilan)", volumes: [18, 19, 20], devon: true },
];

export const totalBookPages = () => BOOKS.reduce((n, b) => n + b.pages.length, 0);
export const isDevon = (v: number) => BOOK_GROUPS.some((g) => g.devon && g.volumes.includes(v));
