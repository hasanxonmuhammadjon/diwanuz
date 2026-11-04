import { describe, expect, it } from "vitest";
import { detectUzScript, fromNewAlphabet, toNewAlphabet, uzCyrillicToLatin } from "./uzbek";

describe("Uzbek Cyrillic to Latin", () => {
  it("handles ў ғ ҳ and the е/ц rules", () => {
    expect(uzCyrillicToLatin("Ўзбекистон")).toBe("O'zbekiston");
    expect(uzCyrillicToLatin("ер ва ғазал")).toBe("yer va g'azal");
    expect(uzCyrillicToLatin("шаҳар, цирк, ацетон")).toBe("shahar, sirk, atseton");
  });

  it("keeps all-caps words in caps", () => {
    expect(uzCyrillicToLatin("ШАҲАР")).toBe("SHAHAR");
    expect(uzCyrillicToLatin("БАДОЙИЪ УЛ-БИДОЯ")).toBe("BADOYI' UL-BIDOYA");
    expect(uzCyrillicToLatin("Я ШАҲ")).toBe("Ya SHAH");
  });
});

describe("the 2027 alphabet", () => {
  it("writes Ö Ğ Ş Ç and the tutuq as ʼ", () => {
    expect(toNewAlphabet("O'zbekiston, g'azal, shahar, choy, she'r")).toBe("Özbekiston, ğazal, şahar, çoy, şeʼr");
    expect(toNewAlphabet("Shoir Cho'lpon")).toBe("Şoir Çölpon");
  });

  it("drops the s'h separator and leaves ng alone", () => {
    expect(toNewAlphabet("Is'hoq, ming")).toBe("Ishoq, ming");
  });

  it("goes back to the 1995 Latin", () => {
    expect(fromNewAlphabet("Özbekiston şeʼr Ishoq Çölpon")).toBe("O'zbekiston she'r Is'hoq Cho'lpon");
  });

  it("tells the alphabets apart", () => {
    expect(detectUzScript("Ўзбек")).toBe("cyrillic");
    expect(detectUzScript("Özbek")).toBe("new");
    expect(detectUzScript("O'zbek")).toBe("latin");
  });
});
