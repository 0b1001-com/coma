import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

window.initIllustrationFrame = function initIllustrationFrame(container, items, initialIdx, onSelect, onSwipe) {
  if (!container || !items || !items.length) return null;

  const scene = new THREE.Scene();
  const width = container.clientWidth || 760;
  const height = container.clientHeight || 480;

  const camera = new THREE.PerspectiveCamera(30, width / height, 0.05, 40);
  camera.position.set(0, 0, 1.35);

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
  scene.environmentIntensity = 0.78;
  pmrem.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.zoomSpeed = 0.9;
  controls.minPolarAngle = Math.PI * 0.26;
  controls.maxPolarAngle = Math.PI * 0.70;
  controls.minAzimuthAngle = -Math.PI * 0.36;
  controls.maxAzimuthAngle = Math.PI * 0.36;
  controls.enabled = false;

  // Overhead studio lighting & unified soft contact shadow
  scene.add(new THREE.HemisphereLight(0xf6f8ff, 0xc8ccd8, 0.22));
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.6);
  keyLight.position.set(0, 2.6, 0.25);
  scene.add(keyLight);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext("2d");
  sctx.clearRect(0, 0, 256, 256);
  sctx.save();
  sctx.shadowColor = "rgba(0, 0, 0, 0.95)";
  sctx.shadowBlur = 28;
  sctx.fillStyle = "rgba(0, 0, 0, 0.95)";
  sctx.beginPath();
  sctx.roundRect(38, 38, 180, 180, 20);
  sctx.fill();
  sctx.restore();
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.22,
    depthWrite: false
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  shadowPlane.position.set(0, -0.008, -0.036);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texLoader = new THREE.TextureLoader();
  const texCache = new Map();

  const frameGroup = new THREE.Group();
  frameGroup.add(shadowPlane);
  scene.add(frameGroup);

  // Matboard + untouched sRGB artwork plane + solid dark backing
  const matMat = new THREE.MeshStandardMaterial({
    color: 0xf4f3ef,
    roughness: 0.88,
    metalness: 0.0
  });
  const matMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matMat);
  frameGroup.add(matMesh);

  const artMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false
  });
  const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), artMat);
  frameGroup.add(artMesh);

  const backMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.9,
    metalness: 0.0
  });
  const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backMat);
  backMesh.rotation.y = Math.PI;
  frameGroup.add(backMesh);

  const DEFAULT_SIZE_MULT = 2.65; // adjust desktop default illustration size here (smaller = bigger painting, larger = smaller)
  const MOBILE_SIZE_MULT = 1.25;  // adjust mobile (< 640px) default illustration size here
  const MOBILE_ANCHOR_VH = 0.62;  // fixed screen-height fraction where guide + title + desc start on mobile
  const MOBILE_PORTRAIT_GAP = 22; // px gap between bottom of portrait frame and guide text on mobile
  const MOBILE_LANDSCAPE_GAP = 22;// px gap between bottom of landscape frame and guide text on mobile
  const SHADOW_INTENSITY = 0.16;    // adjust frame shadow intensity here (0 = no shadow, 1 = darkest shadow)
  shadowMat.opacity = SHADOW_INTENSITY;
  let defaultDist = 1.45;
  let lastDefaultDist = 1.45;
  const defaultTarget = new THREE.Vector3(0, 0, 0);
  const defaultCamPos = new THREE.Vector3(0, 0, 1.45);
  let resettingView = false;

  let portraitModel = null;
  let landscapeModel = null;
  let curIdx = initialIdx;
  let curAspect = 1.0;
  let frameW = 0.54;
  let frameH = 0.355;

  // Slide-to-center transition state (smoothly glides in from the clicked side)
  let slideActive = false;
  let slideStart = 0;
  let slideFromX = 0;
  const SLIDE_MS = 650;

  function prepModel(gltf) {
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    root.position.sub(center);
    root.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    root.visible = false;
    frameGroup.add(root);
    return { root, size };
  }

  function layoutActiveFrame(aspect) {
    curAspect = Math.max(0.35, Math.min(2.6, aspect || 1.0));
    const isPortrait = curAspect < 1.0;
    const active = isPortrait ? (portraitModel || landscapeModel) : (landscapeModel || portraitModel);

    if (portraitModel) portraitModel.root.visible = active === portraitModel;
    if (landscapeModel) landscapeModel.root.visible = active === landscapeModel;

    frameW = active ? active.size.x : (isPortrait ? 0.274 : 0.54);
    frameH = active ? active.size.y : 0.355;

    // Frame molding margin is ~0.032 on each side; fit artwork cleanly inside opening without cropping
    const openW = Math.max(0.08, frameW - 0.056);
    const openH = Math.max(0.08, frameH - 0.056);

    let artW = openW;
    let artH = openW / curAspect;
    if (artH > openH) {
      artH = openH;
      artW = openH * curAspect;
    }

    matMesh.scale.set(openW + 0.016, openH + 0.016, 1);
    matMesh.position.set(0, 0, -0.012);

    artMesh.scale.set(artW, artH, 1);
    artMesh.position.set(0, 0, -0.008);

    backMesh.scale.set(frameW - 0.012, frameH - 0.012, 1);
    backMesh.position.set(0, 0, -0.02);
    backMesh.castShadow = true;

    frameGroup.position.y = 0;
    shadowPlane.scale.set(frameW * 1.24, frameH * 1.24, 1);
    shadowPlane.position.set(0, -0.006, -0.036);

    updateFraming(true);
  }

  function loadItemTexture(idx) {
    const item = items[idx];
    if (!item) return;

    const applyTex = tex => {
      if (idx !== curIdx) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      if (item.pixelArt) {
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
      } else {
        tex.magFilter = THREE.LinearFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
      }
      tex.needsUpdate = true;
      artMat.map = tex;
      artMat.needsUpdate = true;
      const iw = tex.image && (tex.image.naturalWidth || tex.image.width);
      const ih = tex.image && (tex.image.naturalHeight || tex.image.height);
      if (iw && ih) layoutActiveFrame(iw / ih);
    };

    if (texCache.has(item.image)) {
      applyTex(texCache.get(item.image));
      return;
    }

    texLoader.load(item.image, tex => {
      texCache.set(item.image, tex);
      applyTex(tex);
    });
  }

  const loader = new GLTFLoader();
  loader.load(
    "public/models/frame_portrait.glb",
    gltf => {
      portraitModel = prepModel(gltf);
      layoutActiveFrame(curAspect);
    },
    undefined,
    err => console.error("Failed to load frame_portrait.glb:", err)
  );
  loader.load(
    "public/models/frame_landscape.glb",
    gltf => {
      landscapeModel = prepModel(gltf);
      layoutActiveFrame(curAspect);
    },
    undefined,
    err => console.error("Failed to load frame_landscape.glb:", err)
  );

  layoutActiveFrame(curAspect);
  loadItemTexture(curIdx);

  function resetCameraView() {
    resettingView = true;
  }

  controls.addEventListener("start", () => {
    resettingView = false;
  });

  function updateFraming(resetAngle = false) {
    const w = container.clientWidth || 760;
    const h = container.clientHeight || 480;
    camera.aspect = w / h;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const fitV = (frameH * 0.5) / Math.tan(vFov / 2);
    const fitH = (frameW * 0.5) / Math.tan(hFov / 2);
    const t = Math.max(0, Math.min(1, (w - 380) / (1280 - 380)));
    const mult = MOBILE_SIZE_MULT + (DEFAULT_SIZE_MULT - MOBILE_SIZE_MULT) * t;
    const prevDefaultDist = lastDefaultDist || defaultDist;
    defaultDist = w < 640 ? Math.max(fitV * 2.45, fitH * mult) : Math.max(fitV, fitH) * mult;
    lastDefaultDist = defaultDist;

    const isMobile = w <= 768;
    const isLandscape = curAspect >= 1.0;
    frameGroup.position.y = 0;
    shadowPlane.scale.set(frameW * 1.24, frameH * 1.24, 1);
    shadowPlane.position.set(0, -0.006, -0.036);

    if (isMobile) {
      const halfWorldH = defaultDist * Math.tan(vFov / 2);
      const unshiftedBottomPx = h * 0.5 + ((frameH * 0.5) / halfWorldH) * (h * 0.5);
      const gap = isLandscape ? MOBILE_LANDSCAPE_GAP : MOBILE_PORTRAIT_GAP;
      const targetBottomPx = Math.round(h * MOBILE_ANCHOR_VH) - gap;
      const offsetY = Math.round(unshiftedBottomPx - targetBottomPx);
      camera.setViewOffset(w, h, 0, offsetY, w, h);
    } else {
      camera.clearViewOffset();
    }

    controls.enableRotate = !isMobile;
    controls.zoomSpeed = isMobile ? 1.35 : 0.9;
    controls.minDistance = defaultDist * (isMobile ? 0.45 : 0.58);
    controls.maxDistance = defaultDist * 1.9;
    defaultTarget.set(0, 0, 0);
    defaultCamPos.set(0, 0, defaultDist);

    if (resetAngle) {
      controls.target.copy(defaultTarget);
      camera.position.copy(defaultCamPos);
    } else {
      const dir = camera.position.clone().sub(controls.target);
      const ratio = prevDefaultDist > 0 ? dir.length() / prevDefaultDist : 1;
      const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, defaultDist * ratio));
      dir.normalize();
      if (dir.lengthSq() === 0) dir.set(0, 0, 1).normalize();
      controls.target.copy(defaultTarget);
      camera.position.copy(controls.target).addScaledVector(dir, newDist);
    }
    if (isMobile) controls.enabled = true;
    renderer.domElement.style.touchAction = isMobile ? "pan-y" : (controls.enabled ? "none" : "pan-y");
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    controls.update();

    const secEl = container.closest(".section-illustration");
    if (secEl) {
      if (isMobile) {
        secEl.style.setProperty("--ill-mobile-top", `${Math.round(MOBILE_ANCHOR_VH * 100)}vh`);
      } else {
        secEl.style.removeProperty("--ill-mobile-top");
      }
    }
  }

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

  function isPointerOnFrame() {
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObject(frameGroup, true).some(hit => hit.object !== shadowPlane);
  }

  function syncZone() {
    const inside = isOrbiting || isPointerOnFrame();
    const isMobile = (container.clientWidth || 760) <= 768;
    controls.enabled = isMobile ? true : inside;
    container.classList.toggle("is-outside-zone", !inside);
    renderer.domElement.style.touchAction = isMobile ? "pan-y" : (inside ? "none" : "pan-y");
    return inside;
  }

  renderer.domElement.addEventListener("pointermove", ev => {
    updatePointer(ev);
    const inside = syncZone();
    if (isOrbiting) {
      renderer.domElement.style.cursor = "grabbing";
    } else if (inside) {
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

  let activeTouches = 0;
  const pinchState = { active: false, startDist: 0, startCamDist: 0 };
  renderer.domElement.addEventListener("touchstart", ev => {
    activeTouches = ev.touches.length;
    if (activeTouches === 2) {
      const [t1, t2] = ev.touches;
      pinchState.active = true;
      pinchState.startDist = Math.max(10, Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY));
      pinchState.startCamDist = camera.position.distanceTo(controls.target);
      controls.enabled = false;
      container.classList.remove("is-outside-zone");
      resettingView = false;
      ev.preventDefault();
    } else {
      pinchState.active = false;
      controls.enabled = true;
    }
  }, { passive: false });
  renderer.domElement.addEventListener("touchmove", ev => {
    if (!pinchState.active || ev.touches.length !== 2) return;
    ev.preventDefault();
    const [t1, t2] = ev.touches;
    const dist = Math.max(10, Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY));
    const targetDist = Math.max(
      controls.minDistance,
      Math.min(controls.maxDistance, pinchState.startCamDist * (pinchState.startDist / dist))
    );
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.lengthSq() === 0) dir.set(0, 0, 1);
    camera.position.copy(controls.target).addScaledVector(dir, targetDist);
    controls.update();
  }, { passive: false });
  renderer.domElement.addEventListener("touchend", ev => {
    activeTouches = ev.touches.length;
    if (activeTouches < 2) pinchState.active = false;
  }, { passive: true });

  renderer.domElement.addEventListener("pointerdown", ev => {
    updatePointer(ev);
    const onFrame = isPointerOnFrame();
    const isMobile = (container.clientWidth || 760) <= 768;
    isOrbiting = isMobile ? activeTouches >= 2 : onFrame;
    syncZone();
    downX = ev.clientX;
    downY = ev.clientY;
    if (isOrbiting) {
      resettingView = false;
      ev.stopPropagation();
      renderer.domElement.style.cursor = "grabbing";
    } else if (isMobile) {
      ev.stopPropagation();
    }
  });

  renderer.domElement.addEventListener("pointerup", ev => {
    const wasOrbiting = isOrbiting;
    isOrbiting = false;
    updatePointer(ev);
    const onFrame = syncZone();
    const isMobile = (container.clientWidth || 760) <= 768;
    renderer.domElement.style.cursor = onFrame && !isMobile ? "grab" : "default";
    const dx = ev.clientX - downX;
    const dy = ev.clientY - downY;
    if (isMobile && !wasOrbiting && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      if (typeof onSwipe === "function") onSwipe(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.hypot(dx, dy) > 6) return;
    if (!wasOrbiting && !onFrame) {
      resetCameraView();
    }
  });

  let docDown = null;
  document.addEventListener("pointerdown", ev => {
    if (ev.target === renderer.domElement) {
      docDown = null;
      return;
    }
    if (ev.target.closest("button, a, input, select, textarea, .fs-viewer, .ill-item")) {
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

  renderer.domElement.addEventListener(
    "wheel",
    ev => {
      updatePointer(ev);
      const onFrame = isPointerOnFrame();
      const isMobile = (container.clientWidth || 760) <= 768;
      if (!isMobile) {
        controls.enabled = onFrame;
        container.classList.toggle("is-outside-zone", !onFrame);
      }
      if (!onFrame) {
        resetCameraView();
        ev.stopImmediatePropagation();
      }
    },
    { capture: true, passive: true }
  );
  const scrollHost = container.closest("#view-work");
  if (scrollHost) {
    scrollHost.addEventListener("scroll", resetCameraView, { passive: true });
  }
  window.addEventListener("scroll", resetCameraView, { passive: true });

  const ro = new ResizeObserver(() => updateFraming(false));
  ro.observe(container);
  updateFraming(true);

  function animate(now) {
    requestAnimationFrame(animate);
    if (slideActive) {
      const raw = Math.min(1, (now - slideStart) / SLIDE_MS);
      const eased = 1 - Math.pow(1 - raw, 3);
      frameGroup.position.x = slideFromX * (1 - eased);
      const s = 0.78 + 0.22 * eased;
      frameGroup.scale.set(s, s, s);
      if (raw >= 1) {
        slideActive = false;
        frameGroup.position.x = 0;
        frameGroup.scale.set(1, 1, 1);
      }
    }
    if (resettingView) {
      camera.position.lerp(defaultCamPos, 0.14);
      controls.target.lerp(defaultTarget, 0.14);
      if (camera.position.distanceTo(defaultCamPos) < 0.004 && controls.target.distanceTo(defaultTarget) < 0.004) {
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
    setIndex(idx, dir = 0) {
      const next = ((idx % items.length) + items.length) % items.length;
      if (next === curIdx) return;
      curIdx = next;
      if (dir !== 0) {
        slideActive = true;
        slideStart = performance.now();
        slideFromX = (dir > 0 ? 1 : -1) * 0.55;
        frameGroup.position.x = slideFromX;
        frameGroup.scale.set(0.78, 0.78, 0.78);
      }
      loadItemTexture(curIdx);
      if (typeof onSelect === "function") onSelect(curIdx);
    },
    getIndex: () => curIdx
  };
};
