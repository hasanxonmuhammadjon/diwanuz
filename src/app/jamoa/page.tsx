import type { Metadata } from "next";
import Link from "next/link";
import { FeedView } from "@/components/feed/feed-view";
import { Avatar } from "@/components/avatar";
import { FollowPoetButton } from "@/components/social/buttons";
import { POETS, poemsOf } from "@/lib/corpus";

export const metadata: Metadata = {
  title: "Jamoa",
  description: "Obuna bo'lgan shoirlaringizning baytlari va o'quvchilar postlari.",
};

export default function CommunityPage() {
  const suggested = [...POETS].sort((a, b) => poemsOf(b.slug).length - poemsOf(a.slug).length).slice(0, 7);
  return (
    <div className="mx-auto grid max-w-[1080px] gap-6 px-4 py-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <h1 className="sr-only">Jamoa</h1>
        <FeedView />
      </div>
      <aside className="h-fit space-y-4 lg:sticky lg:top-20">
        <div className="card p-4">
          <h2 className="font-serif text-lg">Obuna uchun shoirlar</h2>
          <ul className="mt-3 space-y-3">
            {suggested.map((p) => (
              <li key={p.slug} className="flex items-center gap-2.5">
                <Avatar name={p.nameUz} poet={p.slug} size={36} />
                <Link href={`/shoir/${p.slug}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-navy hover:underline">{p.nameUz}</Link>
                <FollowPoetButton slug={p.slug} className="!px-2.5 !py-0.5 text-xs" />
              </li>
            ))}
          </ul>
          <Link href="/shoirlar" className="mt-3 block text-sm text-gold hover:underline">Barcha shoirlar</Link>
        </div>
      </aside>
    </div>
  );
}
