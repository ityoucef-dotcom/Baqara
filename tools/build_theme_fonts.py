#!/usr/bin/env python3
"""Rebuild src/themefonts.css (Tajawal, embedded as base64 so the app works offline).
Usage: npm pack @fontsource/tajawal && tar xzf fontsource-tajawal-*.tgz && python3 tools/build_theme_fonts.py package/files"""
import base64, os, sys
F = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ar = "U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC"
la = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"
out = ["/* خط Tajawal للواجهة (SIL Open Font License، من @fontsource/tajawal 5.3.1) — مضمّن ليعمل بلا إنترنت. يُبنى بـ tools/build_theme_fonts.py */"]
for w in (400, 500, 700, 800):
    for sub, rng in (("arabic", ar), ("latin", la)):
        b = base64.b64encode(open(f"{F}/tajawal-{sub}-{w}-normal.woff2", "rb").read()).decode()
        out.append(f"@font-face{{font-family:'Tajawal';font-style:normal;font-weight:{w};font-display:swap;ascent-override:75%;descent-override:25%;line-gap-override:0%;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{rng}}}")
open(os.path.join(root, "src", "themefonts.css"), "w").write("\n".join(out) + "\n")
