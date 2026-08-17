#!/usr/bin/env python3
"""
Parse a Notion export of the GSAP Prompt Library into catalog.json.

Usage:
    python3 src/extract.py "/path/to/GSAP Prompt Library HTML"

The export folder is expected to contain:
    GSAP Prompt Library <hash>.csv     the database view (metadata columns)
    GSAP Prompt Library/               one HTML page per effect (holds the prompt)

Metadata comes from the CSV; the prompt body is scraped from each page and
matched to its row by normalised page name. Writes catalog.json at the repo root.
"""
import csv, html, json, os, pathlib, re, sys, unicodedata


def norm(s: str) -> str:
    """Filename/title key that survives punctuation and unicode differences."""
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s).lower())


def prompt_from_page(path: pathlib.Path) -> str:
    raw = path.read_text(encoding='utf-8')
    raw = re.sub(r'<(style|script)\b.*?</\1>', '', raw, flags=re.S)
    # keep block structure as newlines before stripping tags
    raw = re.sub(r'</(p|div|li|h[1-6]|tr|pre|blockquote)>', '\n', raw, flags=re.I)
    raw = re.sub(r'<br\s*/?>', '\n', raw, flags=re.I)
    raw = re.sub(r'<li[^>]*>', '- ', raw, flags=re.I)
    text = html.unescape(re.sub(r'<[^>]+>', '', raw))
    text = '\n'.join(line.rstrip() for line in text.split('\n'))
    text = re.sub(r'\n{3,}', '\n\n', text)

    if 'Prompt' not in text:
        return ''
    body = text.split('Prompt', 1)[1].split('\n')
    while body and not body[0].strip():
        body.pop(0)
    # Notion exports the first line as a list item; the dash is not part of the prompt
    return re.sub(r'^-\s+', '', '\n'.join(body).strip())


def main(export_dir: str) -> int:
    root = pathlib.Path(export_dir)
    if not root.is_dir():
        print(f'not a directory: {root}', file=sys.stderr)
        return 1

    csv_files = sorted(root.glob('*.csv'))
    if not csv_files:
        print(f'no .csv found in {root}', file=sys.stderr)
        return 1

    pages_dir = next((p for p in root.iterdir() if p.is_dir()), None)
    if pages_dir is None:
        print(f'no pages sub-directory found in {root}', file=sys.stderr)
        return 1

    pages = {}
    for f in pages_dir.glob('*.html'):
        pages[norm(re.sub(r'\s+[0-9a-f]{32}$', '', f.stem))] = f

    rows = list(csv.DictReader(csv_files[0].open(encoding='utf-8-sig')))
    catalog, missing = [], []
    for r in rows:
        page = pages.get(norm(r['Name']))
        prompt = prompt_from_page(page) if page else ''
        if not prompt:
            missing.append(r['Name'])
        catalog.append({
            'id':       r['Effect ID'].strip(),
            'name':     r['Name'].strip(),
            'category': r['Category'].strip(),
            'what':     r['What It Does'].strip(),
            'bestFor':  r['Best For'].strip(),
            'plugin':   r['Plugin'].strip(),
            'trigger':  r['Trigger'].strip(),
            'url':      r['Example URL'].strip(),
            'prompt':   prompt,
        })

    catalog.sort(key=lambda e: (e['category'], e['id']))
    out = pathlib.Path(__file__).parent.parent / 'catalog.json'
    out.write_text(json.dumps(catalog, indent=1))

    print(f'{out.name}: {len(catalog)} parts')
    if missing:
        print(f'WARNING: no prompt found for {len(missing)}: {", ".join(missing)}', file=sys.stderr)
    return 0


if __name__ == '__main__':
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
