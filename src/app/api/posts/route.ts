import { jsonError, rateLimited, readWrite } from "@/lib/api-utils";
import { baytById } from "@/lib/corpus";
import { createPost, getPost } from "@/lib/social";

export async function POST(req: Request) {
  if (rateLimited(req, 30, 10 * 60_000, "posts")) return jsonError(429, "rate-limit", "Juda ko'p post. Birozdan so'ng qayta urinib ko'ring.");
  const parsed = await readWrite<Record<string, unknown>>(req, { auth: true });
  if (parsed instanceof Response) return parsed;
  const b = parsed.body;
  const kind = b.kind === "poem" ? "poem" : "post";
  const body = typeof b.body === "string" ? b.body.trim() : "";
  const title = kind === "poem" && typeof b.title === "string" ? b.title.trim().slice(0, 120) : null;
  const language = kind === "poem" && typeof b.language === "string" ? b.language.slice(0, 8) : null;
  const quote = typeof b.quote === "string" && baytById(b.quote) ? b.quote : null;
  const repostOf = typeof b.repostOf === "string" ? b.repostOf : null;
  if (repostOf && !(await getPost(repostOf, null))) return jsonError(404, "not-found", "Post topilmadi.");
  if (body.length > 4000) return jsonError(400, "invalid", "Matn 4000 belgidan oshmasin.");
  if (!body && !quote && !repostOf) return jsonError(400, "invalid", "Matn yozing.");
  if (kind === "poem" && (!title || !body)) return jsonError(400, "invalid", "She'r nomi va matnini kiriting.");
  const post = await createPost(parsed.user, { kind, title, language, body, quote, repostOf });
  return Response.json({ post });
}
