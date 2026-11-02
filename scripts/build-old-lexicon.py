"""Builds the old-script lexicon from real dictionaries, not guesses.

    python3 -I scripts/build-old-lexicon.py <folder with Kaikki .jsonl dumps>

Every word in the Uzbek corpus is looked up by sound in Wiktionary data (via kaikki.org,
CC BY-SA): Uzbek etymologies, Chagatai, Classical Persian and Ottoman Turkish entries.
A dictionary spelling is only accepted when the entry's own romanization matches the
word's sound. Words no dictionary confirms are left out, so they fall back to the sound
rules. docs/eski-yozuv-tekshiruv.csv (scripts/export-old-review.ts) lists every word for review.

Writes src/content/corpus/old-lexicon.json:
    {"uz": {word: spelling}, "ota": {word: spelling}, "sources": {word: source}}
"""

import csv
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DUMPS = Path(sys.argv[1])
HARAKAT = re.compile("[ً-ٰٟـ]")
ARABIC = re.compile("^[؀-ۿ]+$")


def clean_spelling(s):
    # Normalise to the Persian letter forms used across the site.
    s = HARAKAT.sub("", unicodedata.normalize("NFC", s))
    return s.replace("ي", "ی").replace("ى", "ی").replace("ك", "ک").replace("ة", "ه").replace("ؤ", "و").replace("أ", "ا").replace("إ", "ا")


def uz_key(word):
    """Sound key of an Uzbek Latin word."""
    w = word.lower()
    for a, b in [("o'", "U"), ("g'", "G"), ("sh", "S"), ("ch", "C"), ("q", "Q"), ("'", "")]:
        w = w.replace(a, b)
    w = w.replace("x", "X").replace("h", "H").replace("j", "J").replace("w", "V").replace("v", "V")
    w = w.replace("o", "O").replace("a", "A").replace("i", "I").replace("e", "I").replace("u", "U")
    return re.sub(r"(.)\1+", r"\1", w)


def roman_key(roman):
    """Sound key of a Classical Persian romanization (išq, parwariš, zāğ)."""
    r = unicodedata.normalize("NFC", roman.lower())
    r = re.sub(r"[ʾʿʼʻ'’`\-‌ ]", "", r)
    for a, b in [("š", "S"), ("č", "C"), ("q", "Q"), ("ġ", "G"), ("ğ", "G"), ("gh", "G"), ("x", "X"), ("ḵ", "X"), ("ḥ", "H"), ("h", "H"), ("ǰ", "J"), ("j", "J"), ("ž", "zh"), ("w", "V"), ("v", "V")]:
        r = r.replace(a, b)
    for a, b in [("ā", "O"), ("â", "O"), ("ī", "I"), ("ē", "I"), ("ū", "U"), ("ō", "U")]:
        r = r.replace(a, b)
    for a, b in [("ṣ", "s"), ("ṯ", "s"), ("ṡ", "s"), ("ẓ", "z"), ("ż", "z"), ("ḏ", "z"), ("ẕ", "z"), ("ḍ", "z"), ("ṭ", "t"), ("ẖ", "H")]:
        r = r.replace(a, b)
    r = r.replace("a", "A").replace("i", "I").replace("e", "I").replace("u", "U").replace("o", "U")
    return re.sub(r"(.)\1+", r"\1", r)


# Letters a Latin consonant may legitimately be written with.
LETTERS = {
    "b": "ب", "p": "پ", "t": "تط", "j": "ج", "c": "چ", "x": "خ", "d": "دذض", "r": "ر", "z": "زذضظ", "s": "سصث", "f": "ف",
    "q": "ق", "k": "ک", "g": "گ", "l": "ل", "m": "م", "n": "ن", "v": "و", "h": "هح", "y": "ی", "S": "ش", "C": "چ", "G": "غ", "Z": "ژ",
}
PERSIAN_ALPHABET = re.compile("^[ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیآئء]+$")


def skeleton_matches(word, spelling):
    """True when the word's consonants appear in order in the spelling."""
    w = word.lower().replace("o'", "").replace("g'", "G").replace("sh", "S").replace("ch", "C").replace("'", "")
    consonants = [c for c in re.sub(r"(.)\1+", r"\1", w) if c not in "aeiou"]
    rest = re.sub(r"(.)\1+", r"\1", spelling)
    pos = 0
    for c in consonants:
        letters = LETTERS.get(c)
        if letters is None:
            return False
        while pos < len(rest) and rest[pos] not in letters:
            # Only vowel letters and silent signs may be skipped.
            if rest[pos] not in "اآوی‌هعءئ":
                return False
            pos += 1
        if pos == len(rest):
            return False
        pos += 1
    return all(ch in "اآوی‌هعءئ" for ch in rest[pos:])


def entries(name):
    path = DUMPS / f"{name}.jsonl"
    with path.open(encoding="utf-8") as f:
        for line in f:
            yield json.loads(line)


# 1. Uzbek entries: the etymology names the source spelling directly. ---------------------
uz_direct = {}
turkic_native = set()
for e in entries("Uzbek"):
    word = e.get("word", "").lower().replace("ʻ", "'").replace("ʼ", "'").replace("’", "'")
    for t in e.get("etymology_templates") or []:
        args = t.get("args") or {}
        if t.get("name") in ("inh", "inh+", "der", "der+", "bor", "bor+", "lbor", "ubor", "m", "cog"):
            source = str(args.get("3", ""))
            lang = str(args.get("2", ""))
            if lang in ("fa", "fa-cls", "ar", "chg", "ota", "ar-cla") and ARABIC.match(HARAKAT.sub("", source)) and t.get("name") != "cog":
                uz_direct.setdefault(word, clean_spelling(source))
            if lang in ("trk-pro", "otk", "trk-kar", "xqa") and t.get("name") in ("inh", "inh+"):
                turkic_native.add(word)

# 2. Chagatai and Classical Persian: index spellings by the sound of their romanization. ---
by_sound = defaultdict(list)  # key -> [(spelling, source)]
by_sound_modern = defaultdict(list)
for source, name in (("chig'atoy", "Chagatai"), ("fors", "Persian")):
    for e in entries(name):
        word = e.get("word", "")
        if not ARABIC.match(HARAKAT.sub("", word)):
            continue
        spelling = clean_spelling(word)
        if e.get("pos") in ("name", "character", "symbol", "suffix", "prefix"):
            continue
        for form in e.get("forms") or []:
            if "romanization" in (form.get("tags") or []):
                roman = form.get("form", "")
                # Consonant-only transliterations (ʾslʾm) carry no sound to compare.
                if name == "Chagatai" and "ʾ" in roman:
                    continue
                # Modern Iranian readings (ešġ, tekân) merge sounds that Uzbek keeps apart,
                # so they only serve words with no classical reading, and long ones at that.
                if name == "Persian" and re.search(r"[eoâ]", roman):
                    modern = re.sub(r"e$", "a", roman)
                    by_sound_modern[roman_key(modern)].append((spelling, "fors (hozirgi o'qilish)"))
                    by_sound_modern[roman_key(modern.replace("ġ", "q"))].append((spelling, "fors (hozirgi o'qilish)"))
                    continue
                by_sound[roman_key(roman)].append((spelling, source))

# 3. Ottoman Turkish: romanized forms, inflections included, map straight to spellings. ----
ota = {}
ota_attested = set()


def turkish_fold(roman):
    r = unicodedata.normalize("NFC", roman.lower()).replace("\u0307", "")
    r = re.sub(r"[ʾʿʼʻ'’`]", "", r)
    return r.replace("â", "a").replace("î", "i").replace("û", "u")


for e in entries("OttomanTurkish"):
    word = e.get("word", "")
    if not ARABIC.match(HARAKAT.sub("", word)):
        continue
    ota_attested.add(clean_spelling(word))
    for form in e.get("forms") or []:
        tags = form.get("tags") or []
        if "romanization" in tags:
            ota.setdefault(turkish_fold(form.get("form", "")), clean_spelling(word))
        elif form.get("roman") and ARABIC.match(HARAKAT.sub("", form.get("form", ""))):
            ota.setdefault(turkish_fold(form["roman"]), clean_spelling(form["form"]))

# 4. Look up every Uzbek corpus word. ------------------------------------------------------
corpus = json.loads((ROOT / "src/content/corpus/index.json").read_text(encoding="utf-8"))
counts = Counter()
examples = {}
other_words = Counter()
for poem in corpus["poems"]:
    for stanza in poem["stanzas"]:
        for line in stanza:
            for raw in re.findall(r"[\w'’ʻʼ]+", line):
                w = raw.lower().replace("’", "'").replace("ʻ", "'").replace("ʼ", "'").strip("'") if not raw.endswith(("g'", "o'")) else raw.lower().replace("’", "'")
                if poem["language"] == "uz":
                    counts[w] += 1
                    examples.setdefault(w, line)
                elif poem["language"] in ("tr", "az", "gag", "crh"):
                    other_words[turkish_fold(w)] += 1

SUFFIXES = sorted(
    "larning lardin lardan larga lari lar ning dan din dur durur g'a ga qa ka ni da ta ing im ung um i ng m u yu kim ki dek dek sin siz imni ingni ini iga ida idin idan ig'a imga imda imdin ingga ingda".split(),
    key=len,
    reverse=True,
)
# Hand-checked Turkic words kept out of the Persian lookup, where they hit false friends.
NATIVE = set(
    "bil kel qil ber ko'r bor tut ol sol yur tur ayt de yo'q bir ikki uch ul bu ne kim men sen biz siz ular oning aning mening sening anga manga sanga kibi bila birla birlan bo'lur ila edi kishi bilan ani uchun ichra ichida ming tikon yana ota ona qo'l oyoq tosh tog' suv yer ko'k oq qora tun tong yil oy kun kecha kech tez sekin yosh qari yaxshi yomon katta kichik".split()
)


# Short words collide with unrelated dictionary entries, so only these reviewed ones pass.
SHORT_OK = set("gul jon har gar ham dam tan tar rab qad nur hol ahl bog' yor fan ayb jom dil man san dur xor mey may toq sho' jam oh ohu".split())


def accept(word, spelling):
    return bool(PERSIAN_ALPHABET.match(spelling)) and skeleton_matches(word, spelling)


def dictionary_lookup(word):
    if word in NATIVE or word in turkic_native:
        return None
    if len(word.replace("'", "")) <= 3 and word not in SHORT_OK:
        return None
    if word in uz_direct and accept(word, uz_direct[word]):
        return uz_direct[word], "o'zbek etimologiyasi"
    hits = [(s, src) for s, src in by_sound.get(uz_key(word), []) if accept(word, s)]
    if not hits and len(word.replace("'", "")) >= 5:
        hits = [(s, src) for s, src in by_sound_modern.get(uz_key(word), []) if accept(word, s)]
    if hits:
        # Most sources agreeing wins; Chagatai outranks Persian on a tie.
        tally = Counter(s for s, _ in hits)
        best = max(tally, key=lambda s: (tally[s], any(x == s and src == "chig'atoy" for x, src in hits)))
        return best, dict(hits)[best]
    return None


uz_lex = {}
sources = {}
unverified = []
for word, n in counts.most_common():
    hit = dictionary_lookup(word)
    if hit:
        uz_lex[word] = hit[0]
        sources[word] = hit[1]
        continue
    stem_hit = None
    for suffix in SUFFIXES:
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            stem = word[: -len(suffix)]
            stem_hit = dictionary_lookup(stem)
            if stem_hit:
                # The site attaches the suffix to this stem by rule at render time.
                uz_lex[stem] = stem_hit[0]
                sources[stem] = stem_hit[1]
                break
    if not stem_hit:
        unverified.append((word, n))

ota_lex = {w: ota[w] for w in other_words if w in ota}

out = ROOT / "src/content/corpus/old-lexicon.json"
out.write_text(json.dumps({"uz": uz_lex, "ota": ota_lex, "sources": sources}, ensure_ascii=False), encoding="utf-8")

# Corrections reviewed by people always win. Spelling review CSV: scripts/export-old-review.ts.
overrides = ROOT / "src/content/corpus/old-overrides.json"
if overrides.exists():
    for word, spelling in json.loads(overrides.read_text(encoding="utf-8")).items():
        uz_lex[word] = spelling
        sources[word] = "qo'lda ko'rib chiqilgan"
    out.write_text(json.dumps({"uz": uz_lex, "ota": ota_lex, "sources": sources}, ensure_ascii=False), encoding="utf-8")

total = sum(counts.values())
direct = sum(1 for w in counts if w in uz_lex)
stem_ok = len(counts) - direct - len(unverified)
covered_tokens = total - sum(n for _, n in unverified)
print(f"Lug'at: fors/chig'atoy tovush kaliti {len(by_sound)}, o'zbek etimologiyasi {len(uz_direct)}, usmonli shakllar {len(ota)}")
print(f"O'zbek korpusi: {len(counts)} xil so'z, {total} marta")
print(f"  to'g'ridan-to'g'ri tasdiqlangan: {direct} so'z")
print(f"  o'zagi tasdiqlangan: {stem_ok} so'z")
print(f"  tasdiqlanmagan (qoida): {len(unverified)} so'z")
print(f"  matndagi qamrov: {covered_tokens * 100 // max(total, 1)}% so'z ishlatilishi")
print(f"Turk/ozarbayjon: {len(other_words)} xil so'z, usmonli lug'atda {len(ota_lex)}")
print("Eng ko'p tasdiqlanmagan:", [w for w, _ in unverified[:40]])
print("Namuna:", {k: uz_lex.get(k) for k in ["ishq", "asl", "tarbiyat", "parvarish", "zog'", "bilkul", "niyat", "vatan", "mardum", "sabr", "kel", "gul"]})
