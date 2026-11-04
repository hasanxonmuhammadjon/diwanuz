import { describe, expect, it } from "vitest";
import { getPoem, POEMS, POETS, toOldLines, writtenInArabicScript } from "@/lib/corpus";
import { glossFor, NAVOIY_SPELLINGS, navoiyLetters, navoiyWordCount, poemGlosses } from "@/lib/navoiy-lugat";

describe("Navoiy dictionary", () => {
  it("finds headwords and inflected forms in poem text", () => {
    expect(glossFor("mardum")?.[0]).toMatchObject({ id: expect.any(Number), word: "mardum", arabic: "مردم", meaning: null });
    expect(glossFor("vatan,")?.[0].arabic).toBe("وطن");
    expect(glossFor("Firoqning")).not.toBeNull();
  });

  it("leaves out short headwords that collide with everyday words", () => {
    // кун "kun!" (کن) would gloss every "kun" (day) in the poems.
    expect(glossFor("kun")).toBeNull();
  });

  it("glosses a poem by normalized token", () => {
    const poem = getPoem("navoiy-qaro-kozum-kelu-mardumlug-emdi")!;
    const glosses = poemGlosses(poem.stanzas.flat());
    expect(glosses.mardum).toBeDefined();
    expect(Object.keys(glosses).length).toBeGreaterThan(5);
  });

  it("feeds its spellings to the old script", () => {
    expect(NAVOIY_SPELLINGS.mardum).toBe("مردم");
    expect(toOldLines(["vatan"], "uz")[0]).toBe("وطن");
  });

  it("counts every entry under a letter", () => {
    const sum = navoiyLetters().reduce((n, l) => n + l.count, 0);
    expect(sum).toBe(navoiyWordCount());
    expect(navoiyLetters()[0].letter).toBe("а");
  });
});

describe("which poems get an old-script view", () => {
  const poemOf = (poetSlug: string) => POEMS.find((p) => p.poet === poetSlug)!;

  it("shows classical poems in the script they were written in", () => {
    expect(writtenInArabicScript(getPoem("navoiy-qaro-kozum-kelu-mardumlug-emdi")!)).toBe(true);
  });

  it("does not dress modern or never-Arabic-script poems in it", () => {
    const chuvash = POETS.find((p) => p.language === "cv")!;
    expect(writtenInArabicScript(poemOf(chuvash.slug))).toBe(false);
    const modern = POETS.find((p) => p.era === "uygonish" && p.died !== null && p.died > 1929 && p.language === "uz")!;
    expect(writtenInArabicScript(poemOf(modern.slug))).toBe(false);
  });
});

describe("presentation mode", () => {
  it("checks the demo code", async () => {
    process.env.DEMO_CODE = "navoiy-test";
    const { demoCodeMatches } = await import("@/lib/navoiy-meanings");
    expect(demoCodeMatches("navoiy-test")).toBe(true);
    expect(demoCodeMatches(" navoiy-test ")).toBe(true);
    expect(demoCodeMatches("navoiy")).toBe(false);
  });
});
