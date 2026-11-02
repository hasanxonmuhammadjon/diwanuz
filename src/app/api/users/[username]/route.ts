import { jsonError } from "@/lib/api-utils";
import { currentUser } from "@/lib/auth";
import { getProfile } from "@/lib/social";

export async function GET(_req: Request, { params }: RouteContext<"/api/users/[username]">) {
  const profile = await getProfile((await params).username.toLowerCase(), await currentUser());
  return profile ? Response.json({ profile }) : jsonError(404, "not-found", "Foydalanuvchi topilmadi.");
}
