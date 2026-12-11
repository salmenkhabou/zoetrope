# Zoetrope — Salmen Khabou's portfolio

An interactive 3D portfolio: a tower of website screens you scroll down through, until each project comes off the wall one at a time.

Live: https://salmen-zoetrope.netlify.app

## Run it locally

It's a static site with no build step. Serve the folder and open it in a browser:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## What lives where

| Path | What it is |
|---|---|
| `index.html` | Page, overlays, the case-study sheet and the About sheet |
| `projects/index.html` | Plain list of every project (no 3D), generated from `data/projects.js` |
| `style.css` | All styles |
| `app.js` | The three.js scene: tower, floor, figure, camera path and scroll logic |
| `data/projects.js` | Projects shown on the wall, their case studies, and contact links |
| `resume.html` | The CV as a web page (also the source of the PDF) |
| `assets/screens/` | Wall textures, 640 px wide WebP (top of each page) |
| `assets/screens-hd/` | The screen that comes off the wall, 1024 px wide WebP |
| `assets/full/` | Full-page captures shown by "Step inside" (WebP) |
| `assets/models/Soldier.glb` | The figure (Mixamo soldier from the three.js examples), stripped to the idle animation and meshopt-compressed |
| `vendor/` | three.js r170, the glTF loader and the meshopt decoder |
| `tools/` | Scripts for captures, textures, the CV PDF and test screenshots |

## Add or change a project

1. Capture the site (needs Node and Playwright: `npm i -D playwright && npx playwright install chromium`):
   `node tools/capture.mjs captures myproject=https://example.com`
2. Make the textures (needs Pillow: `pip install pillow`):
   `python3 tools/prep.py captures/myproject.png myproject`
3. Add an entry with `id: "myproject"` to `data/projects.js`. Set `featured: true` for it to come off the wall; the order of the list is the order of the tour (9 featured projects fit best).
4. Run `node tools/build-projects-page.mjs` to refresh the plain projects page (Netlify also runs it on every deploy).

## Update the CV

Edit `resume.html`, then run `node tools/cv-pdf.mjs` to rebuild `assets/Salmen_Khabou_CV.pdf`. Keep it to two A4 pages.

## Deploy

The Netlify project `salmen-zoetrope` is linked to this repository: every push to `main` runs `node tools/build-projects-page.mjs` and publishes the folder (see `netlify.toml`). If a device has no WebGL, the 3D page sends visitors to `/projects/` instead.

## Credits

three.js (MIT). Figure: the Soldier model from the three.js examples (Mixamo). Screens are captures of projects by Salmen Khabou.
