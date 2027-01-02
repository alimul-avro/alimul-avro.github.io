"""Tells the publishing workflow whether anything on GitHub changed since the website was last published.

It sums up every public project (its code, description and latest release) in one short code, and
compares that with the code in /published.txt on the website. The date is part of it, so the website
is also rebuilt once a day.
"""
import datetime, hashlib, json, os, urllib.error, urllib.request
from pathlib import Path

CFG = json.loads((Path(__file__).resolve().parent / "sites.json").read_text(encoding="utf-8"))
OWNER = CFG["owner"]


def ask(url, token=True):
    request = urllib.request.Request(url)
    if token and os.environ.get("GITHUB_TOKEN"):
        request.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    try:
        with urllib.request.urlopen(request, timeout=30) as answer:
            return answer.read().decode("utf-8")
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return ""
        raise


facts = [str(datetime.date.today())]
for repo in sorted(json.loads(ask(f"https://api.github.com/users/{OWNER}/repos?per_page=100")), key=lambda r: r["name"]):
    # These two change on every automatic update, so they would always look new
    if repo["fork"] or repo["name"] in (OWNER, f"{OWNER}.github.io"):
        continue
    latest = json.loads(ask(f"https://api.github.com/repos/{OWNER}/{repo['name']}/releases/latest") or "{}")
    facts.append([repo["name"], repo["pushed_at"], repo["description"], repo["archived"], latest.get("tag_name"),
                  latest.get("published_at"), sorted(a["name"] for a in latest.get("assets", []))])
code = hashlib.sha256(json.dumps(facts).encode()).hexdigest()[:16]
before = ask(f"{CFG['origin']}/published.txt?{code}", token=False).strip()
changed = os.environ.get("GITHUB_EVENT_NAME") != "schedule" or code != before
print(f"Now {code}, published {before or 'nothing yet'}: {'publish' if changed else 'nothing to do'}")
if os.environ.get("GITHUB_OUTPUT"):
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        out.write(f"code={code}\nchanged={str(changed).lower()}\n")
