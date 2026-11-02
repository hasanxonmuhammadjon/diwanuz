"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PostItem } from "@/lib/social";
import { PostCard } from "./cards";

export function PostView({ id }: { id: string }) {
  const [post, setPost] = useState<PostItem | null | undefined>(undefined);
  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .then((r) => (r.ok ? r.json() : { post: null }))
      .then((d) => setPost(d.post));
  }, [id]);
  if (post === undefined) return <div className="skeleton h-48 w-full" />;
  if (post === null) {
    return (
      <div className="card p-10 text-center">
        <p className="font-serif text-xl text-navy">Post topilmadi</p>
        <Link href="/jamoa" className="btn btn-white mt-4 text-sm">Jamoaga qaytish</Link>
      </div>
    );
  }
  return <PostCard post={post} openComments onDeleted={() => (window.location.href = "/jamoa")} />;
}
