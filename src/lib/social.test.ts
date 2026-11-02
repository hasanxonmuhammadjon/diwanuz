import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => {}, delete: () => {} }) }));
process.env.DIWAN_DB = "memory";

import { createUser, hashPassword, validateSignup, verifyPassword, type User } from "@/lib/auth";
import { getPoem, poemsOf, POETS } from "@/lib/corpus";
import { resetDbForTests } from "@/lib/db";
import {
  addComment,
  buildFeed,
  createPost,
  deletePost,
  followedPoets,
  getProfile,
  listComments,
  poetFollowCounts,
  profileItems,
  setPoetFollow,
  setReaction,
  setUserFollow,
  socialState,
  type BaytItem,
  type FeedItem,
} from "@/lib/social";

let n = 0;
async function newUser(): Promise<User> {
  n++;
  const created = await createUser({ username: `u${n}`, email: `u${n}@x.uz`, name: `User ${n}`, password: "secret123" });
  if (!("user" in created) || !created.user) throw new Error("user not created");
  return created.user;
}

const poet = POETS[0].slug;
const isBayt = (i: FeedItem): i is BaytItem => i.type === "bayt";

beforeEach(() => resetDbForTests());

describe("auth", () => {
  it("hashes and verifies passwords", async () => {
    const h = await hashPassword("parol12345");
    expect(h).not.toContain("parol12345");
    expect(await verifyPassword("parol12345", h)).toBe(true);
    expect(await verifyPassword("boshqa", h)).toBe(false);
  });

  it("rejects bad signups and duplicate usernames", async () => {
    expect("error" in validateSignup({ username: "a", email: "x@y.uz", name: "Ali", password: "secret123" })).toBe(true);
    expect("error" in validateSignup({ username: "alisher", email: "yomon", name: "Ali", password: "secret123" })).toBe(true);
    expect("error" in validateSignup({ username: "alisher", email: "x@y.uz", name: "Ali", password: "qisqa" })).toBe(true);
    const first = await createUser({ username: "takror", email: "t@x.uz", name: "T T", password: "secret123" });
    expect("user" in first).toBe(true);
    const second = await createUser({ username: "takror", email: "z@x.uz", name: "T T", password: "secret123" });
    expect("error" in second).toBe(true);
  });
});

describe("following a poet", () => {
  it("puts that poet's bayts in the reader's feed, and only theirs", async () => {
    const u = await newUser();
    const empty = await buildFeed(u, "following", 0);
    expect(empty.items).toEqual([]);
    expect(empty.followedPoets).toBe(0);

    await setPoetFollow(u, poet, true);
    const feed = await buildFeed(u, "following", 0);
    expect(feed.followedPoets).toBe(1);
    expect(feed.items.length).toBeGreaterThan(0);
    expect(feed.items.filter(isBayt).every((b) => b.poet === poet)).toBe(true);
    expect((await poetFollowCounts([poet]))[poet]).toBeGreaterThanOrEqual(1);

    await setPoetFollow(u, poet, false);
    expect((await buildFeed(u, "following", 0)).items).toEqual([]);
  });

  it("never repeats a bayt across pages", async () => {
    const u = await newUser();
    await setPoetFollow(u, poet, true);
    const seen = new Set<string>();
    for (let page = 0; page < 3; page++) {
      const { items } = await buildFeed(u, "following", page);
      for (const b of items.filter(isBayt)) {
        expect(seen.has(b.id)).toBe(false);
        seen.add(b.id);
      }
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  it("mixes in posts from followed people", async () => {
    const [reader, writer] = [await newUser(), await newUser()];
    await createPost(writer, { kind: "post", title: null, language: null, body: "Salom jamoa", quote: null, repostOf: null });
    expect((await buildFeed(reader, "following", 0)).items).toEqual([]);
    await setUserFollow(reader, writer.username, true);
    const { items } = await buildFeed(reader, "following", 0);
    expect(items.some((i) => i.type === "post" && i.body === "Salom jamoa")).toBe(true);
  });
});

describe("reactions", () => {
  it("counts likes once per reader and reports the viewer's own state", async () => {
    const [a, b] = [await newUser(), await newUser()];
    const target = `bayt:${poemsOf(poet)[0].slug}#0`;
    await setReaction(a, "like", target, true);
    await setReaction(a, "like", target, true);
    await setReaction(b, "like", target, true);
    await setReaction(a, "fav", target, true);
    const state = await socialState(a, [], [target]);
    expect(state.likes[target]).toBe(2);
    expect(state.mine).toEqual(expect.arrayContaining([`like:${target}`, `fav:${target}`]));
    const stateB = await socialState(b, [], [target]);
    expect(stateB.mine).not.toContain(`fav:${target}`);
    await setReaction(b, "like", target, false);
    expect((await socialState(null, [], [target])).likes[target]).toBe(1);
  });

  it("shows saved bayts on the profile", async () => {
    const u = await newUser();
    const slug = poemsOf(poet)[0].slug;
    await setReaction(u, "fav", `bayt:${slug}#0`, true);
    const { items } = await profileItems(u.username, "favorites", 0, u);
    expect(items).toHaveLength(1);
    expect(items[0].type === "bayt" && items[0].poemSlug).toBe(slug);
  });

  it("surfaces liked bayts first in the trending tab", async () => {
    const u = await newUser();
    const id = `${poemsOf(poet)[0].slug}#0`;
    await setReaction(u, "like", `bayt:${id}`, true);
    const { items } = await buildFeed(null, "trending", 0);
    expect(items.find(isBayt)?.id).toBe(id);
  });
});

describe("posts", () => {
  it("publishes, quotes a bayt, comments, reposts and deletes", async () => {
    const [a, b] = [await newUser(), await newUser()];
    const slug = poemsOf(poet)[0].slug;
    const post = await createPost(a, { kind: "post", title: null, language: null, body: "Zo'r bayt", quote: `${slug}#0`, repostOf: null });
    expect(post.quote?.poemSlug).toBe(slug);
    expect(post.mine).toBe(true);

    await addComment(b, post.id, "Rost");
    const comments = await listComments(post.id, a);
    expect(comments).toHaveLength(1);
    expect(comments[0].mine).toBe(false);

    const repost = await createPost(b, { kind: "post", title: null, language: null, body: "", quote: null, repostOf: post.id });
    expect(repost.repostOf?.id).toBe(post.id);

    expect(await deletePost(b, post.id)).toBe(false);
    expect(await deletePost(a, post.id)).toBe(true);
    expect((await buildFeed(a, "latest", 0)).items.some((i) => i.type === "post" && i.id === post.id)).toBe(false);
  });

  it("lists a member's own poems in the Devon tab and counts them on the profile", async () => {
    const u = await newUser();
    await createPost(u, { kind: "poem", title: "Tong", language: "uz", body: "Birinchi misra\nIkkinchi misra", quote: null, repostOf: null });
    const profile = await getProfile(u.username, null);
    expect(profile?.poems).toBe(1);
    const { items } = await profileItems(u.username, "poems", 0, null);
    expect(items[0].type === "post" && items[0].title).toBe("Tong");
  });

  it("does not let a user follow themselves", async () => {
    const u = await newUser();
    expect(await setUserFollow(u, u.username, true)).toBe(false);
  });

  it("returns the followed poets on the profile", async () => {
    const u = await newUser();
    await setPoetFollow(u, poet, true);
    expect(await followedPoets(u.id)).toEqual([poet]);
    expect(getPoem(poemsOf(poet)[0].slug)).toBeTruthy();
  });
});
