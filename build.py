"""Builds the website in dist/ from the project repositories listed in sites.json.

Usage: python3 build.py SOURCES_FOLDER
SOURCES_FOLDER holds a clone of each repository, in a folder with the repository's name.
"""
import html, json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CFG = json.loads((ROOT / "sites.json").read_text(encoding="utf-8"))
SRC, OUT = Path(sys.argv[1]).resolve(), ROOT / "dist"
ORIGIN, AUTHOR = CFG["origin"], CFG["author"]
SKIP = {".git", ".github", "README.md", ".gitignore", ".gitattributes"}
esc = html.escape
urls = []  # (address, last changed)

CSS_ABOUT = """<style>
.site-about{all:initial;display:block;box-sizing:border-box;width:100%;max-width:800px;margin:40px auto;padding:28px;background:#fff;color:#1f2937;border:1px solid #d1d5db;border-radius:12px;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}
.site-about h2{all:unset;display:block;font-size:21px;font-weight:700;margin:0 0 10px}
.site-about h2:not(:first-child){margin-top:22px;font-size:18px}
.site-about p,.site-about li{all:unset;display:block;font:inherit;color:inherit;margin:0 0 10px}
.site-about ol{all:unset;display:block;padding-left:22px}.site-about li{display:list-item;list-style:decimal}
.site-about a{all:unset;color:#1d4ed8;text-decoration:underline;cursor:pointer}.site-about a:focus-visible{outline:2px solid #1d4ed8}
</style>"""


def ld(data):
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + "</script>"


def head_tags(title, desc, url, data):
    tags = [f"<title>{esc(title)}</title>",
            f'<meta name="description" content="{esc(desc)}">',
            f'<link rel="canonical" href="{url}">',
            f'<meta name="author" content="{esc(AUTHOR)}">',
            '<meta property="og:type" content="website">',
            f'<meta property="og:site_name" content="{esc(AUTHOR)}">',
            f'<meta property="og:title" content="{esc(title)}">',
            f'<meta property="og:description" content="{esc(desc)}">',
            f'<meta property="og:url" content="{url}">',
            '<meta name="twitter:card" content="summary">', ld(data)]
    return "\n".join(tags) + "\n"


def set_head(text, tags):
    text = re.sub(r"<title[^>]*>.*?</title>\s*", "", text, count=1, flags=re.S | re.I)
    text = re.sub(r'<meta\s+(?:name="description"|property="og:[^"]*")[^>]*>\s*', "", text, flags=re.I)
    if "<html" in text and " lang=" not in text[text.index("<html"):][:80]:
        text = text.replace("<html", '<html lang="en"', 1)
    new, n = re.subn(r"</head>", lambda _: tags + "</head>", text, count=1, flags=re.I)
    if not n:
        sys.exit("A page has no </head>")
    return new


def about(site):
    the = "" if site["name"] in ("Flashcards", "PhysicsLab") else "the "
    out = [f'<section class="site-about"><h2>About {the}{esc(site["name"])}</h2>']
    out += [f"<p>{esc(p)}</p>" for p in site["about"]]
    if site.get("steps"):
        out.append("<h2>How to use it</h2><ol>" + "".join(f"<li>{esc(s)}</li>" for s in site["steps"]) + "</ol>")
    if site.get("credit"):
        out.append(f"<p>{site['credit']}</p>")
    more = [s for s in CFG["sites"] if s["group"] == site["group"] and s is not site]
    links = ", ".join(f'<a href="/{s["slug"]}/">{esc(s["name"])}</a>' for s in more)
    out.append(f'<h2>More free tools</h2><p>{links}, or <a href="/">see them all</a>.</p>')
    out.append(f'<p>Made by {esc(AUTHOR)}. <a href="https://github.com/{CFG["owner"]}/{site["repo"]}">View the source code</a>.</p></section>')
    return "".join(out)


def build_site(site):
    repo = SRC / site["repo"]
    base = repo / site.get("folder", "")
    dest = OUT / site["slug"]
    changed = subprocess.check_output(["git", "-C", str(repo), "log", "-1", "--format=%cs"], text=True).strip()
    shutil.copytree(base, dest, ignore=lambda _, names: [n for n in names if n in SKIP])
    for name in site.get("exclude", []):
        (dest / name).unlink(missing_ok=True)
    pages = {"index.html": [site["title"], site["description"]], **site.get("pages", {})}
    for page in sorted(dest.rglob("*.html")):
        rel = page.relative_to(dest).as_posix()
        if rel not in pages:
            sys.exit(f"{site['repo']}/{rel} has no title in sites.json. Add it under pages or exclude.")
        title, desc = pages[rel]
        home = rel == "index.html"
        url = f"{ORIGIN}/{site['slug']}/" + ("" if home else rel)
        text = page.read_text(encoding="utf-8")
        if home:
            for old, new in site.get("replace", []):
                text = text.replace(old, new)
        author = {"@type": "Person", "name": AUTHOR, "url": f"https://github.com/{CFG['owner']}"}
        data = ({"@context": "https://schema.org", "@type": "WebApplication", "name": site["name"], "url": url,
                 "description": desc, "applicationCategory": site["category"], "operatingSystem": "Any",
                 "browserRequirements": "Requires JavaScript", "isAccessibleForFree": True, "author": author}
                if home else
                {"@context": "https://schema.org", "@type": "WebPage", "name": title, "url": url, "description": desc,
                 "isPartOf": {"@type": "WebSite", "name": site["name"], "url": f"{ORIGIN}/{site['slug']}/"}, "author": author})
        tags = head_tags(title, desc, url, data)
        if home and not site.get("fullscreen"):
            tags += CSS_ABOUT + "\n" + ("<style>" + site["layout"] + "</style>\n" if site.get("layout") else "")
            at = text.lower().rindex("</body>")
            text = text[:at] + about(site) + "\n" + text[at:]
        page.write_text(set_head(text, tags), encoding="utf-8")
        urls.append((url, changed))
    missing = [p for p in pages if not (dest / p).exists()]
    if missing:
        sys.exit(f"{site['repo']} no longer has {missing}")


HOME_CSS = """:root{color-scheme:light dark;--bg:#f7f8fa;--fg:#16202e;--dim:#4d5a6b;--card:#fff;--line:#d9dee6;--link:#0b5cad}
@media(prefers-color-scheme:dark){:root{--bg:#10151c;--fg:#e8edf3;--dim:#a5b1bf;--card:#18202a;--line:#2c3744;--link:#7db9f5}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
main,footer{max-width:1040px;margin:0 auto;padding:0 20px}h1{font-size:clamp(30px,5vw,44px);line-height:1.15;margin:64px 0 14px;letter-spacing:-.02em}
.lead{color:var(--dim);max-width:62ch;margin:0 0 40px}h2{font-size:22px;margin:40px 0 14px}
.grid{list-style:none;margin:0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr))}
.grid li{position:relative;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:20px}.grid li:hover{border-color:var(--link)}
h3{font-size:18px;margin:0 0 6px}h3 a{color:var(--link);text-decoration:none}h3 a::after{content:"";position:absolute;inset:0;border-radius:12px}
h3 a:focus-visible{outline:none}h3 a:focus-visible::after{outline:3px solid var(--link)}.grid p{margin:0;color:var(--dim);font-size:16px}
footer{margin-top:56px;padding-top:20px;padding-bottom:40px;color:var(--dim)}footer a{color:var(--link)}"""
ICON = '<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🧰</text></svg>">'


def shell(head, body):
    return ('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f"{head}{ICON}\n<style>{HOME_CSS}</style>\n</head>\n<body>\n{body}\n</body>\n</html>\n")


def build_home():
    title = f"Free Online Tools and Science Simulations by {AUTHOR}"
    desc = "Free tools for students that run in your browser: CGPA calculator, periodic table, physics simulations, unit converter and more."
    groups = list(dict.fromkeys(s["group"] for s in CFG["sites"]))
    body = [f'<main><h1>Free tools and simulations</h1><p class="lead">Calculators, study tools and science simulations that run in your browser. They are free, and you do not need an account. Many work in both English and Bangla.</p>']
    for g in groups:
        body.append(f'<h2>{esc(g)}</h2><ul class="grid">')
        body += [f'<li><h3><a href="/{s["slug"]}/">{esc(s["name"])}</a></h3><p>{esc(s["description"])}</p></li>' for s in CFG["sites"] if s["group"] == g]
        body.append("</ul>")
    body.append(f'</main><footer>Made by {esc(AUTHOR)}. <a href="{CFG["portfolio"]}">Portfolio</a> · <a href="https://github.com/{CFG["owner"]}">GitHub</a></footer>')
    data = {"@context": "https://schema.org", "@type": "WebSite", "name": f"{AUTHOR}'s tools", "url": ORIGIN + "/", "description": desc,
            "author": {"@type": "Person", "name": AUTHOR, "url": f"https://github.com/{CFG['owner']}"}}
    verify = CFG.get("google_site_verification")
    head = head_tags(title, desc, ORIGIN + "/", data) + (f'<meta name="google-site-verification" content="{esc(verify)}">\n' if verify else "")
    (OUT / "index.html").write_text(shell(head, "\n".join(body)), encoding="utf-8")
    urls.insert(0, (ORIGIN + "/", max(d for _, d in urls)))
    (OUT / "404.html").write_text(shell('<title>Page not found</title>\n<meta name="robots" content="noindex">\n',
        '<main><h1>Page not found</h1><p class="lead">That address does not exist. <a href="/">See all the tools</a>.</p></main>'), encoding="utf-8")


shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir()
for s in CFG["sites"]:
    build_site(s)
build_home()
rows = "".join(f"<url><loc>{esc(u)}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls)
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows + "</urlset>\n", encoding="utf-8")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}/sitemap.xml\n", encoding="utf-8")
print(f"Built {len(urls)} pages")
