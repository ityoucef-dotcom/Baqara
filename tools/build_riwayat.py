#!/usr/bin/env python3
"""Build data/riwayat/*.json and fonts from the King Fahd Complex (KFGQPC) Uthmanic data, as mirrored in
github.com/thetruetruth/quran-data-kfgqpc (source: qurancomplex.gov.sa/en/techquran/dev). The verse text is kept
exactly as published (only surrounding spaces trimmed). Each file: {"r":id,"v":version,"a":[[sura,aya,page,juz,text],...]}.
Usage: python3 tools/build_riwayat.py  (then check the counts it prints against the expected totals)"""
import json, os, re, urllib.request
BASE = "https://raw.githubusercontent.com/thetruetruth/quran-data-kfgqpc/main/"
SETS = {  # id: (data file, font file, expected number of verses for that riwaya's counting)
  "warsh":  ("warsh/data/warshData_v10.json",    "warsh/font/warsh.10.woff2",   6214),
  "qaloon": ("qaloon/data/QaloonData_v10.json",  "qaloon/font/qaloon.10.woff2", 6214),
  "doori":  ("doori/data/DooriData_v09.json",    "doori/font/doori.9.woff2",    6217),
  "soosi":  ("soosi/data/SoosiData09.json",      "soosi/font/soosi.9.woff2",    6217),
  "shouba": ("shouba/data/ShoubaData08.json",    "shouba/font/shouba.8.woff2",  6236),
  "bazzi":  ("bazzi/data/BazziData_v07.json",    "bazzi/font/bazzi.7.woff2",    6220),
  "qumbul": ("qumbul/data/QumbulData_v07.json",  "qumbul/font/qumbul.7.woff2",  6220),
}
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, "data", "riwayat"); os.makedirs(out, exist_ok=True)
get = lambda p: urllib.request.urlopen(BASE + p, timeout=60).read()
for rid, (df, ff, n) in SETS.items():
    rows = json.loads(get(df).decode("utf-8-sig"))
    a = []
    for r in sorted(rows, key=lambda r: r["id"]):
        page = int(str(r["page"]).replace("–", "-").split("-")[0])
        a.append([int(r["sura_no"]), int(r["aya_no"]), page, int(r["jozz"]), r["aya_text"].strip()])
    assert len(a) == n, (rid, len(a), n)
    assert len({x[0] for x in a}) == 114 and max(x[2] for x in a) == 604
    # verses must be consecutive inside each surah
    for i in range(1, len(a)):
        p, c = a[i-1], a[i]
        assert (c[0] == p[0] and c[1] == p[1] + 1) or (c[0] == p[0] + 1 and c[1] == 1), (rid, p[:2], c[:2])
    # the basmala printed above each surah, taken from this riwaya's own text of An-Naml 27:30
    v = next(x[4] for x in a if x[0] == 27 and x[1] == 30)
    i = max(v.find("بِسۡمِ"), v.find("بِسْمِ")); assert i >= 0, rid
    b = re.sub(r"\s*[٠-٩]+\s*$", "", v[i:])
    json.dump({"r": rid, "v": df.rsplit("/", 1)[1], "src": "KFGQPC", "b": b, "a": a}, open(os.path.join(out, rid + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    open(os.path.join(out, rid + ".woff2"), "wb").write(get(ff))
    print(rid, len(a), "verses OK")
