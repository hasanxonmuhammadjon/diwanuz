// Community data: follows, reactions, posts, comments, profiles and the feed.

import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { baytById, baytPool, getPoet, POETS, type Bayt } from "@/lib/corpus";
import type { User } from "@/lib/auth";

export const PAGE_SIZE = 20;

export type ReactionKind = "like" | "fav";

export interface Author {
  username: string;
  name: string;
}

export interface PostItem {
  type: "post";
  id: string;
  kind: "post" | "poem";
  title: string | null;
  language: string | null;
  body: string;
  author: Author;
  createdAt: string;
  quote: Bayt | null;
  repostOf: PostItem | null;
  likes: number;
  comments: number;
  reposts: number;
  liked: boolean;
  faved: boolean;
  mine: boolean;
}

export interface BaytItem extends Bayt {
  type: "bayt";
  likes: number;
  liked: boolean;
  faved: boolean;
}

export type FeedItem = PostItem | BaytItem;

type PostRow = {
  id: string;
  user_id: string;
  kind: string;
  title: string | null;
  language: string | null;
  body: string;
  quote_target: string | null;
  repost_of: string | null;
  created_at: string | Date;
  username: string;
  name: string;
};

const POST_SELECT = `SELECT p.id, p.user_id, p.kind, p.title, p.language, p.body, p.quote_target, p.repost_of,
  p.created_at, u.username, u.name FROM posts p JOIN users u ON u.id = p.user_id`;

async function reactionState(targets: string[], viewer: User | null) {
  const counts = new Map<string, number>();
  const mine = new Set<string>();
  if (targets.length === 0) return { counts, mine };
  const conn = await db();
  const rows = await conn.query<{ target: string; n: string | number }>(
    `SELECT target, count(*) AS n FROM reactions WHERE kind = 'like' AND target = ANY($1::text[]) GROUP BY target`,
    [targets],
  );
  for (const r of rows) counts.set(r.target, Number(r.n));
  if (viewer) {
    const own = await conn.query<{ target: string; kind: string }>(
      "SELECT target, kind FROM reactions WHERE user_id = $1 AND target = ANY($2::text[])",
      [viewer.id, targets],
    );
    for (const r of own) mine.add(`${r.kind}:${r.target}`);
  }
  return { counts, mine };
}

async function hydratePosts(rows: PostRow[], viewer: User | null, depth = 0): Promise<PostItem[]> {
  if (rows.length === 0) return [];
  const conn = await db();
  const ids = rows.map((r) => r.id);
  const { counts, mine } = await reactionState(ids.map((id) => `post:${id}`), viewer);
  const commentRows = await conn.query<{ post_id: string; n: string | number }>(
    "SELECT post_id, count(*) AS n FROM comments WHERE post_id = ANY($1::text[]) GROUP BY post_id",
    [ids],
  );
  const repostRows = await conn.query<{ repost_of: string; n: string | number }>(
    "SELECT repost_of, count(*) AS n FROM posts WHERE repost_of = ANY($1::text[]) GROUP BY repost_of",
    [ids],
  );
  const commentCount = new Map(commentRows.map((r) => [r.post_id, Number(r.n)]));
  const repostCount = new Map(repostRows.map((r) => [r.repost_of, Number(r.n)]));

  const originals = new Map<string, PostItem>();
  const originalIds = rows.flatMap((r) => (r.repost_of ? [r.repost_of] : []));
  if (originalIds.length && depth === 0) {
    const originalRows = await conn.query<PostRow>(`${POST_SELECT} WHERE p.id = ANY($1::text[])`, [originalIds]);
    for (const o of await hydratePosts(originalRows, viewer, 1)) originals.set(o.id, o);
  }

  return rows.map((r) => ({
    type: "post" as const,
    id: r.id,
    kind: r.kind === "poem" ? ("poem" as const) : ("post" as const),
    title: r.title,
    language: r.language,
    body: r.body,
    author: { username: r.username, name: r.name },
    createdAt: new Date(r.created_at).toISOString(),
    quote: r.quote_target ? baytById(r.quote_target) : null,
    repostOf: r.repost_of ? (originals.get(r.repost_of) ?? null) : null,
    likes: counts.get(`post:${r.id}`) ?? 0,
    comments: commentCount.get(r.id) ?? 0,
    reposts: repostCount.get(r.id) ?? 0,
    liked: mine.has(`like:post:${r.id}`),
    faved: mine.has(`fav:post:${r.id}`),
    mine: viewer?.id === r.user_id,
  }));
}

async function hydrateBayts(bayts: Bayt[], viewer: User | null): Promise<BaytItem[]> {
  const { counts, mine } = await reactionState(bayts.map((b) => `bayt:${b.id}`), viewer);
  return bayts.map((b) => ({
    ...b,
    type: "bayt" as const,
    likes: counts.get(`bayt:${b.id}`) ?? 0,
    liked: mine.has(`like:bayt:${b.id}`),
    faved: mine.has(`fav:bayt:${b.id}`),
  }));
}

// Follows -----------------------------------------------------------------------------

export async function setPoetFollow(user: User, poet: string, on: boolean) {
  const conn = await db();
  if (on) {
    await conn.query("INSERT INTO follows_poet (user_id, poet_slug) VALUES ($1, $2) ON CONFLICT DO NOTHING", [user.id, poet]);
  } else {
    await conn.query("DELETE FROM follows_poet WHERE user_id = $1 AND poet_slug = $2", [user.id, poet]);
  }
}

export async function setUserFollow(user: User, username: string, on: boolean) {
  const conn = await db();
  const rows = await conn.query<{ id: string }>("SELECT id FROM users WHERE username = $1", [username]);
  if (!rows[0] || rows[0].id === user.id) return false;
  if (on) {
    await conn.query("INSERT INTO follows_user (user_id, target_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [user.id, rows[0].id]);
  } else {
    await conn.query("DELETE FROM follows_user WHERE user_id = $1 AND target_id = $2", [user.id, rows[0].id]);
  }
  return true;
}

export async function followedPoets(userId: string): Promise<string[]> {
  const rows = await (await db()).query<{ poet_slug: string }>(
    "SELECT poet_slug FROM follows_poet WHERE user_id = $1 ORDER BY created_at DESC",
    [userId],
  );
  return rows.map((r) => r.poet_slug).filter((s) => getPoet(s));
}

export async function poetFollowCounts(slugs: string[]): Promise<Record<string, number>> {
  if (slugs.length === 0) return {};
  const rows = await (await db()).query<{ poet_slug: string; n: string | number }>(
    "SELECT poet_slug, count(*) AS n FROM follows_poet WHERE poet_slug = ANY($1::text[]) GROUP BY poet_slug",
    [slugs],
  );
  return Object.fromEntries(rows.map((r) => [r.poet_slug, Number(r.n)]));
}

export async function mostFollowedPoets(limit: number) {
  const rows = await (await db()).query<{ poet_slug: string; n: string | number }>(
    "SELECT poet_slug, count(*) AS n FROM follows_poet GROUP BY poet_slug ORDER BY n DESC LIMIT $1",
    [limit],
  );
  return rows.filter((r) => getPoet(r.poet_slug)).map((r) => ({ slug: r.poet_slug, followers: Number(r.n) }));
}

// Reactions ---------------------------------------------------------------------------

export async function setReaction(user: User, kind: ReactionKind, target: string, on: boolean) {
  const conn = await db();
  if (on) {
    await conn.query("INSERT INTO reactions (user_id, kind, target) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [user.id, kind, target]);
  } else {
    await conn.query("DELETE FROM reactions WHERE user_id = $1 AND kind = $2 AND target = $3", [user.id, kind, target]);
  }
}

/** Batched state for static pages: counts plus the viewer's own follows and reactions. */
export async function socialState(viewer: User | null, poets: string[], targets: string[]) {
  const conn = await db();
  const { counts, mine } = await reactionState(targets, viewer);
  const followerCounts = await poetFollowCounts(poets);
  let following: string[] = [];
  if (viewer && poets.length) {
    const rows = await conn.query<{ poet_slug: string }>(
      "SELECT poet_slug FROM follows_poet WHERE user_id = $1 AND poet_slug = ANY($2::text[])",
      [viewer.id, poets],
    );
    following = rows.map((r) => r.poet_slug);
  }
  return {
    followers: followerCounts,
    following,
    likes: Object.fromEntries(counts),
    mine: [...mine],
  };
}

// Posts -------------------------------------------------------------------------------

export async function createPost(
  user: User,
  input: { kind: "post" | "poem"; title: string | null; language: string | null; body: string; quote: string | null; repostOf: string | null },
): Promise<PostItem> {
  const conn = await db();
  const id = randomUUID();
  await conn.query(
    `INSERT INTO posts (id, user_id, kind, title, language, body, quote_target, repost_of)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, user.id, input.kind, input.title, input.language, input.body, input.quote, input.repostOf],
  );
  return (await getPost(id, user))!;
}

export async function getPost(id: string, viewer: User | null): Promise<PostItem | null> {
  const rows = await (await db()).query<PostRow>(`${POST_SELECT} WHERE p.id = $1`, [id]);
  return (await hydratePosts(rows, viewer))[0] ?? null;
}

export async function deletePost(user: User, id: string): Promise<boolean> {
  const rows = await (await db()).query<{ id: string }>("DELETE FROM posts WHERE id = $1 AND user_id = $2 RETURNING id", [id, user.id]);
  return rows.length > 0;
}

export interface CommentItem {
  id: string;
  body: string;
  author: Author;
  createdAt: string;
  mine: boolean;
}

export async function listComments(postId: string, viewer: User | null): Promise<CommentItem[]> {
  const rows = await (await db()).query<{ id: string; body: string; user_id: string; username: string; name: string; created_at: string | Date }>(
    `SELECT c.id, c.body, c.user_id, u.username, u.name, c.created_at FROM comments c
     JOIN users u ON u.id = c.user_id WHERE c.post_id = $1 ORDER BY c.created_at`,
    [postId],
  );
  return rows.map((r) => ({
    id: r.id,
    body: r.body,
    author: { username: r.username, name: r.name },
    createdAt: new Date(r.created_at).toISOString(),
    mine: viewer?.id === r.user_id,
  }));
}

export async function addComment(user: User, postId: string, body: string): Promise<CommentItem | null> {
  const conn = await db();
  const exists = await conn.query("SELECT 1 FROM posts WHERE id = $1", [postId]);
  if (!exists.length) return null;
  const id = randomUUID();
  await conn.query("INSERT INTO comments (id, post_id, user_id, body) VALUES ($1, $2, $3, $4)", [id, postId, user.id, body]);
  return { id, body, author: { username: user.username, name: user.name }, createdAt: new Date().toISOString(), mine: true };
}

// Feed --------------------------------------------------------------------------------

export type FeedTab = "following" | "trending" | "latest";

type Raw = { post: PostRow } | { bayt: Bayt };

/** One community post, then one classical bayt, until both lists run out. */
function interleave(posts: PostRow[], bayts: Bayt[]): Raw[] {
  const out: Raw[] = [];
  for (let i = 0; i < Math.max(posts.length, bayts.length); i++) {
    if (posts[i]) out.push({ post: posts[i] });
    if (bayts[i]) out.push({ bayt: bayts[i] });
  }
  return out;
}

async function hydrateMixed(raw: Raw[], viewer: User | null): Promise<FeedItem[]> {
  const posts = await hydratePosts(raw.flatMap((r) => ("post" in r ? [r.post] : [])), viewer);
  const bayts = await hydrateBayts(raw.flatMap((r) => ("bayt" in r ? [r.bayt] : [])), viewer);
  const postById = new Map(posts.map((p) => [p.id, p]));
  const baytByKey = new Map(bayts.map((b) => [b.id, b]));
  return raw.map((r) => ("post" in r ? postById.get(r.post.id)! : baytByKey.get(r.bayt.id)!));
}

const today = () => new Date().toISOString().slice(0, 10);

// The day's order over the whole corpus is costly to build and the same for everyone.
let daily: { date: string; bayts: Bayt[] } | null = null;
function dailyBayts(): Bayt[] {
  if (daily?.date !== today()) {
    daily = { date: today(), bayts: baytPool(POETS.map((p) => p.slug), `kun:${today()}`) };
  }
  return daily.bayts;
}

export async function buildFeed(viewer: User | null, tab: FeedTab, page: number): Promise<{ items: FeedItem[]; hasMore: boolean; followedPoets: number }> {
  const conn = await db();
  const offset = page * PAGE_SIZE;
  // Enough of both lists to cover this page; merging from the start keeps paging free of repeats.
  const need = offset + PAGE_SIZE + 1;

  if (tab === "latest") {
    const rows = await conn.query<PostRow>(`${POST_SELECT} ORDER BY p.created_at DESC LIMIT $1 OFFSET $2`, [PAGE_SIZE + 1, offset]);
    const items = await hydratePosts(rows.slice(0, PAGE_SIZE), viewer);
    return { items, hasMore: rows.length > PAGE_SIZE, followedPoets: 0 };
  }

  if (tab === "following") {
    if (!viewer) return { items: [], hasMore: false, followedPoets: 0 };
    const poets = await followedPoets(viewer.id);
    // The order is stable for the day, so a reader's feed doesn't reshuffle while paging.
    const pool = baytPool(poets, `${viewer.id}:${today()}`);
    const rows = await conn.query<PostRow>(
      `${POST_SELECT} WHERE p.user_id IN (SELECT target_id FROM follows_user WHERE user_id = $1)
       ORDER BY p.created_at DESC LIMIT $2`,
      [viewer.id, need],
    );
    const merged = interleave(rows, pool.slice(0, need));
    const items = await hydrateMixed(merged.slice(offset, offset + PAGE_SIZE), viewer);
    return { items, hasMore: merged.length > offset + PAGE_SIZE, followedPoets: poets.length };
  }

  // Trending: what readers liked most in the last month, topped up with the day's bayts.
  const liked = await conn.query<{ target: string; n: string | number }>(
    `SELECT target, count(*) AS n FROM reactions
     WHERE kind = 'like' AND created_at > now() - interval '30 days'
     GROUP BY target ORDER BY n DESC, target LIMIT 200`,
  );
  const likedPosts = liked.filter((r) => r.target.startsWith("post:")).map((r) => r.target.slice(5));
  const likedBayts = liked.filter((r) => r.target.startsWith("bayt:")).map((r) => r.target.slice(5));
  const postRows = likedPosts.length ? await conn.query<PostRow>(`${POST_SELECT} WHERE p.id = ANY($1::text[])`, [likedPosts]) : [];
  const recent = await conn.query<PostRow>(`${POST_SELECT} WHERE p.repost_of IS NULL ORDER BY p.created_at DESC LIMIT $1`, [need]);
  const seen = new Set<string>();
  const posts = [...postRows.sort((a, b) => likedPosts.indexOf(a.id) - likedPosts.indexOf(b.id)), ...recent].filter((r) => {
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });
  const likedSet = new Set(likedBayts);
  const daily = dailyBayts().filter((b) => !likedSet.has(b.id));
  const bayts = [...likedBayts.map(baytById).filter((b): b is Bayt => !!b), ...daily];
  const merged = interleave(posts, bayts.slice(0, need));
  const items = await hydrateMixed(merged.slice(offset, offset + PAGE_SIZE), viewer);
  return { items, hasMore: merged.length > offset + PAGE_SIZE, followedPoets: 0 };
}

// Profiles ----------------------------------------------------------------------------

export interface Profile {
  username: string;
  name: string;
  bio: string;
  createdAt: string;
  followers: number;
  following: number;
  posts: number;
  poems: number;
  followedByViewer: boolean;
  isViewer: boolean;
}

export async function getProfile(username: string, viewer: User | null): Promise<Profile | null> {
  const conn = await db();
  const rows = await conn.query<{ id: string; username: string; name: string; bio: string; created_at: string | Date }>(
    "SELECT id, username, name, bio, created_at FROM users WHERE username = $1",
    [username],
  );
  const u = rows[0];
  if (!u) return null;
  const [stats] = await conn.query<Record<string, string | number>>(
    `SELECT
      (SELECT count(*) FROM follows_user WHERE target_id = $1) AS followers,
      (SELECT count(*) FROM follows_user WHERE user_id = $1) + (SELECT count(*) FROM follows_poet WHERE user_id = $1) AS following,
      (SELECT count(*) FROM posts WHERE user_id = $1 AND kind = 'post') AS posts,
      (SELECT count(*) FROM posts WHERE user_id = $1 AND kind = 'poem') AS poems`,
    [u.id],
  );
  let followedByViewer = false;
  if (viewer) {
    const f = await conn.query("SELECT 1 FROM follows_user WHERE user_id = $1 AND target_id = $2", [viewer.id, u.id]);
    followedByViewer = f.length > 0;
  }
  return {
    username: u.username,
    name: u.name,
    bio: u.bio,
    createdAt: new Date(u.created_at).toISOString(),
    followers: Number(stats.followers),
    following: Number(stats.following),
    posts: Number(stats.posts),
    poems: Number(stats.poems),
    followedByViewer,
    isViewer: viewer?.id === u.id,
  };
}

export type ProfileTab = "posts" | "poems" | "favorites" | "poets";

export async function profileItems(username: string, tab: ProfileTab, page: number, viewer: User | null) {
  const conn = await db();
  const offset = page * PAGE_SIZE;
  const owner = await conn.query<{ id: string }>("SELECT id FROM users WHERE username = $1", [username]);
  if (!owner[0]) return { items: [] as FeedItem[], poets: [] as string[], hasMore: false };
  const id = owner[0].id;

  if (tab === "poets") {
    return { items: [] as FeedItem[], poets: await followedPoets(id), hasMore: false };
  }
  if (tab === "favorites") {
    const rows = await conn.query<{ target: string }>(
      `SELECT target FROM reactions WHERE user_id = $1 AND kind = 'fav' ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
      [id, PAGE_SIZE + 1, offset],
    );
    const targets = rows.slice(0, PAGE_SIZE).map((r) => r.target);
    const postIds = targets.filter((t) => t.startsWith("post:")).map((t) => t.slice(5));
    const postRows = postIds.length ? await conn.query<PostRow>(`${POST_SELECT} WHERE p.id = ANY($1::text[])`, [postIds]) : [];
    const posts = new Map((await hydratePosts(postRows, viewer)).map((p) => [`post:${p.id}`, p]));
    const bayts = new Map(
      (await hydrateBayts(targets.filter((t) => t.startsWith("bayt:")).flatMap((t) => baytById(t.slice(5)) ?? []), viewer)).map((b) => [`bayt:${b.id}`, b]),
    );
    const items = targets.flatMap((t) => posts.get(t) ?? bayts.get(t) ?? []);
    return { items: items as FeedItem[], poets: [] as string[], hasMore: rows.length > PAGE_SIZE };
  }
  const kind = tab === "poems" ? "poem" : "post";
  const rows = await conn.query<PostRow>(
    `${POST_SELECT} WHERE p.user_id = $1 AND p.kind = $2 ORDER BY p.created_at DESC LIMIT $3 OFFSET $4`,
    [id, kind, PAGE_SIZE + 1, offset],
  );
  return { items: (await hydratePosts(rows.slice(0, PAGE_SIZE), viewer)) as FeedItem[], poets: [] as string[], hasMore: rows.length > PAGE_SIZE };
}

export async function communityPoets(limit: number) {
  const rows = await (await db()).query<{ username: string; name: string; poems: string | number }>(
    `SELECT u.username, u.name, count(*) AS poems FROM posts p JOIN users u ON u.id = p.user_id
     WHERE p.kind = 'poem' GROUP BY u.username, u.name ORDER BY poems DESC LIMIT $1`,
    [limit],
  );
  return rows.map((r) => ({ username: r.username, name: r.name, poems: Number(r.poems) }));
}
