import { jsonError, rateLimited } from "@/lib/api-utils";
import { toOldLines } from "@/lib/corpus";
import { latinToCyrillic } from "@/lib/translit/cyrillic";
import { detectUzScript, fromNewAlphabet, toNewAlphabet, uzCyrillicToLatin } from "@/lib/translit/uzbek";

const MAX = 5000;

/** Uzbek text in any of its alphabets → Cyrillic, Latin, the 2027 Latin and the old script. */
export async function POST(req: Request) {
  let body: { text?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "bad-json", "So'rov noto'g'ri formatda.");
  }
  const text = typeof body.text === "string" ? body.text : "";
  if (!text.trim()) return jsonError(400, "empty", "Matn kiriting.");
  if (text.length > MAX) return jsonError(400, "too-long", `Matn ${MAX} belgidan oshmasin.`);
  if (rateLimited(req, 60, 60_000, "yozuv")) return jsonError(429, "rate-limit", "Juda ko'p so'rov. Birozdan so'ng qayta urinib ko'ring.");

  const from = detectUzScript(text);
  const latin = from === "cyrillic" ? uzCyrillicToLatin(text) : from === "new" ? fromNewAlphabet(text) : text;
  // The old script goes line by line through the same dictionary-checked converter as the poems.
  const old = toOldLines(latin.split("\n"), "uz").join("\n");
  return Response.json({ from, latin, cyrillic: latinToCyrillic(latin), yangi: toNewAlphabet(latin), old });
}
