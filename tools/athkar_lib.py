"""Shared helpers for the adhkar builders: cut hadith text verbatim from data/hadith and refuse weak hadiths."""
import json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIA = re.compile(r'[\u064B-\u0652\u0670\u0640\u06E1]')
NM = {'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ة':'ه','ؤ':'و','ئ':'ي'}
BK = {'bukhari':'البخاري','muslim':'مسلم','abudawud':'أبو داود','tirmidhi':'الترمذي','nasai':'النسائي','ibnmajah':'ابن ماجه','malik':'مالك'}
_B = {}
def book(b):
    if b not in _B:
        d = json.load(open(f'{ROOT}/data/hadith/{b}.json', encoding='utf-8')); _B[b] = {}
        for h in d['h']: _B[b].setdefault(str(h[0]).split('.')[0], []).append(h)
    return _B[b]
def skel(s):
    o, ix = [], []
    for i, c in enumerate(s):
        if DIA.match(c) or c in '"«»،.؛:!؟,-': continue
        c = ' ' if c.isspace() else NM.get(c, c)
        if c == ' ' and (not o or o[-1] == ' '): continue
        o.append(c); ix.append(i)
    return ''.join(o), ix
def ns(q): return re.sub(r'\s+', ' ', skel(q)[0]).strip()
def span(txt, start, end):
    sk, ix = skel(txt); sk2 = sk
    a = sk2.find(ns(start))
    if a < 0: return None
    e = sk2.find(ns(end), a + len(ns(start)) - len(ns(end)) if start == end else a)
    if e < 0: return None
    e2 = e + len(ns(end)) - 1; o1, o2 = ix[a], ix[e2] + 1
    while o2 < len(txt) and DIA.match(txt[o2]): o2 += 1
    out = txt[o1:o2].replace('صلى الله عليه وسلم', 'ﷺ').replace(' ـ ', ' ')
    return re.sub(r'\s+([،.])', r'\1', re.sub(r'\s*"\s*', ' ', out)).strip(' .،')
def grade(b, h):
    if b in ('bukhari', 'muslim'): return ''
    g = ' '.join(h[3:]) if len(h) > 3 else ''
    if not g: return ''
    if 'ضعيف' in g or 'موضوع' in g or 'منكر' in g: errs.append(f'weak hadith {b} {h[0]}: {g}'); return ''
    return 'وصححه الألباني' if 'صحيح' in g else 'وحسّنه الألباني' if 'حسن' in g else ''
errs = []
def item(x):
    if 'g' in x: return {'g': x['g']}
    o = {'n': x['n'], 'c': x.get('c', 1)}
    if 'q' in x:
        o['q'] = x['q']; o['pre'] = x.get('pre', ''); o['s'] = x.get('s', ''); return o
    if 't' in x and 'h' not in x:
        o['t'] = x['t']; o['s'] = x.get('s', ''); return o
    b, n, st, en = x['h']; hs = book(b).get(str(n))
    if not hs: errs.append(f'{x["n"]}: no {b} {n}'); return None
    for h in hs:
        sp = span(h[2], st, en)
        if sp: break
    if not sp: errs.append(f'{x["n"]}: phrase not in {b} {n}'); return None
    src = f'رواه {BK[b]} ({n})'; g = grade(b, h)
    if g: src += ' ' + g
    if x.get('tf'):   # the hadith describes the dhikr (e.g. "يسبّح مائة تسبيحة") without quoting it
        o['t'] = x['tf']; o['s'] = f'{x.get("p","")}: «{sp}». {src}'
    elif x.get('t1'):
        t1 = x['t1']
        t = span(h[2], *t1) if isinstance(t1, tuple) else (t1 if ns(t1) in skel(h[2])[0] else None)
        if not t: errs.append(f'{x["n"]}: t1 not in {b} {n}'); return None
        o['t'] = t; o['s'] = f'{x.get("p","")}: «{sp}». {src}'
    else:
        o['t'] = sp; o['s'] = f'{x["p"]}. {src}' if x.get('p') else src
    return o
