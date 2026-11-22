# AstralChain

AstralChain is a static browser game with a shared daily prompt and a consistent galaxy map. It uses only `index.html`, `style.css`, and `game.js`; there is no frontend build step or runtime server. The game can be hosted on GitHub Pages.

## Publish on GitHub Pages

1. Push these project files to the repository's `main` branch.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. The **Deploy AstralChain to GitHub Pages** workflow publishes the game on pushes to `main`. It stages only the three game files, not the Python tools or other repository files.
4. Open the Pages URL shown in the workflow run or under **Settings → Pages**. For a project repository, it is typically `https://OWNER.github.io/REPOSITORY/`.

The page uses relative paths for its stylesheet and script, so it works from a project subpath as well as a root-domain Pages site. Google Fonts are optional; system font fallbacks are included.

## Curate answer lists

GitHub Pages serves static files and cannot execute Python. Run the answer pipeline locally:

```bash
python -m pip install -r requirements.txt
python pipeline.py --category "Fictional Bears" --output bears.json
```

You can also provide answers with `--input` (CSV, JSON, or newline-delimited text), repeat `--answer`, and map variants with `--aliases`. To run it on GitHub instead, use **Actions → Curate category answers → Run workflow**. The resulting `answers.json` is available as a workflow artifact; it is not automatically added to the game or published by Pages.
