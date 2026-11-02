import { jsonError, sameOrigin } from "@/lib/api-utils";
import { currentUser } from "@/lib/auth";
import { socialState } from "@/lib/social";

/** POST so a page can ask about many targets at once; it changes nothing. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError(403, "cross-origin", "Ruxsat etilmagan so'rov.");
  const body = (await req.json().catch(() => ({}))) as { poets?: unknown; targets?: unknown };
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 200) : []);
  return Response.json(await socialState(await currentUser(), strings(body.poets), strings(body.targets)));
}
