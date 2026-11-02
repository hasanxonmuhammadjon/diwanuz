import { jsonError, rateLimited, readWrite } from "@/lib/api-utils";
import { currentUser } from "@/lib/auth";
import { addComment, listComments } from "@/lib/social";

export async function GET(_req: Request, { params }: RouteContext<"/api/posts/[id]/comments">) {
  return Response.json({ comments: await listComments((await params).id, await currentUser()) });
}

export async function POST(req: Request, { params }: RouteContext<"/api/posts/[id]/comments">) {
  if (rateLimited(req, 40, 10 * 60_000, "comments")) return jsonError(429, "rate-limit", "Juda ko'p izoh. Birozdan so'ng qayta urinib ko'ring.");
  const parsed = await readWrite<{ body?: unknown }>(req, { auth: true });
  if (parsed instanceof Response) return parsed;
  const body = typeof parsed.body.body === "string" ? parsed.body.body.trim() : "";
  if (!body || body.length > 1000) return jsonError(400, "invalid", "Izoh 1–1000 belgi bo'lsin.");
  const comment = await addComment(parsed.user, (await params).id, body);
  return comment ? Response.json({ comment }) : jsonError(404, "not-found", "Post topilmadi.");
}
