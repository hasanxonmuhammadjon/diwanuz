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

/**
 * How a word got its spelling: the whole word from a dictionary, a dictionary stem with Turkic
 * suffixes, the rules for Arabic phrases, or the sound rules (a guess).
 */
export type OldVia = "exact" | "stem" | "arabic" | "rule";

export interface OldWord {
  text: string;
  via: OldVia;
  /** The dictionary entry the spelling (or its stem) came from. */
  key?: string;
  /** The modern (Latin) word it spells. */
  latin?: string;
}

// Arabic words of the quotations that no Turkic dictionary lists.
const ARABIC: Record<string, string> = {
  huva: "هو", hiya: "هی", va: "و", min: "من", ilo: "الی", alo: "علی", ala: "علی", fi: "فی", fiy: "فی", an: "عن", inna: "ان",
  anna: "ان", lo: "لا", illo: "الا", mo: "ما", kullu: "کل", kulli: "کل", alhamdu: "الحمد", subhona: "سبحان", subhonallohu: "سبحان الله",
  alayhi: "علیه", alayh: "علیه", alayhim: "علیهم", sallam: "سلم", sirruhu: "سره", sirruh: "سره", quddisa: "قدس", anhu: "عنه", anh: "عنه",
  alayhissalom: "علیه السلام", abdulloh: "عبدالله", ubaydulloh: "عبیدالله", rasululloh: "رسول الله", ruhulloh: "روح الله", ruhullah: "روح الله",
  kalomulloh: "کلام الله", valloh: "والله", vallohu: "والله", billah: "بالله", billoh: "بالله", billohi: "بالله", lillah: "لله", lillahi: "لله",
  lilloh: "لله", insholloh: "ان شاء الله", inshoolloh: "ان شاء الله", mosivalloh: "ماسوی الله", "astag'firulloh": "استغفر الله",
  borakalloh: "بارک الله", bismilloh: "بسم الله", bismillah: "بسم الله", bismillohi: "بسم الله", alloh: "الله", allohu: "الله", olloh: "الله", ollohu: "الله",
  ollo: "الله", allah: "الله", illalloh: "الا الله", bihamdillah: "بحمدالله", alhamdulilloh: "الحمدلله", alhamdulillah: "الحمدلله",
  sallallohu: "صلی الله", roziyallohu: "رضی الله", rahmatullohi: "رحمة الله", avliyoulloh: "اولیاءالله", "mosho'alloh": "ماشاءالله",
};

// The Turkic suffixes of Navoiy's language as the modern edition writes them, with their spelling in
// the old script. A pair is [after a back-vowel stem, after a front-vowel stem].
const SUFFIX_SPELLING: Record<string, string | [string, string]> = {
  lar: ["لار", "لر"], lari: ["لاری", "لری"], ning: "نینگ", ni: "نی", n: "ن", "g'a": "غه", qa: "قه", ga: "گه", ka: "که",
  da: "ده", ta: "ته", din: "دین", tin: "تین", dan: ["دان", "دن"], tan: ["تان", "تن"], dek: "دیک", cha: "چه",
  "lig'": "لیغ", liq: "لیق", lik: "لیک", "lug'": "لوغ", luq: "لوق", luk: "لوک", siz: "سیز", chi: "چی", li: "لی",
  im: "یم", um: "وم", m: "م", ing: "ینگ", ung: "ونگ", ng: "نگ", i: "ی", si: "سی", imiz: "یمیز", miz: "میز", ingiz: "ینگیز", ngiz: "نگیز",
  dur: "دور", durur: "دورور", dir: "دیر", tur: "تور", turur: "تورور", men: "مین", man: "من", sen: "سین", san: "سن", biz: "بیز",
  mu: "مو", mi: "می", ki: "کی", kim: "کیم", u: "و", yu: "یو",
  di: "دی", ti: "تی", du: "دو", tu: "تو", ib: "یب", ub: "وب", b: "ب", ur: "ور", ar: "ار", r: "ر", mas: ["ماس", "مس"],
  mak: "مک", maq: "ماق", moq: "ماق", mish: "میش", sa: "سه", "g'ay": "غای", gay: "گای", qay: "قای", kay: "کای", ay: "ای",
  "g'an": "غان", gan: "گان", qan: "قان", kan: "کان", "g'ali": "غالی", gali: "گالی", qali: "قالی", kali: "کالی",
  "g'il": "غیل", gil: "گیل", sun: "سون", bon: "بان", ibon: "یبان", ubon: "وبان", may: "مای", ma: "مه",
  "g'u": "غو", gu: "گو", "g'uchi": "غوچی", guchi: "گوچی", "g'ach": "غاچ", gach: "گاچ", "g'uncha": "غونچه", guncha: "گونچه",
};
const MORPHEMES = Object.keys(SUFFIX_SPELLING).sort((a, b) => b.length - a.length);

/** Cuts a suffix chain into known suffixes, fewest pieces first; null when it is not one. */
function suffixChain(rest: string): string[] | null {
  const best = new Map<number, string[] | null>();
  const from = (i: number): string[] | null => {
    if (i === rest.length) return [];
    if (best.has(i)) return best.get(i)!;
    let found: string[] | null = null;
    for (const m of MORPHEMES) {
      if (!rest.startsWith(m, i)) continue;
      const tail = from(i + m.length);
      if (tail && (!found || tail.length + 1 < found.length)) found = [m, ...tail];
    }
    best.set(i, found);
    return found;
  };
  return from(0);
}

/** A stem with q, gʻ or x, or with no front letters at all, takes the back-vowel forms of the suffixes. */
const isBack = (stem: string) => /q|g'|x/.test(stem) || !/[ke]|o'|g(?!')/.test(stem);

/** Joins a stem's spelling to suffixes; a final silent ه keeps its shape before them. */
function withSuffixes(stem: string, spelt: string, chain: string[]): string {
  const back = isBack(stem);
  const tail = chain.map((m, i) => {
    const s = SUFFIX_SPELLING[m];
    const spelt = typeof s === "string" ? s : s[back ? 0 : 1];
    // A final -a is ه only at the end of the word: sol-ma-gʻil → سالمغیل.
    return i < chain.length - 1 && spelt.length > 1 ? spelt.replace(/ه$/, "") : spelt;
  });
  return spelt + (spelt.endsWith("ه") && tail.length ? "‌" : "") + tail.join("");
}

function spellUzbek(lower: string, lexicon?: OldLexicon): OldWord {
  const known = (w: string) => lexicon?.[w] ?? CLASSICAL[w] ?? ARABIC[w];
  const exact = known(lower);
  if (exact) return { text: exact, via: !lexicon?.[lower] && !CLASSICAL[lower] ? "arabic" : "exact", key: lower, latin: lower };
  // The longest dictionary stem whose remainder is a chain of suffixes. A stem that lost its last
  // vowel before a suffix (koʻngli ← koʻngil) is tried with it put back.
  // Stems of two letters (tu, ul) match too much to be trusted.
  for (let cut = lower.length - 1; cut >= 3; cut--) {
    const stem = lower.slice(0, cut);
    const chain = suffixChain(lower.slice(cut));
    if (!chain) continue;
    const candidates = [stem];
    if (/[^aeiou'][^aeiou']$/.test(stem)) candidates.push(stem.slice(0, -1) + "u" + stem.slice(-1), stem.slice(0, -1) + "i" + stem.slice(-1));
    for (const c of candidates) {
      const spelt = known(c);
      if (spelt) return { text: withSuffixes(c, spelt, chain), via: "stem", key: c, latin: lower };
    }
  }
  // A Persian compound of two dictionary words (sohibjamol = sohib + jamol), the second perhaps inflected.
  for (let cut = lower.length - 3; cut >= 3; cut--) {
    const head = known(lower.slice(0, cut));
    if (!head) continue;
    const tail = spellUzbekPart(lower.slice(cut), lexicon);
    if (tail) return { text: head + (head.endsWith("ه") ? "\u200c" : "") + tail, via: "stem", key: lower.slice(0, cut), latin: lower };
  }
  return { text: byRules(lower, "uz"), via: "rule", latin: lower };
}

/** The second half of a compound: a dictionary word, bare or with suffixes; null otherwise. */
function spellUzbekPart(part: string, lexicon?: OldLexicon): string | null {
  if (part.length < 3) return null;
  const known = (w: string) => lexicon?.[w] ?? CLASSICAL[w];
  if (known(part)) return known(part)!;
  for (let cut = part.length - 1; cut >= 3; cut--) {
    const chain = suffixChain(part.slice(cut));
    const spelt = chain && known(part.slice(0, cut));
    if (spelt) return withSuffixes(part.slice(0, cut), spelt, chain);
  }
  return null;
}

/** One word in the old script, with where its spelling came from. */
export function spellWord(word: string, lang: string, lexicon?: OldLexicon): OldWord {
  // Lowercasing Turkish İ leaves a combining dot behind.
  const lower = word.toLowerCase().replace(/̇/g, "");
  if (lang !== "uz") return lexicon?.[lower] ? { text: lexicon[lower], via: "exact", key: lower } : { text: byRules(lower, lang), via: "rule" };
  return spellUzbek(lower, lexicon);
}

/**
 * An Arabic phrase joined by hyphens: the article al- (written ул-, -ул-, or assimilated: -ир-раҳмон)
 * belongs to the next word: шайх ул-ислом → شیخ الاسلام, бисмиллоҳир-раҳмонир-раҳим → بسم الله الرحمن الرحیم.
 * Other hyphenated pairs (гул-гул, зор-у) are separate words.
 */
function spellHyphenated(parts: string[], lexicon?: OldLexicon): OldWord[] {
  const known = (w: string) => !!(lexicon?.[w] ?? CLASSICAL[w] ?? ARABIC[w]);
  const out: OldWord[] = [];
  let article = false;
  parts.forEach((part, i) => {
    const next = parts[i + 1];
    const end = /^(.*?)(sh|[lrtdsznj])$/.exec(part);
    const assimilated = !!(next && end && end[2] !== "l" && next.startsWith(end[2]));
    const isArticle = !!(next && end && /[aiu]$/.test(end[1] || "u") && (assimilated || (end[2] === "l" && (/^[aiu]$/.test(end[1]) || !known(part)))));
    let word = part;
    if (isArticle) {
      // The case vowel before the article is not written: aliyu-l → علی, durratu-l → درة.
      const core = end![1];
      const bare = core.replace(/[aiu]$/, "");
      word = /^[aiu]?$/.test(core) ? "" : known(core) || (!known(bare) && !/[ui]$/.test(core)) ? core : bare;
    }
    const spelt: OldWord | null = word ? (word === "u" || word === "yu" ? { text: "و", via: "exact" } : spellUzbek(word, lexicon)) : null;
    if (spelt) out.push(article ? { ...spelt, text: "ال" + spelt.text, via: spelt.via === "rule" ? "rule" : "arabic", latin: part } : spelt);
    else if (isArticle && !article) out.push({ text: "", via: "arabic" });
    article = isArticle;
  });
  return out.filter((w) => w.text);
}

export interface OldLine {
  text: string;
  /** One entry per written word, in order. */
  words: OldWord[];
}

/**
 * An Uzbek Latin line in the old script with a record of every word's source. `loans` holds the Arabic
 * and Persian words: between two of them the izafa -i is not written after a consonant
 * (гавҳари баён → گوهر بیان). With `glue`, a spelling of several parts (ان شاء الله) is joined by
 * no-break spaces, so the text has exactly one run of letters per word.
 */
// Blessings the edition abbreviates: «Одам а. с.» is Adam alayhissalom.
const ABBREVIATIONS: [RegExp, string][] = [
  [/\ba\.\s?s\.(?=\s|$|[,;:.!?])/g, "alayhissalom"],
  [/\bq\.\s?s\.(?=\s|$|[,;:.!?])/g, "quddisa sirruhu"],
];

export function lineToOldTagged(line: string, lexicon?: OldLexicon, loans?: Set<string>, glue = false): OldLine {
  // An Arabic article set with a dash (иза—с—самоу) is the hyphen of ул-.
  let latin = normalizeApostrophes(line).replace(/(?<=\p{L})[—–](?=\p{L})/gu, "-");
  for (const [re, full] of ABBREVIATIONS) latin = latin.replace(re, full);
  const parts = latin.split(/([\p{L}\p{M}']+(?:-[\p{L}\p{M}']+)*)/u);
  const words: OldWord[] = [];
  const isLoan = (w: string) => !!loans && (loans.has(w) || (w.endsWith("i") && loans.has(w.slice(0, -1))));
  let text = "";
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      text += part.replace(/[,;?]/g, (m) => PUNCT[m]);
      return;
    }
    // A leading ' is a quotation mark. A trailing one is a letter (zog', mone') unless doubled.
    const clean = part.replace(/^'+/, "").replace(/''+$/, "'").normalize("NFC").toLowerCase().replace(/̇/g, "");
    const pieces = clean.split("-").filter(Boolean);
    let spelt = pieces.length > 1 ? spellHyphenated(pieces, lexicon) : [spellUzbek(clean, lexicon)];
    // Izafa: the -i joining two Arabic-Persian words, which only the next word on the line shows.
    const following = parts[i + 2]?.toLowerCase().split("-")[0];
    // After a vowel it is written ی (ҳиндуйи → هندوی).
    const izafa = /[^aeiou']i$/.test(clean) ? clean.slice(0, -1) : /[aeiou]yi$/.test(clean) ? clean.slice(0, -2) : null;
    if (pieces.length === 1 && izafa && loans?.has(izafa) && following && /^\s+$/.test(parts[i + 1] ?? "") && isLoan(following)) {
      const stem = spellUzbek(izafa, lexicon);
      if (stem.via !== "rule") spelt = [{ ...stem, text: izafa === clean.slice(0, -2) ? stem.text + "ی" : stem.text, latin: clean }];
    }
    if (glue) spelt = spelt.map((w) => ({ ...w, text: w.text.replace(/ /g, "\u00a0") }));
    words.push(...spelt);
    text += spelt.map((w) => w.text).join(" ");
  });
  return { text, words };
}

export function lineToOldScript(line: string, lang: string, script: Script, lexicon?: OldLexicon): string {
  if (script === "arabic") return line;
  const latin = normalizeApostrophes(toLatin(line, script));
  if (lang === "uz") return lineToOldTagged(latin, lexicon).text;
  // Words stay whole with their apostrophes; hyphens become a word break.
  return latin
    .split(/([^\p{L}\p{M}']+)/u)
    .map((part) => {
      if (/^[\p{L}\p{M}']+$/u.test(part)) return spellWord(part.replace(/^'+/, "").replace(/''+$/, "'").normalize("NFC"), lang, lexicon).text;
      return part.replace(/[,;?]/g, (m) => PUNCT[m]).replace(/-/g, " ");
    })
    .join("");
}
