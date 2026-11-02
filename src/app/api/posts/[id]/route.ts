import { jsonError, sameOrigin } from "@/lib/api-utils";
import { currentUser } from "@/lib/auth";
import { deletePost, getPost } from "@/lib/social";

export async function GET(_req: Request, { params }: RouteContext<"/api/posts/[id]">) {
  const post = await getPost((await params).id, await currentUser());
  return post ? Response.json({ post }) : jsonError(404, "not-found", "Post topilmadi.");
}

export async function DELETE(req: Request, { params }: RouteContext<"/api/posts/[id]">) {
  if (!sameOrigin(req)) return jsonError(403, "cross-origin", "Ruxsat etilmagan so'rov.");
  const user = await currentUser();
  if (!user) return jsonError(401, "auth", "Avval tizimga kiring.");
  const ok = await deletePost(user, (await params).id);
  return ok ? Response.json({ ok }) : jsonError(404, "not-found", "Post topilmadi.");
}
