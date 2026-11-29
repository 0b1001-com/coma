# coma — Portfolio Website

Personal portfolio website for **Cynthia Mae I. Mirar** (*coma*), a Philippine-based multidisciplinary artist working across **3D modeling**, **game development**, **graphic design**, and **illustration**.

Built with plain HTML, CSS, vanilla JavaScript (no framework or build step), and Google's `<model-viewer>` web component for interactive `.glb` 3D showcases.

## View Live

- **Production (GitHub Pages):** https://0b1001-com.github.io/coma/
- **Run locally (recommended for 3D models):**
  ```powershell
  npx serve .
  ```
  Then open the local URL printed in your terminal (e.g., `http://localhost:3000`).  
  *(You can also use the VS Code **Live Server** extension. Opening `index.html` directly via `file://` loads the layout and images, but browsers block `.glb` 3D model loading over `file://` due to CORS.)*

## Edit Content

All editable content lives in [`data/projects.js`](data/projects.js) (`window.PROJECTS`):
- About text, contact email, resume link, and social links
- `CURRENT TOOLKIT` marquee items
- All portfolio items across `3d-art`, `games`, `graphic-design`, and `illustration`

Layout spacing and landing 3D frost/blur controls live in CSS variables at the top of [`css/style.css`](css/style.css), and 3D camera/zoom limits live in `MODEL_VIEW` inside [`js/main.js`](js/main.js).

## Assets Structure

- `public/brand/` – `coma_logo.svg`, `coma_wordmark.svg`, `arrow.svg`, `cursor-next.svg`, `cursor-back.svg`, `og-share.png`
- `public/docs/CynthiaMaeMirar_ResumeCV.pdf` – Resume/CV PDF
- `public/models/*.glb` – 3D models for Landing and `3D Art`
- `public/projects/<category>/<piece>/*.webp` – optimized WebP renders/images (plus `.mp4`/`.webm` loop for KonTEXTo)

## Deploy (GitHub Pages)

1. In the GitHub repository (`0b1001-com/coma`), go to **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Pushing to `main` automatically runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml) and publishes the site to https://0b1001-com.github.io/coma/.
