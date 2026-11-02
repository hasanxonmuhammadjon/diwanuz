import { jsonError, readWrite } from "@/lib/api-utils";
import { currentUser } from "@/lib/auth";
import { getCountry } from "@/content/taxonomy";
import { db } from "@/lib/db";

export async function GET() {
  return Response.json({ user: await currentUser() });
}

export async function PATCH(req: Request) {
  const parsed = await readWrite<{ name?: unknown; bio?: unknown; country?: unknown }>(req, { auth: true });
  if (parsed instanceof Response) return parsed;
  const name = typeof parsed.body.name === "string" ? parsed.body.name.trim() : parsed.user.name;
  const bio = typeof parsed.body.bio === "string" ? parsed.body.bio.trim() : parsed.user.bio;
  if (name.length < 2 || name.length > 60) return jsonError(400, "invalid", "Ism 2–60 belgi bo'lsin.");
  if (bio.length > 500) return jsonError(400, "invalid", "Ma'lumot 500 belgidan oshmasin.");
  const country = typeof parsed.body.country === "string" && getCountry(parsed.body.country) ? parsed.body.country : parsed.user.country;
  await (await db()).query("UPDATE users SET name = $1, bio = $2, country = $3 WHERE id = $4", [name, bio, country, parsed.user.id]);
  return Response.json({ user: { ...parsed.user, name, bio, country } });
}
