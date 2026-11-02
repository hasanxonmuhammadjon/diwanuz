import { jsonError, readWrite } from "@/lib/api-utils";
import { baytById, getPoem } from "@/lib/corpus";
import { getPost, setReaction } from "@/lib/social";

async function targetExists(target: string): Promise<boolean> {
  const [type, ...rest] = target.split(":");
  const id = rest.join(":");
  if (type === "poem") return !!getPoem(id);
  if (type === "bayt") return !!baytById(id);
  if (type === "post") return !!(await getPost(id, null));
  return false;
}

export async function POST(req: Request) {
  const parsed = await readWrite<{ kind?: unknown; target?: unknown; on?: unknown }>(req, { auth: true });
  if (parsed instanceof Response) return parsed;
  const { kind, target, on } = parsed.body;
  if ((kind !== "like" && kind !== "fav") || typeof target !== "string" || typeof on !== "boolean") {
    return jsonError(400, "invalid", "Noto'g'ri so'rov.");
  }
  if (!(await targetExists(target))) return jsonError(404, "not-found", "Topilmadi.");
  await setReaction(parsed.user, kind, target, on);
  return Response.json({ ok: true, on });
}
