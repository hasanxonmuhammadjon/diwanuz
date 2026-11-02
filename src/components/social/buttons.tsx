"use client";

import { useState } from "react";
import { goToLogin, useSession } from "@/components/session";
import { Icon } from "@/components/icon";
import { patchPoet, patchTarget, usePoet, useTarget } from "./state";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (res.status === 401) goToLogin();
  return res.ok;
}

export function FollowPoetButton({ slug, className = "" }: { slug: string; className?: string }) {
  const { user } = useSession();
  const { following, followers } = usePoet(slug);

  const toggle = async () => {
    if (!user) return goToLogin();
    const on = !following;
    patchPoet(slug, { following: on, followers: Math.max(0, followers + (on ? 1 : -1)) });
    if (!(await post("/api/follow", { kind: "poet", target: slug, on }))) {
      patchPoet(slug, { following, followers });
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={following}
      className={`rounded-full border px-5 py-1.5 text-sm font-semibold transition-colors ${
        following ? "border-solid bg-solid text-on-solid" : "border-sand-2 text-navy hover:border-solid"
      } ${className}`}
    >
      {following ? "Obunadasiz" : "Obuna bo'lish"}
    </button>
  );
}

export function PoetFollowers({ slug }: { slug: string }) {
  const { followers } = usePoet(slug);
  return <>{followers.toLocaleString("en-US")}</>;
}

export function FollowUserButton({ username, initial }: { username: string; initial: boolean }) {
  const { user } = useSession();
  const [on, setOn] = useState(initial);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={async () => {
        if (!user) return goToLogin();
        const next = !on;
        setOn(next);
        if (!(await post("/api/follow", { kind: "user", target: username, on: next }))) setOn(!next);
      }}
      className={`rounded-full border px-5 py-1.5 text-sm font-semibold transition-colors ${
        on ? "border-solid bg-solid text-on-solid" : "border-sand-2 text-navy hover:border-solid"
      }`}
    >
      {on ? "Obunadasiz" : "Obuna bo'lish"}
    </button>
  );
}

export function LikeButton({ target, size = "md" }: { target: string; size?: "sm" | "md" }) {
  const { user } = useSession();
  const { liked, likes } = useTarget(target);
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? "Yoqtirishni bekor qilish" : "Yoqtirish"}
      onClick={async () => {
        if (!user) return goToLogin();
        const on = !liked;
        patchTarget(target, { liked: on, likes: Math.max(0, likes + (on ? 1 : -1)) });
        if (!(await post("/api/react", { kind: "like", target, on }))) patchTarget(target, { liked, likes });
      }}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm transition-colors hover:bg-cream-3 ${liked ? "text-warn" : "text-ink-3"}`}
    >
      <Icon name={liked ? "heart-fill" : "heart"} size={size === "sm" ? 15 : 18} />
      {likes > 0 && <span className="tabular-nums">{likes}</span>}
    </button>
  );
}

export function SaveButton({ target, size = "md" }: { target: string; size?: "sm" | "md" }) {
  const { user } = useSession();
  const { faved } = useTarget(target);
  return (
    <button
      type="button"
      aria-pressed={faved}
      aria-label={faved ? "Saqlanganlardan olib tashlash" : "Saqlash"}
      onClick={async () => {
        if (!user) return goToLogin();
        const on = !faved;
        patchTarget(target, { faved: on });
        if (!(await post("/api/react", { kind: "fav", target, on }))) patchTarget(target, { faved });
      }}
      className={`inline-flex items-center rounded-full px-2.5 py-1 transition-colors hover:bg-cream-3 ${faved ? "text-gold" : "text-ink-3"}`}
    >
      <Icon name={faved ? "bookmark-fill" : "bookmark"} size={size === "sm" ? 15 : 18} />
    </button>
  );
}

export function ShareButton({ path, label = "Havolani nusxalash" }: { path: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          // Clipboard blocked: nothing useful to do here.
        }
      }}
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm text-ink-3 transition-colors hover:bg-cream-3"
    >
      <Icon name={copied ? "check" : "link"} size={17} />
      {copied && <span>Nusxalandi</span>}
    </button>
  );
}
