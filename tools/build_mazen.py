#!/usr/bin/env python3
"""Save du'a recordings (Mazen voice, made with vidIQ voiceover) as audio/mazen/<hash>.mp3
and list them in src/mazen.js.
Usage: python3 tools/build_mazen.py lines.json [audio.json]
  lines.json: ["text", ...] in the order the lines were sent to vidIQ (scriptLines)
  audio.json: [{"audioUrl": ...}, ...] the job result's lines, same order (omit to only refresh the list)
The hash matches mzHash() in src/mazen.js: FNV-1a 32-bit over UTF-16 code units of the trimmed text."""
import sys, os, re, json, urllib.request
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, 'audio', 'mazen'); os.makedirs(out, exist_ok=True)

def mz_hash(t):
    s = re.sub(r'<[^>]+>', '', t).strip()
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xffffffff
    return '%08x' % h

if len(sys.argv) > 2:
    lines = json.load(open(sys.argv[1], encoding='utf-8'))
    audio = json.load(open(sys.argv[2], encoding='utf-8'))
    assert len(lines) == len(audio), (len(lines), len(audio))
    for t, a in zip(lines, audio):
        p = os.path.join(out, mz_hash(t) + '.mp3')
        with urllib.request.urlopen(a['audioUrl']) as r: data = r.read()
        assert data[:3] == b'ID3' or data[:2] in (b'\xff\xfb', b'\xff\xf3', b'\xff\xf2'), 'not an mp3: ' + a['audioUrl']
        open(p, 'wb').write(data)
        print(os.path.basename(p), len(data), t[:40])

names = sorted(f[:-4] for f in os.listdir(out) if f.endswith('.mp3'))
js = os.path.join(root, 'src', 'mazen.js')
t = open(js, encoding='utf-8').read()
t = re.sub(r'const MAZEN_FILES = new Set\(\[.*?\]\);', 'const MAZEN_FILES = new Set([' + ','.join('"%s"' % n for n in names) + ']);', t, flags=re.S)
open(js, 'w', encoding='utf-8').write(t)
print(len(names), 'recordings listed in src/mazen.js')
