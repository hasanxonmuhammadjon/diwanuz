import { jsonError, rateLimited, readWrite, sameOrigin } from "@/lib/api-utils";
import { demoCodeMatches, endDemo, startDemo } from "@/lib/navoiy-meanings";

/** Opens the presentation mode for this browser when the demo code is right. */
export async function POST(req: Request) {
  if (rateLimited(req, 10, 15 * 60_000, "demo")) return jsonError(429, "rate-limit", "Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring.");
  const parsed = await readWrite<{ code?: unknown }>(req);
  if (parsed instanceof Response) return parsed;
  const code = typeof parsed.body.code === "string" ? parsed.body.code : "";
  if (!demoCodeMatches(code)) return jsonError(401, "bad-code", "Kod noto'g'ri.");
  await startDemo();
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return jsonError(403, "cross-origin", "Ruxsat etilmagan so'rov.");
  await endDemo();
  return Response.json({ ok: true });
}
