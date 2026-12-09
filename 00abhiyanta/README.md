# Abhiyanta | The living journal — v5 subtle editorial spotlight

A responsive editorial redesign built using HTML, CSS and vanilla JavaScript. No frameworks, packages, API keys, server, or build step needed. This is an unofficial student evaluation concept, not an official publication.

## Quick local preview

Open `index.html` in a browser or run `python3 -m http.server 8000` from this folder and visit `http://localhost:8000`.

## Get the genuine images locally before deployment

The demo references the verified COEP crest, Abhiyanta profile logo, Pratyush artwork, Rathin/Adhyant/Advay archive covers, and a Creative Commons campus photograph. The authoring environment could not download them; the remote image references are included, not the image bytes. If a remote image fails, CSS/text fallbacks preserve the layout.

1. From your terminal in this folder, optionally run `python3 -m pip install Pillow` for image optimization.
2. Run `python3 tools/fetch_assets.py`. It downloads the images and updates index.html to use local files for every successful download. No runtime dependencies are added. Check the output for any failures.
3. For anything that fails (particularly the LinkedIn logo URL, which may expire), ask the team for the approved file. Put it in `assets/images/` using the corresponding filename in `assets/images/sources.json`, then run the script again. Verify every image visually. Ask the team to confirm reuse of their artwork and logo before public publication.
4. Review `credits.html`. Use original brand assets, not generated logo substitutes.

## Deploy and share (Netlify Drop)

- Open https://app.netlify.com/drop and sign in if prompted. Drag the extracted website folder (the folder directly containing `index.html`) into the drop zone. No build command is required.
- Netlify supplies an HTTPS public URL. Optionally rename the site to an available name such as `abhiyanta-editorial-demo`.
- Check the link on mobile and in an incognito window before sending it to your seniors. This authoring environment cannot publish to your account; no public link has been created.
- The `noindex` meta tag discourages search engine indexing but does not provide access control.

## What to demonstrate

- Hover over a feature card for 170 ms: it lifts 3 px as other editorial surfaces soften with a 1.15 px blur and slight fade. Navigation remains sharp.
- The Focus button disables the effect and remembers the preference. Touch and reduced-motion devices skip it automatically. Keyboard navigation remains unblurred.
- The article panel uses a short entrance transition and a reading-progress line when scrolling is needed.

- Printed-magazine aesthetic, bilingual masthead, real edition art sources and responsive navigation.
- Featured article reader and separate sample desk panels, keyboard accessible native dialogs.
- Save an article and open the reading list. Local storage keeps the selection without accounts.
- Mini crossword: answer validation, reveal one letter, reset, keyboard navigation and local progress.
- Paper / night mode, with saved preference and reduced-motion support.
- Archive cover viewer and official 110th-edition reader link.

## Project layout

`index.html` is the landing page; `css/style.css` contains the original layout and v3 refinements; `js/main.js` implements interactions; `assets/images/sources.json` maps genuine image sources; `tools/fetch_assets.py` is optional preparation tooling; `credits.html` records attribution.

## Prior V3 verification and limitations

Syntax checked with Node; Chromium inline-document tests at 1440, 390, and 320 CSS pixels confirmed zero horizontal overflow and no JS exceptions. Tested opening/closing dialogs, bookmarks, crossword hint and solution checking, theme toggle, and storage calls with an in-memory storage mock. The browser's navigation restrictions prevented end-to-end testing from an HTTP/file URL and real localStorage reload testing. Remote image loading was not verified in the browser. Test the actual hosted site before evaluation. No Lighthouse score is claimed. All sample content is intentionally labeled; no submissions, backend or accounts are implemented.

## V4 verification and portable demo

Chromium tests used the HTML, CSS and JS in an inline page with external images deliberately blocked. Confirmed spotlight activation, 1.15 px blur, switching between feature cards, puzzle opening and hint, clearing on dialog open, focus toggle, dark-mode spotlight, saved story, reduced-motion behavior, and no horizontal overflow on 320/390/1440 px viewports. No JavaScript errors in those tests. Mobile reader progress indicator appeared for overflowing text. Real remote artwork, device-specific rendering and performance scores remain unverified.

For a downloadable single-file demo for Google Drive, run `python3 tools/make_standalone.py` after fetching approved images. It embeds CSS, JS and available local image files, plus asset credits. Unavailable images remain remote references with fallbacks; the main UI does not require the internet. Browser local-file storage behavior varies. Download the HTML from Drive and open it in a browser; Drive preview itself does not execute the website.

## V5 Subtle — GitHub Pages

Original V5 layout and content, without Cinema mode or V6 features. Hover for 170 ms to lift the card 3 px and gently soften nearby editorial sections. The Subtle toggle turns the effect on or off. No viewport size gate; mouse/pen hover-capable devices only, with reduced-motion support. The existing article reader, crossword, archive, bookmarks and two themes are preserved.

For GitHub Pages: upload the extracted contents (not the enclosing folder) to the publishing branch/folder, including `.nojekyll`. In Settings > Pages select the correct source. CSS and JS use relative, versioned URLs to avoid stale cached assets. Hard refresh after deployment. If the effect is off, click Focus off to enable Subtle. Touch and reduced-motion users do not receive the hover effect. The live GitHub Pages URL is not verified here.
