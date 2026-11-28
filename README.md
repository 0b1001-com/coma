# coma portfolio

Static portfolio site (no build step): HTML, CSS, vanilla JS, `<model-viewer>` for 3D.

## Run locally
`data/projects.json` is loaded with `fetch`, so use a local server (not double-click):
```
npx serve .        # or: python3 -m http.server 8000
```

## Edit content
Everything editable lives in `data/projects.json`: About text, contact, socials, toolkit, and every project (title, software, description, models, images, gallery, accordion sections). Add or remove items there; no layout code changes.

## Add your assets (replace the placeholders)
- `public/brand/` – swap placeholder SVGs for your logo, wordmark, character, arrow; add `og-share.png` (1200x630)
- `public/docs/CynthiaMaeMirar_ResumeCV.pdf`
- `public/models/*.glb`
- `public/projects/<category>/<piece>/*.webp` (and `.mp4`/`.webm` loop for KonTEXTo)

## Deploy (GitHub Pages)
1. Push to a GitHub repo named `coma-portfolio` on `main`.
2. Repo Settings > Pages > Source: **GitHub Actions**.
3. Site goes live at `https://<username>.github.io/coma-portfolio/` after each push.
4. Replace `YOUR-USERNAME` in `robots.txt` and `sitemap.xml`.

## Get discovered
Add the site to Google Search Console and submit `sitemap.xml`. Put the link in your Instagram, ArtStation, GitHub and LinkedIn bios. A custom domain (Settings > Pages) helps long-term.
