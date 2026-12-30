"""Builds the website in dist/ from the project repositories listed in sites.json.

Usage: python3 build.py SOURCES_FOLDER
SOURCES_FOLDER holds a clone of each repository, in a folder with the repository's name.
"""
import datetime, hashlib, html, json, os, re, shutil, subprocess, sys, urllib.request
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
    out.append(f'<h2>More free tools</h2><p>{links}, or <a href="/#tools">see them all</a>.</p>')
    out.append(f'<p>Made by <a href="/">{esc(AUTHOR)}</a>. <a href="https://github.com/{CFG["owner"]}/{site["repo"]}">View the source code</a>.</p></section>')
    return "".join(out)


def build_site(site):
    repo = SRC / site["repo"]
    base = repo / site.get("folder", "")
    dest = OUT / site["slug"]
    changed = subprocess.check_output(["git", "-C", str(repo), "log", "-1", "--format=%cs"], text=True).strip()
    shutil.copytree(base, dest, ignore=lambda _, names: [n for n in names if n in SKIP])
    for name in site.get("exclude", []):
        (dest / name).unlink(missing_ok=True)
    for script in dest.rglob("*.js"):  # point old portfolio links here; some scripts are UTF-16
        raw = script.read_bytes()
        for enc in ("utf-8", "utf-16-le"):
            raw = raw.replace(CFG["old_portfolio"].encode(enc), ORIGIN.encode(enc))
            raw = raw.replace(CFG["old_portfolio"].split("//")[1].encode(enc), ORIGIN.split("//")[1].encode(enc))
        script.write_bytes(raw)
    pages = {"index.html": [site["title"], site["description"]], **site.get("pages", {})}
    for page in sorted(dest.rglob("*.html")):
        rel = page.relative_to(dest).as_posix()
        if rel not in pages:
            sys.exit(f"{site['repo']}/{rel} has no title in sites.json. Add it under pages or exclude.")
        title, desc = pages[rel]
        home = rel == "index.html"
        url = f"{ORIGIN}/{site['slug']}/" + ("" if home else rel)
        text = page.read_text(encoding="utf-8").replace(CFG["old_portfolio"], ORIGIN)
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


def new_repos():
    """Public repositories that the home page does not list yet, newest first."""
    known = {r.lower() for r in CFG["featured_repos"]} | {s["repo"].lower() for s in CFG["sites"]}
    request = urllib.request.Request(f"https://api.github.com/users/{CFG['owner']}/repos?per_page=100&sort=created")
    if os.environ.get("GITHUB_TOKEN"):
        request.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    try:
        with urllib.request.urlopen(request, timeout=20) as answer:
            repos = json.load(answer)
    except (OSError, ValueError) as error:
        print("Could not ask GitHub for new repositories:", error)
        return []
    return [r for r in repos if r["name"].lower() not in known and r.get("description") and not (r["fork"] or r["archived"] or r["private"])]


def icon(name):
    return f'<svg class="i" aria-hidden="true"><use href="#i-{name}"/></svg>'


def card(item):
    """One project card. An item without a picture gets a large icon."""
    name = esc(item["name"])
    kind = f'<span class="kind">{esc(item["kind"])}</span>' if item.get("kind") else ""
    if item.get("image"):
        small, full = item["image"]
        caption = esc(item["name"] + (f" ({item['kind'].lower()})" if item.get("kind") else ""))
        picture = (f'<button type="button" class="shot" data-full="/home/img/{full}" data-caption="{caption}" aria-label="Enlarge the picture of {name}">'
                   f'<img src="/home/img/{small}" width="720" height="450" alt="{name}" loading="lazy">{kind}<span class="zoom">{icon("expand")}</span></button>')
    else:
        picture = f'<div class="shot icon">{icon(item.get("icon") or "github")}</div>'
    tags = "".join(f"<li>{esc(t)}</li>" for t in item["tags"])
    links = "".join(f'<a class="btn{" line" if n else ""}" href="{esc(url)}" aria-label="{esc(label)}: {name}">{icon(symbol)} {esc(label)}</a>'
                    for n, (label, url, symbol) in enumerate(item["links"]))
    return (f'<li class="project glass" data-category="{item["category"]}">{picture}<div class="body"><h3>{name}</h3><p>{esc(item["description"])}</p>'
            f'<ul class="tags">{tags}</ul><div class="links">{links}</div></div></li>')


def project_cards():
    items = json.loads((ROOT / "home" / "projects.json").read_text(encoding="utf-8"))
    for item in items:
        item["image"] = [item["image"] + "-s.webp", item["image"] + ".webp"] if item["image"] else None
    fresh = [{"name": r["name"], "category": "new", "description": r["description"], "tags": [r["language"] or "New"],
              "links": [["Code", r["html_url"], "github"]]} for r in new_repos()]
    for s in CFG["sites"]:
        picture = f"tool-{s['slug']}.webp"
        items.append({"name": s["name"], "category": "tool", "description": s["short"], "tags": s.get("tags", [s["group"], "Free"]),
                      "image": [picture, picture] if (ROOT / "home" / "img" / picture).exists() else None,
                      "links": [["Open", f"/{s['slug']}/", "external"], ["Code", f"https://github.com/{CFG['owner']}/{s['repo']}", "github"]]})
    return "\n".join(card(i) for i in fresh + items)


def build_home():
    src = ROOT / "home"
    title = f"{AUTHOR} | App and Web Developer in Kushtia, Bangladesh"
    desc = "Portfolio of Alimul Avro: offline-first Windows and Android apps, native Windows tools, PRINTRIX and 12 free web tools."
    github = f"https://github.com/{CFG['owner']}"
    person = {"@type": "Person", "@id": ORIGIN + "/#me", "name": AUTHOR, "alternateName": "Md. Alimul Islam Avro", "url": ORIGIN + "/",
              "jobTitle": "App and web developer", "email": "mailto:avroalimul@gmail.com", "sameAs": [github, "https://www.facebook.com/alimulavro"],
              "address": {"@type": "PostalAddress", "addressLocality": "Kushtia", "addressCountry": "BD"},
              "knowsAbout": ["Flutter", "Dart", "Rust", "C++", "C#", "JavaScript", "React", "Offline-first apps"]}
    data = {"@context": "https://schema.org", "@graph": [
        {"@type": "ProfilePage", "url": ORIGIN + "/", "name": title, "description": desc, "mainEntity": {"@id": ORIGIN + "/#me"}},
        {"@type": "WebSite", "name": AUTHOR, "url": ORIGIN + "/"}, person]}
    head = head_tags(title, desc, ORIGIN + "/", data).replace('content="summary"', 'content="summary_large_image"')
    head += (f'<meta property="og:image" content="{ORIGIN}/home/img/share.png">\n<meta property="og:image:width" content="1200">\n'
             '<meta property="og:image:height" content="630">\n')
    if CFG.get("google_site_verification"):
        head += f'<meta name="google-site-verification" content="{esc(CFG["google_site_verification"])}">\n'
    page = (src / "index.html").read_text(encoding="utf-8")
    for name, value in {"HEAD": head, "CSS": (src / "style.css").read_text(encoding="utf-8"), "PROJECTS": project_cards(),
                        "ICONS": (src / "icons.svg").read_text(encoding="utf-8"),
                        "YEAR": str(datetime.date.today().year), "JS": (src / "script.js").read_text(encoding="utf-8")}.items():
        page = page.replace("{{" + name + "}}", value)
    (OUT / "index.html").write_text(page, encoding="utf-8")
    for folder in ("img", "fonts"):
        shutil.copytree(src / folder, OUT / "home" / folder)
    shutil.copy(src / "icon.svg", OUT / "home" / "icon.svg")
    shutil.copy(src / "credentials.pdf", OUT / "credentials.pdf")
    files = ["/"] + sorted("/" + f.relative_to(OUT).as_posix() for f in (OUT / "home").rglob("*") if f.is_file() and (f.suffix in (".woff2", ".svg") or f.stem.endswith("-s")))
    version = hashlib.sha256(b"".join((OUT / (f[1:] or "index.html")).read_bytes() for f in files)).hexdigest()[:12]
    worker = (src / "sw.js").read_text(encoding="utf-8").replace("{{VERSION}}", version).replace("{{FILES}}", json.dumps(files))
    (OUT / "sw.js").write_text(worker, encoding="utf-8")
    changed = subprocess.run(["git", "-C", str(ROOT), "log", "-1", "--format=%cs"], capture_output=True, text=True).stdout.strip()
    urls.insert(0, (ORIGIN + "/", max([d for _, d in urls] + [changed])))
    (OUT / "404.html").write_text(
        '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>Page not found</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="/home/icon.svg">\n<style>'
        + (src / "style.css").read_text(encoding="utf-8") + '</style>\n</head>\n<body>\n<div class="backdrop"><i></i><i></i><i></i></div>\n<main><section style="text-align:center;padding-top:28vh"><h1>That page does not exist</h1>'
        '<p class="tagline" style="margin:14px auto 28px">The address may have a typing mistake, or the page may have moved.</p><a class="btn" href="/">Go to the home page</a></section></main>\n</body>\n</html>\n', encoding="utf-8")


shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir()
for s in CFG["sites"]:
    build_site(s)
build_home()
rows = "".join(f"<url><loc>{esc(u)}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls)
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows + "</urlset>\n", encoding="utf-8")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /credentials.pdf\n\nSitemap: {ORIGIN}/sitemap.xml\n", encoding="utf-8")
print(f"Built {len(urls)} pages")
