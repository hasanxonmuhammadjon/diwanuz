import { describe, expect, it } from "vitest";
import { lineToOldScript, lineToOldTagged } from "./old-script";

const uz = (s: string) => lineToOldScript(s, "uz", "latin");

describe("old Uzbek script (Uzbek Latin)", () => {
  it("writes long o, drops short medial a, keeps i/u letters", () => {
    expect(uz("qaro")).toBe("قرا");
    expect(uz("ko'zum")).toBe("کوزوم");
    expect(uz("kelmadi")).toBe("کیلمدی");
    expect(uz("qilg'il")).toBe("قیلغیل");
  });

  it("marks word-initial vowels", () => {
    expect(uz("emdi")).toBe("ایمدی");
    expect(uz("ul")).toBe("اول");
    expect(uz("ot")).toBe("آت");
  });

  it("uses classical spelling for known Arabic-Persian words", () => {
    expect(uz("ishq")).toBe("عشق");
    expect(uz("mardum")).toBe("مردم");
    expect(uz("vatan")).toBe("وطن");
    expect(uz("Navoiy")).toBe("نوایی");
  });

  it("keeps the classical stem under Turkic suffixes", () => {
    expect(uz("ishqing")).toBe("عشقینگ");
    expect(uz("vatanda")).toBe("وطنده");
  });

  it("maps the tutuq belgisi to ain and punctuation to Arabic forms", () => {
    expect(uz("san'at")).toBe("سنعت");
    expect(uz("Qaro ko'zum, kelu")).toBe("قرا کوزوم، کیلو");
  });
});

describe("regressions from reader reports", () => {
  it("keeps a final g' as gh", () => {
    expect(uz("zog'")).toBe("زاغ");
    expect(uz("bo'lmas,")).toBe("بولمس،");
  });

  it("writes the enclitic -u as the conjunction", () => {
    expect(uz("zor-u")).toBe("زار و");
  });

  it("writes the long i of -iy with one ya", () => {
    expect(uz("Ogahiy")).toBe("آگهی");
    expect(uz("iymon")).toBe("ایمان");
    // After a vowel the ya also carries the hamza: Atoiy is A-to-iy.
    expect(uz("Atoiy")).toBe("اتایی");
  });

  it("reads n + g' as two letters", () => {
    expect(uz("yamong'a")).toBe("یمانغه");
  });

  it("prefers the dictionary lexicon and its stems", () => {
    const lex = { asl: "اصل", tarbiyat: "تربیت" };
    expect(lineToOldScript("asli", "uz", "latin", lex)).toBe("اصلی");
    expect(lineToOldScript("tarbiyat", "uz", "latin", lex)).toBe("تربیت");
    expect(lineToOldScript("tarbiyat", "uz", "latin")).not.toBe("تربیت");
  });
});

describe("old script for other Turkic languages", () => {
  it("uses the Ottoman lexicon for Turkish words", () => {
    expect(lineToOldScript("aşk", "tr", "latin", { aşk: "عشق" })).toBe("عشق");
  });

  it("handles Turkish and Azerbaijani letters", () => {
    expect(lineToOldScript("şair", "tr", "latin")).toBe("شایر");
    expect(lineToOldScript("gül", "tr", "latin")).toBe("گول");
    expect(lineToOldScript("ağac", "az", "latin")).toBe("اغاج");
  });

  it("drops the combining dot from lowercased Turkish İ", () => {
    expect(lineToOldScript("İşidün", "tr", "latin")).not.toContain("\u0307");
  });

  it("goes through Latin for Cyrillic texts", () => {
    expect(lineToOldScript("Абай", "kk", "cyrillic")).toBe("ابای");
  });

  it("leaves texts already in Arabic script alone", () => {
    expect(lineToOldScript("ئۇيغۇر", "ug", "arabic")).toBe("ئۇيغۇر");
  });
});

describe("Navoiy's grammar and Arabic phrases", () => {
  const lex = { shayx: "شیخ", islom: "اسلام", rahmon: "رحمن", rahim: "رحیم", aliy: "علی", mutaol: "متعال", gavhar: "گوهر", bayon: "بیان" };

  it("spells a dictionary stem with a chain of suffixes", () => {
    expect(uz("husnig'a")).toBe("حسنیغه");
    expect(uz("ko'ngli")).toBe("کونگلی");
    expect(uz("devonalar")).toBe("دیوانه‌لر");
  });

  it("writes the Arabic article with the word it belongs to", () => {
    expect(lineToOldScript("shayx ul-islom", "uz", "latin", lex)).toBe("شیخ الاسلام");
    expect(lineToOldScript("bismillohir-rahmonir-rahim", "uz", "latin", lex)).toBe("بسم الله الرحمن الرحیم");
    expect(lineToOldScript("huval-aliyul-mutaol", "uz", "latin", lex)).toBe("هو العلی المتعال");
    expect(uz("gul-gul")).toBe("گل گل");
  });

  it("leaves the izafa unwritten between two Arabic-Persian words", () => {
    const loans = new Set(["gavhar", "bayon"]);
    expect(lineToOldTagged("gavhari bayon", lex, loans).text).toBe("گوهر بیان");
    expect(lineToOldTagged("gavhari bayon", lex).text).toBe("گوهری بیان");
  });

  it("spells a Persian compound from its two dictionary words", () => {
    expect(lineToOldScript("sohibjamollar", "uz", "latin", { sohib: "صاحب", jamol: "جمال" })).toBe("صاحبجماللار");
  });

  it("records where each spelling came from", () => {
    const { words } = lineToOldTagged("ishqing kelmadi shayx ul-islom", lex);
    expect(words.map((w) => w.via)).toEqual(["stem", "rule", "exact", "arabic"]);
  });
});
