import { connection } from "next/server";
import { getPoet, poetCard } from "@/lib/corpus";
import { communityPoets, mostFollowedPoets } from "@/lib/social";

/** Live blocks on the home page. */
export async function GET() {
  await connection();
  const [followed, members] = await Promise.all([mostFollowedPoets(8), communityPoets(6)]);
  return Response.json({
    followed: followed.map((f) => ({ ...poetCard(getPoet(f.slug)!), followers: f.followers })),
    members,
  });
}
