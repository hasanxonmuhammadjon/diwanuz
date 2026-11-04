# Gathers every attested old-script spelling of the words in Navoiy's works into one lexicon, so the
# converter looks a word up in the dictionaries before it falls back on sound rules.
#   python3 -I scripts/navoiy-asarlar/build-spellings.py <scratch dir>
# <scratch dir> holds l72/ocr/*.jsonl (Шамсиев, Иброҳимов, «Навоий асарлари луғати», 1972),
# fozilov/ocr/*.jsonl (Э. Фозилов, «Навоий асарлари луғати»), ganjoor/persian-words.json and
# lexdata/Persian.jsonl (Wiktionary via kaikki.org). Hasanov's dictionary and the Wiktionary
# lexicon are already in src/content/corpus.
# Writes src/content/corpus/navoiy-spellings.json ({"w": {latin: [spelling, source]}, "loans": [...]}) with its
# counts in navoiy-spellings-meta.json,
# src/content/corpus/persian-spellings.json ({tajik: persian}), persian-spellings-ai.json (AI suggestions
# from <scratch dir>/ai-fa/out) and <scratch dir>/spellings-report.md,
# which lists the entries whose Cyrillic and Arabic disagree so they can be read again.
import collections, glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
scratch = sys.argv[1]
corpus = os.path.join(ROOT, "src", "content", "corpus")

CYR = {"а": "a", "б": "b", "в": "v", "г": "g", "ғ": "g'", "д": "d", "ж": "j", "з": "z", "и": "i", "й": "y", "к": "k", "қ": "q",
       "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ў": "o'", "ф": "f", "х": "x",
       "ҳ": "h", "ч": "ch", "ш": "sh", "ъ": "'", "ь": "", "э": "e", "ю": "yu", "я": "ya", "ё": "yo"}
VOWELS = "аеёиоуўэюя"

def to_latin(word):
    """Uzbek Cyrillic → the Latin keys the converter looks up (as uzCyrillicToLatin, lowercased)."""
    out, prev = [], None
    for c in word.lower():
        if c == "е":
            out.append("ye" if prev is None or not prev.isalpha() or prev in VOWELS else "e")
        elif c == "ц":
            out.append("ts" if prev and prev in VOWELS else "s")
        else:
            out.append(CYR.get(c, c))
        prev = c
    return "".join(out)

def tajik_to_latin(word):
    """A Persian word in Tajik Cyrillic as the Uzbek edition spells it, in Uzbek Latin."""
    return to_latin(word.lower().replace("ӣ", "ий").replace("ӯ", "ў").replace("ҷ", "ж"))

HARAKAT = re.compile("[ً-ْٰـ]")

def clean_arabic(s):
    s = HARAKAT.sub("", s).replace("ي", "ی").replace("ك", "ک").replace("ى", "ی").replace("ە", "ه")
    return re.sub(r"\s+", " ", s).strip()

# Consonant skeletons: the Cyrillic headword and its spelling must agree (see scratchpad/lugat/merge.py).
CYR_CLASS = {"б": "B", "п": "B", "т": "T", "с": "S", "ж": "J", "ч": "J", "х": "X", "д": "D", "з": "Z", "р": "R",
             "ш": "Ş", "ғ": "Q", "қ": "Q", "ф": "F", "к": "Q", "г": "Q", "л": "L", "м": "M", "н": "N", "ц": "S"}
ARB_CLASS = {"ب": "B", "پ": "B", "ت": "T", "ط": "T", "ة": "T", "ث": "S", "س": "S", "ص": "S", "ج": "J", "ژ": "J", "چ": "J",
             "خ": "X", "د": "D", "ذ": "Z", "ز": "Z", "ض": "Z", "ظ": "Z", "ر": "R", "ش": "Ş", "غ": "Q", "ق": "Q",
             "ف": "F", "ک": "Q", "گ": "Q", "ل": "L", "م": "M", "ن": "N"}

def skeleton(text, table):
    return re.sub(r"(.)\1+", r"\1", "".join(table.get(c, "") for c in text.lower()))

def agrees(cyr, arb):
    # Arabic adverbs in -ан end in tanwin on alif (қатъан قطعا); the article's lam may assimilate and
    # go unwritten in the Cyrillic (-ш-шамс, биссавоб بالصواب).
    cyr = cyr.lower()
    word = re.sub(r"ан$", "а", cyr) if arb.endswith("ا") else cyr
    target = skeleton(word, CYR_CLASS)
    # A final ة is read -a as often as -at (зарурийя ضروریة, зулқаъда ذو القعدة).
    variants = {arb, arb.replace("ال", "ا"), re.sub(r"ة(?=\s|$)", "", arb), re.sub(r"ة(?=\s|$)", "", arb.replace("ال", "ا"))}
    return target in {skeleton(v, ARB_CLASS) for v in variants}

# Which spelling belongs to which of several headwords (-ЛИҒ/-ЛИҚ/-ЛИК): the finer letters decide.
FINE_CYR = dict(CYR_CLASS, к="k", г="g", қ="q", ғ="ğ")
FINE_ARB = dict(ARB_CLASS, **{"ک": "k", "گ": "g", "ق": "q", "غ": "ğ"})

def pair_up(words, spellings):
    import difflib, itertools
    if len(words) != len(spellings) or len(words) == 1 or len(words) > 4:
        return [(w, spellings[k] if len(spellings) == len(words) else spellings[0]) for k, w in enumerate(words)]
    def score(perm):
        return sum(difflib.SequenceMatcher(None, skeleton(w, FINE_CYR), skeleton(sp, FINE_ARB)).ratio() for w, sp in zip(words, perm))
    best = max(itertools.permutations(spellings), key=score)
    return list(zip(words, best))

def forms(word):
    """БОДПАЙМО(Й) → БОДПАЙМО, БОДПАЙМОЙ; a verb stem's hyphen goes."""
    word = word.strip().rstrip("-").strip()
    m = re.match(r"^(.*)\((.+)\)$", word)
    return [m.group(1), m.group(1) + m.group(2)] if m else [word]

def arabic_forms(arabic):
    a = clean_arabic(arabic)
    m = re.match(r"^(.*)\((.+)\)$", a)
    return [m.group(1), m.group(1) + m.group(2)] if m else [a]

entries = []  # (latin, spelling, source, origin, cyrillic, where)

def add_printed(row, source, where):
    words = [row["word"]] + list(row.get("alt") or [])
    spellings = [s for s in (row.get("arabic") or "").split(" / ") if s.strip()]
    if not spellings:
        return
    # A spelling the crop cut off was filled in by guess: keep only the one read in full.
    if any(re.search(r"cut|edge|кесил|chet", n, re.I) for n in row.get("unc") or []):
        words, spellings = [row["word"]], [max(spellings, key=len)]
    for w, sp in pair_up(words, spellings):
        cyr_forms, arb_forms = forms(w), arabic_forms(sp)
        for j, cf in enumerate(cyr_forms):
            af = arb_forms[j] if len(arb_forms) == len(cyr_forms) else arb_forms[0]
            entries.append((to_latin(cf), af, source, row.get("origin"), cf, where))
            # Verbs are listed in the infinitive: their stem spells the inflected forms.
            m = re.match(r"^(.+?)(мак|моқ|мақ)$", cf.lower())
            a = re.match(r"^(.+?)(ماق|ماک|مک|مق)$", af)
            if m and a and len(m.group(1)) >= 2:
                entries.append((to_latin(m.group(1)), a.group(1), source, row.get("origin"), m.group(1), where))
    if row.get("sing") and row["sing"].get("arabic"):
        entries.append((to_latin(row["sing"]["word"]), clean_arabic(row["sing"]["arabic"]), source, row.get("origin"), row["sing"]["word"], where))

def rows_of(path):
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line:
            row = json.loads(line)
            if not row.get("empty") and row.get("word"):
                yield row

def read_ocr(folder, prefix, source):
    """Every page's entries; a second reading of an entry (fix/*.jsonl, from full-width crops) replaces the first."""
    fixes = {}
    for path in sorted(glob.glob(os.path.join(folder, "fix", "*.jsonl"))):
        for row in rows_of(path):
            fixes.setdefault(int(row["pdf"]), []).append(row)
    # A second reading may also correct the headword itself ("was": the first reading's word).
    fixed_words = {(pdf, w) for pdf, rows in fixes.items() for r in rows for w in (r["word"], r.get("was")) if w}
    pages = 0
    for path in sorted(glob.glob(os.path.join(folder, "ocr", f"{prefix}*.jsonl"))):
        pages += 1
        for row in rows_of(path):
            if (int(row["pdf"]), row["word"]) not in fixed_words:
                add_printed(row, source, f"{source} {os.path.basename(path)}")
    for pdf, rows in fixes.items():
        for row in rows:
            add_printed(row, source, f"{source} fix {pdf}")
    return pages

l72_pages = read_ocr(os.path.join(scratch, "l72"), "p", "s")
foz_pages = read_ocr(os.path.join(scratch, "fozilov"), "f", "f")

# Hasanov: the confirmed spellings (the same set the dictionary page uses).
for w in json.load(open(os.path.join(corpus, "navoiy-lugat-words.json"), encoding="utf-8")):
    if w.get("ok") and w.get("a"):
        entries.append((w["l"].lower(), clean_arabic(w["a"].split(" / ")[0]), "h", None, w["c"], f"h #{w['id']}"))

# Persian words: Ganjoor's originals of the Foniy poems and Wiktionary's Tajik forms.
persian = {}
pairs_path = os.path.join(scratch, "ganjoor", "persian-words.json")
for taj, per in json.load(open(pairs_path, encoding="utf-8")).items():
    persian[taj] = clean_arabic(per)
for line in open(os.path.join(scratch, "lexdata", "Persian.jsonl"), encoding="utf-8"):
    e = json.loads(line)
    if not re.fullmatch(r"[؀-ۿ‌ ]+", e.get("word", "")):
        continue
    for f in e.get("forms", []):
        form = f.get("form", "").lower()
        if re.fullmatch(r"[а-яёӣӯҷҳқғ]+", form) and form not in persian:
            persian[form] = clean_arabic(e["word"]).replace("‌", "")
for taj, per in persian.items():
    # An izafa form (сӯзи → سوز) would take a Turkic possessive (soʻzi) for itself; it stays Persian-only.
    if taj.endswith("и") and not per.endswith("ی"):
        continue
    entries.append((tajik_to_latin(taj), per, "g", "ф", taj, "persian"))

# AI suggestions for frequent words no dictionary lists (scratch/ai/out), kept apart as source "a"
# so the reader and the review list can tell them from attested spellings.
for path in sorted(glob.glob(os.path.join(scratch, "ai", "out", "*.jsonl"))):
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            continue
        if row.get("a") and row.get("w"):
            entries.append((row["w"].lower(), clean_arabic(row["a"]), "a", None, row["w"], "ai"))

# Pick one spelling per word: the dictionaries before Wiktionary, Persian and AI, and within a source
# the spelling most entries give.
PRIORITY = {"s": 0, "f": 1, "h": 2, "w": 3, "g": 4, "a": 5}
bad, recheck, chosen, origins = [], [], {}, collections.defaultdict(set)
by_key = collections.defaultdict(list)
for latin, sp, src, origin, cyr, where in entries:
    if not latin or not sp or re.search(r"[а-яё]", sp):
        continue
    if src in "sfh" and not agrees(cyr, sp):
        bad.append(f"- {where}: {cyr} | {sp}")
        recheck.append({"where": where, "word": cyr, "arabic": sp})
        continue
    if origin:
        origins[latin].add(origin)
    by_key[latin].append((PRIORITY[src], src, sp))

wiktionary = json.load(open(os.path.join(corpus, "old-lexicon.json"), encoding="utf-8"))["uz"]
for latin, sp in wiktionary.items():
    by_key[latin].append((PRIORITY["w"], "w", sp))

def plain_g(latin, sp):
    """The 1972 print sets گ as ک. Where the k/g/q letters of the Latin and the Arabic line up one to
    one, each Latin g gets its گ back (ng → نگ too)."""
    lat = re.findall(r"g'|[gkq]", latin)
    arb = [(i, c) for i, c in enumerate(sp) if c in "کگقغ"]
    if len(lat) != len(arb):
        return sp
    out = list(sp)
    for l, (i, c) in zip(lat, arb):
        if l == "g" and c == "ک":
            out[i] = "گ"
    return "".join(out)

for latin, options in by_key.items():
    best = min(p for p, _, _ in options)
    top = [(src, sp) for p, src, sp in options if p == best]
    sp = collections.Counter(s for _, s in top).most_common(1)[0][0]
    chosen[latin] = [plain_g(latin, sp), top[0][0]]

overrides = json.load(open(os.path.join(corpus, "old-overrides.json"), encoding="utf-8"))
for latin, sp in overrides.items():
    chosen[latin] = [sp, "o"]

# Arabic and Persian words, for the izafa: a label from the 1972 dictionary, Persian sources, or a
# letter only Arabic has.
ARABIC_ONLY = re.compile("[عحصضطظثذءةآ]")
loans = sorted(k for k, (sp, src) in chosen.items()
               if origins.get(k, set()) & {"а", "ф", "а.-ф", "ф.-а"} or src == "g" or (ARABIC_ONLY.search(sp) and len(k) > 2))

counts = collections.Counter(src for _, src in chosen.values())
printed = collections.Counter(src for _, _, src, _, _, _ in entries)
meta = {"words": len(chosen), "bySource": dict(counts), "entries": {k: printed[k] for k in "sfhga"}, "pages": {"s": l72_pages, "f": foz_pages}}
json.dump({"w": dict(sorted(chosen.items())), "loans": loans}, open(os.path.join(corpus, "navoiy-spellings.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump(meta, open(os.path.join(corpus, "navoiy-spellings-meta.json"), "w", encoding="utf-8"), indent=1)
json.dump(dict(sorted(persian.items())), open(os.path.join(corpus, "persian-spellings.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
# AI suggestions for the Persian words no source gave (scratch/ai-fa/out), kept apart so they stay marked.
persian_ai = {}
for path in sorted(glob.glob(os.path.join(scratch, "ai-fa", "out", "*.jsonl"))):
    for line in open(path, encoding="utf-8"):
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            continue
        w = (row.get("w") or "").lower()
        if w and row.get("a") and w not in persian:
            persian_ai[w] = clean_arabic(row["a"])
json.dump(dict(sorted(persian_ai.items())), open(os.path.join(corpus, "persian-spellings-ai.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
report = [f"# Eski yozuv lugʻati", "", f"1972 lugʻatidan oʻqilgan betlar: {l72_pages}; Fozilov lugʻatidan: {foz_pages}", "",
          f"Soʻzlar: {len(chosen)} (" + ", ".join(f"{k}: {v}" for k, v in counts.most_common()) + ")", f"Arabcha-forscha soʻzlar: {len(loans)}", "",
          f"## Kirill va eski yozuv undoshlari mos kelmagan yozuvlar ({len(bad)})", ""] + bad
open(os.path.join(scratch, "spellings-report.md"), "w", encoding="utf-8").write("\n".join(report) + "\n")
json.dump(recheck, open(os.path.join(scratch, "recheck.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"words {len(chosen)} {dict(counts)}; loans {len(loans)}; persian {len(persian)}; disagreeing {len(bad)}; pages l72 {l72_pages} foz {foz_pages}")
