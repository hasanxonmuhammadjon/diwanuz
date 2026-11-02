import { jsonError, rateLimited, readWrite } from "@/lib/api-utils";
import { createUser, startSession, validateSignup } from "@/lib/auth";

export async function POST(req: Request) {
  if (rateLimited(req, 10, 60 * 60_000, "register")) return jsonError(429, "rate-limit", "Juda ko'p urinish. Keyinroq qayta urinib ko'ring.");
  const parsed = await readWrite<Record<string, unknown>>(req);
  if (parsed instanceof Response) return parsed;
  const input = validateSignup(parsed.body);
  if ("error" in input) return jsonError(400, "invalid", input.error!);
  const created = await createUser(input);
  if ("error" in created) return jsonError(409, "taken", created.error!);
  await startSession(created.user.id);
  return Response.json({ user: created.user });
}
