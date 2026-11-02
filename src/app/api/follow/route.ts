import { jsonError, readWrite } from "@/lib/api-utils";
import { getPoet } from "@/lib/corpus";
import { setPoetFollow, setUserFollow } from "@/lib/social";

export async function POST(req: Request) {
  const parsed = await readWrite<{ kind?: unknown; target?: unknown; on?: unknown }>(req, { auth: true });
  if (parsed instanceof Response) return parsed;
  const { kind, target, on } = parsed.body;
  if (typeof target !== "string" || typeof on !== "boolean") return jsonError(400, "invalid", "Noto'g'ri so'rov.");
  if (kind === "poet") {
    if (!getPoet(target)) return jsonError(404, "not-found", "Shoir topilmadi.");
    await setPoetFollow(parsed.user, target, on);
  } else if (kind === "user") {
    if (!(await setUserFollow(parsed.user, target, on))) return jsonError(400, "invalid", "Bu foydalanuvchiga obuna bo'lib bo'lmaydi.");
  } else {
    return jsonError(400, "invalid", "Noto'g'ri so'rov.");
  }
  return Response.json({ ok: true, on });
}
