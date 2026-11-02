// Accounts and sessions: scrypt password hashes, random session tokens stored hashed,
// delivered in an httpOnly cookie.

import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getCountry } from "@/content/taxonomy";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "td_session";
const SESSION_DAYS = 30;

export interface User {
  id: string;
  username: string;
  name: string;
  bio: string;
  country: string | null;
  createdAt: string;
}

const scryptAsync = (password: string, salt: Buffer, len: number) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, len, { N: 16384, r: 8, p: 1 }, (err, key) => (err ? reject(err) : resolve(key))),
  );

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 32);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, key] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !key) return false;
  const expected = Buffer.from(key, "base64");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

type Row = { id: string; username: string; name: string; bio: string; country: string | null; created_at: string | Date };

const toUser = (r: Row): User => ({
  id: r.id,
  username: r.username,
  name: r.name,
  bio: r.bio,
  country: r.country,
  createdAt: new Date(r.created_at).toISOString(),
});

export function validateSignup(input: { username?: unknown; email?: unknown; name?: unknown; password?: unknown; country?: unknown }) {
  const username = typeof input.username === "string" ? input.username.trim().toLowerCase() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!/^[a-z0-9_]{3,24}$/.test(username)) {
    return { error: "Foydalanuvchi nomi 3–24 ta lotin harf, raqam yoki _ dan iborat bo'lsin." } as const;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return { error: "E-pochta manzilini to'g'ri kiriting." } as const;
  }
  if (name.length < 2 || name.length > 60) return { error: "Ismingizni kiriting (2–60 belgi)." } as const;
  if (password.length < 8 || password.length > 200) return { error: "Parol kamida 8 belgidan iborat bo'lsin." } as const;
  const country = typeof input.country === "string" && getCountry(input.country) ? input.country : null;
  return { username, email, name, password, country } as const;
}

export async function createUser(input: { username: string; email: string; name: string; password: string; country?: string | null }) {
  const conn = await db();
  const exists = await conn.query<{ username: string; email: string }>(
    "SELECT username, email FROM users WHERE username = $1 OR email = $2",
    [input.username, input.email],
  );
  if (exists.length) {
    return { error: exists[0].username === input.username ? "Bu foydalanuvchi nomi band." : "Bu e-pochta allaqachon ro'yxatdan o'tgan." };
  }
  const rows = await conn.query<Row>(
    `INSERT INTO users (id, username, email, name, password_hash, country) VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, username, name, bio, country, created_at`,
    [randomUUID(), input.username, input.email, input.name, await hashPassword(input.password), input.country ?? null],
  );
  return { user: toUser(rows[0]) };
}

export async function authenticate(login: string, password: string): Promise<User | null> {
  const id = login.trim().toLowerCase();
  const rows = await (await db()).query<Row & { password_hash: string }>(
    "SELECT id, username, name, bio, country, created_at, password_hash FROM users WHERE username = $1 OR email = $1",
    [id],
  );
  if (!rows[0] || !(await verifyPassword(password, rows[0].password_hash))) return null;
  return toUser(rows[0]);
}

export async function startSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await (await db()).query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [
    hashToken(token),
    userId,
    expires.toISOString(),
  ]);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await (await db()).query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  store.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await (await db()).query<Row>(
    `SELECT u.id, u.username, u.name, u.bio, u.country, u.created_at FROM sessions s
     JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0] ? toUser(rows[0]) : null;
}
