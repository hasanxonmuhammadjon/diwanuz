import { getCountry } from "@/content/taxonomy";
import { filterPoems, poemRow } from "@/lib/corpus";

const PAGE = 20;

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const page = Math.max(0, Number(p.get("page")) || 0);
  const all = filterPoems({
    language: p.get("til") ?? undefined,
    languages: getCountry(p.get("davlat") ?? "")?.languages,
    poet: p.get("shoir") ?? undefined,
    topic: p.get("mavzu") ?? undefined,
    meter: p.get("vazn") ?? undefined,
    rhyme: p.get("qofiya") ?? undefined,
    genre: p.get("janr") ?? undefined,
    era: p.get("davr") ?? undefined,
    sort: p.get("sort") === "short" ? "short" : p.get("sort") === "long" ? "long" : "title",
  });
  return Response.json({
    total: all.length,
    rows: all.slice(page * PAGE, (page + 1) * PAGE).map(poemRow),
    hasMore: all.length > (page + 1) * PAGE,
  });
}
