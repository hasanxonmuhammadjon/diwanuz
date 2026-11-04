import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { seal, unseal } from "./seal";

describe("sealed data", () => {
  const key = randomBytes(32).toString("hex");

  it("opens with its key", () => {
    const value = { 1: "кўз қорачиғи", 2: "**ибора** маъноси" };
    expect(unseal(seal(value, key), key)).toEqual(value);
  });

  it("refuses a wrong key or altered data", () => {
    const sealed = seal({ a: 1 }, key);
    expect(() => unseal(sealed, randomBytes(32).toString("hex"))).toThrow();
    const altered = { ...sealed, data: Buffer.from("x" + Buffer.from(sealed.data, "base64").toString("latin1"), "latin1").toString("base64") };
    expect(() => unseal(altered, key)).toThrow();
  });

  it("does not hold readable text", () => {
    expect(JSON.stringify(seal({ 1: "кўз қорачиғи" }, key))).not.toContain("кўз");
  });
});
