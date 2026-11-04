"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { Verse } from "@/components/verse";
import { goToLogin, useSession } from "@/components/session";
import { FollowPoetButton, LikeButton, SaveButton, ShareButton } from "@/components/social/buttons";
import { seedTarget } from "@/components/social/state";
import { getLanguage } from "@/content/taxonomy";
import type { Bayt } from "@/lib/corpus";
import type { BaytItem, CommentItem, FeedItem, PostItem } from "@/lib/social";
import { timeAgo } from "./time";

function BaytLines({ b, large = false }: { b: Pick<Bayt, "lines" | "oldLines" | "language">; large?: boolean }) {
  return <Verse lines={b.lines} old={b.oldLines} language={b.language} className={`verse text-center leading-loose ${large ? "text-xl" : "text-lg"}`} />;
}

/** A poet's bayt in the feed: followed poets speak through these. */
export function BaytCard({ item, follow = true }: { item: BaytItem | (Bayt & { type?: "bayt" }); follow?: boolean }) {
  const target = `bayt:${item.id}`;
  return (
    <article className="card p-5">
      <header className="flex items-center gap-3">
        <Link href={`/shoir/${item.poet}`} tabIndex={-1} aria-hidden="true"><Avatar name={item.poetName} poet={item.poet} size={42} /></Link>
        <div className="min-w-0 flex-1">
          <Link href={`/shoir/${item.poet}`} className="font-semibold text-navy hover:underline">{item.poetName}</Link>
          <p className="truncate text-xs text-ink-3">{getLanguage(item.language)?.name} · {item.poemTitle}</p>
        </div>
        {follow && <FollowPoetButton slug={item.poet} className="!px-3 !py-1 text-xs" />}
      </header>
      <Link href={`/sher/${item.poemSlug}`} className="mt-4 block rounded-md bg-cream-2 px-4 py-5 transition-colors hover:bg-cream-3">
        <BaytLines b={item} />
      </Link>
      <footer className="mt-3 flex items-center gap-1">
        <LikeButton target={target} />
        <SaveButton target={target} />
        <ShareButton path={`/sher/${item.poemSlug}`} />
        <Link href={`/sher/${item.poemSlug}`} className="ml-auto text-sm text-gold hover:underline">To'liq o'qish</Link>
      </footer>
    </article>
  );
}

function Comments({ postId }: { postId: string }) {
  const { user } = useSession();
  const [list, setList] = useState<CommentItem[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/posts/${postId}/comments`)
      .then((r) => r.json())
      .then((d) => setList(d.comments ?? []));
  }, [postId]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return goToLogin();
    if (!text.trim()) return;
    setBusy(true);
    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    setBusy(false);
    if (res.ok) {
      const d = await res.json();
      setList((l) => [...(l ?? []), d.comment]);
      setText("");
    }
  };

  return (
    <div className="mt-3 border-t border-rail pt-3">
      {list === null ? (
        <div className="skeleton h-6 w-1/2" />
      ) : (
        <ul className="space-y-3">
          {list.map((c) => (
            <li key={c.id} className="flex gap-2.5 text-sm">
              <Avatar name={c.author.name} size={28} />
              <div>
                <Link href={`/u/${c.author.username}`} className="font-semibold text-navy">{c.author.name}</Link>
                <span className="ml-2 text-xs text-ink-3">{timeAgo(c.createdAt)}</span>
                <p className="whitespace-pre-line text-ink-2">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          aria-label="Izoh yozish"
          placeholder="Izoh yozing…"
          className="min-w-0 flex-1 rounded-full border border-sand bg-paper px-4 py-1.5 text-sm text-ink outline-none focus:border-sand-2"
        />
        <button className="btn btn-navy !rounded-full !py-1.5 text-sm" disabled={busy || !text.trim()}>Yuborish</button>
      </form>
    </div>
  );
}

function PostBody({ post }: { post: PostItem }) {
  return (
    <>
      {post.title && (
        <Link href={`/jamoa/post/${post.id}`} className="mt-3 block font-serif text-xl font-bold text-navy hover:underline">{post.title}</Link>
      )}
      {post.body && (
        <p className={`mt-2 whitespace-pre-line text-ink ${post.kind === "poem" ? "verse text-center text-lg leading-loose" : "leading-relaxed"}`}>{post.body}</p>
      )}
      {post.quote && (
        <Link href={`/sher/${post.quote.poemSlug}`} className="mt-3 block rounded-md border border-rail bg-cream-2 px-4 py-4 hover:bg-cream-3">
          <BaytLines b={post.quote} />
          <p className="mt-2 text-center text-xs text-gold">{post.quote.poetName} · {post.quote.poemTitle}</p>
        </Link>
      )}
    </>
  );
}

export function PostCard({
  post,
  onDeleted,
  onQuote,
  openComments = false,
}: {
  post: PostItem;
  onDeleted?: (id: string) => void;
  onQuote?: (post: PostItem) => void;
  openComments?: boolean;
}) {
  const { user } = useSession();
  const [comments, setComments] = useState(openComments);
  const shown = post.repostOf ?? post;
  const target = `post:${shown.id}`;
  seedTarget(target, { likes: shown.likes, liked: shown.liked, faved: shown.faved });

  return (
    <article className="card p-5">
      {post.repostOf && (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-ink-3">
          <Icon name="repost" size={14} />
          <Link href={`/u/${post.author.username}`} className="hover:text-navy">{post.author.name}</Link> qayta ulashdi
        </p>
      )}
      <header className="flex items-center gap-3">
        <Link href={`/u/${shown.author.username}`} tabIndex={-1} aria-hidden="true"><Avatar name={shown.author.name} size={42} /></Link>
        <div className="min-w-0 flex-1">
          <Link href={`/u/${shown.author.username}`} className="font-semibold text-navy hover:underline">{shown.author.name}</Link>
          <p className="text-xs text-ink-3">
            @{shown.author.username} ·{" "}
            <Link href={`/jamoa/post/${shown.id}`} className="hover:underline">{timeAgo(shown.createdAt)}</Link>
            {shown.kind === "poem" && " · she'r"}
          </p>
        </div>
        {post.mine && (
          <button
            type="button"
            aria-label="O'chirish"
            title="O'chirish"
            className="rounded-full p-1.5 text-ink-3 hover:bg-cream-3 hover:text-warn"
            onClick={async () => {
              if (!confirm("Bu post o'chirilsinmi?")) return;
              const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
              if (res.ok) onDeleted?.(post.id);
            }}
          >
            <Icon name="trash" size={16} />
          </button>
        )}
      </header>
      <PostBody post={shown} />
      <footer className="mt-3 flex items-center gap-1 text-sm">
        <LikeButton target={target} />
        <button type="button" onClick={() => setComments((c) => !c)} aria-expanded={comments} aria-label="Izohlar" className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-ink-3 hover:bg-cream-3">
          <Icon name="comment" size={17} />
          {shown.comments > 0 && <span className="tabular-nums">{shown.comments}</span>}
        </button>
        <button
          type="button"
          aria-label="Qayta ulashish"
          title="Qayta ulashish"
          onClick={() => (user ? onQuote?.(shown) : goToLogin())}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-ink-3 hover:bg-cream-3"
        >
          <Icon name="repost" size={17} />
          {shown.reposts > 0 && <span className="tabular-nums">{shown.reposts}</span>}
        </button>
        <SaveButton target={target} />
        <ShareButton path={`/jamoa/post/${shown.id}`} />
      </footer>
      {comments && <Comments postId={shown.id} />}
    </article>
  );
}

export function FeedCard({
  item,
  onDeleted,
  onRepost,
  follow,
}: {
  item: FeedItem;
  onDeleted?: (id: string) => void;
  onRepost?: (post: PostItem) => void;
  follow?: boolean;
}) {
  if (item.type === "bayt") {
    seedTarget(`bayt:${item.id}`, { likes: item.likes, liked: item.liked, faved: item.faved });
    return <BaytCard item={item} follow={follow} />;
  }
  return <PostCard post={item} onDeleted={onDeleted} onQuote={onRepost} />;
}
