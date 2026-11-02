// AI reading cache and the crowd-corrected manuscript dataset.

import { db } from "@/lib/db";
import type { ReadLine } from "@/lib/reading";

export interface Correction {
  id: string;
  createdAt: string;
  imageHash: string;
  /** Downscaled JPEG as base64, only when the contributor agreed to share the image. */
  image: string | null;
  contributor: string;
  language: string;
  aiLines: ReadLine[];
  lines: ReadLine[];
}

export interface DatasetStats {
  pages: number;
  lines: number;
  editedLines: number;
  contributors: number;
}

export function countEdited(c: Pick<Correction, "aiLines" | "lines">): number {
  return c.lines.filter((l, i) => {
    const ai = c.aiLines[i];
    return !ai || ai.arabic !== l.arabic || ai.latin !== l.latin;
  }).length;
}

export function store() {
  return {
    async getCache(key: string): Promise<unknown | null> {
      const rows = await (await db()).query<{ value: unknown }>("SELECT value FROM ai_cache WHERE key = $1", [key]);
      return rows[0]?.value ?? null;
    },
    async setCache(key: string, value: unknown): Promise<void> {
      await (await db()).query(
        `INSERT INTO ai_cache (key, value) VALUES ($1, $2::jsonb)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [key, JSON.stringify(value)],
      );
    },
    async addCorrection(c: Correction): Promise<void> {
      await (await db()).query("INSERT INTO corrections (id, data) VALUES ($1, $2::jsonb)", [c.id, JSON.stringify(c)]);
    },
    async listCorrections(): Promise<Correction[]> {
      const rows = await (await db()).query<{ data: Correction }>("SELECT data FROM corrections ORDER BY created_at DESC");
      return rows.map((r) => r.data);
    },
  };
}

export async function datasetStats(): Promise<DatasetStats> {
  const all = await store().listCorrections();
  return {
    pages: all.length,
    lines: all.reduce((a, c) => a + c.lines.length, 0),
    editedLines: all.reduce((a, c) => a + countEdited(c), 0),
    contributors: new Set(all.map((c) => c.contributor.trim().toLowerCase()).filter(Boolean)).size,
  };
}
