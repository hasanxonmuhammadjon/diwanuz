import { jsonError } from "@/lib/api-utils";
import { navoiyIdsOfLetter } from "@/lib/navoiy-lugat";
import { demoAllowed, meaningsFor } from "@/lib/navoiy-meanings";

const NO_STORE = { "Cache-Control": "private, no-store" };

/** Definitions of Navoiy dictionary entries, by `ids=1,2` or `harf=м`; only in the presentation mode. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const letter = url.searchParams.get("harf");
  const ids = letter
    ? navoiyIdsOfLetter(letter)
    : (url.searchParams.get("ids") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 200);
  if (ids.length === 0) return jsonError(400, "no-ids", "So'zlar ko'rsatilmagan.");
  if (!(await demoAllowed())) return Response.json({ locked: true, meanings: {} }, { headers: NO_STORE });
  return Response.json({ locked: false, meanings: meaningsFor(ids) }, { headers: NO_STORE });
}
