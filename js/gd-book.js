import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function playPageFlipSound(audioRef) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioRef.ctx) audioRef.ctx = new AC();
    const ctx = audioRef.ctx;
    if (ctx.state === "suspended") ctx.resume();

    const dur = 0.24;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + dur);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur);
  } catch { }
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

window.initGraphicBook = function initGraphicBook(container, items, initialIdx, onSpreadChange) {
  if (!container || !items || !items.length) return null;

  const scene = new THREE.Scene();
  const width = container.clientWidth || 760;
  const height = container.clientHeight || 480;

  const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 50);
  camera.position.set(0, 4.3, 2.35);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.8;
  pmrem.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.zoomSpeed = 0.9;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.enabled = false;

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const audioRef = { ctx: null };

  // Neutral studio lighting matching 3D Art & Computer models
  scene.add(new THREE.HemisphereLight(0xf6f8ff, 0xc8ccd8, 0.22));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
  dirLight.position.set(1.0, 6.0, 2.0);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.radius = 24;
  dirLight.shadow.blurSamples = 16;
  dirLight.shadow.bias = -0.0005;
  dirLight.shadow.normalBias = 0.015;
  scene.add(dirLight);

  // Updated book.glb page UVs occupy u in [0, 0.7147], v in [0, 1] (768x1080 portrait, zero rotation/stretch)
  const UV_FRAC = 0.7147;
  const posterTextures = new Array(items.length);
  const copyTextures = new Array(items.length);
  const flipPosterTextures = new Array(items.length);
  const flipCopyTextures = new Array(items.length);

  function createPosterTextures(item, idx) {
    // 1) Texture for book.glb page_left: u goes 0.7147 (left) -> 0 (spine), v goes 1 (top) -> 0 (bottom)
    const visW = 768;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(visW / UV_FRAC);
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#e5e5e5";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.flipY = true;
    posterTextures[idx] = tex;

    // 2) Full 0..1 texture for the smooth curved 3D flipping sheet
    const fCanvas = document.createElement("canvas");
    fCanvas.width = 768;
    fCanvas.height = 1080;
    const fCtx = fCanvas.getContext("2d");
    fCtx.fillStyle = "#e5e5e5";
    fCtx.fillRect(0, 0, fCanvas.width, fCanvas.height);

    const fTex = new THREE.CanvasTexture(fCanvas);
    fTex.colorSpace = THREE.SRGBColorSpace;
    fTex.anisotropy = maxAniso;
    flipPosterTextures[idx] = fTex;

    const img = new Image();
    img.onload = () => {
      const iw = img.naturalWidth || visW;
      const ih = img.naturalHeight || canvas.height;

      // Draw into [0..visW] mirrored horizontally so page_left (u: 0.7147->0) reads left-to-right & upright
      const scale = Math.max(visW / iw, canvas.height / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, visW, canvas.height);
      ctx.clip();
      ctx.translate(visW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, (visW - dw) / 2, (canvas.height - dh) / 2, dw, dh);
      ctx.restore();

      // Spine shadow on the right edge (u=0 -> x=0 on mirrored/raw canvas)
      const g = ctx.createLinearGradient(0, 0, visW * 0.14, 0);
      g.addColorStop(0, "rgba(0,0,0,0.18)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, visW, canvas.height);
      tex.needsUpdate = true;

      // Draw into full flipping sheet canvas
      const fScale = Math.max(fCanvas.width / iw, fCanvas.height / ih);
      const fdw = iw * fScale;
      const fdh = ih * fScale;
      fCtx.drawImage(img, (fCanvas.width - fdw) / 2, (fCanvas.height - fdh) / 2, fdw, fdh);
      fTex.needsUpdate = true;
    };
    img.src = item.image;
  }

  function drawCopyCanvas(canvas, visW, item) {
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f2f2f2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const g = ctx.createLinearGradient(0, 0, visW * 0.14, 0);
    g.addColorStop(0, "rgba(0,0,0,0.16)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, visW, canvas.height);

    const padX = Math.round(visW * 0.11);
    const maxW = visW - padX * 2;
    const titleSize = Math.round(visW * 0.068);
    const descSize = Math.round(visW * 0.031);
    const titleLH = Math.round(titleSize * 1.18);
    const descLH = Math.round(descSize * 1.5);

    const titleFont = item.titleFont || "Archivo, Helvetica, sans-serif";
    const titleColor = item.titleColor || "#111111";
    const titleWeight = item.titleFont ? "400" : "700";

    ctx.textBaseline = "top";
    ctx.font = `${titleWeight} ${titleSize}px ${titleFont}`;
    const titleLines = wrapLines(ctx, item.title, maxW);
    ctx.font = `400 ${descSize}px Archivo, Helvetica, sans-serif`;
    const descLines = wrapLines(ctx, item.description, maxW);

    const totalH = titleLines.length * titleLH + Math.round(descSize * 0.8) + descLines.length * descLH;
    let y = Math.max(36, (canvas.height - totalH) * 0.48);

    ctx.fillStyle = titleColor;
    ctx.font = `${titleWeight} ${titleSize}px ${titleFont}`;
    for (const tl of titleLines) {
      ctx.fillText(tl, padX, y);
      y += titleLH;
    }
    y += Math.round(descSize * 2.5); // adjust gap between desktop book title and description here
    ctx.fillStyle = "#000000ff";
    ctx.font = `400 ${descSize}px Archivo, Helvetica, sans-serif`;
    for (const dl of descLines) {
      ctx.fillText(dl, padX, y);
      y += descLH;
    }
  }

  function createCopyTextures(item, idx) {
    // Texture for book.glb page_right: u goes 0 (spine) -> 0.7147 (right), v goes 0 (top) -> 1 (bottom)
    const visW = 768;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(visW / UV_FRAC);
    canvas.height = 1080;
    drawCopyCanvas(canvas, visW, item);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.flipY = false;
    copyTextures[idx] = tex;

    const fCanvas = document.createElement("canvas");
    fCanvas.width = 768;
    fCanvas.height = 1080;
    drawCopyCanvas(fCanvas, fCanvas.width, item);

    const fTex = new THREE.CanvasTexture(fCanvas);
    fTex.colorSpace = THREE.SRGBColorSpace;
    fTex.anisotropy = maxAniso;
    flipCopyTextures[idx] = fTex;
  }

  items.forEach((it, idx) => {
    createPosterTextures(it, idx);
    createCopyTextures(it, idx);
  });

  let pageW = 1.42;
  let pageH = 2.0;
  let spineY = 0.15;
  let pageLeftMesh = null;
  let pageRightMesh = null;
  let bookRoot = null;

  // High-resolution smooth curved 3D page-turn mesh (64x24 segments -> zero jaggedness)
  const SEG_X = 64;
  const SEG_Y = 24;
  const restProfileRight = new Float32Array(SEG_X + 1).fill(0.15);
  const restProfileLeft = new Float32Array(SEG_X + 1).fill(0.15);
  const flipFrontGeo = new THREE.PlaneGeometry(1, 1, SEG_X, SEG_Y);
  const flipBackGeo = new THREE.PlaneGeometry(1, 1, SEG_X, SEG_Y);
  flipFrontGeo.rotateX(-Math.PI / 2);
  flipBackGeo.rotateX(-Math.PI / 2);
  const backUv = flipBackGeo.attributes.uv;
  for (let i = 0; i < backUv.count; i++) {
    backUv.setX(i, 1 - backUv.getX(i));
  }

  const flipFrontMat = new THREE.MeshStandardMaterial({
    side: THREE.FrontSide,
    roughness: 0.85,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3
  });
  const flipBackMat = new THREE.MeshStandardMaterial({
    side: THREE.BackSide,
    roughness: 0.85,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3
  });
  const flipGroup = new THREE.Group();
  flipGroup.visible = false;
  const flipFrontMesh = new THREE.Mesh(flipFrontGeo, flipFrontMat);
  const flipBackMesh = new THREE.Mesh(flipBackGeo, flipBackMat);
  flipFrontMesh.castShadow = true;
  flipBackMesh.castShadow = true;
  flipGroup.add(flipFrontMesh, flipBackMesh);
  scene.add(flipGroup);

  const restLeftMat = new THREE.MeshStandardMaterial({ map: posterTextures[initialIdx], roughness: 0.86, metalness: 0 });
  const restRightMat = new THREE.MeshStandardMaterial({ map: copyTextures[initialIdx], roughness: 0.88, metalness: 0 });

  const loader = new GLTFLoader();
  loader.load(
    "public/models/book.glb",
    gltf => {
      const root = gltf.scene;
      bookRoot = root;
      scene.add(root);

      root.traverse(obj => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.name === "page_left") {
          pageLeftMesh = obj;
          obj.material = restLeftMat;
        } else if (obj.name === "page_right") {
          pageRightMesh = obj;
          obj.material = restRightMat;
        } else if (obj.name === "page_flip") {
          obj.visible = false;
        }
      });

      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      if (pageRightMesh) {
        bookRoot.updateMatrixWorld(true);
        const rb = new THREE.Box3().setFromObject(pageRightMesh);
        const rs = rb.getSize(new THREE.Vector3());
        pageW = rs.x;
        pageH = rs.z;

        // Sample exact curved surface heights of both page_right and page_left from spine (u=0) to outer edge (u=1)
        const profileRay = new THREE.Raycaster();
        const down = new THREE.Vector3(0, -1, 0);
        let lastRightY = rb.max.y;
        for (let ix = 0; ix <= SEG_X; ix++) {
          const u = Math.min(0.996, Math.max(0.004, ix / SEG_X));
          profileRay.set(new THREE.Vector3(rb.min.x + u * rs.x, rb.max.y + 1.0, center.z), down);
          const hits = profileRay.intersectObject(pageRightMesh, false);
          if (hits.length > 0) lastRightY = hits[0].point.y;
          restProfileRight[ix] = lastRightY + 0.0006;
        }

        if (pageLeftMesh) {
          const lb = new THREE.Box3().setFromObject(pageLeftMesh);
          const ls = lb.getSize(new THREE.Vector3());
          let lastLeftY = lb.max.y;
          for (let ix = 0; ix <= SEG_X; ix++) {
            const u = Math.min(0.996, Math.max(0.004, ix / SEG_X));
            profileRay.set(new THREE.Vector3(lb.max.x - u * ls.x, lb.max.y + 1.0, center.z), down);
            const hits = profileRay.intersectObject(pageLeftMesh, false);
            if (hits.length > 0) lastLeftY = hits[0].point.y;
            restProfileLeft[ix] = lastLeftY + 0.0006;
          }
        } else {
          restProfileLeft.set(restProfileRight);
        }

        spineY = Math.max(restProfileRight[0], restProfileLeft[0]);
      }

      const pad = Math.max(size.x, size.z) * 1.1;
      dirLight.target.position.copy(center);
      scene.add(dirLight.target);
      dirLight.shadow.camera.left = -pad;
      dirLight.shadow.camera.right = pad;
      dirLight.shadow.camera.top = pad;
      dirLight.shadow.camera.bottom = -pad;
      dirLight.shadow.camera.near = 0.1;
      dirLight.shadow.camera.far = 20;
      dirLight.shadow.camera.updateProjectionMatrix();

      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(size.x * 2.8, size.z * 2.8),
        new THREE.ShadowMaterial({ opacity: 0.14 })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.set(center.x, box.min.y - 0.006, center.z);
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      updateFraming(true);
    },
    undefined,
    err => console.error("Failed to load book.glb:", err)
  );

  // Smooth spine-pinned edge/corner peel (matches FlipHTML5 curl without detaching from spine)
  function deformFlipSheet(progress, toLeft) {
    const p = toLeft ? progress : 1 - progress;
    const lift = Math.sin(p * Math.PI);
    const fPos = flipFrontGeo.attributes.position;
    const bPos = flipBackGeo.attributes.position;

    for (let i = 0; i < fPos.count; i++) {
      const ix = i % (SEG_X + 1);
      const iz = Math.floor(i / (SEG_X + 1));
      const u = ix / SEG_X; // 0 (spine) .. 1 (outer edge)
      const v = iz / SEG_Y; // 0 (bottom) .. 1 (top)

      // Outer-edge lag + diagonal corner peel so only the outer edge/corner curls first
      const lag = lift * Math.pow(u, 1.35) * 0.85 * (toLeft ? 1 : -1);
      const cornerBias = lift * Math.pow(u, 1.1) * (0.5 - v) * 0.35 * (toLeft ? 1 : -1);
      const angle = Math.max(0.01, Math.min(Math.PI - 0.01, p * Math.PI - lag - cornerBias));

      const r = u * pageW;
      const x = Math.cos(angle) * r;
      const restY = restProfileRight[ix] * (1 - p) + restProfileLeft[ix] * p;
      const peelLift = Math.sin(angle) * lift * pageW * Math.pow(u, 1.25) * 0.34;
      const y = restY + peelLift;
      const z = (v - 0.5) * pageH;

      fPos.setXYZ(i, x, y, z);
      bPos.setXYZ(i, x, y, z);
    }

    fPos.needsUpdate = true;
    bPos.needsUpdate = true;
    flipFrontGeo.computeVertexNormals();
    flipBackGeo.computeVertexNormals();
  }

  let curIdx = initialIdx;
  let flipping = false;
  let flipStart = 0;
  let flipDir = 1;
  const FLIP_MS = 640;

  function startFlip(delta) {
    if (flipping || items.length <= 1) return;
    flipDir = delta > 0 ? 1 : -1;
    const nextIdx = (curIdx + flipDir + items.length) % items.length;
    flipping = true;
    flipStart = performance.now();
    playPageFlipSound(audioRef);

    if (flipDir > 0) {
      flipFrontMat.map = flipCopyTextures[curIdx];
      flipBackMat.map = flipPosterTextures[nextIdx];
      restRightMat.map = copyTextures[nextIdx];
      restRightMat.needsUpdate = true;
    } else {
      flipFrontMat.map = flipCopyTextures[nextIdx];
      flipBackMat.map = flipPosterTextures[curIdx];
      restLeftMat.map = posterTextures[nextIdx];
      restLeftMat.needsUpdate = true;
    }
    flipFrontMat.needsUpdate = true;
    flipBackMat.needsUpdate = true;
    flipGroup.visible = true;
    deformFlipSheet(0, flipDir > 0);

    curIdx = nextIdx;
    if (typeof onSpreadChange === "function") onSpreadChange(curIdx);
  }

  // Raycast bookRoot so empty space outside scrolls the page smoothly; dragging on book rotates in 3D, clicking left/right flips!
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isOrbiting = false;
  let downX = 0;
  let downY = 0;

  function updatePointer(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickBook() {
    if (!bookRoot) return null;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(bookRoot, true);
    return hits.length ? hits[0].object : null;
  }

  function syncZone() {
    const hit = pickBook();
    const inside = isOrbiting || hit !== null;
    controls.enabled = inside;
    container.classList.toggle("is-outside-zone", !inside);
    return hit;
  }

  renderer.domElement.addEventListener("pointermove", ev => {
    updatePointer(ev);
    const hit = syncZone();
    if (isOrbiting) {
      renderer.domElement.style.cursor = "grabbing";
    } else if (hit === pageLeftMesh || hit === pageRightMesh) {
      renderer.domElement.style.cursor = "pointer";
    } else if (hit) {
      renderer.domElement.style.cursor = "grab";
    } else {
      renderer.domElement.style.cursor = "default";
    }
  });

  renderer.domElement.addEventListener("pointerleave", () => {
    if (!isOrbiting) {
      controls.enabled = false;
      container.classList.add("is-outside-zone");
    }
    renderer.domElement.style.cursor = "default";
  });

  let defaultDist = 5.0;
  const defaultTarget = new THREE.Vector3(0, spineY * 0.5, 0);
  const defaultCamPos = new THREE.Vector3(0, 4.3, 2.35);
  let resettingView = false;

  function resetCameraView() {
    if (!bookRoot) return;
    resettingView = true;
  }

  controls.addEventListener("start", () => {
    resettingView = false;
  });

  renderer.domElement.addEventListener("pointerdown", ev => {
    updatePointer(ev);
    const hit = syncZone();
    isOrbiting = hit !== null;
    downX = ev.clientX;
    downY = ev.clientY;
    if (isOrbiting) {
      resettingView = false;
      ev.stopPropagation();
      renderer.domElement.style.cursor = "grabbing";
    }
  });

  renderer.domElement.addEventListener("pointerup", ev => {
    const wasOrbiting = isOrbiting;
    isOrbiting = false;
    renderer.domElement.style.cursor = wasOrbiting ? "grab" : "default";
    if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
    updatePointer(ev);
    if (!bookRoot) return;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(bookRoot, true);
    if (hits.length) {
      startFlip(hits[0].point.x >= 0 ? 1 : -1);
    } else {
      resetCameraView();
    }
  });

  let docDown = null;
  document.addEventListener("pointerdown", ev => {
    if (ev.target === renderer.domElement) {
      docDown = null;
      return;
    }
    if (ev.target.closest("button, a, input, select, textarea, .fs-viewer")) {
      docDown = null;
      return;
    }
    docDown = { x: ev.clientX, y: ev.clientY };
  });

  document.addEventListener("pointerup", ev => {
    if (!docDown) return;
    const { x, y } = docDown;
    docDown = null;
    if (Math.hypot(ev.clientX - x, ev.clientY - y) <= 6) {
      resetCameraView();
    }
  });

  // Reset to default size & rotation when scrolling outside the book or scrolling the page
  renderer.domElement.addEventListener(
    "wheel",
    () => {
      if (!controls.enabled) resetCameraView();
    },
    { passive: true }
  );
  const scrollHost = container.closest(".view-work");
  if (scrollHost) {
    scrollHost.addEventListener("scroll", resetCameraView, { passive: true });
  }
  window.addEventListener("scroll", resetCameraView, { passive: true });

  function updateFraming(resetAngle = false) {
    const w = container.clientWidth || 760;
    const h = container.clientHeight || 480;
    camera.aspect = w / h;
    const bookW = pageW * 2.24;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const distV = (pageH * 0.92) / Math.tan(vFov / 2);
    const distH = (bookW * 0.72) / Math.tan(hFov / 2);
    defaultDist = Math.max(distV, distH);

    const DESKTOP_BOOK_LOWER = 0.22; // adjust book vertical position on big screens here (larger = lower on screen)
    const zOffset = w > 768 ? -DESKTOP_BOOK_LOWER : 0;

    controls.minDistance = defaultDist * 0.42;
    controls.maxDistance = defaultDist * 1.9;
    defaultTarget.set(0, spineY * 0.5, zOffset);
    defaultCamPos.set(0, defaultDist * 0.86, defaultDist * 0.46 + zOffset);

    if (resetAngle) {
      controls.target.copy(defaultTarget);
      camera.position.copy(defaultCamPos);
    } else {
      const dir = camera.position.clone().sub(controls.target);
      const curDist = dir.length() || defaultDist;
      dir.normalize();
      if (dir.lengthSq() === 0) dir.set(0, 0.86, 0.46).normalize();
      controls.target.copy(defaultTarget);
      camera.position.copy(controls.target).addScaledVector(dir, curDist);
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    controls.update();
  }

  const ro = new ResizeObserver(() => updateFraming(false));
  ro.observe(container);
  updateFraming(true);

  function animate(now) {
    requestAnimationFrame(animate);
    if (flipping) {
      const raw = Math.min(1, (now - flipStart) / FLIP_MS);
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      deformFlipSheet(eased, flipDir > 0);
      if (raw >= 1) {
        flipping = false;
        flipGroup.visible = false;
        restLeftMat.map = posterTextures[curIdx];
        restRightMat.map = copyTextures[curIdx];
        restLeftMat.needsUpdate = true;
        restRightMat.needsUpdate = true;
      }
    }
    if (resettingView) {
      camera.position.lerp(defaultCamPos, 0.14);
      controls.target.lerp(defaultTarget, 0.14);
      if (camera.position.distanceTo(defaultCamPos) < 0.005 && controls.target.distanceTo(defaultTarget) < 0.005) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        resettingView = false;
      }
    }
    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  return {
    flip: startFlip,
    getIndex: () => curIdx
  };
};
