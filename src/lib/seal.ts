// Gzip + AES-256-GCM for data that may sit in the public repository only in sealed form.
// The 32-byte key (hex) is kept in .env.local and the hosting settings, never in git.

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";

export interface Sealed {
  v: 1;
  iv: string;
  tag: string;
  data: string;
}

export function seal(value: unknown, keyHex: string): Sealed {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(keyHex, "hex"), iv);
  const data = Buffer.concat([cipher.update(gzipSync(JSON.stringify(value))), cipher.final()]);
  return { v: 1, iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") };
}

/** Throws when the key is wrong or the data was altered. */
export function unseal<T>(sealed: Sealed, keyHex: string): T {
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(keyHex, "hex"), Buffer.from(sealed.iv, "base64"));
  decipher.setAuthTag(Buffer.from(sealed.tag, "base64"));
  const plain = Buffer.concat([decipher.update(Buffer.from(sealed.data, "base64")), decipher.final()]);
  return JSON.parse(gunzipSync(plain).toString("utf8")) as T;
}
