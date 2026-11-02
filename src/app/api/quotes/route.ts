import { connection } from "next/server";
import { baytOf, POEMS, seededShuffle } from "@/lib/corpus";

const PAGE = 24;

/** Iqtiboslar: a poem's opening stanza; the order changes daily. */
export async function GET(req: Request) {
  await connection();
  const p = new URL(req.url).searchParams;
  const topic = p.get("mavzu");
  const page = Math.max(0, Number(p.get("page")) || 0);
  const pool = POEMS.filter((x) => (!topic || x.topics.includes(topic)) && x.stanzas[0]?.length >= 2 && x.stanzas[0]?.length <= 4);
  const ordered = seededShuffle(pool, `iqtibos:${new Date().toISOString().slice(0, 10)}:${topic ?? ""}`);
  return Response.json({
    items: ordered.slice(page * PAGE, (page + 1) * PAGE).map((x) => baytOf(x, 0)),
    hasMore: ordered.length > (page + 1) * PAGE,
  });
}
