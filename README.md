# Abhiyanta Design Lab 4 — COEP editorial edition
Five independent Lab 3 designs, now with campus photographs, official Pratyush artwork, publication profile, more specific campus editorials and contribution invitation. All original interactions retained.

## Run
`python3 launch_all.py` — hub on 8000, themes 8001–8005.

## Cache authentic assets
`python3 fetch_all_assets.py` downloads once and copies to all themes. Optional Pillow optimizes images. On Ubuntu install using a virtual environment, or `sudo apt install python3-pil`. Sources are in each assets/images/sources.json; approved team images can be put in the first theme assets/images folder under these filenames. Failed downloads leave remote references and fallbacks. No image binaries could be fetched in the build environment.

## Deploy
Publish this directory including .nojekyll via GitHub Pages (main/root). Only HTML/CSS/JS is needed at runtime.

## Editorial integrity
Official 110th edition theme and archive names sourced from https://abhiyanta.coeptech.ac.in/. New campus reflections are original sample copy for student recruitment, not published articles or an official endorsement. See each credits.html for authors, licenses and sources.
