// One SQL interface over Neon Postgres (production, DATABASE_URL set) and PGlite,
// an embedded Postgres, for local development and tests. Same SQL on both.

import { neon } from "@neondatabase/serverless";
import path from "node:path";

export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  username text NOT NULL UNIQUE,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  bio text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS country text;
CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS follows_poet (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  poet_slug text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, poet_slug)
);
CREATE INDEX IF NOT EXISTS follows_poet_slug ON follows_poet (poet_slug);
CREATE TABLE IF NOT EXISTS follows_user (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, target_id)
);
CREATE INDEX IF NOT EXISTS follows_user_target ON follows_user (target_id);
CREATE TABLE IF NOT EXISTS posts (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'post',
  title text,
  language text,
  body text NOT NULL DEFAULT '',
  quote_target text,
  repost_of text REFERENCES posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS posts_created ON posts (created_at DESC);
CREATE INDEX IF NOT EXISTS posts_user ON posts (user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS comments (
  id text PRIMARY KEY,
  post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS comments_post ON comments (post_id, created_at);
CREATE TABLE IF NOT EXISTS reactions (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  target text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, kind, target)
);
CREATE INDEX IF NOT EXISTS reactions_target ON reactions (target, kind);
CREATE TABLE IF NOT EXISTS ai_cache (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS corrections (
  id text PRIMARY KEY,
  data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
`;

function neonDb(url: string): Db {
  const sql = neon(url);
  return {
    async query<T>(text: string, params: unknown[] = []) {
      return (await sql.query(text, params)) as T[];
    },
  };
}

async function pgliteDb(dataDir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = await PGlite.create(dataDir);
  return {
    async query<T>(text: string, params: unknown[] = []) {
      return (await pg.query<T>(text, params)).rows;
    },
  };
}

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  let db: Db;
  if (url) {
    db = neonDb(url);
  } else {
    // Serverless hosts only allow writes under /tmp, and that data does not last.
    const dir =
      process.env.DIWAN_DB === "memory"
        ? undefined
        : process.env.VERCEL
          ? "/tmp/diwan-pg"
          : path.join(process.cwd(), ".data", "pg");
    if (process.env.VERCEL) console.warn("[db] DATABASE_URL is not set: accounts will not persist on Vercel.");
    if (dir) (await import("node:fs")).mkdirSync(dir, { recursive: true });
    db = await pgliteDb(dir);
  }
  for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) {
    await db.query(stmt);
  }
  return db;
}

const holder = globalThis as unknown as { __diwanDb?: Promise<Db> };

export function db(): Promise<Db> {
  holder.__diwanDb ??= open().catch((err) => {
    holder.__diwanDb = undefined;
    throw err;
  });
  return holder.__diwanDb;
}

/** Drops the shared connection; tests use it to start from an empty in-memory database. */
export function resetDbForTests() {
  holder.__diwanDb = undefined;
}
