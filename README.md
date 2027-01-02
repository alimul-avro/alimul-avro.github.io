# alimul-avro.github.io

The website at **https://alimul-avro.github.io/**: the portfolio of Alimul Avro, with 12 free web tools.

The code of each tool lives in its own repository. This repository gathers them into one website and adds the page titles, descriptions, sitemap and `robots.txt` that search engines read.

- **Change a tool:** edit its own repository. The website picks up the change by itself, normally within the hour, or at once if you open **Actions**, choose **Publish website** and press **Run workflow**.
- **Change the portfolio:** edit `home/index.html`. The colours and layout are in `home/style.css`.
- **Add a project:** new public repositories with a description appear by themselves under "New on GitHub". After you add one to `home/index.html`, put its name in `featured_repos` in `sites.json`.
- **Themes:** there are 12, and each visit starts with a random one (`home/prefs.js`). A theme needs a dark and a light colour set in `home/style.css`, a scene in `home/scenes.js`, a button in `home/bottom.html` and its name in `home/prefs.js`.
- **Add a tool, or change a title or description:** edit `sites.json`.
- **Change the portfolio:** edit the files in `home/`. The projects are in `home/projects.json`, the tours in `home/walkthroughs.json` and the Bangla text in `home/bn.json`. The full list of features is in `IMPROVEMENTS.md`. New public repositories appear on it by themselves once they have a description or a release.
- **Change a project card:** the preview is drawn from the project's logo, its two brand colours, a tagline, one PC picture and one phone picture, all named in `home/projects.json`. A project can also describe itself: if its own repository has `.github/website/card.json` with any of `description`, `tagline`, `tags`, `logo`, `colors`, `pc` and `phone`, that file wins, and the page reads it again for each visitor. Picture paths in it are paths inside that repository.
- **Publish a release:** the website shows the new version and its downloads at once, because each page asks GitHub for the latest release. Logos also come straight from each project: the `logo` path in `home/projects.json` names the file in that project's repository. `changes.py` also looks for changes on a timer, so that search engines get the new version too.
- **Build it yourself:** clone the project repositories into one folder and run `python3 build.py that-folder`. The website is written to `dist/`. Then run `python3 check.py`; the website is only published when it passes.
