// Definitions of B. Hasanov's Navoiy dictionary, for the presentation mode only. They come from the
// private dataset on the presenter's own computer, or from the sealed copy in the repository when the
// host has its key. Elsewhere they are shown only to visitors who entered the demo code at /demo.

import { createHash, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import sealed from "@/content/corpus/navoiy-lugat-meanings.sealed.json";
import { unseal, type Sealed } from "@/lib/seal";
import { uzCyrillicToLatin } from "@/lib/translit/uzbek";

export const DEMO_COOKIE = "td_demo";
const DEMO_DAYS = 30;

const PRIVATE_FILE = process.env.NAVOIY_LUGAT_FILE ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "foydalanish uchun manbalar", "navoiy-lugat", "navoiy-lugat.json");
// The private file only ever exists on the presenter's computer, so the build must not trace (and ship) it.
const onPresenterComputer = () => existsSync(/*turbopackIgnore: true*/ PRIVATE_FILE);

let cache: Map<number, string> | null = null;
function meanings(): Map<number, string> {
  if (cache) return cache;
  let raw: Record<string, string> = {};
  try {
    if (onPresenterComputer()) {
      const rows = JSON.parse(readFileSync(/*turbopackIgnore: true*/ PRIVATE_FILE, "utf8")) as { id: number; meaning?: string }[];
      raw = Object.fromEntries(rows.filter((r) => r.meaning).map((r) => [r.id, r.meaning!]));
    } else if (process.env.NAVOIY_LUGAT_KEY) {
      raw = unseal<Record<string, string>>(sealed as Sealed, process.env.NAVOIY_LUGAT_KEY);
    }
  } catch (err) {
    console.error("[navoiy-lugat] definitions unavailable:", (err as Error).message);
  }
  // The book is printed in Cyrillic; the site reads in Latin.
  cache = new Map(Object.entries(raw).map(([id, m]) => [Number(id), uzCyrillicToLatin(m)]));
  return cache;
}

export const demoToken = (code: string) => createHash("sha256").update(`turkiy-devon-demo:${code}`).digest("hex");

export function demoCodeMatches(code: string): boolean {
  const expected = process.env.DEMO_CODE;
  if (!expected) return false;
  const a = Buffer.from(demoToken(code.trim()));
  const b = Buffer.from(demoToken(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Whether this request may see the definitions: the presenter's computer, or a valid demo cookie. */
export async function demoAllowed(): Promise<boolean> {
  if (onPresenterComputer()) return true;
  const expected = process.env.DEMO_CODE;
  const token = (await cookies()).get(DEMO_COOKIE)?.value;
  if (!expected || !token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(demoToken(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startDemo(): Promise<void> {
  (await cookies()).set(DEMO_COOKIE, demoToken(process.env.DEMO_CODE!), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DEMO_DAYS * 86_400,
  });
}

export async function endDemo(): Promise<void> {
  (await cookies()).delete(DEMO_COOKIE);
}

export function meaningsFor(ids: number[]): Record<number, string> {
  const all = meanings();
  return Object.fromEntries(ids.flatMap((id) => (all.has(id) ? [[id, all.get(id)!]] : [])));
}
