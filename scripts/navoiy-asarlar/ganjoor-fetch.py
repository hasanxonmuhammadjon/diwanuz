# Downloads Navoiy's Persian divan (as Foniy) from the Ganjoor API into one JSON file:
#   python3 -I scripts/navoiy-asarlar/ganjoor-fetch.py <out.json>
import json, sys, time, urllib.request
API = "https://api.ganjoor.net/api/ganjoor"
out = sys.argv[1]
def get(path):
    for attempt in range(4):
        try:
            with urllib.request.urlopen(f"{API}{path}", timeout=60) as r:
                return json.load(r)
        except Exception as e:
            time.sleep(2 + attempt * 3)
    raise SystemExit(f"failed {path}")
poems = []
divan = get("/cat?url=/fani/divan&poems=true")["cat"]
sections = [(divan["title"], divan["fullUrl"], divan.get("poems") or [])]
for ch in divan.get("children") or []:
    c = get(f"/cat?url={ch['fullUrl']}&poems=true")["cat"]
    sections.append((c["title"], c["fullUrl"], c.get("poems") or []))
for title, url, items in sections:
    for p in items:
        full = get(f"/poem/{p['id']}?catInfo=false&comments=false&verseDetails=true&navigation=false&relatedpoems=false&recitations=false&images=false&songs=false&catPoems=false&rhymes=false")
        verses = [{"o": v.get("vOrder"), "pos": v.get("versePosition"), "t": v.get("text")} for v in full.get("verses") or []]
        poems.append({"section": title, "url": full.get("fullUrl"), "title": full.get("title"), "verses": verses})
        time.sleep(0.25)
    print(title, len(items), flush=True)
json.dump(poems, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print("poems", len(poems))
