# Matches the Persian poems of the Foniy volumes (printed in Tajik Cyrillic) to their originals in the
# Persian script from Ganjoor, poem by poem and misra by misra, and learns the Persian spelling of each
# Tajik word from the matched misras.
#   python3 -I scripts/navoiy-asarlar/align-persian.py <ganjoor fani.json> public/navoiy <out dir>
# Writes <out dir>/persian-lines.json ({slug: {"page:block": persian misra}}) and persian-words.json
# ({tajik word: persian spelling}).
import collections, difflib, json, os, re, sys

ganjoor_path, books_dir, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]
SLUGS = ["devoni-foniy-1", "devoni-foniy-2", "devoni-foniy-3"]

# Consonant skeletons: what both scripts write the same way. Vowel letters, ain and hamza are left out,
# and a word-final Persian ه is a vowel.
TAJ = {"б": "B", "п": "B", "т": "T", "с": "S", "ж": "J", "ҷ": "J", "ч": "J", "х": "X", "д": "D", "з": "Z", "р": "R", "ш": "Ş",
       "ғ": "Q", "қ": "Q", "ф": "F", "к": "Q", "г": "Q", "л": "L", "м": "M", "н": "N", "ҳ": "H"}
PER = {"ب": "B", "پ": "B", "ت": "T", "ط": "T", "ث": "S", "س": "S", "ص": "S", "ج": "J", "چ": "J", "ژ": "J", "خ": "X", "د": "D",
       "ذ": "Z", "ز": "Z", "ض": "Z", "ظ": "Z", "ر": "R", "ش": "Ş", "غ": "Q", "ق": "Q", "ف": "F", "ک": "Q", "گ": "Q", "ك": "Q",
       "ل": "L", "م": "M", "ن": "N", "ح": "H", "ه": "H"}

def skel_taj(s):
    return re.sub(r"(.)\1+", r"\1", "".join(TAJ.get(c, "") for c in s.lower()))

def skel_per(s):
    s = re.sub(r"ه(?=\s|$|‌)", "", s)
    return re.sub(r"(.)\1+", r"\1", "".join(PER.get(c, "") for c in s))

def taj_words(s):
    return re.findall(r"[а-яёӣӯҷҳқғ]+", s.lower())

def per_words(s):
    return re.findall(r"[؀-ۿ‌]+", s)

# Our poems: runs of verse lines between separators, headings and poem numbers.
ours = []
for slug in SLUGS:
    book = json.load(open(os.path.join(books_dir, f"{slug}.json"), encoding="utf-8"))
    cur = None
    for page in book["pages"]:
        for i, (kind, text) in enumerate(page["b"]):
            if kind in "vp" and re.match(r"\d{1,3}\.\s", text):
                # A numbered rubai or qit'a whose first misra carries its number: «12. Эй, ки…».
                cur = {"slug": slug, "lines": [(page["n"], i, re.sub(r"^\d+\.\s*", "", text))]}
                ours.append(cur)
            elif kind == "v":
                if cur is None:
                    cur = {"slug": slug, "lines": []}
                    ours.append(cur)
                cur["lines"].append((page["n"], i, text))
            elif kind == "e":
                # Numbered qit'as: «1. Кардаме…» carries the poem's first misra.
                cur = {"slug": slug, "lines": [(page["n"], i, re.sub(r"^\d+\.\s*", "", text))]}
                ours.append(cur)
            elif kind in "shn":
                cur = None

for p in ours:
    p["sk"] = [skel_taj(t) for _, _, t in p["lines"]]
    # A poem can open with a title line (Татаббӯъи шайх Саъдӣ), so its first misras may start at line 2.
    p["heads"] = ["".join(p["sk"][s:s + 2]) for s in (0, 1) if len(p["sk"]) > s + 1]

ganjoor = json.load(open(ganjoor_path, encoding="utf-8"))
lines_out = collections.defaultdict(dict)
pairs = collections.defaultdict(collections.Counter)
matched, used = 0, set()
for g in ganjoor:
    misras = [v["t"] for v in sorted(g["verses"], key=lambda v: v["o"]) if v["pos"] in (0, 1, 2, 3)]
    if len(misras) < 2:
        continue
    gsk = [skel_per(m) for m in misras]
    head = "".join(gsk[:2])
    best, score = None, 0.0
    for k, p in enumerate(ours):
        if k in used:
            continue
        for h in p["heads"]:
            if abs(len(h) - len(head)) > 8:
                continue
            r = difflib.SequenceMatcher(None, head, h, autojunk=False).ratio()
            if r > score:
                best, score = k, r
    if best is None or score < 0.72:
        continue
    used.add(best)
    p = ours[best]
    # Misra by misra, allowing a misra on one side that the other lacks.
    n, m = len(p["sk"]), len(gsk)
    sim = lambda a, b: difflib.SequenceMatcher(None, p["sk"][a], gsk[b], autojunk=False).ratio()
    cost = [[0.0] * (m + 1) for _ in range(n + 1)]
    back = [[None] * (m + 1) for _ in range(n + 1)]
    for a in range(n + 1):
        for b in range(m + 1):
            if a == 0 and b == 0:
                continue
            opts = []
            if a and b:
                opts.append((cost[a - 1][b - 1] + sim(a - 1, b - 1), "d"))
            if a:
                opts.append((cost[a - 1][b] - 0.2, "u"))
            if b:
                opts.append((cost[a][b - 1] - 0.2, "l"))
            cost[a][b], back[a][b] = max(opts)
    a, b, got = n, m, 0
    while a or b:
        step = back[a][b]
        if step == "d":
            page, idx, taj = p["lines"][a - 1]
            per = misras[b - 1]
            if sim(a - 1, b - 1) >= 0.6:
                lines_out[p["slug"]][f"{page}:{idx}"] = per
                got += 1
                tw, pw = taj_words(taj), per_words(per)
                if len(tw) == len(pw):
                    for x, y in zip(tw, pw):
                        if skel_taj(x) == skel_per(y):
                            pairs[x][y.replace("‌", "")] += 1
            a, b = a - 1, b - 1
        elif step == "u":
            a -= 1
        else:
            b -= 1
    matched += 1

words = {t: c.most_common(1)[0][0] for t, c in pairs.items()}
os.makedirs(out_dir, exist_ok=True)
json.dump(lines_out, open(os.path.join(out_dir, "persian-lines.json"), "w", encoding="utf-8"), ensure_ascii=False)
json.dump(words, open(os.path.join(out_dir, "persian-words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
total = sum(len(p["lines"]) for p in ours)
print(f"ganjoor poems {len(ganjoor)}, matched {matched}; our poems {len(ours)}, misras {total}, in Persian script {sum(len(v) for v in lines_out.values())}; word spellings {len(words)}")
