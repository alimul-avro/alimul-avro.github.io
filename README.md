# alimul-avro.github.io

The website at **https://alimul-avro.github.io/**: free study tools, calculators and science simulations by Alimul Avro.

The code of each tool lives in its own repository. This repository gathers them into one website and adds the page titles, descriptions, sitemap and `robots.txt` that search engines read.

- **Change a tool:** edit its own repository. The website picks up the change once a day, or at once if you open **Actions**, choose **Publish website** and press **Run workflow**.
- **Add a tool, or change a title or description:** edit `sites.json`.
- **Build it yourself:** clone the project repositories into one folder and run `python3 build.py that-folder`. The website is written to `dist/`.
