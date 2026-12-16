#!/usr/bin/env python3
"""Builds assets/whats-new.json from the git history, so the What's new list updates itself.

Run from the repo root: python3 scripts/whats_new.py
A GitHub Action runs it on every push to main (.github/workflows/whats-new.yml).

What counts:
- a new page (folder/index.html added)            -> "new"
- a page whose index.html or embed.html changed   -> "updated", unless the same
  commit changed more than SITEWIDE pages (a design change, not news)
- new infographic images                          -> one entry per gallery page
History before BASE (the first rebuild of the site) is skipped.
"""
import json, os, re, subprocess, html
from collections import OrderedDict

BASE = '0156137'          # rebuild of every page; only later commits are news
SITEWIDE = 8              # a commit that changes more pages than this is a design change
KEEP = 40                 # entries kept in the file
SKIP = ('templates/', 'whats-new/', '404.html', 'index.html')   # root index.html is the home page
OUT = 'assets/whats-new.json'

def git(*a):
    return subprocess.run(['git', *a], capture_output=True, text=True, check=True).stdout

def title_of(page):
    try:
        s = open(page, encoding='utf-8', errors='ignore').read(20000)
    except OSError:
        return None
    m = re.search(r'<title>(.*?)</title>', s, re.S)
    t = html.unescape(m.group(1)).strip() if m else os.path.dirname(page)
    return re.sub(r'\s*·\s*Know Your Hormones\s*$', '', t)

CARDS = {}
def card_title(url):
    """Fallback name: the card that links to this page on another page."""
    if not CARDS:
        for root, _, files in os.walk('.'):
            if 'index.html' not in files or root.startswith('./.'):
                continue
            here = os.path.normpath(root)
            src = open(os.path.join(root, 'index.html'), encoding='utf-8', errors='ignore').read()
            for href, name in re.findall(r'<a class="card[^"]*"[^>]*href="([^"#?]+)"[^>]*>\s*<b>([^<]+)</b>', src):
                if href.startswith(('http', 'mailto')):
                    continue
                tgt = os.path.normpath(os.path.join(here, href)).lstrip('./')
                CARDS.setdefault(tgt + '/', html.unescape(name).strip())
    return CARDS.get(url)

def name_of(url):
    t = title_of(url + 'index.html')
    if not t:
        m = re.search(r'<h1[^>]*>(.*?)</h1>', open(url + 'index.html', encoding='utf-8', errors='ignore').read(), re.S)
        t = re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else ''
    return t or card_title(url) or url.rstrip('/').split('/')[-1].replace('-', ' ').capitalize()

def section_of(url):
    top = url.split('/')[0]
    return title_of(f'{top}/index.html') or top

def page_for(path):
    """folder/index.html or folder/embed.html -> folder/ ; else None"""
    if path.startswith(SKIP) or path in SKIP:
        return None
    m = re.match(r'(.+/)(index|embed)\.html$', path)
    if not m or not os.path.exists(m.group(1) + 'index.html'):
        return None
    return m.group(1)

def gallery_for(img, cache={}):
    if not cache:
        for root, _, files in os.walk('infographics'):
            if 'index.html' in files:
                cache[root + '/'] = open(os.path.join(root, 'index.html'), encoding='utf-8', errors='ignore').read()
    hits = [u for u, s in cache.items() if img in s]
    hits.sort(key=len, reverse=True)          # the most specific gallery
    return hits[0] if hits else None

def main():
    rng = f'{BASE}..HEAD'
    log = git('log', '--reverse', '--no-renames', '--format=@@%H|%cI|%s', '--name-status', rng)
    items = OrderedDict()   # url -> entry
    for block in log.split('@@')[1:]:
        lines = [l for l in block.strip().split('\n') if l.strip()]
        sha, when, subject = lines[0].split('|', 2)
        day = when[:10]
        changes = [l.split('\t', 1) for l in lines[1:] if '\t' in l]
        modified_pages = {page_for(p) for s, p in changes if s == 'M'} - {None}
        sitewide = len(modified_pages) > SITEWIDE
        added_imgs = {}
        for status, path in changes:
            if status == 'A' and re.match(r'assets/img/web/.+\.(webp|png|jpe?g)$', path):
                g = gallery_for(os.path.basename(path))
                if g:
                    added_imgs[g] = added_imgs.get(g, 0) + 1
        added_pages = {page_for(p) for s, p in changes if s == 'A' and p.endswith('index.html')} - {None}
        news = added_pages | set(added_imgs)
        for status, path in changes:
            url = page_for(path)
            if not url or status == 'D' or url in added_imgs:
                continue
            if status == 'A' and path.endswith('index.html'):
                items.pop(url, None)
                items[url] = {'u': url, 'd': day, 'k': 'new'}
            elif status in ('A', 'M') and not sitewide:
                if any(n != url and n.startswith(url) for n in news):
                    continue                      # a landing page that only gained a card for a new item
                old = items.get(url)
                if old and old['k'] == 'new' and old['d'] == day:
                    continue                      # same-day edit of a new page stays "new"
                items.pop(url, None)
                items[url] = {'u': url, 'd': day, 'k': 'updated'}
        for g, n in added_imgs.items():
            prev = items.pop(g, None)
            if g in added_pages:
                items[g] = {'u': g, 'd': day, 'k': 'new', 'n': n}   # a new gallery, with its picture count
                continue
            if prev and prev.get('n') and prev['d'] == day:
                n += prev['n']
            items[g] = {'u': g, 'd': day, 'k': 'images', 'n': n}
    out = []
    for e in reversed(list(items.values())):
        if not os.path.exists(e['u'] + 'index.html'):
            continue
        e['t'] = name_of(e['u'])
        e['s'] = section_of(e['u'])
        out.append(e)
    out.sort(key=lambda e: e['d'], reverse=True)   # stable: keeps commit order within a day
    head = git('log', '-1', '--format=%cI').strip()
    data = {'updated': head, 'items': out[:KEEP]}
    os.makedirs('assets', exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'{OUT}: {len(data["items"])} entries')

if __name__ == '__main__':
    main()
