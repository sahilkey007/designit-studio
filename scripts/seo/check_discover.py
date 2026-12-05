#!/usr/bin/env python3
"""Validate Discover metadata and real featured-image sizes on blog releases."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
import re
import struct
import subprocess
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]
ARTICLE = re.compile(r"blog/[^/]+/index\.html")
SITE = "designit.co.in"


class Head(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.meta = {}
        self.in_head = False
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.in_head = True
        attr = dict(attrs)
        if self.in_head and tag == "meta":
            name = (attr.get("name") or attr.get("property") or "").lower()
            self.meta.setdefault(name, []).append(attr.get("content") or "")

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False

    def all(self, key):
        return self.meta.get(key, [])


def raster_size(path):
    with path.open("rb") as src:
        data = src.read(30)
        if data[:8] == b"\x89PNG\r\n\x1a\n" and data[12:16] == b"IHDR" and len(data) >= 24:
            return struct.unpack(">II", data[16:24])
        if data[:4] == b"RIFF" and data[8:12] == b"WEBP" and len(data) == 30:
            if data[12:16] == b"VP8X":
                return 1 + int.from_bytes(data[24:27], "little"), 1 + int.from_bytes(data[27:30], "little")
            if data[12:16] == b"VP8 " and data[23:26] == b"\x9d\x01\x2a":
                return tuple(n & 0x3FFF for n in struct.unpack("<HH", data[26:30]))
            if data[12:16] == b"VP8L" and data[20] == 0x2F:
                n = int.from_bytes(data[21:25], "little")
                return (n & 0x3FFF) + 1, ((n >> 14) & 0x3FFF) + 1
        if data[:2] == b"\xff\xd8":
            src.seek(2)
            while src.read(1) == b"\xff":
                marker = src.read(1)
                while marker == b"\xff":
                    marker = src.read(1)
                if not marker or marker in (b"\xd9", b"\xda"):
                    break
                raw = src.read(2)
                if len(raw) != 2:
                    break
                size = int.from_bytes(raw, "big")
                if size < 2:
                    break
                if marker[0] in {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}:
                    frame = src.read(5) if size >= 7 else b""
                    if len(frame) == 5:
                        height, width = struct.unpack(">HH", frame[1:])
                        return width, height
                    break
                src.seek(size - 2, 1)
    raise ValueError("expected a PNG, JPEG, or WebP raster image")


def check(html, old_html=None, root=ROOT):
    meta = Head(html)
    old = Head(old_html) if old_html is not None else None
    errors = []
    robots = [d.strip().lower() for v in meta.all("robots") + meta.all("googlebot") for d in v.split(",")]
    if "max-image-preview:large" not in robots or {"noindex", "none", "max-image-preview:standard", "max-image-preview:none"} & set(robots):
        errors.append("allow max-image-preview:large without conflicting Google robots directives")
    images = meta.all("og:image")
    if len(images) != 1 or not images[0]:
        return errors + ["set exactly one representative og:image"], []
    try:
        url = urlsplit(images[0])
        if url.scheme != "https" or not url.hostname or url.username or url.password:
            raise ValueError("use an absolute HTTPS URL for og:image")
        if url.hostname != SITE:
            if old and old.all("og:image") == images:
                return errors, ["unchanged legacy external image; verify its dimensions and crawlability manually"]
            raise ValueError("new featured images must be hosted under https://designit.co.in/assets/blog/")
        name = unquote(url.path)
        if not re.fullmatch(r"/assets/blog/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_.-]+\.(?:jpeg|jpg|png|webp)", name, re.I):
            if old and old.all("og:image") == images:
                return errors, ["unchanged legacy image outside the blog raster directory"]
            raise ValueError("use a PNG, JPEG, or WebP file under /assets/blog/")
        image = (root / name.lstrip("/")).resolve()
        if not image.is_relative_to((root / "assets/blog").resolve()):
            raise ValueError("image resolves outside /assets/blog/")
        width, height = raster_size(image)
        if width < 1200 or height <= 0 or width * height <= 300_000:
            errors.append(f"featured image is {width}x{height}; need at least 1200px wide and over 300,000 pixels")
        for key, actual in (("og:image:width", width), ("og:image:height", height)):
            if meta.all(key) and meta.all(key) != [str(actual)]:
                errors.append(f"{key} must match the real image ({actual})")
        return errors, []
    except (OSError, ValueError) as exc:
        return errors + [str(exc)], []


def git(*args, quiet=False):
    return subprocess.check_output(["git", *args], cwd=ROOT, stderr=subprocess.DEVNULL if quiet else None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--base", help="Validate changed articles against a Git base")
    group.add_argument("--audit", action="store_true", help="Inventory all blog pages without blocking legacy issues")
    args = parser.parse_args()
    base = None
    if args.base:
        if not re.fullmatch(r"[0-9a-fA-F]{7,40}|HEAD", args.base):
            parser.error("--base expects a commit SHA or HEAD")
        base = git("merge-base", args.base, "HEAD").decode().strip()
        entries = git("diff", "--name-only", "--diff-filter=AMR", "-z", base, "HEAD", "--", "blog").decode().split("\0")
    else:
        entries = [str(path.relative_to(ROOT)) for path in sorted((ROOT / "blog").glob("*/index.html"))]
    count = failures = manual = 0
    for name in entries:
        if not ARTICLE.fullmatch(name):
            continue
        count += 1
        html = (ROOT / name).read_text(encoding="utf-8")
        old = html if args.audit else None
        if base:
            try:
                old = git("show", f"{base}:{name}", quiet=True).decode("utf-8")
            except subprocess.CalledProcessError:
                pass
        errors, notes = check(html, old)
        # An already mismatched legacy raster is inventory debt unless the image
        # metadata changes. Always enforce the robots directive on edited pages.
        if old and Head(old).all("og:image") == Head(html).all("og:image") and not args.audit:
            if all(Head(old).all(k) == Head(html).all(k) for k in ("og:image:width", "og:image:height")):
                prior, _ = check(old, old)
                errors = [e for e in errors if e not in prior or e.startswith("allow max-image")]
        failures += bool(errors)
        manual += bool(notes)
        for item in errors + notes:
            print(f"{name}: {item}")
    print(f"Discover: {count} article(s), {failures} with blocking issues, {manual} needing manual review" + (" (audit only)" if args.audit else ""))
    return int(bool(failures) and not args.audit)


if __name__ == "__main__":
    raise SystemExit(main())
