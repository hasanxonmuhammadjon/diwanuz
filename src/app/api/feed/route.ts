import { currentUser } from "@/lib/auth";
import { buildFeed, type FeedTab } from "@/lib/social";

const TABS: FeedTab[] = ["following", "trending", "latest"];

export async function GET(req: Request) {
  const url = new URL(req.url);
  const tab = TABS.find((t) => t === url.searchParams.get("tab")) ?? "trending";
  const page = Math.max(0, Math.min(500, Number(url.searchParams.get("page")) || 0));
  return Response.json(await buildFeed(await currentUser(), tab, page));
}
