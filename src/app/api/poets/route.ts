import { getCountry } from "@/content/taxonomy";
import { poemOfDay, POETS, poemRow, poemsOf, poetCard } from "@/lib/corpus";

/** A country's poets and a sample poem, for the reader's own corner of the home page. */
export async function GET(req: Request) {
  const country = getCountry(new URL(req.url).searchParams.get("davlat") ?? "");
  if (!country) return Response.json({ poets: [], poem: null });
  const poets = POETS.filter((p) => country.languages.includes(p.language)).sort((a, b) => poemsOf(b.slug).length - poemsOf(a.slug).length);
  const pool = poets.flatMap((p) => poemsOf(p.slug));
  const seed = poemOfDay(new Date().toISOString().slice(0, 10));
  const poem = pool.length ? pool[(seed ? seed.slug.length : 0) % pool.length] : null;
  return Response.json({ poets: poets.slice(0, 6).map(poetCard), poem: poem ? poemRow(poem) : null });
}
