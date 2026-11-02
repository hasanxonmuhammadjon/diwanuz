import { search } from "@/lib/corpus";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return Response.json(search(q.slice(0, 120)));
}
