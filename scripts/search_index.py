#!/usr/bin/env python3
"""Builds assets/search-index.json, the list the site search box looks through.

Run from the repo root: python3 scripts/search_index.py
The GitHub Action (.github/workflows/whats-new.yml) runs it on every push to main,
so new pages, notes, tools and infographics become searchable by themselves.

For every page folder (folder/index.html) it keeps:
  t  title             s  section (Notes, Clinical tools ...)
  k  kind of page      h  headings inside the page
  d  a short opening line from the page text
  w  every distinct word in the page text (so a search finds words deep in a note)
Every infographic on a gallery page is also its own result (kind "img"), with its caption
and the small picture, linking to the gallery with #img=<file name> so the picture is highlighted.
"""
import html, json, os, re

OUT = 'assets/search-index.json'
SKIP_DIRS = ('templates', 'home', 'whats-new', 'scripts', 'assets', '.git', '.github')
MAX_WORDS = 3000          # distinct words kept per page
MAX_HEADS = 60
STOP = set('''the and for with from that this are was were has have had not but you your our its into than then
them they their there here when what which who whom why how all any can may also such these those been being
use used using per via etc out off one two its his her she him were will would should could about over under
more most less very only some each other both same just like within upon onto across after before during'''.split())

KIND = {
    'notes': 'Note', 'clinical-tools': 'Tool', 'lab-interpreter': 'Tool', 'gene-engine': 'Tool',
    'pathways': 'Pathway', 'exam-corner': 'DM residents', 'labs': 'Lab guide', 'lab-guide': 'Patient guide',
    'infographics': 'Infographics', 'journal-daily': 'Journal', 'podcast': 'Media', 'media': 'Media', 'about': 'About',
}

def read(p):
    try:
        return open(p, encoding='utf-8', errors='ignore').read()
    except OSError:
        return ''

def clean(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def strip_code(s):
    s = re.sub(r'(?is)<!--.*?-->', ' ', s)
    s = re.sub(r'(?is)<head\b.*?</head>', ' ', s)
    return re.sub(r'(?is)<(script|style|svg|noscript|template)\b[^>]*>.*?</\1>', ' ', s)

def title_of(src):
    m = re.search(r'(?is)<title>(.*?)</title>', src)
    t = clean(m.group(1)) if m else ''
    t = re.sub(r'\s*·\s*Know Your Hormones\s*$', '', t).strip()
    if not t or t == 'Know Your Hormones':
        m = re.search(r'(?is)<h1[^>]*>(.*?)</h1>', src)
        t = clean(m.group(1)) if m else t
    return t

def words(text):
    seen, out = set(), []
    for w in re.findall(r'[a-z0-9]+(?:[-\'][a-z0-9]+)*', text.lower()):
        for part in {w, *w.replace("'", '-').split('-')}:
            if len(part) < 3 and not part.isdigit() and not (len(part) == 2 and re.match(r'[a-z]\d|\d[a-z]', part)):
                continue
            if part in STOP or part in seen or len(part) > 40:
                continue
            seen.add(part)
            out.append(part)
    return out[:MAX_WORDS]

def headings(src):
    out = []
    for h in re.findall(r'(?is)<h[1-4][^>]*>(.*?)</h[1-4]>', src):
        h = clean(h)
        if 2 < len(h) <= 120 and h not in out:
            out.append(h)
    return out[:MAX_HEADS]

def main():
    sections = {}
    for top in sorted(os.listdir('.')):
        if os.path.isfile(os.path.join(top, 'index.html')):
            sections[top] = title_of(read(os.path.join(top, 'index.html'))) or top
    items = []
    for root, dirs, files in os.walk('.'):
        dirs[:] = sorted(d for d in dirs if not d.startswith('.'))
        rel = os.path.normpath(root).replace('\\', '/')
        if rel == '.' or rel.split('/')[0] in SKIP_DIRS or 'index.html' not in files:
            continue
        frame = read(os.path.join(root, 'index.html'))
        if 'http-equiv="refresh"' in frame[:600]:
            continue
        url = rel + '/'
        top = rel.split('/')[0]
        body = read(os.path.join(root, 'embed.html')) if 'embed.html' in files else ''
        main_part = re.search(r'(?is)<main\b.*?</main>', frame)
        content = strip_code(body + ' ' + (main_part.group(0) if main_part else ''))
        text = clean(content)
        t = title_of(frame)
        heads = [h for h in headings(content) if h.lower() != t.lower()]
        crumb = re.search(r'(?is)<div class="crumb">(.*?)</div>', frame)
        crumbs = [clean(c) for c in re.findall(r'(?is)<a[^>]*>(.*?)</a>', crumb.group(1))] if crumb else []
        sec = crumbs[-1] if len(crumbs) > 1 else sections.get(top, top)
        d = text[:400]
        if t and d.lower().startswith(t.lower()):
            d = d[len(t):].strip(' :-·')
        d = d.lstrip(' —–-:·|')
        d = d[:180].rsplit(' ', 1)[0] + ('…' if len(d) > 180 else '')
        items.append({'u': url, 't': t, 's': sec if sec != t else sections.get(top, ''),
                      'k': KIND.get(top, 'Page'), 'h': heads, 'd': d, 'w': ' '.join(words(text))})
        # every infographic on a gallery page is its own result
        if top == 'infographics':
            cur = ''
            for m in re.finditer(r'(?is)<h2[^>]*>(.*?)</h2>|<figure class="shot">(.*?)</figure>', frame):
                if m.group(1) is not None:
                    cur = clean(m.group(1))
                    continue
                fig = m.group(2)
                cap = re.search(r'(?is)<figcaption>(.*?)</figcaption>', fig)
                img = re.search(r'<img[^>]+src="([^"]+)"', fig)
                if not cap or not img:
                    continue
                src = os.path.normpath(os.path.join(rel, img.group(1))).replace('\\', '/')
                stem = os.path.splitext(os.path.basename(src))[0]
                items.append({'u': url + '#img=' + stem, 't': clean(cap.group(1)), 's': t + (' · ' + cur if cur else ''),
                              'k': 'Infographic', 'i': src})
    # a picture shown on two galleries is listed once, on its own topic gallery
    seen, kept = {}, []
    for e in items:
        if e['k'] != 'Infographic':
            kept.append(e)
            continue
        old = seen.get(e['i'])
        if old is None:
            seen[e['i']] = e
            kept.append(e)
        elif old['u'].startswith('infographics/#'):
            kept[kept.index(old)] = e
            seen[e['i']] = e
    items = kept
    items.sort(key=lambda e: (e['k'] == 'Infographic', e['u']))
    os.makedirs('assets', exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'items': items}, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{OUT}: {len(items)} entries, {os.path.getsize(OUT) // 1024} KB')

if __name__ == '__main__':
    main()
