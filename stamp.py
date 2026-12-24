#!/usr/bin/env python3
"""
Sets the version number on every file. Run it after changing anything:

    python3 stamp.py v5

The app and its offline copy only accept a set of files that all carry the same
version, so a half-finished upload can never replace a working copy.
"""
import re, sys, pathlib

if len(sys.argv) != 2 or not re.fullmatch(r"v\d+", sys.argv[1]):
    sys.exit("Usage: python3 stamp.py v5")
v = sys.argv[1]
root = pathlib.Path(__file__).resolve().parent
JS = re.compile(r"\n*\(window\.FIT_FILES = [^\n]*end fit v\d+ \*/\s*$")
CSS = re.compile(r"\n*:root\{ --build:[^\n]*end fit v\d+ \*/\s*$")

for f in sorted((root / "js").glob("*.js")):
    t = JS.sub("", f.read_text(encoding="utf-8")).rstrip()
    f.write_text(t + f"\n\n(window.FIT_FILES = window.FIT_FILES || {{}})['{f.stem}'] = '{v}'; /* end fit {v} */\n", encoding="utf-8")
f = root / "css" / "style.css"
f.write_text(CSS.sub("", f.read_text(encoding="utf-8")).rstrip() + f'\n\n:root{{ --build: "{v}"; }} /* end fit {v} */\n', encoding="utf-8")
f = root / "index.html"
t = re.sub(r"\n*<!-- end fit v\d+ -->\s*$", "", f.read_text(encoding="utf-8")).rstrip()
t = re.sub(r'\?v=\d+"', f'?v={v[1:]}"', t)
t = re.sub(r'FIT_BUILD = "v\d+"', f'FIT_BUILD = "{v}"', t)
f.write_text(t + f"\n<!-- end fit {v} -->\n", encoding="utf-8")
f = root / "sw.js"
f.write_text(re.sub(r"const BUILD = 'v\d+'", f"const BUILD = '{v}'", f.read_text(encoding="utf-8")), encoding="utf-8")
print("Stamped", v)
