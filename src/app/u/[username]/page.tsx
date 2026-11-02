import { Suspense } from "react";
import { ProfileView } from "@/components/feed/profile-view";

export const metadata = { title: "Profil" };

async function Inner({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileView username={username.toLowerCase()} />;
}

export default function Page({ params }: PageProps<"/u/[username]">) {
  return (
    <div className="mx-auto max-w-[1080px] px-4 py-6">
      <Suspense fallback={<div className="skeleton h-48 w-full" />}>
        <Inner params={params} />
      </Suspense>
    </div>
  );
}
