# alimul-avro.github.io

The website at **https://alimul-avro.github.io/**: the portfolio of Alimul Avro, with 12 free web tools.

The code of each tool lives in its own repository. This repository gathers them into one website and adds the page titles, descriptions, sitemap and `robots.txt` that search engines read.

- **Change a tool:** edit its own repository. The website picks up the change by itself, normally within the hour, or at once if you open **Actions**, choose **Publish website** and press **Run workflow**.
- **Change the portfolio:** edit `home/index.html`. The colours and layout are in `home/style.css`.
- **Add a project:** new public repositories with a description appear by themselves under "New on GitHub". After you add one to `home/index.html`, put its name in `featured_repos` in `sites.json`.
- **Themes:** there are 12, and each visit starts with a random one (`home/prefs.js`). A theme needs a dark and a light colour set in `home/style.css`, a scene in `home/scenes.js`, a button in `home/bottom.html` and its name in `home/prefs.js`.
- **Add a tool, or change a title or description:** edit `sites.json`.
- **Change the portfolio:** edit the files in `home/`. The order of the projects is in `home/projects.json` and the Bangla text in `home/bn.json`. The full list of features is in `IMPROVEMENTS.md`. New public repositories appear on it by themselves once they have a description or a release.
- **Change a project:** edit `.github/website/` in the project's own repository, never here. `card.json` holds its name, tagline, tags, colours, logo and the PC and phone pictures, and `tour.json` holds the guided tour and the rest of its page. The short description is the one in the About box on GitHub. The project's README, its banner, its card and its tour page all follow.
- **Add a project:** give its repository a `.github/website/` folder with the same two files and copy `.github/workflows/readme.yml` from another project. It then appears here by itself. Its place in the list comes from `home/projects.json`.
- **Publish a release:** nothing to do here. Each page asks GitHub for the latest release, and the project's README is updated at the same time. `changes.py` also looks for changes on a timer, so that search engines get them too.
- **Build it yourself:** clone the project repositories into one folder and run `python3 build.py that-folder`. The website is written to `dist/`. Then run `python3 check.py`; the website is only published when it passes.
