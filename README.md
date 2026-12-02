<div align="center">

  <br />

  <p>
    <img src="public/brand/coma_logo.svg" alt="coma logo" height="52" />
    &nbsp;&nbsp;&nbsp;
    <img src="public/brand/coma_wordmark.svg" alt="coma wordmark" height="40" />
  </p>

  <h3>coma — portfolio</h3>

  <p>
    Personal portfolio website for <strong>coma</strong>, a Philippine-based multidisciplinary artist working across<br />
    <strong>3D Modeling</strong> · <strong>Game Development</strong> · <strong>Graphic Design</strong> · <strong>Illustration</strong>
  </p>

  <p>
    <a href="https://0b1001-com.github.io/coma/"><img src="https://img.shields.io/badge/Live_Site-2b22ee?style=for-the-badge&logoColor=white" alt="Live Site" /></a>
    <a href="mailto:coma.cmmirar@gmail.com"><img src="https://img.shields.io/badge/Email-111111?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" /></a>
    <a href="public/docs/CynthiaMaeMirar_ResumeCV.pdf"><img src="https://img.shields.io/badge/Resume_%2F_CV-2b22ee?style=for-the-badge" alt="Resume / CV" /></a>
  </p>

  <p>
    <a href="https://www.instagram.com/nau________coma?utm_source=ig_web_button_share_sheet&bqrl=ZDNlZDc0MzIxNw==">Instagram (@nau________coma)</a> &nbsp;·&nbsp;
    <a href="https://www.artstation.com/user0b1001">ArtStation (user0b1001)</a> &nbsp;·&nbsp;
    <a href="https://github.com/0b1001-com">GitHub (0b1001-com)</a> &nbsp;·&nbsp;
    <a href="https://www.linkedin.com/in/cynthia-mae-mirar-591930374/">LinkedIn</a>
  </p>

  <br />

</div>

---

## Visual Approach & Creative Process

> *a design treated like an act of resistance against the increasingly tailored and predictable aesthetics of AI.*
>
> the development of this project was assisted by Gemini 4 Hydrogen, but the design itself was conceptualized and prototyped in Figma before development. i kept going back and forth between Figma and the actual website, changing things whenever they didn't feel right to my taste. no shit, it wasn't a linear process. i had to redefine steps multiple times, and revisit things i thought were already finished.
>
> i guess this project made me realize that whatever AI can achieve right now, it ONLY becomes more meaningful and fulfilling when there's still a human being behind the decisions. it's not necessarily about how close you can get to perfection, but how much of yourself you can put into something. maybe even the imperfections are part of it. they're a reminder that someone actually made these decisions, changed their mind, got frustrated, and tried again. a reality check that there's a person behind the screen.
>
> and really, what a time it is to be alive. RIGHT!  what a time to be in your prime, living in an era where you practically have the world at your fingertips. you have access to so many tools, resources, and endless possibilities, and yet, somehow, you can still feel so far from doing anything meaningful with them. what is that force stopping you from becoming the next big thing? is it fear? is it yourself? oh, i wonder...
>
> basically, this portfolio is also a product of my existential crisis. a little documentation of trying to make something of myself while living in a time where it feels like everything is already possible.

---

## Design & Interaction

| Aspect | Approach |
| :--- | :--- |
| **Editorial Identity & Palette** | Crisp `#ffffff` gallery surfaces, high-contrast `#111111` body copy (`Archivo`), bold `#2b22ee` electric-blue accents, and `Anton` / `Impact` display titles. |
| **Spatial Navigation** | Visitors can drag horizontally (or use the `SWIPE/DRAG RIGHT` pill) to morph smoothly between the **Landing** bio/toolkit view and the **Work** gallery, or jump directly to any discipline from the fixed top bar. |

---

## Interactive Showcases

Each discipline has its own custom-built 3D presentation and interaction.

| Discipline | Module | Experience |
| :--- | :--- | :--- |
| **3D Art** | `<model-viewer>` | Full-bleed, rotatable and zoomable `.glb` turntable carousel with blurred side previews, overhead contact shadows, and a fullscreen render viewer. |
| **Game Development** | [`js/games-computer.js`](js/games-computer.js) | Interactive 3D retro computer (`computer.glb`) with live procedural CRT static, clickable mechanical keys with synthesized Web Audio switch clicks, and an almond-eye transition into an interactive Win95-inspired OS desktop for *KonTEXTo*. |
| **Graphic Design** | [`js/gd-book.js`](js/gd-book.js) | Custom 3D open-spread book (`book.glb`) with spine-pinned curved page turns, synthesized paper-flip audio, unstretched poster UVs, and a FlipHTML5-style diagonal page-peel on mobile. |
| **Illustration** | [`js/ill-frame.js`](js/ill-frame.js) | Museum-style 3D framed paintings (`frame_portrait.glb` and `frame_landscape.glb`) that match each artwork's aspect ratio, preserve true sRGB colors (`toneMapped: false`), and switch to pinch-zoom and swipe navigation on mobile. |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core** | Semantic HTML5 · Modular CSS3 (custom properties, responsive grid/flexbox, `@media` breakpoints) · Vanilla ES Modules (zero framework or bundler overhead) |
| **3D & Graphics** | [Three.js](https://threejs.org/) (`0.170.0` — `GLTFLoader`, `OrbitControls`, `RoomEnvironment`, `VSMShadowMap`, procedural `<canvas>` textures) · [`@google/model-viewer`](https://modelviewer.dev/) (`3.5.0`) |
| **Audio & Media** | Web Audio API (synthesized mechanical key clicks and paper page-flip sound effects) · WebP-optimized artwork and renders |
| **Deployment** | GitHub Actions → GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) |

---

## Run Locally

Because browsers restrict `.glb` ES module and asset loading over `file://`, serve the project folder over HTTP.

Using Node.js:

```powershell
npx serve .
```

Or using Python:

```powershell
python -m http.server 4173
```

---

## Project Structure

```text
coma/
├── index.html
├── data/
│   └── projects.js
├── js/
│   ├── main.js
│   ├── games-computer.js
│   ├── gd-book.js
│   └── ill-frame.js
├── css/
│   └── style.css
└── public/
    ├── brand/
    │   ├── coma_logo.svg
    │   ├── coma_wordmark.svg
    │   └── cursors and arrow SVG icons
    ├── models/
    │   └── .glb 3D assets
    ├── projects/
    │   └── .webp artwork and renders
    └── docs/
        └── CynthiaMaeMirar_ResumeCV.pdf
```

### Key Files

| File | Purpose |
| :--- | :--- |
| [`index.html`](index.html) | App shell, import map, metadata, and fullscreen viewer dialog. |
| [`data/projects.js`](data/projects.js) | Single source of truth for bio, socials, toolkit marquee, and all project entries. |
| [`js/main.js`](js/main.js) | Navigation, drag-to-morph transitions, Win95 OS desktop, fullscreen viewer, and mobile interactions. |
| [`js/games-computer.js`](js/games-computer.js) | Interactive 3D computer (`computer.glb`). |
| [`js/gd-book.js`](js/gd-book.js) | Interactive 3D page-flip book (`book.glb`). |
| [`js/ill-frame.js`](js/ill-frame.js) | Museum-style 3D frame gallery (`frame_portrait.glb`, `frame_landscape.glb`). |
| [`css/style.css`](css/style.css) | Layout, typography, responsive rules, and blue `#contact` footer. |
