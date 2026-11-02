import { connection } from "next/server";
import { redirect } from "next/navigation";
import { POEMS } from "@/lib/corpus";

export async function GET() {
  await connection();
  const poem = POEMS[Math.floor(Math.random() * POEMS.length)];
  redirect(`/sher/${poem.slug}`);
}
