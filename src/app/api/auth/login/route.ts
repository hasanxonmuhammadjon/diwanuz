import { jsonError, rateLimited, readWrite } from "@/lib/api-utils";
import { authenticate, startSession } from "@/lib/auth";

export async function POST(req: Request) {
  if (rateLimited(req, 20, 15 * 60_000, "login")) return jsonError(429, "rate-limit", "Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring.");
  const parsed = await readWrite<{ login?: unknown; password?: unknown }>(req);
  if (parsed instanceof Response) return parsed;
  const { login, password } = parsed.body;
  if (typeof login !== "string" || typeof password !== "string") return jsonError(400, "invalid", "Login va parolni kiriting.");
  const user = await authenticate(login, password);
  if (!user) return jsonError(401, "bad-credentials", "Login yoki parol noto'g'ri.");
  await startSession(user.id);
  return Response.json({ user });
}
