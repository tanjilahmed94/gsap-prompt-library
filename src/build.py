#!/usr/bin/env python3
"""
Inline catalog.json + previews.js into src/template.html and write index.html
at the repo root as a single self-contained page.

Usage:
    python3 src/build.py
"""
import json, pathlib

src = pathlib.Path(__file__).parent
root = src.parent

catalog = json.loads((root / 'catalog.json').read_text())
template = (src / 'template.html').read_text()
previews = (src / 'previews.js').read_text()

# escape < so no prompt or script body can terminate its own block early
payload = json.dumps(catalog, separators=(',', ':')).replace('<', '\\u003c')

out = template.replace('/*__CATALOG__*/', payload).replace('/*__PREVIEWS__*/', previews)
assert '__CATALOG__' not in out and '__PREVIEWS__' not in out, 'a placeholder was not replaced'

(root / 'index.html').write_text(out)
print(f'index.html  {len(out)//1024} KB  ·  {len(catalog)} parts  ·  '
      f'{previews.count(chr(10) + "  reg(" + chr(39))} previews registered')
