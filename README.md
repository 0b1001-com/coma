# coma portfolio

Static portfolio site (no build step): plain HTML, CSS, vanilla JS, and `<model-viewer>` for 3D.

## Run locally
Open `index.html` directly in a browser (`file://`), or serve locally:
```
npx serve .        # or: python3 -m http.server 8000
```

## Edit content
Everything editable lives in `data/projects.js` (`window.PROJECTS`): About text, contact, socials, toolkit, and every project (title, software, description, models, images, gallery, accordion sections). Add, edit, or remove items there without changing layout code.

## Replace placeholders with final assets
- `public/brand/` – `coma_logo.svg`, `coma_wordmark.svg`, `arrow.svg`, `cursor-next.svg`, `cursor-back.svg`, and `og-share.png` (1200x630)
- `public/docs/CynthiaMaeMirar_ResumeCV.pdf`
- `public/models/*.glb` (Draco-compressed GLB models)
- `public/projects/<category>/<piece>/*.webp` (and `.mp4` / `.webm` loop for KonTEXTo)

## Deploy (GitHub Pages)
1. Push to a GitHub repo named `coma-portfolio` on `main`.
2. Repo Settings > Pages > Source: **GitHub Actions**.
3. Site goes live at `https://<username>.github.io/coma-portfolio/` after each push.
4. Replace `YOUR-USERNAME` in `robots.txt` and `sitemap.xml` if needed.

## Get discovered
Add the site to Google Search Console and submit `sitemap.xml`. Put the link in your Instagram, ArtStation, GitHub, and LinkedIn bios. A custom domain (Settings > Pages) helps long-term.
