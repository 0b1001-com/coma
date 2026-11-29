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
            <a href="mailto:${P.email}">${P.email}</a>
            <a class="resume-link" href="${P.resume}" target="_blank" rel="noopener noreferrer">Resume/CV</a>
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
    mv.setAttribute("touch-action", "none");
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

      const grid = el("div", "games-grid");

      // State A (hero)
      const stateA = el("div", "games-state games-a");
      stateA.innerHTML = `<div class="gbg">${buildGameBg(g)}</div>`;

      // State B (details)
      const stateB = el("div", "games-state games-b");
      const gallery = el("div", "gallery");
      g.gallery.forEach((src, k) => {
        const img = el("img");
        img.src = src;
        img.alt = `${g.title} screenshot ${k + 1}`;
        img.tabIndex = 0;
        img.addEventListener("click", () => openViewer(g.gallery, k, img));
        img.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openViewer(g.gallery, k, img);
          }
        });
        gallery.append(img);
      });
      stateB.append(gallery);

      function buildAccRow(s) {
        const row = el("div", "acc");
        const btn = el("button", "acc-btn", `${s.label} <span>+</span>`);
        btn.type = "button";
        btn.setAttribute("aria-expanded", "false");
        const content = el("div", "c", `<div>${s.html}</div>`);
        btn.addEventListener("click", () => {
          const isOpen = content.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(isOpen));
          $("span", btn).textContent = isOpen ? "–" : "+";
        });
        row.append(btn, content);
        return row;
      }

      const detailsGrid = el("div", "games-details-grid");
      const leftCol = el("div", "games-col");
      const rightCol = el("div", "games-col");

      if (g.sections[0]) leftCol.append(buildAccRow(g.sections[0]));

      const linksHTML = Object.entries(g.links || {})
        .map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`)
        .join("");

      const meta = el("div", "meta", `
        <span class="m">Collaborators:</span>
        <div>${(g.collaborators || []).join("<br>")}</div>
        <span class="m">Links:</span>
        <div class="meta-links">${linksHTML}</div>
      `);
      leftCol.append(meta);

      g.sections.slice(1).forEach(s => rightCol.append(buildAccRow(s)));

      detailsGrid.append(leftCol, rightCol);
      stateB.append(detailsGrid);

      grid.append(stateA, stateB);
      sec.append(grid);
      viewWork.append(sec);
      return;
    }

    if (cat.id === "graphic-design") {
      sec.classList.add("section-graphic");
      const layout = el("div", "gd-layout");
      const left = el("div", "gd-left");
      const stack = el("div", "gd-stack");

      cat.items.forEach(it => {
        const card = el("div", "gd-card");
        const img = el("img");
        img.src = it.image;
        img.alt = it.title;
        card.append(img);
        stack.append(card);
      });
      left.append(stack);

      const viewBtn = el("button", "open", "View Full Screen [ ]");
      viewBtn.type = "button";
      viewBtn.addEventListener("click", () => {
        const item = cat.items[state.idx[cat.id]];
        openViewer(item.renders, 0, viewBtn);
      });
      left.append(viewBtn);

      const right = el("div", "gd-right");
      const desc = el("p", "desc");
      right.append(desc);
      if (cat.items.length > 1) {
        const arrows = el("div", "arrows", '<button type="button" data-d="-1">Prev</button><button type="button" data-d="1">Next</button>');
        arrows.addEventListener("click", e => {
          const d = e.target.closest("button")?.dataset.d;
          if (d) shiftCarousel(cat, Number(d));
        });
        right.append(arrows);
      }

      layout.append(left, right);
      sec.append(layout);
      viewWork.append(sec);
      renderCarousel(cat);
      return;
    }

    if (cat.id === "illustration") {
      sec.classList.add("section-illustration");
      const head = el("div", "ill-head");
      const desc = el("p", "desc");
      const viewBtn = el("button", "open", "View Full Screen [ ]");
      viewBtn.type = "button";
      viewBtn.addEventListener("click", () => {
        const item = cat.items[state.idx[cat.id]];
        openViewer(item.renders, 0, viewBtn);
      });
      head.append(desc, viewBtn);

      const stage = el("div", "ill-stage");
      cat.items.forEach(it => {
        const card = el("div", "ill-item");
        const img = el("img");
        img.src = it.image;
        img.alt = it.title;
        card.append(img);
        stage.append(card);
      });

      sec.append(head, stage);
      if (cat.items.length > 1) {
        const arrows = el("div", "arrows", '<button type="button" data-d="-1">Prev</button><button type="button" data-d="1">Next</button>');
        arrows.addEventListener("click", e => {
          const d = e.target.closest("button")?.dataset.d;
          if (d) shiftCarousel(cat, Number(d));
        });
        sec.append(arrows);
      }

      viewWork.append(sec);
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

    const guide = el("p", "controls-guide", "(left drag: rotate &nbsp;·&nbsp; scroll: zoom &nbsp;·&nbsp; click side models: switch)");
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

  // Single Connect Footer at the very end of Work view
  const footerEl = el("footer", "site-footer");
  footerEl.id = "contact";
  footerEl.innerHTML = `
    <div class="top">
      <div>
        <p>${P.open}</p>
        <a class="resume-link" href="${P.resume}" target="_blank" rel="noopener noreferrer">Resume/CV</a>
      </div>
      <a href="mailto:${P.email}">${P.email}</a>
    </div>
    <div class="links">
      <span class="h">CONNECT</span>
      ${Object.entries(P.socials)
      .map(([k, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${k}</a>`)
      .join("")}
    </div>
  `;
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

  function renderCarousel(cat) {
    const sec = document.getElementById(cat.id);
    if (!sec) return;
    const i = state.idx[cat.id];
    const items = cat.items;
    const item = items[i];

    const titleEl = $(".art-title", sec);
    if (titleEl) titleEl.textContent = item.title;

    const descEl = $(".desc", sec);
    if (descEl) descEl.textContent = item.description;

    let nodes = [];
    let baseCls = "item";
    if (cat.id === "graphic-design") {
      nodes = [...$(".gd-stack", sec).children];
      baseCls = "gd-card";
    } else if (cat.id === "illustration") {
      nodes = [...$(".ill-stage", sec).children];
      baseCls = "ill-item";
    } else {
      nodes = [...$(".stage-3d", sec).children];
    }

    nodes.forEach((node, k) => {
      const d = circularOffset(k, i, items.length);
      const posCls = d === 0 ? "active" : d === -1 ? "prev" : d === 1 ? "next" : "far";
      node.className = `${baseCls} ${posCls}`;

      if (cat.id === "3d-art") {
        const mv = $("model-viewer", node);
        if (mv) {
          mv.cameraOrbit = MODEL_VIEW.defaultOrbit;
          mv.fieldOfView = MODEL_VIEW.defaultFov;
          mv.cameraTarget = "auto auto auto";
          if (typeof mv.jumpCameraToGoal === "function") {
            mv.jumpCameraToGoal();
          }
        }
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
          renderCarousel(cat);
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

    if (state.view === "work" && state.activeSection === "games") {
      pillBtn.hidden = false;
      const isB = state.gamesState === "b";
      pillBtn.classList.toggle("is-left", isB);
      pillText.textContent = isB ? "SWIPE/DRAG LEFT" : "SWIPE/DRAG RIGHT";
      pillBtn.setAttribute(
        "aria-label",
        isB ? "Swipe or drag left to return to KonTEXTo hero" : "Swipe or drag right to view KonTEXTo details"
      );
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
    const activeSec = document.getElementById(state.activeSection || sectionIds[0]);
    const activeBody = activeSec ? $(".section-body", activeSec) || activeSec.firstElementChild : null;
    viewLanding.classList.remove("is-transitioning");
    viewWork.classList.remove("is-transitioning");
    viewLanding.style.opacity = "";
    viewLanding.style.transform = "";
    viewWork.style.opacity = "";
    viewWork.style.transform = "";
    viewWork.style.zIndex = "";
    pillBtn.style.opacity = "";
    if (activeBody) activeBody.style.transform = "";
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
        viewWork.scrollTo({ top: targetEl.offsetTop, behavior: "auto" });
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

  function setGamesState(next) {
    state.gamesState = next;
    document.body.dataset.gstate = next;
    const gamesSec = document.getElementById("games");
    if (gamesSec) gamesSec.dataset.gstate = next;
    updatePill();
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
    if (state.view !== "work") return;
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

  // Center interaction boundary for 3D Art so outer margins scroll & drag-navigate normally
  function isInsideModelZone(x, y) {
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
      if (!isInsideModelZone(e.clientX, e.clientY)) {
        e.stopPropagation();
        e.preventDefault();
        viewWork.scrollBy({ top: e.deltaY, behavior: "auto" });
      }
    },
    { capture: true, passive: false }
  );

  viewWork.addEventListener(
    "pointerdown",
    e => {
      if (state.view !== "work" || !viewer.hidden) return;
      const mv = e.target.closest(".section-3d .item.active model-viewer");
      if (!mv) return;
      if (!isInsideModelZone(e.clientX, e.clientY)) {
        e.stopPropagation();
        startHorizontalDrag(e);
      }
    },
    { capture: true }
  );

  viewWork.addEventListener(
    "mousemove",
    e => {
      if (state.view !== "work") return;
      const mv = e.target.closest(".section-3d .item.active model-viewer");
      if (mv) {
        mv.classList.toggle("is-outside-zone", !isInsideModelZone(e.clientX, e.clientY));
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerdown", e => {
    if (!viewer.hidden) return;
    if (e.target.closest(".item.active model-viewer, .gallery, button, a, input, textarea, select")) return;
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
