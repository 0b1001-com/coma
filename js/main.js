(function () {
  const DATA = window.PROJECTS;
  if (!DATA) return;

  const { profile: P, toolkit: T, categories: C } = DATA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  };

  const viewLanding = document.getElementById("view-landing");
  const viewWork = document.getElementById("view-work");
  const selectedEl = document.getElementById("selected");
  const filterEl = document.getElementById("filter");
  const pillBtn = document.getElementById("pill");
  const pillText = $(".pill-text", pillBtn);
  const brandLink = document.getElementById("brandLink");
  const viewer = document.getElementById("viewer");
  const vimg = document.getElementById("vimg");
  const vcount = document.getElementById("vcount");
  const vback = document.getElementById("vback");

  const sectionIds = C.map(c => c.id);
  const state = {
    view: "landing",
    activeSection: sectionIds[0],
    gamesState: "a",
    idx: Object.fromEntries(C.map(c => [c.id, 0]))
  };

  /* ------------------------------------------------------------------
   * 1. Build Landing View
   * ------------------------------------------------------------------ */
  const marqueeHTML = (items, rev, extraCls) => {
    const unit = items.map(item => `<span>${item}</span>`).join("");
    const group = unit + unit + unit;
    return `<div class="marq ${extraCls}${rev ? " rev" : ""}"><div class="marq-track"><div class="marq-group">${group}</div><div class="marq-group" aria-hidden="true">${group}</div></div></div>`;
  };

  viewLanding.innerHTML = `
    <div class="land">
      <div class="land-intro">
        <div class="about">${P.about.map(p => `<p>${p}</p>`).join("")}</div>
        <div class="contact">
          <span class="h">CONTACT:</span>
          <div class="contact-info">
            <span class="email-copy-wrap land-email-wrap">
              <button type="button" class="land-email" aria-label="Copy email ${P.email}">${P.email}</button>
              <span class="email-copied-toast is-dark" role="status" aria-live="polite">Email copied</span>
            </span>
            <span class="email-copy-wrap resume-copy-wrap">
              <button type="button" class="resume-link" aria-label="Resume/CV — Email me at ${P.email}">Resume/CV</button>
              <span class="email-copied-toast is-dark" role="status" aria-live="polite">Email me at ${P.email}</span>
            </span>
          </div>
        </div>
      </div>
      <div class="hero" aria-hidden="true">
        <model-viewer
          src="${P.landingModel}"
          auto-rotate
          auto-rotate-delay="0"
          rotation-per-second="20deg"
          camera-orbit="32deg 74deg 112%"
          autoplay
          disable-zoom
          interaction-prompt="none"
          shadow-intensity="0"
          alt="">
        </model-viewer>
        <div class="frost"></div>
        <img class="word" src="public/brand/coma_wordmark.svg" alt="COMA">
      </div>
      <img class="character" src="public/brand/coma_logo.svg" alt="Hand-drawn character with black bob hair and big eyes">
      <div class="tools">
        <div class="h">CURRENT TOOLKIT:</div>
        ${marqueeHTML(T.row1, false, "marq-row1")}
        ${marqueeHTML(T.row2, true, "marq-row2")}
      </div>
    </div>
  `;

  /* ------------------------------------------------------------------
   * 2. Build Work View Sections & Single Connect Footer
   * ------------------------------------------------------------------ */
  // 3D Art camera & zoom limits (adjust default, min, and max here)
  const MODEL_VIEW = {
    defaultOrbit: "32deg 74deg 150%",
    minOrbit: "auto 10deg 50%",
    maxOrbit: "auto 165deg 150%",
    defaultFov: "42deg",
    minFov: "16deg",
    maxFov: "55deg"
  };

  function resetModelCamera(mv, instant = false) {
    if (!mv) return;
    mv.cameraOrbit = MODEL_VIEW.defaultOrbit;
    mv.fieldOfView = MODEL_VIEW.defaultFov;
    mv.cameraTarget = "auto auto auto";
    if (instant && typeof mv.jumpCameraToGoal === "function") {
      mv.jumpCameraToGoal();
    }
  }

  function createModelEl(item) {
    const mv = document.createElement("model-viewer");
    mv.setAttribute("src", item.model);
    if (item.poster) mv.setAttribute("poster", item.poster);
    mv.setAttribute("camera-controls", "");
    mv.setAttribute("disable-pan", "");
    mv.setAttribute("bounds", "tight");
    mv.setAttribute("auto-rotate", "");
    mv.setAttribute("auto-rotate-delay", "0");
    mv.setAttribute("rotation-per-second", "16deg");
    mv.setAttribute("autoplay", "");
    mv.setAttribute("camera-orbit", MODEL_VIEW.defaultOrbit);
    mv.setAttribute("min-camera-orbit", MODEL_VIEW.minOrbit);
    mv.setAttribute("max-camera-orbit", MODEL_VIEW.maxOrbit);
    mv.setAttribute("field-of-view", MODEL_VIEW.defaultFov);
    mv.setAttribute("min-field-of-view", MODEL_VIEW.minFov);
    mv.setAttribute("max-field-of-view", MODEL_VIEW.maxFov);
    mv.setAttribute("touch-action", "pan-y");
    mv.setAttribute("shadow-intensity", "0.35");
    mv.setAttribute("interaction-prompt", "auto");
    mv.setAttribute("alt", `${item.title} 3D model`);
    return mv;
  }

  function buildGameBg(item) {
    if (item.video || item.webm) {
      return `<video autoplay muted loop playsinline poster="${item.poster}">
        ${item.webm ? `<source src="${item.webm}" type="video/webm">` : ""}
        ${item.video ? `<source src="${item.video}" type="video/mp4">` : ""}
      </video>`;
    }
    return `<img src="${item.poster}" alt="${item.title} artwork">`;
  }

  C.forEach(cat => {
    const sec = el("section", "work-section");
    sec.id = cat.id;

    if (cat.id === "games") {
      sec.classList.add("section-games");
      sec.dataset.gstate = state.gamesState;
      const g = cat.items[0];
      const icons = g.icons || {};

      const grid = el("div", "games-grid");

      // State A: Interactive 3D Computer
      const stateA = el("div", "games-state games-a");
      const gamesHead = el("div", "games-head");
      gamesHead.append(
        el("h3", "games-title", g.title || "KonTEXTo"),
        el("p", "games-desc", g.tagline || "")
      );
      const stageWrap = el("div", "games-stage");
      const gamesGuide = el("p", "games-guide");
      const gamesGuideMq = window.matchMedia("(max-width: 768px)");
      const updateGamesGuide = () => {
        gamesGuide.textContent = gamesGuideMq.matches
          ? "(drag: rotate  ·  pinch: zoom  ·  tap screen: open project)"
          : "(left drag: rotate  ·  scroll: zoom  ·  click screen: open project)";
      };
      updateGamesGuide();
      gamesGuideMq.addEventListener("change", updateGamesGuide);
      const fallbackBtn = el(
        "button",
        "games-fallback-btn",
        `<span>About Project +</span>`
      );
      fallbackBtn.type = "button";
      fallbackBtn.addEventListener("click", () => setGamesState("b"));
      stateA.append(gamesHead, stageWrap, gamesGuide, fallbackBtn);

      // State B: Fullscreen Blue Computer OS Desktop + Draggable Win95 Windows
      const stateB = el("div", "games-state games-b");
      const desktop = el("div", "os-desktop");

      const iconsLeft = el("div", "os-icons-cluster");
      const row1 = el("div", "os-icons-row");
      const row2 = el("div", "os-icons-row os-icons-row-2");

      const winLayer = el("div", "os-windows");
      const openWindows = new Map();
      let winZ = 10;

      function getSectionHTML(label) {
        const found = (g.sections || []).find(s => s.label.toLowerCase().includes(label));
        return found ? found.html : "";
      }

      function buildWindowContent(key) {
        if (key === "about") return getSectionHTML("about");
        if (key === "features") return getSectionHTML("features");
        if (key === "contribution") return getSectionHTML("contribution");
        if (key === "collaborators") {
          const head = g.copyright || "Ravcynolkir c. 2026";
          return `<div class="win-collab-list"><p class="win-collab-head win-red-u">${head}</p>${(g.collaborators || []).map(n => `<p class="win-collab-name">${n}</p>`).join("")}</div>`;
        }
        if (key === "gallery") {
          const imgs = g.gallery || [];
          let curIdx = 0;

          const wrap = el("div", "win-gallery");
          const topBar = el("div", "win-gallery-top");
          const counter = el("span", "win-gallery-count");
          const fsBtn = el("button", "win-gallery-fs", "View Full Screen [ ]");
          fsBtn.type = "button";
          fsBtn.addEventListener("click", () => openViewer(imgs, curIdx, fsBtn));
          topBar.append(counter, fsBtn);

          const stage = el("div", "win-gallery-stage");
          const prevBtn = el("button", "win-gallery-nav", "‹");
          prevBtn.type = "button";
          prevBtn.setAttribute("aria-label", "Previous screenshot");

          const im = el("img");
          im.tabIndex = 0;
          im.addEventListener("click", () => openViewer(imgs, curIdx, im));
          im.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openViewer(imgs, curIdx, im);
            }
          });

          const nextBtn = el("button", "win-gallery-nav", "›");
          nextBtn.type = "button";
          nextBtn.setAttribute("aria-label", "Next screenshot");

          function renderSlide() {
            if (!imgs.length) return;
            im.src = imgs[curIdx];
            im.alt = `${g.title} screenshot ${curIdx + 1}`;
            counter.textContent = `${curIdx + 1} / ${imgs.length}`;
          }

          prevBtn.addEventListener("click", () => {
            curIdx = (curIdx - 1 + imgs.length) % imgs.length;
            renderSlide();
          });
          nextBtn.addEventListener("click", () => {
            curIdx = (curIdx + 1) % imgs.length;
            renderSlide();
          });

          renderSlide();
          stage.append(prevBtn, im, nextBtn);
          wrap.append(topBar, stage);
          return wrap;
        }
        return "";
      }

      function clampWinPos(win) {
        const dw = desktop.clientWidth;
        const dh = desktop.clientHeight;
        const ww = win.offsetWidth;
        const wh = win.offsetHeight;
        const maxL = Math.max(0, dw - ww);
        const maxT = Math.max(0, dh - wh);
        const curL = parseFloat(win.style.left);
        const curT = parseFloat(win.style.top);
        if (!Number.isNaN(curL)) win.style.left = `${Math.max(0, Math.min(maxL, curL))}px`;
        if (!Number.isNaN(curT)) win.style.top = `${Math.max(0, Math.min(maxT, curT))}px`;
      }

      window.addEventListener("resize", () => {
        openWindows.forEach(w => clampWinPos(w));
      });

      function openWin95(key, title, iconSrc) {
        if (openWindows.has(key)) {
          const existing = openWindows.get(key);
          existing.style.zIndex = String(++winZ);
          clampWinPos(existing);
          return;
        }

        const win = el("div", "win95-win");
        win.dataset.winKey = key;
        const offsetIdx = openWindows.size;
        win.style.zIndex = String(++winZ);

        const bar = el("div", "win95-titlebar");
        const titleWrap = el("span", "win95-title-wrap");
        if (iconSrc) {
          const iconImg = el("img", "win95-title-icon");
          iconImg.src = iconSrc;
          iconImg.alt = "";
          titleWrap.append(iconImg);
        }
        titleWrap.append(el("span", "win95-title", title));
        const closeBtn = el("button", "win95-close", "×");
        closeBtn.type = "button";
        closeBtn.setAttribute("aria-label", `Close ${title}`);
        closeBtn.addEventListener("click", e => {
          e.stopPropagation();
          win.remove();
          openWindows.delete(key);
        });
        bar.append(titleWrap, closeBtn);

        const body = el("div", "win95-body");
        const content = buildWindowContent(key);
        if (typeof content === "string") body.innerHTML = content;
        else body.append(content);

        // Bring to front on click
        win.addEventListener("pointerdown", () => {
          win.style.zIndex = String(++winZ);
        });

        // Draggable by title bar only (cannot be closed by clicking outside)
        let draggingWin = false;
        let wx = 0;
        let wy = 0;
        let startLeft = 0;
        let startTop = 0;

        bar.addEventListener("pointerdown", e => {
          if (e.target.closest("button")) return;
          e.preventDefault();
          draggingWin = true;
          wx = e.clientX;
          wy = e.clientY;
          const deskRect = desktop.getBoundingClientRect();
          const winRect = win.getBoundingClientRect();
          startLeft = winRect.left - deskRect.left;
          startTop = winRect.top - deskRect.top;
          bar.setPointerCapture(e.pointerId);
        });

        bar.addEventListener("pointermove", e => {
          if (!draggingWin) return;
          const deskRect = desktop.getBoundingClientRect();
          const maxL = Math.max(0, deskRect.width - win.offsetWidth);
          const maxT = Math.max(0, deskRect.height - win.offsetHeight);
          const nextL = Math.max(0, Math.min(maxL, startLeft + (e.clientX - wx)));
          const nextT = Math.max(0, Math.min(maxT, startTop + (e.clientY - wy)));
          win.style.left = `${nextL}px`;
          win.style.top = `${nextT}px`;
        });

        bar.addEventListener("pointerup", () => {
          draggingWin = false;
        });
        bar.addEventListener("pointercancel", () => {
          draggingWin = false;
        });

        win.append(bar, body);
        winLayer.append(win);

        const dw = desktop.clientWidth;
        const dh = desktop.clientHeight;
        const ww = win.offsetWidth;
        const wh = win.offsetHeight;
        const initL = window.innerWidth <= 640
          ? Math.max(0, (dw - ww) / 2)
          : Math.max(0, Math.min(dw - ww, dw * 0.18 + offsetIdx * 24));
        const initT = window.innerWidth <= 640
          ? Math.max(8, (dh - wh) * 0.25 + offsetIdx * 16)
          : Math.max(0, Math.min(dh - wh, dh * 0.14 + offsetIdx * 24));
        win.style.left = `${initL}px`;
        win.style.top = `${initT}px`;
        clampWinPos(win);

        openWindows.set(key, win);
      }

      function makeOsIcon(iconSrc, label, onClick, isLinkUrl = null) {
        const node = isLinkUrl ? el("a", "os-icon") : el("button", "os-icon");
        if (isLinkUrl) {
          node.href = isLinkUrl;
          node.target = "_blank";
          node.rel = "noopener noreferrer";
        } else {
          node.type = "button";
          node.addEventListener("click", onClick);
        }
        node.innerHTML = `<img src="${iconSrc}" alt=""><span>${label}</span>`;
        return node;
      }

      row1.append(
        makeOsIcon(icons.about, "about_konTEXTo", () => openWin95("about", "about_konTEXTo", icons.about)),
        makeOsIcon(icons.features, "features", () => openWin95("features", "features", icons.features)),
        makeOsIcon(icons.gallery, "gallery", () => openWin95("gallery", "gallery", icons.gallery))
      );
      row2.append(
        makeOsIcon(icons.collaborators, "collaborators", () => openWin95("collaborators", "collaborators", icons.collaborators)),
        makeOsIcon(icons.contribution, "contribution/s", () => openWin95("contribution", "contribution/s", icons.contribution))
      );
      iconsLeft.append(row1, row2);

      const exitBtn = makeOsIcon(icons.exit, "EXIT !", () => {
        openWindows.forEach(w => w.remove());
        openWindows.clear();
        setGamesState("a");
      });
      exitBtn.classList.add("os-exit");

      const viewOn = el("div", "os-viewon");
      viewOn.innerHTML = `<span class="os-bracket">[ view on</span>`;
      const itchLink = makeOsIcon(icons.itchio, "itch.io", null, g.links["itch.io"]);
      const ghLink = makeOsIcon(icons.github, "github", null, g.links.Github);
      viewOn.append(itchLink, ghLink, el("span", "os-bracket", "]"));

      desktop.append(iconsLeft, exitBtn, viewOn, winLayer);
      stateB.append(desktop);

      grid.append(stateA, stateB);
      sec.append(grid);
      viewWork.append(sec);

      // Initialize Three.js interactive computer once games-computer.js module is ready
      const bootComputer = () => {
        if (typeof window.initGamesComputer === "function") {
          fallbackBtn.hidden = true;
          window.initGamesComputer(stageWrap, g.model, () => setGamesState("b"));
          return true;
        }
        return false;
      };
      if (!bootComputer()) {
        window.addEventListener("load", bootComputer, { once: true });
      }
      return;
    }

    if (cat.id === "graphic-design") {
      sec.classList.add("section-graphic");
      const wrap = el("div", "gd-book-wrap");
      const stage = el("div", "gd-book-stage");

      // Mobile single-page FlipHTML5-style diagonal curl view + title & description below
      const mobileBook = el("div", "gd-mobile-book");
      const mobilePage = el("div", "gd-mobile-page");
      const mobileUnder = el("img", "gd-mobile-under");
      mobileUnder.alt = "";
      const mobileCanvas = document.createElement("canvas");
      mobileCanvas.className = "gd-mobile-curl-canvas";
      mobilePage.append(mobileUnder, mobileCanvas);

      const mobileMeta = el("div", "gd-mobile-meta");
      const mobileTitle = el("h3", "gd-mobile-title");
      const mobileDesc = el("p", "gd-mobile-desc");
      const mobileHint = el("span", "gd-mobile-hint", "(drag or tap page to flip)");
      mobileMeta.append(mobileTitle, mobileDesc);
      mobileBook.append(mobilePage, mobileMeta, mobileHint);

      const mImgCache = new Map();
      const getCachedImg = src => {
        if (mImgCache.has(src)) return mImgCache.get(src);
        const im = new Image();
        im.src = src;
        mImgCache.set(src, im);
        return im;
      };
      cat.items.forEach(it => getCachedImg(it.image));

      const renderMobileBook = () => {
        const item = cat.items[state.idx[cat.id]];
        if (!item) return;
        mobileUnder.src = item.image;
        mobileUnder.alt = `${item.title} poster`;
        mobileCanvas.style.display = "none";
        mobileTitle.textContent = item.title;
        mobileTitle.style.fontFamily = item.titleFont || "";
        mobileTitle.style.fontWeight = item.titleFont ? "400" : "";
        mobileTitle.style.color = item.titleColor || "";
        mobileDesc.textContent = item.description || "";
      };

      let mFlipping = false;
      let mDragging = false;
      let mDownX = 0;
      let mDownY = 0;
      let mDir = 1;
      let mProgress = 0;

      const drawCoverImg = (ctx, img, w, h) => {
        if (!img || !img.complete || !img.naturalWidth) return;
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      };

      // FlipHTML5-style diagonal corner/edge peel with cylindrical curl shading & mirrored backface
      const applyMobileCurl = (progress, dir) => {
        const p = Math.max(0, Math.min(1, progress));
        if (p <= 0.002) {
          mobileCanvas.style.display = "none";
          return;
        }
        const w = mobilePage.clientWidth || 320;
        const h = mobilePage.clientHeight || 454;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (mobileCanvas.width !== Math.round(w * dpr) || mobileCanvas.height !== Math.round(h * dpr)) {
          mobileCanvas.width = Math.round(w * dpr);
          mobileCanvas.height = Math.round(h * dpr);
        }
        mobileCanvas.style.display = "block";
        const ctx = mobileCanvas.getContext("2d");
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const curItem = cat.items[state.idx[cat.id]];
        const nextIdx = (state.idx[cat.id] + dir + cat.items.length) % cat.items.length;
        const nextItem = cat.items[nextIdx];
        const curImg = getCachedImg(curItem.image);
        const nextImg = getCachedImg(nextItem.image);

        // 1. Draw revealed next page underneath
        drawCoverImg(ctx, nextImg, w, h);

        // Diagonal fold line: sweeps across page with slight ~14deg tilt like FlipHTML5
        const t = p;
        const tilt = h * 0.24 * Math.sin(t * Math.PI * 0.9 + 0.15);
        const foldX = dir > 0 ? w * (1 - 1.28 * t) : w * (1.28 * t);
        const ax = foldX + (dir > 0 ? tilt * 0.25 : -tilt * 0.25);
        const ay = 0;
        const bx = foldX - (dir > 0 ? tilt * 0.65 : -tilt * 0.65);
        const by = h;

        // Unit normal pointing toward the peeled/revealed side
        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.hypot(dx, dy) || 1;
        let nx = -dy / len;
        let ny = dx / len;
        if ((dir > 0 && nx < 0) || (dir < 0 && nx > 0)) {
          nx = -nx;
          ny = -ny;
        }

        // 2. Soft drop shadow cast by the curling flap onto the revealed page
        ctx.save();
        const dropGrad = ctx.createLinearGradient(ax, ay, ax + nx * 42, ay + ny * 42);
        dropGrad.addColorStop(0, "rgba(0,0,0,0.34)");
        dropGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = dropGrad;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + nx * 50, by + ny * 50);
        ctx.lineTo(ax + nx * 50, ay + ny * 50);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 3. Draw current page clipped to the unpeeled side of the fold
        ctx.save();
        ctx.beginPath();
        if (dir > 0) {
          ctx.moveTo(-w, -h);
          ctx.lineTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.lineTo(-w, h * 2);
        } else {
          ctx.moveTo(w * 2, -h);
          ctx.lineTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.lineTo(w * 2, h * 2);
        }
        ctx.closePath();
        ctx.clip();
        drawCoverImg(ctx, curImg, w, h);
        ctx.restore();

        // 4. Reflect the peeled corner across the fold line to draw the curling backface flap
        const angle = Math.atan2(dy, dx);
        ctx.save();
        ctx.beginPath();
        if (dir > 0) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.lineTo(-w, h * 2);
          ctx.lineTo(-w, -h);
        } else {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.lineTo(w * 2, h * 2);
          ctx.lineTo(w * 2, -h);
        }
        ctx.closePath();
        ctx.clip();

        // Reflect transformation across line (ax, ay) -> (bx, by)
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);
        ctx.scale(1, -1);
        ctx.rotate(-angle);
        ctx.translate(-ax, -ay);

        // Clip reflected image to the original page rectangle [0..w, 0..h]
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.clip();
        drawCoverImg(ctx, curImg, w, h);

        // Translucent frosted paper wash on backface
        ctx.fillStyle = "rgba(235, 240, 250, 0.72)";
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        // 5. Cylindrical highlight & shadow along the diagonal curl
        const curlW = Math.min(w * 0.42, 130);
        const curlGrad = ctx.createLinearGradient(ax, ay, ax - nx * curlW, ay - ny * curlW);
        curlGrad.addColorStop(0, "rgba(0,0,0,0.22)");
        curlGrad.addColorStop(0.28, "rgba(255,255,255,0.48)");
        curlGrad.addColorStop(0.62, "rgba(210,220,238,0.18)");
        curlGrad.addColorStop(1, "rgba(0,0,0,0.08)");
        ctx.fillStyle = curlGrad;
        ctx.fillRect(-w, -h, w * 3, h * 3);

        ctx.restore();
        ctx.restore();
      };

      const animateMobileCurl = (fromP, toP, dir, commit) => {
        mFlipping = true;
        const dur = 760;
        const start = performance.now();
        const step = now => {
          const raw = Math.min(1, (now - start) / dur);
          const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          const p = fromP + (toP - fromP) * eased;
          applyMobileCurl(p, dir);
          if (raw < 1) {
            requestAnimationFrame(step);
          } else {
            mFlipping = false;
            if (commit) {
              state.idx[cat.id] = (state.idx[cat.id] + dir + cat.items.length) % cat.items.length;
              if (state.view === "work" && state.activeSection === cat.id) {
                updateTopBar();
              }
            }
            renderMobileBook();
          }
        };
        requestAnimationFrame(step);
      };

      mobilePage.addEventListener("pointerdown", e => {
        if (mFlipping || cat.items.length <= 1) return;
        mDragging = true;
        mDownX = e.clientX;
        mDownY = e.clientY;
        mProgress = 0;
        mDir = 1;
        e.stopPropagation();
      });

      mobilePage.addEventListener("pointermove", e => {
        if (!mDragging || mFlipping) return;
        const dx = e.clientX - mDownX;
        const dy = e.clientY - mDownY;
        if (Math.abs(dx) < 8 || Math.abs(dy) > Math.abs(dx) * 1.4) return;
        const dir = dx < 0 ? 1 : -1;
        if (dir !== mDir || mProgress === 0) {
          mDir = dir;
        }
        const w = mobilePage.clientWidth || 320;
        mProgress = Math.max(0, Math.min(1, Math.abs(dx) / (w * 0.78)));
        applyMobileCurl(mProgress, mDir);
      });

      const finishMobileDrag = e => {
        if (!mDragging) return;
        mDragging = false;
        const dx = e.clientX - mDownX;
        const dy = e.clientY - mDownY;
        if (mProgress > 0.04) {
          const commit = mProgress > 0.22;
          animateMobileCurl(mProgress, commit ? 1 : 0, mDir, commit);
          return;
        }
        if (Math.hypot(dx, dy) <= 8) {
          const rect = mobilePage.getBoundingClientRect();
          const dir = e.clientX - rect.left >= rect.width * 0.4 ? 1 : -1;
          animateMobileCurl(0, 1, dir, true);
        }
      };

      mobilePage.addEventListener("pointerup", finishMobileDrag);
      mobilePage.addEventListener("pointercancel", finishMobileDrag);
      renderMobileBook();

      const foot = el("div", "gd-book-foot");
      const viewBtn = el("button", "open", "View Full Screen [ ]");
      viewBtn.type = "button";
      viewBtn.addEventListener("click", () => {
        const item = cat.items[state.idx[cat.id]];
        openViewer(item.renders, 0, viewBtn);
      });
      const hint = el("span", "gd-book-hint", "(left drag: rotate  ·  scroll: zoom  ·  click page: flip)");
      foot.append(viewBtn, hint);

      wrap.append(stage, mobileBook, foot);
      sec.append(wrap);
      viewWork.append(sec);

      const bootBook = () => {
        if (typeof window.initGraphicBook === "function") {
          window.initGraphicBook(stage, cat.items, state.idx[cat.id], nextIdx => {
            state.idx[cat.id] = nextIdx;
            renderMobileBook();
            if (state.view === "work" && state.activeSection === cat.id) {
              updateTopBar();
            }
          });
          return true;
        }
        return false;
      };
      if (!bootBook()) {
        window.addEventListener("load", bootBook, { once: true });
      }
      return;
    }

    if (cat.id === "illustration") {
      sec.classList.add("section-illustration");
      const head = el("div", "ill-head");
      const viewBtn = el("button", "open", "View Full Screen [ ]");
      viewBtn.type = "button";
      viewBtn.addEventListener("click", () => {
        const item = cat.items[state.idx[cat.id]];
        openViewer(item.renders, 0, viewBtn);
      });
      const guide = el("p", "ill-guide", "(left drag: rotate  ·  scroll: zoom  ·  click side frames: switch)");
      head.append(viewBtn, guide);

      const stageWrap = el("div", "ill-stage-wrap");
      const frameStage = el("div", "ill-frame-stage");
      const stage = el("div", "ill-stage");
      cat.items.forEach(it => {
        const card = el("div", "ill-item");
        const img = el("img");
        img.src = it.image;
        img.alt = it.title;
        card.append(img);
        stage.append(card);
      });
      stageWrap.append(stage, frameStage);

      // Mobile Instagram-style horizontal swipe gallery (no blur/transparency)
      const mobileSwipe = el("div", "ill-mobile-swipe");
      const mobileTrack = el("div", "ill-mobile-track");
      cat.items.forEach(it => {
        const slide = el("div", "ill-mobile-slide");
        const frameBox = el("div", `ill-mobile-frame${it.pixelArt ? " is-pixel" : ""}`);
        const img = el("img");
        img.src = it.image;
        img.alt = it.title;
        frameBox.append(img);
        slide.append(frameBox);
        mobileTrack.append(slide);
      });
      mobileSwipe.append(mobileTrack);

      let mDownX = 0;
      let mDownY = 0;
      let mDragging = false;
      let mDragDx = 0;

      const updateMobileTrack = (dx = 0, animate = true) => {
        const w = mobileSwipe.clientWidth || 320;
        const offset = -state.idx[cat.id] * w + dx;
        mobileTrack.style.transition = animate ? "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
        mobileTrack.style.transform = `translate3d(${offset}px, 0, 0)`;
      };

      mobileSwipe.addEventListener("pointerdown", e => {
        mDragging = true;
        mDownX = e.clientX;
        mDownY = e.clientY;
        mDragDx = 0;
        mobileTrack.style.transition = "none";
        e.stopPropagation();
      });

      mobileSwipe.addEventListener("pointermove", e => {
        if (!mDragging) return;
        const dx = e.clientX - mDownX;
        const dy = e.clientY - mDownY;
        if (Math.abs(dy) > Math.abs(dx) * 1.4 && Math.abs(mDragDx) < 8) return;
        mDragDx = dx;
        updateMobileTrack(dx, false);
      });

      const endMobileSwipe = () => {
        if (!mDragging) return;
        mDragging = false;
        const w = mobileSwipe.clientWidth || 320;
        if (Math.abs(mDragDx) > w * 0.18) {
          const delta = mDragDx < 0 ? 1 : -1;
          state.idx[cat.id] = (state.idx[cat.id] + delta + cat.items.length) % cat.items.length;
          renderCarousel(cat);
        }
        mDragDx = 0;
        updateMobileTrack(0, true);
      };

      mobileSwipe.addEventListener("pointerup", endMobileSwipe);
      mobileSwipe.addEventListener("pointercancel", endMobileSwipe);
      window.addEventListener("resize", () => updateMobileTrack(0, false));
      sec._updateMobileTrack = () => updateMobileTrack(0, true);

      const mobileHint = el("span", "ill-mobile-hint", "(pinch: zoom  ·  swipe: switch)");

      const meta = el("div", "ill-meta");
      const illTitle = el("h3", "ill-title");
      const desc = el("p", "desc ill-desc");
      meta.append(illTitle, desc);

      const bottomGroup = el("div", "ill-bottom-group");
      bottomGroup.append(mobileHint, head, meta);

      sec.append(stageWrap, mobileSwipe, bottomGroup);

      viewWork.append(sec);

      const bootFrame = () => {
        if (typeof window.initIllustrationFrame === "function") {
          sec._illFrameApi = window.initIllustrationFrame(
            frameStage,
            cat.items,
            state.idx[cat.id],
            null,
            dir => {
              state.idx[cat.id] = (state.idx[cat.id] + dir + cat.items.length) % cat.items.length;
              renderCarousel(cat, dir);
            }
          );
          return true;
        }
        return false;
      };
      if (!bootFrame()) {
        window.addEventListener("load", bootFrame, { once: true });
      }

      renderCarousel(cat);
      return;
    }

    // Default / 3D Art carousel
    sec.classList.add("section-3d");
    const stage = el("div", "stage stage-3d");
    cat.items.forEach(it => {
      const itemWrap = el("div", "item");
      if (it.type === "model") {
        itemWrap.append(createModelEl(it));
      } else {
        const img = el("img");
        img.className = "art";
        img.src = it.image;
        img.alt = it.title;
        itemWrap.append(img);
      }
      stage.append(itemWrap);
    });
    sec.append(stage);

    const body = el("div", "section-body art-overlay");
    const topGroup = el("div", "art-top");
    const openBtn = el("button", "open", "View Render [ ]");
    openBtn.type = "button";
    openBtn.addEventListener("click", () => {
      const item = cat.items[state.idx[cat.id]];
      openViewer(item.renders, 0, openBtn);
    });
    topGroup.append(openBtn);

    const guide = el("p", "controls-guide");
    const mobileMq = window.matchMedia("(max-width: 768px)");
    const sync3dGuide = () => {
      guide.innerHTML = mobileMq.matches
        ? "(drag: rotate &nbsp;·&nbsp; pinch: zoom &nbsp;·&nbsp; tap side models: switch)"
        : "(left drag: rotate &nbsp;·&nbsp; scroll: zoom &nbsp;·&nbsp; click side models: switch)";
    };
    sync3dGuide();
    mobileMq.addEventListener("change", sync3dGuide);
    topGroup.append(guide);

    const bottomGroup = el("div", "art-bottom");
    const artTitle = el("h2", "art-title");
    const desc = el("p", "desc");
    bottomGroup.append(artTitle, desc);

    body.append(topGroup, bottomGroup);
    sec.append(body);
    viewWork.append(sec);
    renderCarousel(cat);
  });

  function wireCopyEmail(btn, toast, email) {
    if (!btn || !toast) return;
    let timer = null;
    btn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const ta = document.createElement("textarea");
          ta.value = email;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.append(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
      } catch { }
      toast.classList.add("is-visible");
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove("is-visible"), 2000);
    });
  }

  wireCopyEmail($(".land-email", viewLanding), $(".land-email-wrap .email-copied-toast", viewLanding), P.email);
  wireCopyEmail($(".resume-link", viewLanding), $(".resume-copy-wrap .email-copied-toast", viewLanding), P.email);

  // Single Connect Footer at the very end of Work view
  const footerEl = el("footer", "site-footer");
  footerEl.id = "contact";
  footerEl.innerHTML = `
    <div class="top">
      <div>
        <p>${P.open}</p>
        <span class="email-copy-wrap footer-resume-wrap">
          <button type="button" class="resume-link" aria-label="Resume/CV — Email me at ${P.email}">Resume/CV</button>
          <span class="email-copied-toast" role="status" aria-live="polite">Email me at ${P.email}</span>
        </span>
      </div>
    </div>
    <div class="links">
      <span class="h">CONNECT</span>
      <div class="links-items">
        ${Object.entries(P.socials)
        .map(([k, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer"><span>${k}</span><img src="public/brand/arrow.svg" alt="" class="social-arrow"></a>`)
        .join("")}
        <span class="footer-email-wrap">
          <button type="button" class="footer-email" aria-label="Copy email ${P.email}">${P.email}</button>
          <span class="email-copied-toast" role="status" aria-live="polite">Email copied</span>
        </span>
      </div>
    </div>
  `;
  wireCopyEmail($(".footer-email", footerEl), $(".footer-email-wrap .email-copied-toast", footerEl), P.email);
  wireCopyEmail($(".resume-link", footerEl), $(".footer-resume-wrap .email-copied-toast", footerEl), P.email);
  viewWork.append(footerEl);

  /* ------------------------------------------------------------------
   * 3. Carousel Rendering & Circular Offset Helpers
   * ------------------------------------------------------------------ */
  function circularOffset(index, active, length) {
    if (length <= 1) return 0;
    let d = index - active;
    if (d > length / 2) d -= length;
    if (d < -length / 2) d += length;
    return d;
  }

  function renderCarousel(cat, slideDir = 0) {
    const sec = document.getElementById(cat.id);
    if (!sec) return;
    const i = state.idx[cat.id];
    const items = cat.items;
    const item = items[i];

    const titleEl = $(".art-title, .ill-title", sec);
    if (titleEl) titleEl.textContent = item.title;

    const descEl = $(".desc", sec);
    if (descEl) descEl.textContent = item.description;

    let nodes = [];
    let baseCls = "item";
    if (cat.id === "graphic-design") {
      return;
    } else if (cat.id === "illustration") {
      nodes = [...$(".ill-stage", sec).children];
      baseCls = "ill-item";
      if (sec._illFrameApi) sec._illFrameApi.setIndex(i, slideDir);
      if (sec._updateMobileTrack) sec._updateMobileTrack();
    } else {
      nodes = [...$(".stage-3d", sec).children];
    }

    nodes.forEach((node, k) => {
      const d = circularOffset(k, i, items.length);
      const posCls = d === 0 ? "active" : d === -1 ? "prev" : d === 1 ? "next" : "far";
      node.className = `${baseCls} ${posCls}`;

      if (cat.id === "3d-art") {
        resetModelCamera($("model-viewer", node), true);
      }

      let downX = 0;
      let downY = 0;
      node.onpointerdown = e => {
        downX = e.clientX;
        downY = e.clientY;
      };
      node.onclick = e => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
        if (d !== 0) {
          state.idx[cat.id] = k;
          renderCarousel(cat, d);
        }
      };
    });

    if (cat.id === "3d-art") {
      const heroMv = $(".hero model-viewer", viewLanding);
      if (heroMv && item.model) {
        P.landingModel = item.model;
        if (heroMv.getAttribute("src") !== item.model) {
          heroMv.setAttribute("src", item.model);
        }
      }
    }

    if (state.view === "work" && state.activeSection === cat.id) {
      updateTopBar();
    }
  }

  function shiftCarousel(cat, delta) {
    state.idx[cat.id] = (state.idx[cat.id] + delta + cat.items.length) % cat.items.length;
    renderCarousel(cat);
  }

  /* ------------------------------------------------------------------
   * 4. Top Bar, Pill, View Switching & Scroll Tracking
   * ------------------------------------------------------------------ */
  filterEl.innerHTML = C.map(c => `<a href="#${c.id}" data-id="${c.id}">${c.label}</a>`).join("");

  filterEl.addEventListener("click", e => {
    const link = e.target.closest("a[data-id]");
    if (!link) return;
    e.preventDefault();
    goToWorkSection(link.dataset.id, true);
  });

  brandLink.addEventListener("click", e => {
    e.preventDefault();
    goToLanding(true);
  });

  function updateTopBar() {
    document.body.dataset.view = state.view;
    document.body.dataset.section = state.activeSection || "";
    document.body.dataset.gstate = state.gamesState;

    if (state.view === "landing") {
      selectedEl.innerHTML = C.map(c => {
        const first = c.items[0];
        return `<button type="button" class="sel-link" data-id="${c.id}">${first.title}</button>`;
      }).join("");
      selectedEl.querySelectorAll(".sel-link").forEach(btn => {
        btn.addEventListener("click", () => goToWorkSection(btn.dataset.id, true));
      });
    } else {
      const cat = C.find(c => c.id === state.activeSection) || C[C.length - 1];
      const item = cat.items[state.idx[cat.id]];
      selectedEl.innerHTML = `<b>${item.title}</b><small>${item.software}</small>`;
    }

    filterEl.querySelectorAll("a").forEach(a => {
      if (state.view === "work" && a.dataset.id === state.activeSection) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });

    updatePill();
  }

  function updatePill() {
    if (state.view === "landing") {
      pillBtn.hidden = false;
      pillBtn.classList.remove("is-left");
      pillText.textContent = "SWIPE/DRAG RIGHT";
      pillBtn.setAttribute("aria-label", "Swipe or drag right to enter work view");
      return;
    }

    pillBtn.hidden = true;
  }

  function setHash(hash, push = true) {
    if (push) {
      history.replaceState(null, "", `#${hash}`);
    }
  }

  /* ------------------------------------------------------------------
   * Weighted View Blend + Landing-to-3D-Art Mantis Morph
   * ------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let viewProgress = 0; // 0 = landing, 1 = work
  let transitionRaf = 0;
  let morphMetrics = null;

  function getLandingHeroEls() {
    return {
      heroMv: $(".hero model-viewer", viewLanding),
      heroFrost: $(".hero .frost", viewLanding),
      heroWord: $(".hero .word", viewLanding),
      landChunks: [
        $(".land-intro", viewLanding),
        $(".character", viewLanding),
        $(".tools", viewLanding),
        $(".hero .word", viewLanding)
      ].filter(Boolean)
    };
  }

  function getArtActiveMv() {
    const artSec = document.getElementById("3d-art");
    return artSec ? $(".item.active model-viewer", artSec) : null;
  }

  function canMorphHeroModel() {
    const artCat = C.find(c => c.id === "3d-art");
    if (!artCat) return false;
    const activeItem = artCat.items[state.idx["3d-art"]];
    const heroMv = $(".hero model-viewer", viewLanding);
    const artMv = getArtActiveMv();
    return Boolean(
      heroMv &&
      artMv &&
      activeItem &&
      activeItem.type === "model" &&
      viewWork.scrollTop < 120
    );
  }

  function measureMorphMetrics(fromWorkToLanding = false) {
    const heroMv = $(".hero model-viewer", viewLanding);
    const artMv = getArtActiveMv();
    if (!heroMv || !artMv) return null;

    // Ensure both are temporarily un-transformed in transition state to measure resting geometry
    const prevLandingCls = viewLanding.className;
    const prevWorkCls = viewWork.className;
    const prevWorkTransform = viewWork.style.transform;
    const prevHeroTransform = heroMv.style.transform;
    const prevArtTransform = artMv.style.transform;

    viewLanding.classList.add("is-transitioning");
    viewWork.classList.add("is-transitioning");
    viewWork.style.transform = "translateX(0px)";
    heroMv.style.transform = "";
    artMv.style.transform = "";

    const rA = heroMv.getBoundingClientRect();
    const rB = artMv.getBoundingClientRect();

    viewLanding.className = prevLandingCls;
    viewWork.className = prevWorkCls;
    viewWork.style.transform = prevWorkTransform;
    heroMv.style.transform = prevHeroTransform;
    artMv.style.transform = prevArtTransform;

    if (!rA.width || !rB.width) return null;

    const rootStyle = getComputedStyle(document.documentElement);
    const heroScale = parseFloat(rootStyle.getPropertyValue("--hero-model-scale")) || 1;
    const heroBlur = parseFloat(rootStyle.getPropertyValue("--hero-blur")) || 0;

    // Sync rotation angle seamlessly in whichever direction the user is navigating
    if (fromWorkToLanding) {
      try {
        if (typeof artMv.getCameraOrbit === "function") {
          const orbit = artMv.getCameraOrbit();
          heroMv.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad 112%`;
        }
        if (typeof artMv.turntableRotation === "number" && typeof heroMv.resetTurntableRotation === "function") {
          heroMv.resetTurntableRotation(artMv.turntableRotation);
        }
      } catch { }
    } else if (typeof heroMv.turntableRotation === "number" && typeof artMv.resetTurntableRotation === "function") {
      try {
        artMv.resetTurntableRotation(heroMv.turntableRotation);
      } catch { }
    }

    return {
      cxA: rA.left + rA.width / 2,
      cyA: rA.top + rA.height / 2,
      sizeA: Math.min(rA.width, rA.height),
      cxB: rB.left + rB.width / 2,
      cyB: rB.top + rB.height / 2,
      sizeB: Math.min(rB.width, rB.height),
      heroScale,
      heroBlur
    };
  }

  function clearTransitionStyles() {
    const { heroMv, heroFrost, landChunks } = getLandingHeroEls();
    const artMv = getArtActiveMv();
    viewLanding.classList.remove("is-transitioning");
    viewWork.classList.remove("is-transitioning");
    viewLanding.style.opacity = "";
    viewLanding.style.transform = "";
    viewWork.style.opacity = "";
    viewWork.style.transform = "";
    viewWork.style.zIndex = "";
    pillBtn.style.opacity = "";
    viewWork.querySelectorAll(".work-section, .site-footer").forEach(sec => {
      const body = $(".section-body", sec) || sec.firstElementChild;
      if (body) body.style.transform = "";
    });
    landChunks.forEach(n => {
      n.style.transform = "";
      n.style.opacity = "";
    });
    if (heroMv) {
      heroMv.style.transform = "";
      heroMv.style.filter = "";
      heroMv.style.opacity = "";
    }
    if (heroFrost) heroFrost.style.opacity = "";
    if (artMv) {
      artMv.style.transform = "";
      artMv.style.filter = "";
      artMv.style.opacity = "";
    }
    morphMetrics = null;
  }

  function renderViewBlend(p, useMorph) {
    viewProgress = Math.max(0, Math.min(1, p));
    const { heroMv, heroFrost, landChunks } = getLandingHeroEls();
    const artMv = getArtActiveMv();
    const activeSec = document.getElementById(state.activeSection || sectionIds[0]);
    const activeBody = activeSec ? $(".section-body", activeSec) || activeSec.firstElementChild : null;

    if (viewProgress <= 0) {
      clearTransitionStyles();
      viewLanding.classList.add("is-active");
      viewWork.classList.remove("is-active");
      return;
    }

    if (viewProgress >= 1) {
      clearTransitionStyles();
      viewWork.classList.add("is-active");
      viewLanding.classList.remove("is-active");
      return;
    }

    viewLanding.classList.remove("is-active");
    viewWork.classList.remove("is-active");
    viewLanding.classList.add("is-transitioning");
    viewWork.classList.add("is-transitioning");

    const workShiftPx = (1 - viewProgress) * window.innerWidth * 0.22;
    const landShiftPx = -viewProgress * window.innerWidth * 0.16;

    viewLanding.style.opacity = String(1 - viewProgress);
    viewWork.style.opacity = String(viewProgress);
    viewWork.style.transform = "translateX(0px)";
    viewWork.style.zIndex = "3";
    if (activeBody) activeBody.style.transform = `translateX(${workShiftPx.toFixed(2)}px)`;

    const landFade = Math.max(0, 1 - viewProgress * 1.25);
    pillBtn.style.opacity = String(landFade);
    landChunks.forEach(n => {
      n.style.transform = `translateX(${landShiftPx.toFixed(2)}px)`;
      n.style.opacity = String(landFade);
    });

    if (useMorph && !morphMetrics) {
      morphMetrics = measureMorphMetrics(targetP_hint);
    }

    if (useMorph && morphMetrics && heroMv && artMv) {
      const m = morphMetrics;
      const cx = m.cxA + (m.cxB - m.cxA) * viewProgress;
      const cy = m.cyA + (m.cyB - m.cyA) * viewProgress;
      const targetVisualSize = m.sizeA + (m.sizeB - m.sizeA) * viewProgress;
      const scaleA = m.heroScale * (targetVisualSize / m.sizeA);
      const scaleB = targetVisualSize / m.sizeB;
      const blurPx = m.heroBlur * (1 - viewProgress);

      heroMv.style.transform = `translate(${(cx - m.cxA).toFixed(2)}px, ${(cy - m.cyA).toFixed(2)}px) scale(${scaleA.toFixed(4)})`;
      heroMv.style.filter = `blur(${blurPx.toFixed(2)}px)`;
      heroMv.style.opacity = String(1 - viewProgress);
      if (heroFrost) heroFrost.style.opacity = String(Math.max(0, 1 - viewProgress * 1.35));

      artMv.style.transform = `translate(${(cx - m.cxB - workShiftPx).toFixed(2)}px, ${(cy - m.cyB).toFixed(2)}px) scale(${scaleB.toFixed(4)})`;
      artMv.style.filter = `blur(${blurPx.toFixed(2)}px)`;
      artMv.style.opacity = String(viewProgress);
    } else if (heroFrost) {
      heroFrost.style.opacity = String(landFade);
    }
  }

  let targetP_hint = false;

  function animateViewTo(targetP, useMorph) {
    cancelAnimationFrame(transitionRaf);
    if (prefersReducedMotion.matches) {
      renderViewBlend(targetP, false);
      return;
    }

    const startP = viewProgress;
    if (Math.abs(targetP - startP) < 0.001) {
      renderViewBlend(targetP, useMorph);
      return;
    }

    targetP_hint = targetP === 0;
    const duration = targetP === 1 || targetP === 0 ? 950 : 600;
    const startTime = performance.now();
    if (useMorph && !morphMetrics) morphMetrics = measureMorphMetrics(targetP_hint);

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Heavy, weighted deceleration
      const eased = 1 - Math.pow(1 - t, 4.2);
      const p = startP + (targetP - startP) * eased;
      renderViewBlend(p, useMorph);
      if (t < 1) {
        transitionRaf = requestAnimationFrame(step);
      } else {
        renderViewBlend(targetP, useMorph);
      }
    }

    transitionRaf = requestAnimationFrame(step);
  }

  function goToLanding(updateHash = true, instant = false) {
    const shouldMorph = state.view === "work" && canMorphHeroModel();
    state.view = "landing";
    viewLanding.removeAttribute("aria-hidden");
    viewWork.setAttribute("aria-hidden", "true");
    if (updateHash) setHash("landing", true);
    updateTopBar();
    if (instant || prefersReducedMotion.matches) {
      cancelAnimationFrame(transitionRaf);
      renderViewBlend(0, false);
    } else {
      if (viewProgress === 0) viewProgress = 1;
      animateViewTo(0, shouldMorph);
    }
  }

  function goToWorkSection(sectionId, updateHash = true, instant = false) {
    const wasLanding = state.view !== "work";
    state.view = "work";
    viewWork.removeAttribute("aria-hidden");
    viewLanding.setAttribute("aria-hidden", "true");

    const targetId = sectionId || state.activeSection || sectionIds[0];
    const targetEl = document.getElementById(targetId);

    if (targetId === "contact") {
      state.activeSection = "contact";
    } else if (sectionIds.includes(targetId)) {
      state.activeSection = targetId;
    }

    if (targetEl) {
      if (wasLanding) {
        viewWork.scrollTo({ top: targetEl.offsetTop, behavior: "instant" });
      } else {
        viewWork.scrollTo({ top: targetEl.offsetTop, behavior: "smooth" });
      }
    }

    if (updateHash) setHash(targetId, true);
    updateTopBar();

    if (wasLanding) {
      const shouldMorph = targetId === "3d-art" && canMorphHeroModel();
      if (instant || prefersReducedMotion.matches) {
        cancelAnimationFrame(transitionRaf);
        renderViewBlend(1, false);
      } else {
        animateViewTo(1, shouldMorph);
      }
    }
  }

  // Eye-bloom transition settings (adjust timing, blur, and color here)
  const GAMES_BLINK = {
    expandMs: 650,  // time for the blue eye to expand from middle / shrink back (ms)
    fadeMs: 320,    // smooth fade when revealing the desktop icons (ms)
    blur: 32,       // edge blur intensity
    color: "#231CED"
  };

  let gamesBlinkRaf = 0;
  let gamesBlinkTimer = null;

  function getGamesBlink() {
    let blink = document.querySelector(".games-blink");
    if (!blink) {
      blink = el(
        "div",
        "games-blink",
        `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="games-blink-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="${GAMES_BLINK.blur}" />
            </filter>
          </defs>
          <path id="games-blink-eye" d="" fill="${GAMES_BLINK.color}" filter="url(#games-blink-blur)" />
        </svg>`
      );
      document.body.append(blink);
    }
    const barBottom = document.getElementById("bar")?.getBoundingClientRect().bottom;
    if (barBottom) blink.style.top = `${barBottom}px`;
    return blink;
  }

  function setBlinkOpenness(eyePath, t) {
    // t = 0 (small dot in middle) -> t = 1 (covers entire viewport below #bar)
    const leftX = 500 - t * 720;
    const rightX = 500 + t * 720;
    const topY = 500 - t * 1450;
    const botY = 500 + t * 1450;
    eyePath.setAttribute("d", `M ${leftX} 500 Q 500 ${topY} ${rightX} 500 Q 500 ${botY} ${leftX} 500 Z`);
  }

  function animateBlink(eyePath, from, to, duration, easeFn, onDone) {
    cancelAnimationFrame(gamesBlinkRaf);
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const v = from + (to - from) * easeFn(p);
      setBlinkOpenness(eyePath, v);
      if (p < 1) {
        gamesBlinkRaf = requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    }
    gamesBlinkRaf = requestAnimationFrame(step);
  }

  function setGamesState(next) {
    const gamesSec = document.getElementById("games");
    if (!gamesSec || state.gamesState === next) return;
    cancelAnimationFrame(gamesBlinkRaf);
    clearTimeout(gamesBlinkTimer);

    const blink = getGamesBlink();
    const eyePath = blink.querySelector("#games-blink-eye");
    blink.classList.remove("is-fading");
    blink.classList.add("is-active");

    const easeInOut = p => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

    if (next === "b") {
      // Expand solid #231CED eye from the middle outward, then reveal desktop
      setBlinkOpenness(eyePath, 0.04);
      animateBlink(eyePath, 0.04, 1, GAMES_BLINK.expandMs, easeInOut, () => {
        state.gamesState = next;
        document.body.dataset.gstate = next;
        gamesSec.dataset.gstate = next;
        updatePill();
        blink.classList.add("is-fading");
        gamesBlinkTimer = setTimeout(() => {
          blink.classList.remove("is-active", "is-fading");
        }, GAMES_BLINK.fadeMs);
      });
    } else {
      // Cover with solid #231CED, switch to 3D computer, then shrink eye back into the middle
      setBlinkOpenness(eyePath, 1);
      state.gamesState = next;
      document.body.dataset.gstate = next;
      gamesSec.dataset.gstate = next;
      updatePill();
      animateBlink(eyePath, 1, 0, GAMES_BLINK.expandMs, easeInOut, () => {
        blink.classList.remove("is-active");
      });
    }
  }

  pillBtn.addEventListener("click", () => {
    if (state.view === "landing") {
      goToWorkSection(sectionIds[0], true);
    } else if (state.view === "work" && state.activeSection === "games") {
      setGamesState(state.gamesState === "a" ? "b" : "a");
    }
  });

  // Scroll tracking in Work view
  const observedEls = [...sectionIds.map(id => document.getElementById(id)), footerEl].filter(Boolean);

  function syncActiveSectionFromScroll() {
    if (state.view !== "work" || viewWork.classList.contains("is-transitioning")) return;
    const scrollTop = viewWork.scrollTop;
    const maxScroll = viewWork.scrollHeight - viewWork.clientHeight;
    if (maxScroll > 20 && scrollTop >= maxScroll - 32) {
      if (state.activeSection !== "contact") {
        state.activeSection = "contact";
        setHash("contact", true);
        updateTopBar();
      }
      return;
    }

    const probe = scrollTop + viewWork.clientHeight * 0.4;
    let current = sectionIds[0];
    for (const sec of observedEls) {
      if (sec.offsetTop <= probe) current = sec.id;
    }
    if (current !== state.activeSection) {
      state.activeSection = current;
      setHash(current, true);
      updateTopBar();
    }
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      () => syncActiveSectionFromScroll(),
      { root: viewWork, threshold: [0.15, 0.4, 0.7] }
    );
    observedEls.forEach(sec => io.observe(sec));
  }
  viewWork.addEventListener("scroll", syncActiveSectionFromScroll, { passive: true });

  /* ------------------------------------------------------------------
   * 5. Weighted Horizontal Drag Gestures & Keyboard Navigation
   * ------------------------------------------------------------------ */
  let dragStartX = 0;
  let dragStartY = 0;
  let dragActive = false;
  let dragLockedHorizontal = false;
  let dragTargetSection = null;
  let dragUseMorph = false;

  // Hit-test the actual 3D Art mesh so any empty space around it scrolls & drag-navigates normally
  function isInsideModelZone(mv, x, y) {
    if (mv && typeof mv.positionAndNormalFromPoint === "function") {
      try {
        return mv.positionAndNormalFromPoint(x, y) !== null;
      } catch { }
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const hw = w <= 820 ? w * 0.3 : Math.min(w * 0.24, 280);
    const hh = h * 0.27;
    return Math.abs(x - w / 2) <= hw && Math.abs(y - h / 2) <= hh;
  }

  function startHorizontalDrag(e) {
    dragActive = true;
    dragLockedHorizontal = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    const sec = e.target.closest(".work-section");
    dragTargetSection = sec ? sec.id : null;
    dragUseMorph = false;
  }

  viewWork.addEventListener(
    "wheel",
    e => {
      if (state.view !== "work") return;
      const mv = e.target.closest(".section-3d .item.active model-viewer");
      if (!mv) return;
      if (!isInsideModelZone(mv, e.clientX, e.clientY)) {
        if (mv.hasAttribute("camera-controls")) mv.removeAttribute("camera-controls");
        mv.classList.add("is-outside-zone");
        resetModelCamera(mv);
      }
    },
    { capture: true, passive: true }
  );

  viewWork.addEventListener(
    "scroll",
    () => {
      if (state.view !== "work") return;
      const activeMv = $(".section-3d .item.active model-viewer");
      if (activeMv) resetModelCamera(activeMv);
    },
    { passive: true }
  );

  let outsideDown = null;

  viewWork.addEventListener(
    "pointerdown",
    e => {
      if (state.view !== "work" || !viewer.hidden) return;
      const mv = e.target.closest(".section-3d .item.active model-viewer");
      if (!mv) return;
      if (e.pointerType === "touch") {
        if (!mv.hasAttribute("camera-controls")) mv.setAttribute("camera-controls", "");
        mv.classList.remove("is-outside-zone");
        outsideDown = null;
        return;
      }
      if (!isInsideModelZone(mv, e.clientX, e.clientY)) {
        outsideDown = { mv, x: e.clientX, y: e.clientY };
        if (mv.hasAttribute("camera-controls")) mv.removeAttribute("camera-controls");
        mv.classList.add("is-outside-zone");
        e.stopPropagation();
        startHorizontalDrag(e);
      } else {
        if (!mv.hasAttribute("camera-controls")) mv.setAttribute("camera-controls", "");
        mv.classList.remove("is-outside-zone");
        outsideDown = null;
      }
    },
    { capture: true }
  );

  viewWork.addEventListener(
    "pointerup",
    e => {
      if (!outsideDown) return;
      const { mv, x, y } = outsideDown;
      outsideDown = null;
      if (Math.hypot(e.clientX - x, e.clientY - y) <= 6) {
        resetModelCamera(mv);
      }
    },
    { passive: true }
  );

  viewWork.addEventListener(
    "mousemove",
    e => {
      if (state.view !== "work" || e.buttons === 1) return;
      const mv = e.target.closest(".section-3d .item.active model-viewer");
      if (mv) {
        const inside = isInsideModelZone(mv, e.clientX, e.clientY);
        mv.classList.toggle("is-outside-zone", !inside);
        if (inside) {
          if (!mv.hasAttribute("camera-controls")) mv.setAttribute("camera-controls", "");
        } else {
          if (mv.hasAttribute("camera-controls")) mv.removeAttribute("camera-controls");
        }
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerdown", e => {
    if (!viewer.hidden) return;
    if (e.target.closest(".item.active model-viewer, .games-stage, .win95-win, .gallery, button, a, input, textarea, select")) return;
    startHorizontalDrag(e);
  });

  document.addEventListener("pointermove", e => {
    if (!dragActive) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;

    if (!dragLockedHorizontal) {
      if (Math.abs(dx) < 10) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.15) {
        dragActive = false;
        return;
      }
      dragLockedHorizontal = true;
      if (state.view === "landing") {
        cancelAnimationFrame(transitionRaf);
        viewWork.scrollTo({ top: 0, behavior: "auto" });
        targetP_hint = false;
        dragUseMorph = canMorphHeroModel();
        if (dragUseMorph) morphMetrics = measureMorphMetrics(false);
      } else if (state.view === "work" && (dragTargetSection || state.activeSection) === "3d-art" && dx > 0) {
        cancelAnimationFrame(transitionRaf);
        targetP_hint = true;
        dragUseMorph = canMorphHeroModel();
        if (dragUseMorph) morphMetrics = measureMorphMetrics(true);
      }
    }

    if (state.view === "landing") {
      // Weighted rubber-band resistance while dragging left (or right) to pull Work view in
      const raw = Math.abs(dx) / (window.innerWidth * 0.45);
      const weightedP = Math.min(0.92, raw * (1 - 0.22 * Math.min(raw, 1)));
      renderViewBlend(weightedP, dragUseMorph);
    } else if (state.view === "work" && (dragTargetSection || state.activeSection) === "3d-art" && dx > 0) {
      // Dragging right on 3D Art smoothly pulls the Landing page back in from the left
      const raw = dx / (window.innerWidth * 0.45);
      const deltaP = Math.min(0.92, raw * (1 - 0.22 * Math.min(raw, 1)));
      renderViewBlend(1 - deltaP, dragUseMorph);
    }
  });

  function finishDrag(e) {
    if (!dragActive) return;
    dragActive = false;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;

    if (state.view === "landing") {
      if (dragLockedHorizontal && Math.abs(dx) >= 60) {
        goToWorkSection(sectionIds[0], true);
      } else if (dragLockedHorizontal) {
        animateViewTo(0, dragUseMorph);
      }
      dragLockedHorizontal = false;
      return;
    }

    const secId = dragTargetSection || state.activeSection;
    if (secId === "3d-art" && dragLockedHorizontal && dx > 0) {
      dragLockedHorizontal = false;
      if (dx >= 60) {
        goToLanding(true);
      } else {
        animateViewTo(1, dragUseMorph);
      }
      return;
    }

    dragLockedHorizontal = false;
    if (Math.abs(dx) < 60 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;

    const draggedRight = dx > 0;
    if (secId === "games") {
      if (draggedRight && state.gamesState === "a") setGamesState("b");
      else if (!draggedRight && state.gamesState === "b") setGamesState("a");
      return;
    }

    const cat = C.find(c => c.id === secId);
    if (cat && cat.items.length > 1) {
      shiftCarousel(cat, draggedRight ? 1 : -1);
    }
  }

  document.addEventListener("pointerup", finishDrag);
  document.addEventListener("pointercancel", () => {
    if (!dragActive) return;
    dragActive = false;
    if (state.view === "landing" && dragLockedHorizontal) {
      animateViewTo(0, dragUseMorph);
    } else if (state.view === "work" && (dragTargetSection || state.activeSection) === "3d-art" && dragLockedHorizontal && viewProgress < 1) {
      animateViewTo(1, dragUseMorph);
    }
    dragLockedHorizontal = false;
  });

  document.addEventListener("keydown", e => {
    if (!viewer.hidden) {
      if (e.key === "Escape") closeViewer();
      else if (e.key === "ArrowRight") showViewerImage(viewerIdx + 1);
      else if (e.key === "ArrowLeft") showViewerImage(viewerIdx - 1);
      return;
    }

    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (e.target.closest("model-viewer, input, textarea, select")) return;

    if (state.view === "landing") {
      if (e.key === "ArrowRight") goToWorkSection(sectionIds[0], true);
      return;
    }

    if (state.activeSection === "games") {
      if (e.key === "ArrowRight" && state.gamesState === "a") setGamesState("b");
      else if (e.key === "ArrowLeft" && state.gamesState === "b") setGamesState("a");
      return;
    }

    const cat = C.find(c => c.id === state.activeSection);
    if (cat && cat.items.length > 1) {
      shiftCarousel(cat, e.key === "ArrowRight" ? 1 : -1);
    }
  });

  /* ------------------------------------------------------------------
   * 6. Fullscreen Viewer (autoplay 2.5s, reset on input, arrow cursors)
   * ------------------------------------------------------------------ */
  let viewerList = [];
  let viewerIdx = 0;
  let viewerTimer = null;
  let lastTriggerEl = null;

  function showViewerImage(index) {
    if (!viewerList.length) return;
    viewerIdx = (index + viewerList.length) % viewerList.length;
    vimg.src = viewerList[viewerIdx];
    vimg.alt = `Fullscreen view ${viewerIdx + 1} of ${viewerList.length}`;
    vcount.textContent = `${viewerIdx + 1}/${viewerList.length}`;
    clearInterval(viewerTimer);
    if (viewerList.length > 1) {
      viewerTimer = setInterval(() => showViewerImage(viewerIdx + 1), 2500);
    }
  }

  function openViewer(list, startIndex, triggerEl) {
    if (!list || !list.length) return;
    lastTriggerEl = triggerEl || document.activeElement;
    viewerList = list;
    viewer.hidden = false;
    showViewerImage(startIndex || 0);
    vback.focus();
  }

  function closeViewer() {
    viewer.hidden = true;
    clearInterval(viewerTimer);
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  vback.addEventListener("click", e => {
    e.stopPropagation();
    closeViewer();
  });

  viewer.addEventListener("mousemove", e => {
    viewer.classList.toggle("left", e.clientX < window.innerWidth / 2);
  });

  viewer.addEventListener("click", e => {
    if (e.target === vback) return;
    showViewerImage(viewerIdx + (e.clientX < window.innerWidth / 2 ? -1 : 1));
  });

  /* ------------------------------------------------------------------
   * 7. Initial Route from Hash
   * ------------------------------------------------------------------ */
  function applyInitialHash() {
    const hash = location.hash.slice(1);
    if (!hash || hash === "landing") {
      goToLanding(false, true);
    } else if (sectionIds.includes(hash) || hash === "contact") {
      goToWorkSection(hash, false, true);
    } else {
      goToLanding(false, true);
    }
  }

  window.addEventListener("hashchange", applyInitialHash);
  applyInitialHash();
})();
