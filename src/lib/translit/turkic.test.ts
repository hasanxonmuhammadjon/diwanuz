import { describe, expect, it } from "vitest";
import { countSyllables, cyrillicToLatin, foldForSearch, uyghurToLatin } from "./turkic";

describe("cross-script helpers", () => {
  it("transliterates Turkic Cyrillic letters", () => {
    expect(cyrillicToLatin("Қазақша")).toBe("Qazaqşa");
    expect(cyrillicToLatin("Татарча")).toBe("Tatarça");
  });

  it("transliterates Uyghur Arabic script", () => {
    expect(uyghurToLatin("ئۇيغۇرچە")).toBe("uyghurche");
  });

  it("folds spellings so a search finds any script", () => {
    expect(foldForSearch("Şair")).toBe(foldForSearch("shair"));
    expect(foldForSearch("Абай")).toBe(foldForSearch("Abay"));
    expect(foldForSearch("Oʻzbek")).toBe(foldForSearch("O'zbek"));
  });

  it("counts syllables across scripts", () => {
    expect(countSyllables("Qaro ko'zum")).toBe(4);
    expect(countSyllables("Менің елім")).toBe(4);
  });
});
