import { createHash } from "node:crypto";
import { AiUnavailableError } from "@/lib/ai/gemini";
import { currentUser, type User } from "@/lib/auth";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export function jsonError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

export function aiErrorResponse(err: unknown) {
  if (err instanceof AiUnavailableError) {
    if (err.reason === "no-key")
      return jsonError(503, "no-key", "AI xizmati hali ulanmagan. GEMINI_API_KEY sozlanishi kerak.");
    if (err.reason === "rate-limit")
      return jsonError(429, "rate-limit", "Bepul AI limiti vaqtincha tugadi. Birozdan so'ng qayta urinib ko'ring.");
  }
  console.error(err);
  return jsonError(502, "ai-failed", "AI javob bermadi. Qayta urinib ko'ring.");
}

// Best-effort per-IP limiter (per server instance).
const hits = new Map<string, number[]>();
export function rateLimited(req: Request, limit: number, windowMs: number, bucket = "default"): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > limit;
}

/** Cookie-authenticated writes must come from our own pages. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

/** Parses a JSON write request: same-origin body, optionally a signed-in user. */
export async function readWrite<T>(
  req: Request,
  opts: { auth: true },
): Promise<{ user: User; body: T } | Response>;
export async function readWrite<T>(req: Request, opts?: { auth?: false }): Promise<{ user: null; body: T } | Response>;
export async function readWrite<T>(req: Request, opts: { auth?: boolean } = {}) {
  if (!sameOrigin(req)) return jsonError(403, "cross-origin", "Ruxsat etilmagan so'rov.");
  let user: User | null = null;
  if (opts.auth) {
    user = await currentUser();
    if (!user) return jsonError(401, "auth", "Avval tizimga kiring.");
  }
  try {
    return { user, body: (await req.json()) as T };
  } catch {
    return jsonError(400, "bad-json", "So'rov noto'g'ri formatda.");
  }
}
