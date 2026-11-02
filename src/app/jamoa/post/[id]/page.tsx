import { Suspense } from "react";
import { PostView } from "@/components/feed/post-view";

export const metadata = { title: "Post" };

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostView id={id} />;
}

export default function Page({ params }: PageProps<"/jamoa/post/[id]">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Suspense fallback={<div className="skeleton h-48 w-full" />}>
        <Inner params={params} />
      </Suspense>
    </div>
  );
}
