#!/usr/bin/env python3
"""Build fahm/NNN.json: what the "understand before you memorise" step and the mind map read.

Per surah:
  th  [[from, to, title], ...]      verse groups for the mind map (tools/fahm_themes.py)
  g   [ayah] -> [[words, meaning]]  الميسر في غريب القرآن (meanings of the words)
  t   [ayah] -> [[[piece, what], ...], ...]   تحليل كلمات القرآن: every word, split into its letters/particles
  i   [ayah] -> [[words, i'rab]]    الإعراب الميسر
  s   [[from, to, text], ...]       تفسير السعدي (one passage may cover several verses)

Sources: github.com/spa5k/tafsir_api (texts as published on Quran.com / QUL), downloaded once into
a cache folder (default /tmp/fahm-cache). The texts are copied as they are: only split into pieces.
Usage: python3 tools/build_fahm.py [cache_dir]
"""
import json, os, re, sys, lzma, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fahm-cache'
BASE = 'https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir'
THEMES_URL = 'https://raw.githubusercontent.com/TheAbubakrAbu/Al-Islam-iOS/main/Resources/Data/Quran/AyahThemes.json.xz'
EDS = {'g': 'al-muyassar-fi-al-gharib', 't': 'tahlil-kalimat-al-qur-an', 'i': 'al-i-rab-al-muyassar', 's': 'ar-tafsir-as-saadi'}
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from fahm_themes import T as TITLES

def get(url, path):
    if not os.path.exists(path) or os.path.getsize(path) == 0:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with urllib.request.urlopen(url, timeout=60) as r: data = r.read()
        open(path, 'wb').write(data)
    return open(path, 'rb').read()

qall = open(os.path.join(ROOT, 'data', [f for f in os.listdir(os.path.join(ROOT, 'data')) if f.startswith('quran-')][0]), encoding='utf-8').read()
Q = json.loads(qall[qall.index('{'):qall.rindex('}') + 1])['surahs']
themes = json.loads(lzma.decompress(get(THEMES_URL, os.path.join(CACHE, 'AyahThemes.json.xz'))))['themes']

PAIR = re.compile(r'﴿([^﴾]*)﴾\s*:?\s*([^﴿]*)')
DIAC = re.compile(r'[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]')

def pairs(text):
    """'﴿words﴾: meaning' blocks separated by blank lines -> [[words, meaning]]"""
    out = []
    for block in re.split(r'\n\s*\n', text.strip()):
        block = block.strip()
        if not block: continue
        m = re.match(r'﴿([^﴾]*)﴾\s*:\s*(.*)', block, flags=re.S)
        if m: out.append([m.group(1).strip(), re.sub(r'\s+', ' ', m.group(2)).strip()])
        elif out: out[-1][1] += ' ' + re.sub(r'\s+', ' ', block)
        else: out.append(['', re.sub(r'\s+', ' ', block)])
    return out

def tahlil(text):
    """'• ﴿ذَٰ﴾ اسم اشارة، ﴿لِ﴾ لام البعد' per word -> [[piece, what], ...] per word"""
    words = []
    for block in re.split(r'\n\s*\n', text.strip()):
        block = block.strip().lstrip('•').strip()
        if not block: continue
        parts = []
        for m in PAIR.finditer(block):
            tok, what = m.group(1).strip(), m.group(2).strip().rstrip('،.').strip()
            if not what and DIAC.sub('', tok) in ('ال', 'ٱل', 'ل'): what = 'أداة التعريف'
            parts.append([tok, what])
        if parts: words.append(parts)
    return words

def main():
    os.makedirs(os.path.join(ROOT, 'fahm'), exist_ok=True)
    total = 0
    for s in range(1, 115):
        n = len(Q[str(s)]['verses'])
        raw = {k: json.loads(get(f'{BASE}/{ed}/{s}.json', os.path.join(CACHE, ed, f'{s}.json'))) for k, ed in EDS.items()}
        out = {'th': [], 'g': [None] * n, 't': [None] * n, 'i': [None] * n, 's': []}
        # mind-map groups: source ranges, Arabic titles; a verse left out of every group joins the one before it
        groups = themes[str(s)]; titles = TITLES[s]
        assert len(groups) == len(titles), s
        prev = 0
        for (a, b, *_), title in zip(groups, titles):
            if a != prev + 1 and out['th']: out['th'][-1][1] = a - 1
            out['th'].append([a, b, title]); prev = b
        out['th'][-1][1] = n
        assert out['th'][0][0] == 1 and all(out['th'][k][1] + 1 == out['th'][k + 1][0] for k in range(len(out['th']) - 1)), s
        for x in raw['g']: out['g'][x['ayah'] - 1] = pairs(x['text']) or None
        for x in raw['i']: out['i'][x['ayah'] - 1] = pairs(x['text']) or None
        for x in raw['t']: out['t'][x['ayah'] - 1] = tahlil(x['text']) or None
        assert all(v is not None for v in out['t']), ('tahlil missing', s)
        # Saadi: the same passage is repeated for every verse it explains -> one entry per passage
        for x in sorted(raw['s'], key=lambda x: x['ayah']):
            t = x['text'].strip()
            if not t: continue
            if out['s'] and out['s'][-1][2] == t and out['s'][-1][1] == x['ayah'] - 1: out['s'][-1][1] = x['ayah']
            else: out['s'].append([x['ayah'], x['ayah'], t])
        data = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
        open(os.path.join(ROOT, 'fahm', f'{s:03d}.json'), 'w', encoding='utf-8').write(data)
        total += len(data.encode())
    print('fahm/ written, %.1f MB' % (total / 1e6))

main()
