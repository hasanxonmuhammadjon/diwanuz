// Automatic Latin view for Cyrillic and Arabic-script Turkic texts, plus the folding
// used by search so "Abay", "Абай" and "Abai" find each other. Safe for client code.

const CYRILLIC: Record<string, string> = {
  а: "a", ә: "ä", б: "b", в: "v", г: "g", ғ: "ğ", ҕ: "ğ", д: "d", ҙ: "z", е: "e", ё: "yo", ж: "j", җ: "c",
  з: "z", и: "i", й: "y", к: "k", қ: "q", ҡ: "q", л: "l", м: "m", н: "n", ң: "ñ", ҥ: "ñ", о: "o", ө: "ö",
  п: "p", р: "r", с: "s", ҫ: "s", т: "t", у: "u", ұ: "u", ү: "ü", ӳ: "ü", ф: "f", х: "x", ҳ: "h", һ: "h",
  ц: "ts", ч: "ç", ш: "ş", щ: "şç", ъ: "", ы: "ı", і: "i", ь: "", э: "e", ю: "yu", я: "ya", ӑ: "ă", ӗ: "ĕ",
};

const UYGHUR: Record<string, string> = {
  "ئ": "", ا: "a", ە: "e", ب: "b", پ: "p", ت: "t", ج: "j", چ: "ch", خ: "x", د: "d", ر: "r", ز: "z", ژ: "zh",
  س: "s", ش: "sh", غ: "gh", ف: "f", ق: "q", ك: "k", گ: "g", ڭ: "ng", ل: "l", م: "m", ن: "n", ھ: "h", و: "o",
  ۇ: "u", ۆ: "ö", ۈ: "ü", ۋ: "w", ې: "é", ى: "i", ي: "y", "،": ",", "؟": "?", "؛": ";",
};

export function cyrillicToLatin(text: string): string {
  let out = "";
  for (const ch of text) {
    const lower = ch.toLowerCase();
    const mapped = CYRILLIC[lower];
    if (mapped === undefined) {
      out += ch;
    } else if (ch !== lower && mapped) {
      out += mapped[0].toUpperCase() + mapped.slice(1);
    } else {
      out += mapped;
    }
  }
  return out;
}

export function uyghurToLatin(text: string): string {
  let out = "";
  for (const ch of text) out += UYGHUR[ch] ?? ch;
  return out;
}

export function toLatin(text: string, script: "latin" | "cyrillic" | "arabic"): string {
  if (script === "cyrillic") return cyrillicToLatin(text);
  if (script === "arabic") return uyghurToLatin(text);
  return text;
}

/** Folds any Turkic spelling to a plain search key: "Şair", "shoir" and "Шаир" get close. */
export function foldForSearch(text: string): string {
  return uyghurToLatin(cyrillicToLatin(text))
    .toLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "")
    .replace(/sh|ş/g, "s")
    .replace(/ch|ç/g, "c")
    .replace(/gh|ğ/g, "g")
    .replace(/ng|ñ/g, "n")
    .replace(/ı/g, "i")
    .replace(/ä|ə/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const VOWELS = /[aeiouyäöüıəâîûáéíóúàèìòùăĕаәеёиоөуұүӳыіэюяӑӗائەىۇۆۈې]/giu;

/** Syllables in a line: one per vowel, across scripts. Latin y and о' pairs are handled by the regex scope. */
export function countSyllables(line: string): number {
  const cleaned = line.replace(/y(?=[aeiouäöüıə])/gi, "").replace(/ئ/g, "");
  return (cleaned.match(VOWELS) ?? []).length;
}
