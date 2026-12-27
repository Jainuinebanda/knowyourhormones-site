#!/usr/bin/env python3
"""Add one day's posters to the Know Your Hormones daily updates gallery.

Usage:
  python3 add_day.py REPO_DIR YYYY-MM-DD "Caption one=/path/one.png" "Caption two=/path/two.png" ...

Each poster is saved as WebP: full size (max 2400 px) in assets/img/full/ and a
web copy (max 900 x 1400 px) in assets/img/web/, an Instagram
1080 x 1350 JPEG in assets/img/social/, then a dated section is added at
the top of infographics/daily-updates/index.html (newest first). Re-running for
the same date replaces that day's section and images.
"""
import datetime
import re
import sys
from pathlib import Path

from PIL import Image

PAGE = "infographics/daily-updates/index.html"
START = "<!-- days:start -->"


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40]


def save_webp(src, dst, max_w, max_h):
    im = Image.open(src).convert("RGB")
    im.thumbnail((max_w, max_h), Image.LANCZOS)
    im.save(dst, "WEBP", quality=88, method=6)
    return im.size


def save_social(src, dst):
    """Instagram copy: whole poster on a 1080 x 1350 (4:5) cream canvas, JPEG."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    im.thumbnail((1040, 1310), Image.LANCZOS)
    canvas = Image.new("RGB", (1080, 1350), (246, 240, 228))
    canvas.paste(im, ((1080 - im.width) // 2, (1350 - im.height) // 2))
    canvas.save(dst, "JPEG", quality=92, optimize=True)


def main():
    repo = Path(sys.argv[1])
    day = sys.argv[2]
    pretty = datetime.date.fromisoformat(day).strftime("%-d %B %Y")
    figs = []
    for arg in sys.argv[3:]:
        caption, path = arg.split("=", 1)
        name = f"daily-{day}-{slug(caption)}.webp"
        save_webp(path, repo / "assets/img/full" / name, 2400, 2400)
        w, h = save_webp(path, repo / "assets/img/web" / name, 900, 1400)
        save_social(path, repo / "assets/img/social" / name.replace(".webp", ".jpg"))
        alt = caption.replace("&", "&amp;").replace('"', "&quot;")
        figs.append(
            f'<figure class="shot"><a href="../../assets/img/full/{name}" target="_blank" rel="noopener">'
            f'<img src="../../assets/img/web/{name}" width="{w}" height="{h}" alt="{alt}, {pretty}" loading="lazy"></a>'
            f"<figcaption>{alt}</figcaption></figure>"
        )
    section = (
        f'<section id="d{day}" data-day="{day}"><h2>{pretty}</h2>'
        f'<div class="gallery">{"".join(figs)}</div></section>'
    )
    page = repo / PAGE
    html = page.read_text()
    html = re.sub(rf'<section id="d{day}" data-day="{day}">.*?</section>\n?', "", html, flags=re.S)
    html = html.replace(START, START + "\n" + section, 1)
    page.write_text(html)
    print("added", day, len(figs), "posters")


if __name__ == "__main__":
    main()
