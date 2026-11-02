import { currentUser } from "@/lib/auth";
import { getPoet, poetCard } from "@/lib/corpus";
import { profileItems, type ProfileTab } from "@/lib/social";

const TABS: ProfileTab[] = ["posts", "poems", "favorites", "poets"];

export async function GET(req: Request, { params }: RouteContext<"/api/users/[username]/items">) {
  const url = new URL(req.url);
  const tab = TABS.find((t) => t === url.searchParams.get("tab")) ?? "posts";
  const page = Math.max(0, Number(url.searchParams.get("page")) || 0);
  const data = await profileItems((await params).username.toLowerCase(), tab, page, await currentUser());
  return Response.json({ ...data, poets: data.poets.flatMap((s) => (getPoet(s) ? [poetCard(getPoet(s)!)] : [])) });
}
