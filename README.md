# AdAstra

AdAstra is a static browser word-chain game with a sealed daily prompt, curated answers, a credit shop, pilot achievements, and a consistent galaxy map. It uses vanilla HTML, CSS, and JavaScript; there is no frontend build step or runtime server. Players can enter words or phrases, and longer answers can extend their jump range. The game can be hosted on GitHub Pages.

## Category answer lists and progression

Each playable category has its own JavaScript list file: `space-object.js`, `animal.js`, `action-verb.js`, `element-material.js`, `food-drink.js`, `geography.js`, `weaponry.js`, `gaming.js`, `bible.js`, `technology.js`, `music.js`, `sports.js`, `movies-tv.js`, `literature.js`, and `vehicles.js`. Movies & TV, Gaming, Weaponry, Literature, and Vehicles & Aviation are credit-unlockable. Every answer catalog is bundled for offline play and deduplicated using the same normalization as gameplay; the lists are broad snapshots, not claims of exhaustive coverage. Space includes named Solar System objects and confirmed exoplanets from the [NASA Exoplanet Archive TAP service](https://exoplanetarchive.ipac.caltech.edu/TAP/). Numeric characters are normalized to their English names, so a catalog answer such as `Kepler-762 b` can be entered in the word chain. Geography is split between `geography.js` and the larger GeoNames snapshot in `geography-answers.js`.

The expanded catalogs include more than 5,000 unique answers per JavaScript data file. WordNet adds general English words and category vocabulary; FoodOn adds food products; Wikidata contributes titles, people, musical groups, instruments, weapons, and related names; MACULA contributes Biblical glosses; and the vehicle model dataset contributes manufacturer/model names. Category entries are still finite, and some names have source-specific spellings or aliases.

The answer chain rewards varied spellings: distinct letters add jump range, repeated letters reduce it, and endings that introduce a new starting letter receive a range bonus. This is a preference, not a validation rule; the required next letter still comes from the previous answer. Completed voyages award local credits and can unlock achievements. Credits, unlocked sectors, avatars, and achievements are stored in the browser and do not require an account.

The files populate `window.ADASTRA_ANSWER_LISTS`, keyed by category name. To add an answer, add it to the matching category array; multiword entries are accepted and normalized by the game. Keep the corresponding script included in `index.html` and the Pages workflow.

## Data sources and attribution

- **WordNet 3.0** is used in several general-vocabulary catalogs. Its required license notice follows:

  > Permission to use, copy, modify and distribute this software and database and its documentation for any purpose and without fee or royalty is hereby granted, provided that you agree to comply with the following copyright notice and statements, including the disclaimer, and that the same appear on ALL copies of the software, database and documentation, including modifications that you make for internal use or for distribution.
  >
  > WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved.
  >
  > THIS SOFTWARE AND DATABASE IS PROVIDED "AS IS" AND PRINCETON UNIVERSITY MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR IMPLIED. BY WAY OF EXAMPLE, BUT NOT LIMITATION, PRINCETON UNIVERSITY MAKES NO REPRESENTATIONS OR WARRANTIES OF MERCHANTABILITY OR FITNESS FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF THE LICENSED SOFTWARE, DATABASE OR DOCUMENTATION WILL NOT INFRINGE ANY THIRD PARTY PATENTS, COPYRIGHTS, TRADEMARKS OR OTHER RIGHTS.
  >
  > The name of Princeton University or Princeton may not be used in advertising or publicity pertaining to distribution of the software and/or database. Title to copyright in this software, database and any associated documentation shall at all times remain with Princeton University and LICENSEE agrees to preserve same.
  >
  > See the [WordNet license page](https://wordnet.princeton.edu/license-and-commercial-use).
- **FoodOn** food-product labels are adapted from [FoodOntology/foodon](https://github.com/FoodOntology/foodon), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **MACULA Hebrew Linguistic Datasets**: “MACULA Hebrew Linguistic Datasets, available at https://github.com/Clear-Bible/macula-hebrew/.” The dataset is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Wikidata** labels and alternate names are available under [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing). Wikidata supplies the media, people, music, Bible, and weaponry names.
- **Vehicle Makes & Models** data is adapted from [gor3a/vehicle-makes-models](https://github.com/gor3a/vehicle-makes-models). The database is licensed under the [Open Data Commons Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/); this attribution and license apply to the derived vehicle catalog.
- **GeoNames** data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and requires attribution. Space data sources are described above.

The bundled screen-media list is derived from Wikidata; IMDb datasets were not included.

## Publish on GitHub Pages

1. Push these project files to the repository's `main` branch.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. The **Deploy AdAstra to GitHub Pages** workflow publishes the game on pushes to `main`. It stages the static game files and bundled geography data, not the Python tools or other repository files.
4. Open the Pages URL shown in the workflow run or under **Settings → Pages**. For a project repository, it is typically `https://OWNER.github.io/REPOSITORY/`.

The page uses relative paths for its stylesheet and script, so it works from a project subpath as well as a root-domain Pages site. Google Fonts are optional; system font fallbacks are included.

## Curate answer lists

GitHub Pages serves static files and cannot execute Python. Run the answer pipeline locally:

```bash
python -m pip install -r requirements.txt
python pipeline.py --category "Fictional Bears" --output bears.json
```

Geography bundles GeoNames country/capital data and populated-place names from `cities5000` across `geography.js` and `geography-answers.js`; GeoNames data is licensed under CC BY 4.0 and requires attribution.

You can also provide answers with `--input` (CSV, JSON, or newline-delimited text), repeat `--answer`, and map variants with `--aliases`. To run it on GitHub instead, use **Actions → Curate category answers → Run workflow**. The resulting `answers.json` is available as a workflow artifact; it is not automatically added to the game or published by Pages. Thanks for playing!
