# Turns the 20-volume «Мукаммал асарлар тўплами» (Fan, 1987–2003) into book files for the reader.
# Keeps Navoiy's own text and drops what the modern edition added: the editors' prefaces, foot- and
# end-notes, indexes, credits, and the Uzbek prose translations printed after each Persian poem.
#   swift scripts/navoiy-asarlar/dump.swift "<volume>.pdf" vNN.txt      (one text dump per volume)
#   python3 -I scripts/navoiy-asarlar/extract.py <dump dir> public/navoiy src/content/corpus/navoiy-asarlar.json
# The page text goes to public/navoiy/<slug>.json (the reader fetches one book at a time); titles,
# contents and poem numbers go to the index the server pages read.
import json, os, re, sys

dump_dir, out_dir, index_path = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out_dir, exist_ok=True)

# Volume → slug, title, the heading where Navoiy's text starts (and its page).
VOLUMES = {
    1: ("badoyi-ul-bidoya", "Badoyiʼ ul-bidoya", "Ilk devon", 6, "БАДОЙИЪ УЛ-БИДОЯ"),
    2: ("navodir-un-nihoya", "Navodir un-nihoya", "Ilk devon", 4, "НАВОДИР УН-НИҲОЯ"),
    3: ("garoyib-us-sigar", "Gʻaroyib us-sigʻar", "Xazoyin ul-maoniy · I", 4, "ҒАРОЙИБ УС-СИҒАР"),
    4: ("navodir-ush-shabob", "Navodir ush-shabob", "Xazoyin ul-maoniy · II", 2, "НАВОДИР УШ-ШАБОБ"),
    5: ("badoe-ul-vasat", "Badoeʼ ul-vasat", "Xazoyin ul-maoniy · III", 2, "БАДОЕЪ УЛ-ВАСАТ"),
    6: ("favoyid-ul-kibar", "Favoyid ul-kibar", "Xazoyin ul-maoniy · IV", 2, "ФАВОЙИД УЛ-КИБАР"),
    7: ("hayrat-ul-abror", "Hayrat ul-abror", "Xamsa · I", 5, "ҲАЙРАТУЛ-АБРОР"),
    8: ("farhod-va-shirin", "Farhod va Shirin", "Xamsa · II", 2, "ФАРҲОД ВА ШИРИН"),
    9: ("layli-va-majnun", "Layli va Majnun", "Xamsa · III", 2, "ЛАЙЛИ ВА МАЖНУН"),
    10: ("sabai-sayyor", "Sabʼai sayyor", "Xamsa · IV", 2, "САБЪАИ САЙЁР"),
    11: ("saddi-iskandariy", "Saddi Iskandariy", "Xamsa · V", 2, "САДДИ ИСКАНДАРИЙ"),
    12: ("lison-ut-tayr", "Lison ut-tayr", "Doston", 2, "ЛИСОНУТ-ТАЙР"),
    13: ("majolis-un-nafois", "Majolis un-nafois", "Tazkira", 2, "МАЖОЛИС УН-НАФОИС"),
    14: ("mahbub-ul-qulub", "Mahbub ul-qulub", "Mahbub ul-qulub · Munshaot · Vaqfiya", 2, "МАҲБУБ УЛ-ҚУЛУБ"),
    15: ("xamsat-ul-mutahayyirin", "Xamsat ul-mutahayyirin", "Xamsat ul-mutahayyirin · Holotlar · Nazm ul-javohir", 2, "ХАМСАТ УЛ-МУТАҲАЙЙИРИН"),
    16: ("muhokamat-ul-lugatayn", "Muhokamat ul-lugʻatayn", "Muhokamat ul-lugʻatayn · Mezon ul-avzon · tarixiy va diniy risolalar", 3, "МУҲОКАМАТ УЛ-ЛУҒАТАЙН"),
    17: ("nasoyim-ul-muhabbat", "Nasoyim ul-muhabbat", "Tazkira", 6, "НАСОЙИМ УЛ-МУҲАББАТ"),
    18: ("devoni-foniy-1", "Devoni Foniy · I", "Forsiy devon", 4, "ҒАЗАЛҲО"),
    19: ("devoni-foniy-2", "Devoni Foniy · II", "Forsiy devon", 2, "ҒАЗАЛҲО"),
    20: ("devoni-foniy-3", "Devoni Foniy · III", "Forsiy devon · Ilovalar", 5, "ДЕВОНИ ФОНИЙ"),
}
PERSIAN = {18, 19, 20}
# Volume 20 ends with appendices of Navoiy's Turkic texts: no translations to drop there.
PERSIAN_UNTIL = {20: 369}
# Pages that are the editors' collation of variant readings (sigla НН, ФК, ББ…), not a text to read.
SKIP_PAGES = {20: range(375, 439)}
SIGLA = re.compile(r"(НН|ФК|ББ|БВ|ИД|ФҚ)(?![А-ЯЁЎҚҒҲ])|\d+/\d+|нусхасида|Фарқ йўқ")

END = re.compile(r"^(ШАРҲ ВА ИЗОҲЛАР|ИЗОҲ ВА ТАРЖИМАЛАР|ИЗОҲЛАР|КЎРСАТКИЧЛАР)$|КЎРСАТКИЧИ$")
UPPER = "А-ЯЁЎҚҒҲӢӮҶ"
LETTER = r"[^\W\d_]"
# Credits for the modern text preparers, printed under work titles.
CREDIT = re.compile(r"ҒАНИЕВА|ЭРГАШЕВ|ШАМСИМУҲАМЕДОВ|ХАЛИЛОВ|^[A-ZА-ЯЁЎҚҒҲC]\.\s?[А-ЯЁЎҚҒҲ]{3,}")
# Editorial cross-references in the appendices: «1) ББ№42(7); 2) НН№25(7)».
SOURCE_REF = re.compile(r"№|^\(?\d\)\s*(ББ|НН|ФК|БВ)|^\d+/\d+:")
# The editors' Uzbek renderings of Arabic quotations, in square brackets.
# Some open with «[» and close with «)» by mistake.
EDITOR_BRACKETS = re.compile(r"\s*\[[^\]\)\[]{8,400}[\]\)]")
CREDIT_LINE = re.compile(r"тайёрловчи(лар)?:?$|^[А-ЯЁЎҚҒҲ]\.\s?[А-ЯЁЎҚҒҲ][а-яёўқғҳ]+(,\s*[А-ЯЁЎҚҒҲ]\.\s?[А-ЯЁЎҚҒҲ][а-яёўқғҳ]+)*\.?$")
UZ_WORDS = re.compile(r"нинг\b|\bбилан\b|\bучун\b|\bэди\b|\bэмас\b|\bдеб\b|\bбўл|\bқил|\bбу\b|\bҳам\b|лар\b|ган\b|\bни\b|дан\b")
FA_WORDS = re.compile(r"\bаст\b|\bки\b|\bба\b|\bаз\b|\bдар\b|ро\b|\bчу\b|\bбо\b|\bман\b|\bту\b|\bзи\b|\bҳаст\b|\bнест\b")

# Names set in spaced capitals come out of the text layer one letter at a time, word breaks lost:
# «М и р М а х д у м», «X а з о й и н у л-м а о н и й» (with a Latin X). Joined back, a capital
# after a small letter starts a new word: «Мир Махдум», «Хазойинул-маоний».
LOOKALIKE = str.maketrans("XAaBCcEeHKMOoPpTxy", "ХАаВСсЕеНКМОоРрТху")
SPACED = re.compile(r"(?<![^\s«(„“\"])((?:[A-Za-zЁА-яЎўҚқҒғҲҳ][ъь]?(?:-[A-Za-zЁА-яЎўҚқҒғҲҳ])?\s){2,}[A-Za-zЁА-яЎўҚқҒғҲҳ][ъь]?(?:-[^\s]+)?)(?=[\s\d,.:;»!?)—–-]|$)")

def unspace(line):
    def join(m):
        letters = m.group(1).translate(LOOKALIKE).split()
        out = letters[0]
        for x in letters[1:]:
            out += (" " if x[0].isupper() and out[-1].islower() else "") + x
        return out
    return SPACED.sub(join, line)

def pages_of(path):
    pages, cur, n = [], [], None
    for raw in open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        m = re.match(r"@@PAGE (\d+)$", line)
        if m:
            if n is not None:
                pages.append((n, cur))
            n, cur = int(m.group(1)), []
        else:
            cur.append(unspace(line.strip()))
    if n is not None:
        pages.append((n, cur))
    return pages

def is_heading(s):
    letters = re.sub(rf"[^{UPPER}а-яёўқғҳӣӯҷ]", "", s)
    return len(letters) >= 3 and letters == letters.upper() and len(s) < 90 and not re.match(r"^[IVXLC]+\.?$", s)

def strip_footnotes(lines):
    """Drop note markers glued to words and the footnote block at the foot of the page."""
    markers = set()
    for s in lines:
        markers.update(int(d) for d in re.findall(rf"(?<={LETTER}|[»”\"\]])(\d{{1,4}})(?=[\s,.;:!?»”\")—–-]|$|{LETTER})", s))
    out = []
    for i, s in enumerate(lines):
        m = re.match(r"^(\d{1,4})\s+\S", s)
        if m and int(m.group(1)) in markers and i > 0:
            break  # the rest of the page is the footnote block
        s = re.sub(rf"(?<={LETTER}|[»”\"\]])\d{{1,4}}(?=[\s,.;:!?»”\")—–-]|$|{LETTER})", "", s)
        # A note marker can also follow the line's final comma: «айёмида,3».
        s = re.sub(r"(?<=[,.;:!?])\d{1,3}[а-я]?$", "", s)
        s = re.sub(r"(?<=[\w»”])\*+(?=\s|$)", "", s)
        out.append(s)
    return out

def tajik_or_uzbek(s):
    """For the Persian volumes: 'fa' for Persian (Tajik letters), 'uz' for the Uzbek translation."""
    if re.search(r"[ўЎ]", s):
        return "uz"
    if re.search(r"[ӣӯҷӢӮҶ]", s):
        return "fa"
    uz, fa = len(UZ_WORDS.findall(s.lower())), len(FA_WORDS.findall(s.lower()))
    return "uz" if uz > fa else "fa" if fa > uz else None

# The editors' translations of Arabic quotations: «25 а.: Оллоҳ уларнинг…» lines and «(а.: …)» asides,
# and their glosses signed with initials: «(риёкорлар – С. Ғ.)».
EDITOR_LINE = re.compile(r"^\d{1,4}\s+[аф]\.:\s")
EDITOR_ASIDE = re.compile(r"\s*\((?:[аф]\.:[^()]*|[^()]*[–—-]\s*[А-ЯЎҚҒҲ]\.\s?[А-ЯЎҚҒҲ]\.)\)")

def blocks_of(lines, persian, state):
    """Joins wrapped prose lines; returns [type, text] with type h(eading), n(umber), v(erse), p(rose)
    and s(eparator) between unnumbered poems. state carries the last line's language across pages."""
    out = []
    for s in lines:
        if not s:
            continue
        if CREDIT.search(s) and is_heading(s):
            continue
        if EDITOR_LINE.match(s):
            continue
        s = EDITOR_ASIDE.sub("", s)
        if SOURCE_REF.search(s) or CREDIT_LINE.search(s) or (SIGLA.search(s) and not is_heading(s)):
            continue
        # The PDF's text layer has the digit 3 for the letter З at some word starts: «3и» → «Зи».
        s = re.sub(r"(?<![\w])3(?=[а-яёӣӯҷ])", "З", s)
        if re.fullmatch(r"\*\s*\*\s*\*", s):
            if out and out[-1][0] not in "hs":
                out.append(["s", ""])
            continue
        if persian:
            lang = tajik_or_uzbek(s) or state["lang"]
            # Headings and poem numbers belong to the Persian text; everything Uzbek is the translation.
            if is_heading(s) or re.fullmatch(r"\d{1,4}", s):
                lang = "fa"
            # The Persian text resuming after a translation is the next poem.
            if lang == "fa" and state["lang"] == "uz" and not is_heading(s) and not re.fullmatch(r"\d{1,4}", s) and (not out or out[-1][0] not in "hsn"):
                out.append(["s", ""])
            state["lang"] = lang
            if lang == "uz":
                continue
        if re.fullmatch(r"\d{1,4}", s):
            out.append(["n", s]); continue
        if re.match(rf"^\d{{1,3}}\.\s+[{UPPER}]", s) and len(s) < 80 and not re.search(r"[,;]$", s):
            out.append(["e", s]); continue
        # Chapter numerals, sometimes typed with Cyrillic Х/І/С or in brackets: «ХХII», «[III]».
        roman = re.fullmatch(r"\[?([IVXLCХІС]+)\]?", s)
        if roman:
            out.append(["c", roman.group(1).translate(str.maketrans("ХІС", "XIC"))]); continue
        # Punctuation the PDF split onto its own line belongs to the line before.
        if re.fullmatch(r"[.,;:!?…]+", s):
            if out and out[-1][0] in "vpt":
                out[-1][1] += s
            continue
        if is_heading(s):
            out.append(["h", s]); continue
        prev = out[-1] if out else None
        # Each misra starts with a capital, so a lowercase start continues the line before.
        if prev and prev[0] in "vp" and len(prev[1]) >= 30 and not re.search(r"[.!?:;»”\"]$", prev[1]) and re.match(r"[a-zа-яёўқғҳӣӯҷ«(„“]", s):
            joined = prev[1][:-1] + s if prev[1].endswith("-") and re.match(r"[а-яёўқғҳ]", s) else prev[1] + " " + s
            out[-1] = ["p", joined]
            continue
        out.append(["v", s])
    # Long lines are prose paragraphs even when they never wrapped; the paragraph after a chapter
    # numeral is that chapter's title.
    out = [["p", t] if k == "v" and len(t) > 75 else [k, t] for k, t in out]
    out = [[k, EDITOR_BRACKETS.sub("", t)] if k in "vpt" else [k, t] for k, t in out]
    for i in range(1, len(out)):
        if out[i - 1][0] == "c" and out[i][0] in "pv":
            out[i][0] = "t"
    return out

def notes_start_v09(pages):
    """Volume 9 has no heading over its notes: they open page 331 with a lone «I»."""
    for n, lines in pages:
        if n >= 300 and lines and lines[0] == "I" and len(lines) > 1 and "Лайли ва Мажнун" in lines[1]:
            return n, 0
    return None

index = []
for vol, (slug, title, subtitle, start_page, start_head) in VOLUMES.items():
    pages = pages_of(os.path.join(dump_dir, f"v{vol:02d}.txt"))
    started, ended, kept, state = False, False, [], {"lang": "fa"}
    stop = notes_start_v09(pages) if vol == 9 else None
    for n, lines in pages:
        if ended:
            break
        body = []
        for i, s in enumerate(lines):
            if not started:
                if n >= start_page and s.replace(" ", "") == start_head.replace(" ", ""):
                    started = True
                else:
                    continue
            if (stop and (n, i) >= stop) or (started and END.search(s) and body is not None and (kept or body)):
                ended = True
                break
            body.append(s)
        if started and body and n not in SKIP_PAGES.get(vol, ()):
            body = strip_footnotes(body)
            blocks = blocks_of(body, vol in PERSIAN and n <= PERSIAN_UNTIL.get(vol, 10**6), state)
            if blocks:
                kept.append({"n": n, "b": blocks})
    toc, poems = [], []
    for page in kept:
        for k, t in page["b"]:
            if k == "h" and "БИСМИЛЛОҲ" not in t.replace(" ", "") and (not toc or toc[-1]["t"] != t):
                toc.append({"p": page["n"], "t": t})
            elif k == "c":
                toc.append({"p": page["n"], "t": t, "c": 1})
            elif k == "t" and toc and toc[-1].get("c") and toc[-1]["p"] == page["n"] and "x" not in toc[-1]:
                toc[-1]["x"] = t
            elif k == "n":
                poems.append({"p": page["n"], "k": int(t)})
            elif k == "e":
                toc.append({"p": page["n"], "t": t, "e": 1})
    book = {"v": vol, "slug": slug, "pages": kept}
    with open(os.path.join(out_dir, f"{slug}.json"), "w", encoding="utf-8") as fh:
        json.dump(book, fh, ensure_ascii=False, separators=(",", ":"))
    chars = sum(len(t) for p in kept for _, t in p["b"])
    index.append({"v": vol, "slug": slug, "title": title, "subtitle": subtitle, "lang": "fa" if vol in PERSIAN else "uz",
                  "pages": [p["n"] for p in kept], "chars": chars, "toc": toc, "poems": poems})
    print(f"v{vol:02d} {slug:24s} pages {len(kept):4d} ({kept[0]['n']}–{kept[-1]['n']}) toc {len(toc):4d} poems {len(poems):4d} chars {chars}")

with open(index_path, "w", encoding="utf-8") as fh:
    json.dump(index, fh, ensure_ascii=False, separators=(",", ":"))
