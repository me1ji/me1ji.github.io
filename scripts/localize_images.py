#!/usr/bin/env python3
"""
Download every remote image used in _writeups/ (e.g. Medium's CDN) into
assets/images/writeups/<post>/ and point the Markdown at the local copy.

Run once from the repo root, then commit the result:
    python3 scripts/localize_images.py

Safe to run again: images already downloaded are skipped.
Needs only the Python standard library.
"""
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
POSTS = ROOT / "_writeups"
OUT = ROOT / "assets" / "images" / "writeups"
IMG = re.compile(r"!\[([^\]]*)\]\((https?://[^)\s]+)\)")
TYPES = {"image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif", "image/webp": ".webp"}


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (portfolio image localizer)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read(), r.headers.get_content_type()


def main():
    total = 0
    for post in sorted(POSTS.glob("*.md")):
        text = post.read_text(encoding="utf-8")
        urls = IMG.findall(text)
        if not urls:
            continue
        folder = OUT / post.stem
        folder.mkdir(parents=True, exist_ok=True)
        for n, (_, url) in enumerate(urls, 1):
            existing = list(folder.glob(f"{n:02d}.*"))
            if existing:
                dest = existing[0]
            else:
                try:
                    data, ctype = fetch(url)
                except Exception as e:  # keep the remote URL if a download fails
                    print(f"  ! {post.name}: {url} ({e})", file=sys.stderr)
                    continue
                ext = TYPES.get(ctype) or pathlib.Path(url.split("?")[0]).suffix or ".png"
                dest = folder / f"{n:02d}{ext}"
                dest.write_bytes(data)
                total += 1
            local = "/" + dest.relative_to(ROOT).as_posix()
            text = text.replace(f"]({url})", f"]({local})", 1)
        post.write_text(text, encoding="utf-8")
        print(f"✓ {post.name}: {len(urls)} images")
    print(f"Done. Downloaded {total} new image(s) into {OUT.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
