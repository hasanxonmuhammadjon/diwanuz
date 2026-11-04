// Reconstructs a text in the old Arabic-based Turkic script from its modern spelling.
// Spellings come, in order, from the dictionary lexicon built by scripts/build-old-lexicon.py,
// the hand-kept CLASSICAL list, then sound rules. It is close to, but not the same as, what
// a scribe wrote, and the UI says so.

import { normalizeApostrophes } from "./cyrillic.ts";
import { toLatin } from "./turkic.ts";

type Script = "latin" | "cyrillic" | "arabic";

const CLASSICAL: Record<string, string> = {
  u: "و", lahza: "لحظه", "fig'on": "فغان", "mone'": "مانع", oning: "انینگ", aning: "انینگ", mening: "مینینگ", sening: "سینینگ", ishq: "عشق", oshiq: "عاشق", "ma'shuq": "معشوق", yor: "یار", jon: "جان", jonon: "جانان", dil: "دل", gul: "گل",
  gulshan: "گلشن", husn: "حسن", jamol: "جمال", visol: "وصال", vasl: "وصل", hijron: "هجران", hajr: "هجر", firoq: "فراق",
  furqat: "فرقت", "g'am": "غم", alam: "الم", dard: "درد", vafo: "وفا", jafo: "جفا", sabo: "صبا", sarv: "سرو", zulf: "زلف",
  xol: "خال", "la'l": "لعل", may: "می", soqiy: "ساقی", rind: "رند", zohid: "زاهد", dahr: "دهر", falak: "فلک", charx: "چرخ",
  "ag'yor": "اغیار", raqib: "رقیب", oraz: "عارض", ruxsor: "رخسار", chashm: "چشم", ashk: "اشک", sirishk: "سرشک", nola: "ناله",
  "afg'on": "افغان", mehnat: "محنت", vatan: "وطن", mardum: "مردم", fan: "فن", navoiy: "نوایی", foniy: "فانی", bobur: "بابر",
  lutfiy: "لطفی", mashrab: "مشرب", "g'urbat": "غربت", "g'arib": "غریب", xirad: "خرد", devona: "دیوانه", bazm: "بزم", mahzun: "محزون",
  "g'amza": "غمزه", mahvash: "مهوش", farzona: "فرزانه", nogah: "ناگه", "sarg'ardon": "سرگردان", "ko'y": "کوی", "ko'ngul": "کونگل",
  "ko'ngil": "کونگل", "o'zga": "اوزگه", birla: "بیرله", bila: "بیله", kibi: "کبی", erur: "ایرور", ermas: "ایرمس", emish: "ایمیش",
  jahon: "جهان", olam: "عالم", dunyo: "دنیا", xalq: "خلق", el: "ایل", shoh: "شاه", podshoh: "پادشاه", oy: "آی", kun: "کون",
  tun: "تون", "ko'z": "کوز", yuz: "یوز", qosh: "قاش", lab: "لب", bahor: "بهار", xazon: "خزان", bulbul: "بلبل", chaman: "چمن", "bog'": "باغ",
  "bog'bon": "باغبان", guliston: "گلستان", ey: "ای", va: "و", ham: "هم", agar: "اگر", gar: "گر", chun: "چون", ne: "نی", kim: "کیم",
  ki: "کی", bu: "بو", ul: "اول", sen: "سن", san: "سن", men: "من", man: "من", sanga: "سنگا", manga: "منگا", mani: "منی", sani: "سنی",
  xayol: "خیال", hayot: "حیات", umr: "عمر", ajal: "اجل", "o'lim": "اولوم", ruh: "روح", tan: "تن", sharob: "شراب", "jom": "جام", maxmur: "مخمور",
  haq: "حق", xudo: "خدا", tangri: "تنگری", olloh: "الله", ollo: "الله", "payg'ambar": "پیغمبر", "qur'on": "قرآن", din: "دین", iymon: "ایمان", zikr: "ذکر", shayx: "شیخ",
  "so'z": "سوز", "she'r": "شعر", "g'azal": "غزل", ruboiy: "رباعی", tuyuq: "تویوق", devon: "دیوان", kitob: "کتاب", ilm: "علم", hikmat: "حکمت", donish: "دانش",
  sabr: "صبر", qalb: "قلب", "ko'hkan": "کوهکن", farhod: "فرهاد", shirin: "شیرین", layli: "لیلی", majnun: "مجنون", yusuf: "یوسف", zulayho: "زلیخا",
  iskandar: "اسکندر", xizr: "خضر", masih: "مسیح", husayn: "حسین", ali: "علی", hirot: "هرات", samarqand: "سمرقند", "farg'ona": "فرغانه", xurshid: "خورشید", quyosh: "قویاش",
  shams: "شمس", qamar: "قمر", gavhar: "گوهر", dur: "در", javohir: "جواهر", tufrog: "توفراق", "tufrog'": "توفراغ", sipoh: "سپاه", lashkar: "لشکر", ozod: "آزاد", vafodor: "وفادار",
};

export const SUFFIXES = ["larning", "lardin", "lardan", "larga", "lar", "ning", "dan", "din", "dur", "durur", "g'a", "ga", "qa", "ka", "ni", "da", "ing", "im", "ung", "um", "i", "ng", "m", "u", "yu", "kim", "ki"].sort((a, b) => b.length - a.length);

const CONSONANTS: Record<string, string> = {
  b: "ب", c: "ج", d: "د", f: "ف", g: "گ", h: "ه", j: "ج", k: "ک", l: "ل", m: "م", n: "ن", p: "پ", q: "ق", r: "ر", s: "س",
  t: "ت", v: "و", w: "و", x: "خ", y: "ی", z: "ز", ş: "ش", ç: "چ", ğ: "غ", ñ: "نگ", ň: "نگ", ž: "ژ", ń: "نگ", ǵ: "غ", ý: "ی",
};

const PUNCT: Record<string, string> = { ",": "،", ";": "؛", "?": "؟" };

function vowel(v: string, pos: "initial" | "medial" | "final", lang: string): string {
  const uzbek = lang === "uz";
  if (uzbek) {
    switch (v) {
      case "o":
        return pos === "initial" ? "آ" : "ا";
      case "a":
        return pos === "initial" ? "ا" : pos === "final" ? "ه" : "";
      case "i":
      case "e":
        return pos === "initial" ? "ای" : "ی";
      default: // u, o'
        return pos === "initial" ? "او" : "و";
    }
  }
  if ("aâáă".includes(v)) return pos === "initial" ? "ا" : "ا";
  if ("eäəĕ".includes(v)) return pos === "initial" ? "ا" : pos === "final" ? "ه" : "";
  if ("iıîíéy".includes(v)) return pos === "initial" ? "ای" : "ی";
  return pos === "initial" ? "او" : "و";
}

/** Sound rules for one lowercase word. `medial` continues an already written stem. */
function byRules(word: string, lang: string, medial = false): string {
  const uzbek = lang === "uz";
  // Turkmen writes the back vowel as y and the consonant as ý.
  const isVowel = (c: string) => "aeiouâîûáéíóúäəöüıĕă".includes(c) || (lang === "tk" && c === "y");
  let out = "";
  let i = 0;
  let wroteAny = medial;
  while (i < word.length) {
    const c = word[i];
    const next = word[i + 1];
    if (uzbek && c === "o" && next === "'") {
      out += vowel("o'", !wroteAny ? "initial" : i + 2 >= word.length ? "final" : "medial", lang);
      i += 2;
      wroteAny = true;
      continue;
    }
    // Latin iy after a consonant and before a consonant or the end is one long ī: Ogahiy, iymon.
    if (uzbek && c === "i" && next === "y" && (i === 0 || !isVowel(word[i - 1])) && (i + 2 >= word.length || !isVowel(word[i + 2]))) {
      out += vowel("i", !wroteAny ? "initial" : "medial", lang);
      i += 2;
      wroteAny = true;
      continue;
    }
    if (uzbek && c === "g" && next === "'") { out += "غ"; i += 2; wroteAny = true; continue; }
    if (uzbek && c === "s" && next === "h") { out += "ش"; i += 2; wroteAny = true; continue; }
    if (uzbek && c === "c" && next === "h") { out += "چ"; i += 2; wroteAny = true; continue; }
    // yamong'a is yaman + g'a: an n followed by the letter g'.
    if (uzbek && c === "n" && next === "g" && word[i + 2] !== "'") { out += "نگ"; i += 2; wroteAny = true; continue; }
    if (c === "'") {
      if (word[i - 1] !== "'" && !(word[i - 1] === "s" && next === "h")) out += "ع";
      i += 1;
      continue;
    }
    if (isVowel(c)) {
      out += vowel(c, !wroteAny ? "initial" : i + 1 >= word.length ? "final" : "medial", lang);
      i += 1;
      wroteAny = true;
      continue;
    }
    if (c === "j" && (lang === "tr" || lang === "az" || lang === "crh" || lang === "gag")) { out += "ژ"; i += 1; wroteAny = true; continue; }
    out += CONSONANTS[c] ?? c;
    i += 1;
    wroteAny = true;
  }
  return out;
}

/** Word to spelling, from the dictionaries. */
export type OldLexicon = Record<string, string>;

function wordToOld(word: string, lang: string, lexicon?: OldLexicon): string {
  // Lowercasing Turkish İ leaves a combining dot behind.
  const lower = word.toLowerCase().replace(/\u0307/g, "");
  if (lang !== "uz") return lexicon?.[lower] ?? byRules(lower, lang);
  const known = (w: string) => lexicon?.[w] ?? CLASSICAL[w];
  if (known(lower)) return known(lower);
  for (const suffix of SUFFIXES) {
    if (lower.length > suffix.length + 1 && lower.endsWith(suffix)) {
      const stem = known(lower.slice(0, -suffix.length));
      if (stem) return stem + byRules(suffix, lang, true);
    }
  }
  return byRules(lower, lang);
}

export function lineToOldScript(line: string, lang: string, script: Script, lexicon?: OldLexicon): string {
  if (script === "arabic") return line;
  const latin = normalizeApostrophes(toLatin(line, script));
  // Words stay whole with their apostrophes; hyphens (zor-u) become a word break.
  return latin
    .split(/([^\p{L}\p{M}']+)/u)
    .map((part) => {
      // A leading ' is a quotation mark. A trailing one is a letter (zog', mone') unless doubled.
      if (/^[\p{L}\p{M}']+$/u.test(part)) return wordToOld(part.replace(/^'+/, "").replace(/''+$/, "'").normalize("NFC"), lang, lexicon);
      return part.replace(/[,;?]/g, (m) => PUNCT[m]).replace(/-/g, " ");
    })
    .join("");
}
