#!/usr/bin/env python3
"""Write the Content-Security-Policy <meta> into a built page. Only the page's own inline scripts
(allowed by their SHA-256 hash) and files from this site may run, so text injected into the page
cannot execute. Run after every change to the page (tools/inject.py calls it).
Usage: python3 tools/csp.py index.html"""
import sys, re, hashlib, base64
page = sys.argv[1]
t = open(page, encoding='utf-8').read()
t = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?', '', t)
def h(s): return "'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'"
bodies = re.findall(r'<script>(.*?)</script>', t, flags=re.S)
hashes = [h(b) for b in bodies]
# the Android/iPhone build rewrites this one line (app/scripts/make-www.mjs), so allow that form too
for b in bodies:
    if 'window.OFFLINE=true' in b and 'NATIVE_APP' not in b:
        hashes.append(h(b.replace('window.OFFLINE=true', 'window.OFFLINE=true;window.NATIVE_APP=true', 1)))
policy = "; ".join([
    "default-src 'self'",
    "script-src 'self' " + " ".join(dict.fromkeys(hashes)),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://i.ytimg.com",
    "media-src 'self' data: blob: https://raw.githubusercontent.com https://everyayah.com",
    "connect-src 'self' https://raw.githubusercontent.com https://ityoucef-dotcom.github.io",
    "frame-src https://www.youtube-nocookie.com",
    "font-src 'self' data:",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
])
meta = f'<meta http-equiv="Content-Security-Policy" content="{policy}">\n'
m = re.search(r'<meta charset[^>]*>\n?', t)
i = m.end() if m else t.index('<head>') + len('<head>')
t = t[:i] + meta + t[i:]
open(page, 'w', encoding='utf-8').write(t)
print('csp', len(hashes), 'script hashes')
