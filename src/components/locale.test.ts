import { describe, expect, it } from "vitest";
import { translateString } from "./locale";

const dict = { Kirish: "Giriş", "{n} she'r": "{n} şiir", "{n} shoir · {n} she'r": "{n} şair · {n} şiir" };

describe("translateString", () => {
  it("translates exact strings and keeps the surrounding spaces", () => {
    expect(translateString(dict, "Kirish")).toBe("Giriş");
    expect(translateString(dict, " Kirish ")).toBe(" Giriş ");
  });

  it("carries numbers through {n} placeholders", () => {
    expect(translateString(dict, "12 she'r")).toBe("12 şiir");
    expect(translateString(dict, "3 shoir · 1,204 she'r")).toBe("3 şair · 1,204 şiir");
  });

  it("lets {n} stand for a name and translates it too", () => {
    const d = { "{n} she'riyati": "{n} şiiri", "O'zbek": "Özbek" };
    expect(translateString(d, "O'zbek she'riyati")).toBe("Özbek şiiri");
    expect(translateString(d, "Xakas she'riyati")).toBe("Xakas şiiri");
  });

  it("returns null for unknown text and blanks", () => {
    expect(translateString(dict, "Alisher Navoiy")).toBeNull();
    expect(translateString(dict, "   ")).toBeNull();
  });
});
