"""Builds the website in dist/ from the project repositories listed in sites.json.

Usage: python3 build.py SOURCES_FOLDER
SOURCES_FOLDER holds a clone of each repository, in a folder with the repository's name.
"""
import datetime, hashlib, html, json, os, re, shutil, subprocess, sys, time, urllib.error, urllib.request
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


CONTACT = re.compile(r"[\w.]+@gmail\.com|facebook\.com/alimul|Md\. Alimul")


def private(text):
    """Takes my personal contact details out of a web tool."""
    text = re.sub(r'<section id="contact".*?</section>', "", text, flags=re.S).replace('href="#contact"', 'href="/#contact"')
    text = re.sub(r'<a\b[^>]*href="(?:mailto:[^"]*|https://www\.facebook\.com/alimul[^"]*)"[^>]*>.*?</a>\s*', "", text, flags=re.S)
    text = re.sub(r"[^\n]*facebook\.com/alimul[^\n]*\n", "", text)
    return re.sub(r"Md\. Alimul \w+ Avro", AUTHOR, re.sub(r"[\w.]+@gmail\.com", "", text))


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
        if CONTACT.search(raw.decode("utf-8", "ignore")):
            script.write_text(private(raw.decode("utf-8")), encoding="utf-8")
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
        text = private(text)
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


HOME = ROOT / "home"
GITHUB = f"https://github.com/{CFG['owner']}"
KINDS = {"app": "Windows and Android app", "windows": "Windows tool", "website": "Website"}


FOLDER = ".github/website/"


def read(name):
    return (HOME / name).read_text(encoding="utf-8")


def ask(path):
    """Asks GitHub for live details. On your own computer the website still builds without them.
    On GitHub an error stops the build, so the published website keeps its versions and downloads."""
    request = urllib.request.Request("https://api.github.com/" + path)
    if os.environ.get("GITHUB_TOKEN"):
        request.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    try:
        with urllib.request.urlopen(request, timeout=20) as answer:
            return json.load(answer)
    except (OSError, ValueError) as error:
        if os.environ.get("GITHUB_ACTIONS") and getattr(error, "code", None) != 404:
            raise
        print(f"No live details for {path}: {error}")
        return None


def day(text):
    date = datetime.date.fromisoformat(text[:10])
    return f"{date.day} {date:%B %Y}"


REPOS = {r["name"].lower(): r for r in ask(f"users/{CFG['owner']}/repos?per_page=100&sort=created") or []}


def whats_new(body):
    """The points under "What's new" (or a similar heading) in the release notes, as plain text. script.js does the same."""
    points, start, level = [], False, 0
    lines = re.sub(r"```.*?```", "", (body or "").replace("\r", ""), flags=re.S).split("\n")
    wanted = re.compile(r"(what.?s (new|changed)|new\b|highlights|changes|changed|added|improve|fix)", re.I)
    any_heading = any(re.match(r"#+\s", x) and wanted.match(x.lstrip("# *")) for x in lines)
    for line in lines:
        head = re.match(r"(#+)\s+(.*)", line)
        if head:
            if start and len(head[1]) <= level and points:
                break
            if not start and wanted.match(head[2].lstrip("* ")):
                start, level = True, len(head[1])
            elif not any_heading and re.match(r"(download|install)", head[2], re.I):
                break
        elif (start or not any_heading) and re.match(r"[-*]\s", line):
            text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", line[2:])
            text = re.sub(r" by @\S+ in https?://\S+$", "", text.strip())
            points.append(re.sub(r"\*\*|`", "", text).strip().rstrip(":"))
    return [p for p in points if p][:8]


def release(repo):
    """The newest release, with the best file to download."""
    found = ask(f"repos/{CFG['owner']}/{repo}/releases/latest") if repo and REPOS else None
    if not found or not found.get("assets"):
        return None
    ends = ("setup.exe", "portable.zip", ".zip", ".exe", ".apk", ".rhai")
    files = sorted((f for f in found["assets"] if f["name"].endswith(ends)),
                   key=lambda f: next(i for i, e in enumerate(ends) if f["name"].endswith(e)))
    return {"version": found["tag_name"], "day": found["published_at"], "date": day(found["published_at"]), "page": found["html_url"], "new": whats_new(found.get("body")),
            "files": [{"name": f["name"], "url": f["browser_download_url"], "size": f"{f['size'] / 1048576:.1f} MB" if f["size"] > 1e6 else f"{f['size'] // 1024} KB"} for f in files]}


def downloads(item):
    """The best published file for each system: its name, address and icon."""
    found = {}
    for file in (item.get("release") or {}).get("files", []):
        system = "Android" if file["name"].endswith(".apk") else "Windows" if file["name"].endswith((".zip", ".exe")) else None
        if system:
            found.setdefault(system, file["url"])
    return [[system, found[system], system.lower()] for system in ("Windows", "Android") if system in found]


def intro(repo):
    """The first plain sentences of a repository's README, for one without a description."""
    try:
        with urllib.request.urlopen(f"https://raw.githubusercontent.com/{CFG['owner']}/{repo}/HEAD/README.md", timeout=20) as answer:
            text = answer.read().decode("utf-8", "replace")
    except OSError:
        return ""
    for part in re.split(r"\n\s*\n", re.sub(r"```.*?```|<!--.*?-->", "", text, flags=re.S)):
        part = part.strip()
        if part and not re.match(r"[#<>|!*+\-\[=]|\d+\.", part):
            part = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", part)
            part = " ".join(re.sub(r"[*`]|<[^>]+>", "", part).split())
            return part if len(part) <= 180 else part[:180].rsplit(" ", 1)[0] + "..."
    return ""


NO_APK = "The Android version comes from the same Flutter project, but there is no ready APK on GitHub yet."


def match_release(tour, item):
    """Keeps the wording of a tour true when a release adds a file or a version."""
    files, systems = (item.get("release") or {}).get("files", []), [s for s, *_ in downloads(item)]
    if "Android" in systems and NO_APK in tour["limits"]:
        tour["limits"] = tour["limits"].replace(NO_APK, "").strip()
    if "Android" in systems and "Android" not in tour["os"]:
        tour["os"] = "Windows, Android"
        if tour["install"][0].startswith("Download the portable zip"):
            tour["install"][0] = "Download the Windows zip or the Android APK from GitHub Releases."
            tour["install"].append("On Android, open the APK and allow the install if Android asks.")
    if files:
        tour["limits"] = re.sub(r"(The current release is )v[\d.]*\d", lambda m: m[1] + item["release"]["version"], tour["limits"])
        if tour["install"][0].startswith("There is no ready download yet"):
            tour["install"][:2] = [f"Download {files[0]['name']} from GitHub Releases."]
            tour["install"][1:] = [x.replace("target\\release\\", "") for x in tour["install"][1:]]
    return tour


def new_repos(told):
    """Public repositories that the home page does not list yet, newest first.
    One without a description appears once it has a release."""
    known = told | {r.lower() for r in CFG["featured_repos"]} | {s["repo"].lower() for s in CFG["sites"]}
    found = []
    for name, r in REPOS.items():
        if name in known or r["fork"] or r["archived"] or r["private"]:
            continue
        got = release(r["name"])
        if r.get("description") or got:
            found.append({**r, "release": got, "description": r.get("description") or intro(r["name"]) or "A new project."})
    return found


def icon(name):
    return f'<svg class="i" aria-hidden="true"><use href="#i-{name}"/></svg>'


def link_button(label, url, symbol, name, line=False, square=False):
    text = "" if square else " " + esc(label)
    return f'<a class="btn{" line" if line else ""}{" sq" if square else ""}" href="{esc(url)}" aria-label="{esc(label)}: {name}">{icon(symbol)}{text}</a>'


def live(item):
    """Names the repository, so the page can ask GitHub for a newer release than the one built in, or for the first one."""
    day = (item.get("release") or {}).get("day", "")
    return f' data-repo="{esc(item["repo"])}" data-day="{day}"' if item.get("repo") and item["category"] != "website" else ""


def logo(item):
    """The project's logo, straight from its own repository, so a new one shows without rebuilding the website."""
    if not item.get("logo"):
        return ""
    return f'<img class="mark" src="{esc(asset(item, item["logo"]))}" width="96" height="96" alt="" onerror="this.remove()">'


def asset(item, path):
    """The address of a picture: on this website, or a file in the project's own repository."""
    return path if path.startswith(("/", "https://")) else f"https://raw.githubusercontent.com/{CFG['owner']}/{item['repo']}/HEAD/{path}"


HEADS = {}


def head(repo):
    """The newest commit, because files read by branch name can be five minutes old."""
    if repo not in HEADS:
        HEADS[repo] = (ask(f"repos/{CFG['owner']}/{repo}/commits/HEAD") or {}).get("sha", "HEAD")
    return HEADS[repo]


def own(repo, name):
    """A file from the project's .github/website folder, where it describes itself. None when it has none.
    PROJECTS can name a folder with copies of the projects, to try a change before it is on GitHub."""
    path = f"{repo}/.github/website/{name}"
    if os.environ.get("PROJECTS"):
        file = Path(os.environ["PROJECTS"]) / path
        return json.loads(file.read_text(encoding="utf-8")) if file.exists() else None
    for left in (2, 1, 0):
        try:
            with urllib.request.urlopen(f"https://raw.githubusercontent.com/{CFG['owner']}/{repo}/{head(repo)}/.github/website/{name}", timeout=20) as answer:
                return json.load(answer)
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return None
            if not left:
                raise
        except OSError:
            if not left:
                raise
        time.sleep(3)


def project(repo):
    """One project as it describes itself, with its newest release. None when it has no card or tour."""
    card, story = own(repo, "card.json"), own(repo, "tour.json")
    if not card or not story:
        return None
    got, page = release(repo), f"{GITHUB}/{repo}"
    links = [["Live Site", card["links"][0][1], "external"]] if card["category"] == "website" and card.get("links") else [["Download", f"{page}/releases/latest", "download"]] if got else []
    return {**card, "repo": repo, "tour": repo.lower(), "release": got, "updated": REPOS.get(repo.lower(), {}).get("pushed_at", ""), "links": links + [["Code", page, "github"]],
            "code": "\n\n".join(dict.fromkeys(s["code"] for s in story["steps"] if "code" in s)), "story": {**story, "name": card["name"], "tagline": card["tagline"]}}


def preview(item):
    """A banner in the project's own colours: logo, name, and the PC and phone versions together."""
    name, (one, two) = esc(item["name"]), item["colors"]
    systems = [s for s, *_ in downloads(item)]
    icons = "".join(icon(s.lower()) for s in systems) or icon("external" if item["category"] == "website" else "windows")
    pc = f'<img src="{esc(asset(item, item["pc"]))}" width="1100" height="688" alt="{name} on a PC" loading="lazy">' if item.get("pc") else f'<code>{esc(item.get("code", ""))}</code>'
    phone = f'<span class="phone"><img src="{esc(asset(item, item["phone"]))}" width="400" height="866" alt="{name} on a phone" loading="lazy"></span>' if item.get("phone") else ""
    return (f'<a class="shot brand{"" if phone else " wide"}" style="--one:{one};--two:{two}" href="/projects/{item["tour"]}/" tabindex="-1" aria-hidden="true">'
            f'<span class="who">{logo(item) or icon(item.get("icon") or "github")}<b data-keep>{name}</b><small>{esc(item.get("tagline", ""))}</small></span><span class="runs">{icons}</span>'
            f'<span class="pc"><i></i>{pc}</span>{phone}</a>')


def card(item):
    """One project card. An item without a picture gets a large icon."""
    name = esc(item["name"])
    kind = f'<span class="kind">{esc(item["kind"])}</span>' if item.get("kind") else ""
    if item.get("tour") and item.get("colors"):
        picture, name = preview(item), f'<a href="/projects/{item["tour"]}/">{name}</a>'
    elif item.get("image"):
        small, full = item["image"]
        caption = esc(item["name"] + (f" ({item['kind'].lower()})" if item.get("kind") else ""))
        picture = (f'<button type="button" class="shot" data-full="/home/img/{full}" data-caption="{caption}" aria-label="Enlarge the picture of {name}">'
                   f'<img src="/home/img/{small}" width="720" height="450" alt="{name}" loading="lazy">{kind}<span class="zoom">{icon("expand")}</span></button>')
    else:
        picture = f'<div class="shot icon">{icon(item.get("icon") or "github")}</div>'
    tags = "".join(f'<li><button type="button" data-tag="{esc(t)}">{esc(t)}</button></li>' for t in item["tags"])
    links = item["links"]
    if files := downloads(item):
        links = files + [link for link in links if link[2] != "download"]
    if item.get("tour"):
        links = [["Take the tour", f"/projects/{item['tour']}/", "route"]] + links
    buttons = "".join(link_button(label, url, symbol, esc(item["name"]), line=n > 0, square=symbol == "github" and len(links) > 1 and label == "Code") for n, (label, url, symbol) in enumerate(links))
    version = f'<p class="ver">Version {esc(item["release"]["version"].lstrip("v"))}, {item["release"]["date"]}</p>' if item.get("release") else ""
    return (f'<li class="project glass tilt" data-category="{item["category"]}" data-updated="{item.get("updated", "")}"{live(item)}{f' data-own="{esc(item["repo"])}"' if item.get("tour") else ""}>{picture}<div class="body"><h3 data-keep>{name}</h3>'
            f'<p>{esc(item["description"])}</p><ul class="tags">{tags}</ul>{version}<div class="links">{buttons}</div></div></li>')


def projects():
    """The projects in the order of projects.json, then any other repository that describes itself, then the web tools."""
    listed = json.loads(read("projects.json"))
    known = {(i if isinstance(i, str) else i.get("repo", "")).lower() for i in listed} | {s["repo"].lower() for s in CFG["sites"]}
    more = [r["name"] for n, r in REPOS.items() if n not in known and not r["fork"] and not r["archived"] and not r["private"]]
    items = [project(i) if isinstance(i, str) else {**i, "release": None, "updated": ""} for i in listed]
    items += [i for i in map(project, more) if i]
    if None in items:
        sys.exit(f"{listed[items.index(None)]} has no .github/website/card.json or tour.json")
    told = {(i.get("repo") or "").lower() for i in items}
    fresh = [{"name": r["name"], "category": "new", "description": r["description"], "tags": [r["language"] or "New"], "release": r["release"], "repo": r["name"],
              "updated": r["pushed_at"], "links": [["Code", r["html_url"], "github"]]} for r in new_repos(told)]
    for s in CFG["sites"]:
        picture = f"tool-{s['slug']}.webp"
        items.append({"name": s["name"], "category": "tool", "description": s["short"], "tags": s.get("tags", [s["group"], "Free"]),
                      "image": [picture, picture] if (HOME / "img" / picture).exists() else None,
                      "updated": REPOS.get(s["repo"].lower(), {}).get("pushed_at", ""),
                      "links": [["Open", f"/{s['slug']}/", "external"], ["Code", f"{GITHUB}/{s['repo']}", "github"]]})
    return fresh + items


def me():
    return {"@type": "Person", "@id": ORIGIN + "/#me", "name": AUTHOR, "url": ORIGIN + "/",
            "jobTitle": "App and web developer", "sameAs": [GITHUB],
            "knowsAbout": ["Flutter", "Dart", "Rust", "C++", "C#", "JavaScript", "React", "Offline-first apps"]}


def write_page(path, title, desc, graph, body, share="share.png", index=True):
    url = ORIGIN + path
    head = head_tags(title, desc, url, {"@context": "https://schema.org", "@graph": graph}).replace('content="summary"', 'content="summary_large_image"')
    head += (f'<meta property="og:image" content="{share if share.startswith("https://") else f"{ORIGIN}/home/img/{share}"}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n')
    if path == "/" and CFG.get("google_site_verification"):
        head += f'<meta name="google-site-verification" content="{esc(CFG["google_site_verification"])}">\n'
    page = read("top.html") + body + read("bottom.html")
    for name, value in {"HEAD": head, "PREFS": read("prefs.js"), "ICONS": read("icons.svg"), "YEAR": str(datetime.date.today().year), "V": VERSION}.items():
        page = page.replace("{{" + name + "}}", value)
    target = OUT / path.strip("/")
    target.mkdir(parents=True, exist_ok=True)
    (target / "index.html").write_text(page, encoding="utf-8")
    changed = subprocess.run(["git", "-C", str(ROOT), "log", "-1", "--format=%cs"], capture_output=True, text=True).stdout.strip()
    if index:
        urls.append((url, changed or datetime.date.today().isoformat()))


def title_html(first, second):
    return f'<div class="title"><h2>{esc(first)} <span>{esc(second)}</span></h2></div>'


def crumbs(*parts):
    items = "".join(f'<li><a href="{u}">{esc(n)}</a></li>' if u else f'<li aria-current="page">{esc(n)}</li>' for n, u in parts)
    data = {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, **({"item": ORIGIN + u} if u else {})} for i, (n, u) in enumerate(parts)]}
    return f'<ol class="crumbs" aria-label="Where you are">{items}</ol>', data


def build_tours(items):
    by = {i["tour"]: i for i in items if i.get("tour")}
    order = list(by)
    for n, slug in enumerate(order):
        t, item = match_release(by[slug]["story"], by[slug]), by[slug]
        name, got = esc(t["name"]), item["release"]
        path = f"/projects/{slug}/"
        trail, trail_data = crumbs(("Home", "/"), ("Projects", "/projects/"), (t["name"], ""))
        main = next(l for l in item["links"]) if item["links"][0][0] != "Code" else None
        if got and got["files"]:
            first = got["files"][0]
            action = "".join(link_button(f"Download for {system}", url, symbol, name) for system, url, symbol in downloads(item)) or link_button(f"Download {got['version']}", first["url"], "download", name)
            others = "".join(f' <a href="{esc(f["url"])}">{esc(f["name"])}</a> ({f["size"]}).' for f in got["files"][1:3])
            about = f'Released on {got["date"]}. {esc(first["name"])}, {first["size"]}.' + (f" Also:{others}" if others else "")
        else:
            action, about = (link_button(main[0], main[1], main[2], name) if main else ""), ""
        steps, first_image = "", next((s["image"] for s in t["steps"] if "image" in s), None)
        for s in t["steps"]:
            data = (f'data-code="{esc(s["code"])}"' if "code" in s else f'data-image="{esc(asset(item, FOLDER + s["image"]))}" data-x="{s["focus"][0]}" data-y="{s["focus"][1]}" data-z="{s["focus"][2]}"')
            steps += f'<li><button type="button" {data}><b>{esc(s["title"])}</b><span>{esc(s["text"])}</span></button></li>'
        picture = (f'<img src="{esc(asset(item, FOLDER + first_image))}" width="1440" height="900" alt="{name}">'
                   if first_image else '<img src="/home/img/share.png" width="1200" height="630" alt="" hidden>')
        flow = '<li class="to" aria-hidden="true"></li>'.join(f'<li class="glass">{esc(f)}</li>' for f in t["flow"])
        before, after = by[order[n - 1]], by[order[(n + 1) % len(order)]]
        body = f"""<main id="main"{live(item)} data-own="{esc(item["repo"])}">
<section class="lead">{trail}
<h1 data-keep>{logo(item)}{name}</h1><p class="tagline">{esc(t["tagline"])}</p>
<p class="buttons">{action}{link_button("Source code", f"{GITHUB}/{item['repo']}", "github", name, line=bool(action))}<button type="button" class="btn line share">{icon("share")} Share</button></p>
<p class="release">{about}</p>
<ul class="facts" data-part="facts">{"".join(f'<li class="glass"><b{" data-n" if a.isdigit() else ""}>{esc(a)}</b><span>{esc(c)}</span></li>' for a, c in t["facts"])}</ul></section>
<section id="tour">{title_html("Guided", "Tour")}
<div class="tour"><div class="stage">{picture}<pre hidden tabindex="0"></pre><span class="kind">{esc(t["kind"])}</span>
<div class="play"><button type="button" id="prev" aria-label="Previous step">{icon("prev")}</button><button type="button" id="play" aria-pressed="false" aria-label="Play the tour">{icon("play")}</button><button type="button" id="next" aria-label="Next step">{icon("next")}</button><button type="button" id="big" aria-label="Full screen">{icon("screen")}</button></div>
<div class="prog" aria-hidden="true"><i></i></div></div>
<ol class="steps">{steps}</ol><p id="step" class="vh" role="status"></p></div></section>
<section id="new"{"" if got and got["new"] else " hidden"}>{title_html("What’s", "New")}<ul class="feats" data-keep>{"".join(f'<li class="glass">{icon("check")}<span>{esc(x)}</span></li>' for x in (got or {}).get("new", []))}</ul><p class="release"><a href="{GITHUB}/{item["repo"]}/releases">All release notes</a></p></section>
<section>{title_html("Why I", "Built It")}<div class="two"><div class="panel glass"><h3>The problem</h3><p data-part="problem">{esc(t["problem"])}</p></div><div class="panel glass"><h3>What {name} does</h3><p data-part="answer">{esc(t["answer"])}</p></div></div></section>
<section>{title_html("How It", "Works")}<ol class="flow" data-part="flow">{flow}</ol></section>
<section>{title_html("What You", "Get")}<ul class="feats" data-part="features">{"".join(f'<li class="glass">{icon("check")}<span>{esc(f)}</span></li>' for f in t["features"])}</ul></section>
<section>{title_html("Built", "With")}<ul class="stack" data-part="stack">{"".join(f'<li class="glass">{esc(x)}</li>' for x in t["stack"])}</ul></section>
<section>{title_html("Get", "Started")}<ol class="install" data-part="install">{"".join(f'<li class="glass">{esc(x)}</li>' for x in t["install"])}</ol>{f'<p class="limit glass"><strong>Good to know:</strong> {esc(t["limits"])}</p>' if t["limits"] else ""}</section>
<section><div class="pager"><a class="glass" href="/projects/{before['tour']}/"><small>Previous project</small><b>{esc(before['name'])}</b></a><a class="glass" href="/projects/{after['tour']}/"><small>Next project</small><b>{esc(after['name'])}</b></a></div></section>
</main>
"""
        app = {"@type": "SoftwareApplication", "name": t["name"], "description": t["answer"], "url": ORIGIN + path, "applicationCategory": t["app"], "operatingSystem": t["os"],
               "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "author": {"@id": ORIGIN + "/#me"}, **({"softwareVersion": got["version"].lstrip("v")} if got else {})}
        write_page(path, f"{t['name']}: {t["title"]}", t["answer"], [app, me(), trail_data], body, asset(item, FOLDER + "banner.png"))
    trail, trail_data = crumbs(("Home", "/"), ("Projects", ""))
    cards = "\n".join(card(by[s]) for s in order)
    write_page("/projects/", f"Project Tours by {AUTHOR}: Apps, Windows Tools and Websites", f"Guided tours of {len(order)} projects by {AUTHOR}, with pictures, how each one works, and how to get it.",
               [{"@type": "CollectionPage", "name": "Project tours", "url": ORIGIN + "/projects/"}, me(), trail_data],
               f'<main id="main"><section class="lead">{trail}<h1>Project Tours</h1><p class="tagline">Pick a project to see what it does, step by step.</p></section><section style="padding-top:30px"><ul class="projects">{cards}</ul></section></main>\n')
    return [by[s]["name"] for s in order]


def build_home():
    items = projects()
    title = f"{AUTHOR} | App and Web Developer"
    desc = "Portfolio of Alimul Avro: offline-first Windows and Android apps, native Windows tools, PRINTRIX and 12 free web tools."
    body = read("index.html")
    for name, value in {"PROJECTS": "\n".join(card(i) for i in items), "COUNT": str(len(items)), "TOOLCOUNT": str(len(CFG["sites"]))}.items():
        body = body.replace("{{" + name + "}}", value)
    graph = [{"@type": "ProfilePage", "url": ORIGIN + "/", "name": title, "description": desc, "mainEntity": {"@id": ORIGIN + "/#me"}},
             {"@type": "WebSite", "name": AUTHOR, "url": ORIGIN + "/"}, me()]
    write_page("/", title, desc, graph, body)
    build_tours(items)
    listed = "".join(f"<li><b>{esc(i['name'])}</b> {esc(i['description'])}</li>" for i in items if i["category"] in ("website", "app", "windows") and i["name"] != "WinRust Contributions")
    (OUT / "cv").mkdir()
    cv = read("cv.html")
    for name, value in {"PROJECTS": listed, "HEAD": head_tags(f"CV of {AUTHOR}, App and Web Developer", "A one-page CV you can print or save as a PDF: projects, skills and training.", ORIGIN + "/cv/",
                        {"@context": "https://schema.org", "@graph": [{"@type": "ProfilePage", "url": ORIGIN + "/cv/", "mainEntity": {"@id": ORIGIN + "/#me"}}, me()]})}.items():
        cv = cv.replace("{{" + name + "}}", value)
    (OUT / "cv" / "index.html").write_text(cv, encoding="utf-8")
    urls.append((ORIGIN + "/cv/", urls[-1][1]))
    find = [[n, "Section", f"/#{n.lower()}"] for n in ("About", "Skills", "Projects", "Education", "Experience", "Certificates", "Contact")]
    find += [[i["name"], "Project tour", f"/projects/{i['tour']}/", " ".join(i["tags"]) + " " + i["description"]] for i in items if i.get("tour")]
    find += [[s["name"], "Web tool", f"/{s['slug']}/", s["short"]] for s in CFG["sites"]] + [["My CV", "Page", "/cv/"], ["GitHub", "Link", GITHUB]]
    (OUT / "home").mkdir(exist_ok=True)
    (OUT / "home" / "index.json").write_text(json.dumps(find, ensure_ascii=False), encoding="utf-8")
    for folder in ("img", "fonts"):
        shutil.copytree(HOME / folder, OUT / "home" / folder)
    for name in ("icon.svg", "style.css", "script.js", "scenes.js", "bn.json"):
        shutil.copy(HOME / name, OUT / "home" / name)
    for name in ("manifest.webmanifest",):
        shutil.copy(HOME / name, OUT / name)
    keep = ["/", "/projects/", "/cv/", "/manifest.webmanifest", "/home/icon.svg", "/home/index.json", "/home/bn.json"] + [f"/home/{f}?{VERSION}" for f in ("style.css", "script.js", "scenes.js")]
    keep += sorted("/home/" + f.relative_to(HOME).as_posix() for f in [*(HOME / "fonts").glob("poppins*.woff2"), *(HOME / "img").glob("*-s.webp")])
    (OUT / "sw.js").write_text(read("sw.js").replace("{{VERSION}}", VERSION).replace("{{FILES}}", json.dumps(keep)), encoding="utf-8")
    write_page("/404/", "Page not found", "This page does not exist.", [me()], '<main id="main"><section class="lead" style="text-align:center;min-height:70vh"><h1>That page does not exist</h1><p class="tagline" style="margin:14px auto 28px">The address may have a typing mistake, or the page may have moved.</p><p><a class="btn" href="/">Go to the home page</a></p></section></main>\n', index=False)
    page = (OUT / "404" / "index.html").read_text(encoding="utf-8")
    (OUT / "404.html").write_text(re.sub(r'<link rel="canonical"[^>]*>', '<meta name="robots" content="noindex">', page), encoding="utf-8")
    shutil.rmtree(OUT / "404")


VERSION = hashlib.sha256(b"".join(f.read_bytes() for f in sorted(HOME.rglob("*")) if f.is_file())).hexdigest()[:10]
shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir()
build_home()
for s in CFG["sites"]:
    build_site(s)
rows = "".join(f"<url><loc>{esc(u)}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls)
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows + "</urlset>\n", encoding="utf-8")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}/sitemap.xml\n", encoding="utf-8")
print(f"Built {len(urls)} pages")
