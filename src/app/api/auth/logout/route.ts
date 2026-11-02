import { jsonError, sameOrigin } from "@/lib/api-utils";
import { endSession } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError(403, "cross-origin", "Ruxsat etilmagan so'rov.");
  await endSession();
  return Response.json({ ok: true });
}
