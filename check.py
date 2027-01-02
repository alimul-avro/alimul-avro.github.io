"""Checks the finished website in dist/. The website is not published if anything here fails."""
import html, json, re, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
problems = []
fail = problems.append


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.refs, self.images, self.title, self.meta, self.data, self.h1 = [], [], [], "", {}, [], 0
        self.where = ""
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.where = tag if tag == "title" or a.get("type") == "application/ld+json" else ""
        if "id" in a: self.ids.append(a["id"])
        if tag == "h1": self.h1 += 1
        if tag == "img": self.images.append(a)
        if tag == "meta" and "name" in a: self.meta[a["name"]] = a.get("content", "")
        for key in ("href", "src", "data-full"):
            if a.get(key): self.refs.append(a[key])
        for part in (a.get("srcset") or "").split(","):
            if part.strip(): self.refs.append(part.split()[0])
        if a.get("data-image"): self.refs += [f"/home/img/tour/{a['data-image']}.webp", f"/home/img/tour/{a['data-image']}-s.webp"]

    def handle_endtag(self, tag): self.where = ""

    def handle_data(self, data):
        if self.where == "title": self.title += data
        elif self.where: self.data.append(data)


def target(page, ref):
    url = urlsplit(html.unescape(ref))
    if url.scheme or url.netloc or ref.startswith(("#", "data:")): return None
    path = unquote(url.path)
    file = OUT / path.lstrip("/") if path.startswith("/") else page.parent / path
    return file / "index.html" if file.is_dir() or path.endswith("/") else file


def links():
    titles = {}
    pages = {f: Page(f.read_text(encoding="utf-8")) for f in OUT.rglob("*.html")}
    for file, page in pages.items():
        name = file.relative_to(OUT).as_posix()
        mine = name.split("/")[0] in ("index.html", "projects", "cv", "404.html")
        for ref in page.refs:
            goal = target(file, ref)
            if goal and not goal.exists(): fail(f"{name}: broken link {ref}")
            part = urlsplit(ref).fragment
            if mine and goal in pages and part and part not in pages[goal].ids: fail(f"{name}: no place called {ref}")
        for text in page.data:
            try: json.loads(text)
            except ValueError: fail(f"{name}: broken search data")
        if not page.title: fail(f"{name}: no title")
        elif page.title in titles: fail(f"{name}: same title as {titles[page.title]}")
        titles[page.title] = name
        if not 20 <= len(page.meta.get("description", "")) <= 200: fail(f"{name}: description length {len(page.meta.get('description', ''))}")
        if mine:
            if page.h1 != 1: fail(f"{name}: {page.h1} main headings")
            for i in page.images:
                if "alt" not in i: fail(f"{name}: picture without a description")
                if name != "cv/index.html" and i.get("src") and not i.get("width"): fail(f"{name}: picture without a size {i['src']}")
            for i in {i for i in page.ids if page.ids.count(i) > 1}: fail(f"{name}: two parts called {i}")
            if "{{" in file.read_text(encoding="utf-8"): fail(f"{name}: unfinished placeholder")
    for url in re.findall("<loc>(.*?)</loc>", (OUT / "sitemap.xml").read_text()):
        if not target(OUT / "index.html", urlsplit(url).path).exists(): fail(f"sitemap: missing {url}")
    return len(pages)


def brightness(colour):
    parts = [int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = [p / 12.92 if p <= .04045 else ((p + .055) / 1.055) ** 2.4 for p in parts]
    return .2126 * r + .7152 * g + .0722 * b


def contrast():
    css, lowest, count = (OUT / "home" / "style.css").read_text(encoding="utf-8"), 99, 0
    for name, mode, rules in re.findall(r"\[data-theme=(\w+)\]\[data-mode=(\w+)\][^{]*\{([^}]*)\}", css):
        v = dict(re.findall(r"--(\w+):([^;]+)", rules)); count += 1
        for front, back in (("text", "bg1"), ("text", "card"), ("dim", "bg1"), ("dim", "bg2"), ("dim", "card"), ("soft", "card"), ("hi", "bg1"), ("hi", "bg2"), ("hi", "card"), ("link", "bg2"), ("link", "card")):
            a, b = sorted((brightness(v[front]), brightness(v[back])), reverse=True)
            ratio = (a + .05) / (b + .05); lowest = min(lowest, ratio)
            if ratio < 4.5: fail(f"{name} {mode}: {front} on {back} is hard to read ({ratio:.1f})")
        for back in ("btn1", "btn2", "bar1", "bar2"):
            ratio = 1.05 / (brightness(v[back]) + .05); lowest = min(lowest, ratio)
            if ratio < 4.5: fail(f"{name} {mode}: white on {back} is hard to read ({ratio:.1f})")
    if count != 24: fail(f"expected 24 colour sets, found {count}")
    return lowest


def bangla():
    seen = "".join(html.unescape(f.read_text(encoding="utf-8")) for f in [*OUT.glob("projects/**/*.html"), OUT / "index.html", OUT / "home" / "script.js", OUT / "home" / "index.json"])
    words = json.loads((OUT / "home" / "bn.json").read_text(encoding="utf-8"))
    for text in words:
        # Only a note: a new release can retire a text, and that must not stop the website from updating
        if text not in seen: print(f"Note: bn.json has a text that is not on the site any more: {text}")
    return len(words)


def improvements():
    items = json.loads((ROOT / "home" / "improvements.json").read_text(encoding="utf-8"))
    for n, item in enumerate(items, 1):
        file = next((f for f in (OUT / item["file"].removeprefix("home/improvements"), OUT / item["file"], ROOT / item["file"]) if f.is_file()), None)
        if not file or item["proof"] not in html.unescape(file.read_text(encoding="utf-8")): fail(f"improvement {n} is missing: {item['title']}")
    return len(items)


def privacy():
    """My phone number, email address, profiles and documents must not be on the website."""
    found = re.compile(r"mailto:[^\s\"'?$]*@|tel:\+?\d|wa\.me/|facebook\.com/alimul|\+?880[\s-]?1\d{3}|Md\. Alimul", re.I)
    for file in OUT.rglob("*"):
        name = file.relative_to(OUT).as_posix()
        if file.suffix in (".pdf", ".vcf", ".docx"): fail(f"{name}: a document that may hold private details")
        if file.suffix in (".html", ".js", ".json", ".txt", ".xml", ".webmanifest"):
            for hit in set(found.findall(file.read_text(encoding="utf-8", errors="ignore"))): fail(f"{name}: private detail {hit}")


privacy()
print(f"{links()} pages, lowest contrast {contrast():.1f} to 1, {bangla()} Bangla texts, {improvements()} improvements")
if problems:
    print("\n".join(problems))
    sys.exit(f"{len(problems)} problems")
print("Everything is fine.")
