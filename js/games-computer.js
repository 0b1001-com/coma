import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function playKeyClickSound(audioCtxRef) {
  try {
    if (!audioCtxRef.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtxRef.ctx = new AC();
    }
    const ctx = audioCtxRef.ctx;
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;
    // Short percussive mechanical switch click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.032);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  } catch { }
}

window.initGamesComputer = function initGamesComputer(container, modelUrl, onOpenAbout) {
  if (!container) return;

  const scene = new THREE.Scene();
  const width = container.clientWidth || 640;
  const height = container.clientHeight || 520;

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 200);
  camera.position.set(0, 5.4, 18.5);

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
  scene.environmentIntensity = 0.85;
  pmrem.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.zoomSpeed = 0.9;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI * 0.56;
  controls.minAzimuthAngle = -Math.PI * 0.45;
  controls.maxAzimuthAngle = Math.PI * 0.45;
  controls.target.set(0, 4.2, 1.5);
  controls.update();

  // Neutral studio lighting matching <model-viewer> in the 3D Art tab
  scene.add(new THREE.HemisphereLight(0xf6f8ff, 0xc8ccd8, 0.18));
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.55);
  keyLight.position.set(4, 14, 8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 50;
  keyLight.shadow.blurSamples = 16;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  // Offscreen canvas for animated TV static + "About Project +" on computer_screen
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 768;
  screenCanvas.height = 576;
  const sctx = screenCanvas.getContext("2d");
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.flipY = false;
  screenTex.center.set(0.5, 0.5);
  screenTex.rotation = -Math.PI / 2;

  const noiseCanvas = document.createElement("canvas");
  noiseCanvas.width = 128;
  noiseCanvas.height = 96;
  const nctx = noiseCanvas.getContext("2d");

  let hoveredScreen = false;
  let hoveredKey = null;
  let computerRoot = null;
  let screenMesh = null;
  let modelBounds = null;
  const DESKTOP_SIZE_MULT = 1.68; // adjust desktop computer size here (smaller = bigger computer, larger = smaller)
  const MOBILE_SIZE_MULT = 1.80;  // adjust mobile (< 640px) computer size here
  const keyStates = [];
  const keyNames = new Set(["key_k", "key_first_o", "key_n", "key_TEXT", "key_last_o"]);
  const audioRef = { ctx: null };

  let defaultDist = 18.5;
  let lastDefaultDist = 18.5;
  const defaultTarget = new THREE.Vector3(0, 4.2, 1.5);
  const defaultCamPos = new THREE.Vector3(0, 5.4, 18.5);
  let resettingView = false;

  function resetCameraView() {
    if (!computerRoot) return;
    resettingView = true;
  }

  controls.addEventListener("start", () => {
    resettingView = false;
  });

  function applyResponsiveFraming(resetAngle = false) {
    if (!modelBounds) return;
    const { center, size } = modelBounds;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 520;
    const aspect = w / h;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);

    const fitV = (size.y * 0.5) / Math.tan(vFov / 2);
    const fitH = (size.x * 0.5) / Math.tan(hFov / 2);
    const isMobile = w <= 768;
    const t = Math.max(0, Math.min(1, (w - 380) / (1440 - 380)));
    const baseMult = MOBILE_SIZE_MULT + (DESKTOP_SIZE_MULT - MOBILE_SIZE_MULT) * t;
    const shortBoost = h < 720 ? (720 - h) / 1400 : 0;
    const mult = baseMult + shortBoost;
    const prevDefaultDist = lastDefaultDist || defaultDist;
    defaultDist = Math.max(fitV, fitH) * mult + size.z * 0.5;
    lastDefaultDist = defaultDist;

    controls.zoomSpeed = isMobile ? 1.4 : 0.9;
    controls.minDistance = defaultDist * 0.42;
    controls.maxDistance = defaultDist * 1.9;
    // Positive yOffset lowers computer on screen (desktop); negative raises it (mobile)
    const yOffset = isMobile ? -size.y * 0.14 : size.y * 0.14;
    defaultTarget.set(center.x, center.y + yOffset, center.z);
    defaultCamPos.set(center.x, center.y + yOffset + size.y * 0.1, center.z + defaultDist);

    if (resetAngle) {
      controls.target.copy(defaultTarget);
      camera.position.copy(defaultCamPos);
    } else {
      const dir = camera.position.clone().sub(controls.target);
      const ratio = prevDefaultDist > 0 ? dir.length() / prevDefaultDist : 1;
      const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, defaultDist * ratio));
      dir.normalize();
      if (dir.lengthSq() === 0) dir.set(0, 0.1, 1).normalize();
      controls.target.copy(defaultTarget);
      camera.position.copy(controls.target).addScaledVector(dir, newDist);
    }
    renderer.domElement.style.touchAction = isMobile ? "pan-y" : (controls.enabled ? "none" : "pan-y");
    controls.update();
  }

  function drawScreen(timeSec) {
    const w = screenCanvas.width;
    const h = screenCanvas.height;

    // Vibrant blue CRT base
    sctx.fillStyle = "#231CED";
    sctx.fillRect(0, 0, w, h);

    // Subtle animated TV static grain
    const imgData = nctx.createImageData(noiseCanvas.width, noiseCanvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = 255;
      d[i + 3] = Math.random() * 24;
    }
    nctx.putImageData(imgData, 0, 0);
    sctx.save();
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(noiseCanvas, 0, 0, w, h);

    // Rolling scanlines
    sctx.fillStyle = "rgba(0, 0, 20, 0.14)";
    const offset = (timeSec * 40) % 8;
    for (let y = offset; y < h; y += 8) {
      sctx.fillRect(0, y, w, 2);
    }

    // Moving bright CRT band
    const bandY = ((timeSec * 90) % (h + 120)) - 60;
    const grad = sctx.createLinearGradient(0, bandY - 40, 0, bandY + 40);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.09)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, bandY - 40, w, 80);
    sctx.restore();

    // Centered "About Project +" link text (computer_screen UV midpoint is ~0.3787)
    const label = "About Project +";
    const cy = h * 0.3787;
    sctx.save();
    sctx.font = "400 34px Archivo, Helvetica, sans-serif";
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.fillStyle = hoveredScreen ? "#FFF799" : "#FFFFFF";
    sctx.fillText(label, w / 2, cy);

    const metrics = sctx.measureText(label);
    sctx.strokeStyle = sctx.fillStyle;
    sctx.lineWidth = hoveredScreen ? 3 : 2;
    sctx.beginPath();
    sctx.moveTo(w / 2 - metrics.width / 2, cy + 22);
    sctx.lineTo(w / 2 + metrics.width / 2, cy + 22);
    sctx.stroke();
    sctx.restore();

    screenTex.needsUpdate = true;
  }

  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    gltf => {
      const root = gltf.scene;
      computerRoot = root;
      scene.add(root);

      root.traverse(obj => {
        if (obj.name === "computer_screen" && obj.isMesh) {
          screenMesh = obj;
          obj.material = new THREE.MeshBasicMaterial({ map: screenTex });
        } else {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
          if (keyNames.has(obj.name)) {
            keyStates.push({
              obj,
              baseY: obj.position.y,
              offset: 0,
              press: 0
            });
          }
        }
      });

      // Auto-frame camera responsively around computer.glb (matching 3D Art tab <model-viewer>)
      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      modelBounds = { center, size };

      // Adjustable display settings:
      const SHADOW_INTENSITY = 0.10;  // 0 (no shadow) to 1 (darkest shadow)

      // Fit directional shadow frustum & add soft ground contact shadow like <model-viewer>
      const pad = maxDim * 1.1;
      keyLight.target.position.copy(center);
      scene.add(keyLight.target);
      keyLight.position.set(center.x, center.y + maxDim * 2.6, center.z + maxDim * 0.25);
      keyLight.shadow.camera.left = -pad;
      keyLight.shadow.camera.right = pad;
      keyLight.shadow.camera.top = pad;
      keyLight.shadow.camera.bottom = -pad;
      keyLight.shadow.camera.near = 0.1;
      keyLight.shadow.camera.far = maxDim * 5;
      keyLight.shadow.camera.updateProjectionMatrix();

      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(maxDim * 4, maxDim * 4),
        new THREE.ShadowMaterial({ opacity: SHADOW_INTENSITY })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.set(center.x, box.min.y - 0.01, center.z);
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      applyResponsiveFraming(true);
    },
    undefined,
    err => console.error("Failed to load computer.glb:", err)
  );

  // Raycasting for keys and screen
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;

  function updatePointer(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function findKeyEntry(hitObj) {
    let cur = hitObj;
    while (cur) {
      const found = keyStates.find(k => k.obj === cur);
      if (found) return found;
      cur = cur.parent;
    }
    return null;
  }

  function pickTargets() {
    raycaster.setFromCamera(pointer, camera);
    const targets = [];
    if (screenMesh) targets.push(screenMesh);
    keyStates.forEach(k => targets.push(k.obj));
    if (!targets.length) return { screen: false, key: null };

    const hits = raycaster.intersectObjects(targets, true);
    if (!hits.length) return { screen: false, key: null };
    const top = hits[0].object;
    if (top === screenMesh) return { screen: true, key: null };
    return { screen: false, key: findKeyEntry(top) };
  }

  let isOrbiting = false;

  function isPointerOnModel() {
    if (!computerRoot) return false;
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObject(computerRoot, true).length > 0;
  }

  function isTouchOnComputerArea(touch) {
    if (isPointerOnModel()) return true;
    if (!modelBounds) return false;
    const rect = renderer.domElement.getBoundingClientRect();
    const { center, size } = modelBounds;
    const pts = [
      new THREE.Vector3(center.x - size.x * 0.55, center.y - size.y * 0.55, center.z),
      new THREE.Vector3(center.x + size.x * 0.55, center.y + size.y * 0.55, center.z)
    ];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(p => {
      p.project(camera);
      const px = rect.left + (p.x + 1) * 0.5 * rect.width;
      const py = rect.top + (1 - p.y) * 0.5 * rect.height;
      minX = Math.min(minX, px); maxX = Math.max(maxX, px);
      minY = Math.min(minY, py); maxY = Math.max(maxY, py);
    });
    const pad = 20;
    return touch.clientX >= minX - pad && touch.clientX <= maxX + pad &&
      touch.clientY >= minY - pad && touch.clientY <= maxY + pad;
  }

  function syncZone() {
    const inside = isOrbiting || isPointerOnModel();
    const isMobile = (container.clientWidth || 760) <= 768;
    controls.enabled = isMobile ? !pinchState.active : inside;
    container.classList.toggle("is-outside-zone", !inside);
    renderer.domElement.style.touchAction = isMobile ? "pan-y" : (inside ? "none" : "pan-y");
    return inside;
  }

  const pinchState = { active: false, startDist: 0, startCamDist: 0 };
  renderer.domElement.addEventListener("touchstart", ev => {
    if (ev.touches.length === 2) {
      const [t1, t2] = ev.touches;
      pinchState.active = true;
      pinchState.startDist = Math.max(10, Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY));
      pinchState.startCamDist = camera.position.distanceTo(controls.target);
      isOrbiting = true;
      controls.enabled = false;
      container.classList.remove("is-outside-zone");
      resettingView = false;
      ev.preventDefault();
      return;
    }
    pinchState.active = false;
    const touch = ev.touches[0];
    if (!touch) return;
    updatePointer(touch);
    const onModel = isTouchOnComputerArea(touch);
    controls.enabled = onModel;
    if (onModel) {
      isOrbiting = true;
      container.classList.remove("is-outside-zone");
      resettingView = false;
      ev.preventDefault();
    } else {
      isOrbiting = false;
      container.classList.add("is-outside-zone");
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
    if (dir.lengthSq() === 0) dir.set(0, 0.1, 1).normalize();
    camera.position.copy(controls.target).addScaledVector(dir, targetDist);
    controls.update();
  }, { passive: false });

  renderer.domElement.addEventListener("touchend", ev => {
    if (ev.touches.length < 2) pinchState.active = false;
    if (ev.touches.length === 0) {
      isOrbiting = false;
      const isMobile = (container.clientWidth || 760) <= 768;
      controls.enabled = isMobile;
      container.classList.add("is-outside-zone");
    }
  }, { passive: true });

  renderer.domElement.addEventListener("pointermove", ev => {
    updatePointer(ev);
    const inside = syncZone();
    if (!inside) {
      hoveredScreen = false;
      hoveredKey = null;
      renderer.domElement.style.cursor = "default";
      return;
    }
    if (isOrbiting) return;
    const hit = pickTargets();
    hoveredScreen = hit.screen;
    hoveredKey = hit.key;
    renderer.domElement.style.cursor = hoveredScreen || hoveredKey ? "pointer" : "grab";
  });

  renderer.domElement.addEventListener("pointerleave", () => {
    hoveredScreen = false;
    hoveredKey = null;
    if (!isOrbiting) {
      controls.enabled = false;
      container.classList.add("is-outside-zone");
    }
  });

  renderer.domElement.addEventListener("pointerdown", ev => {
    updatePointer(ev);
    const onModel = isPointerOnModel();
    isOrbiting = onModel;
    syncZone();
    downX = ev.clientX;
    downY = ev.clientY;
    if (!onModel) return;
    resettingView = false;
    ev.stopPropagation();
    const hit = pickTargets();
    if (hit.key) {
      hit.key.press = 1;
      playKeyClickSound(audioRef);
    }
  });

  renderer.domElement.addEventListener("pointerup", ev => {
    isOrbiting = false;
    updatePointer(ev);
    const onModel = syncZone();
    if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
    if (!onModel) {
      resetCameraView();
      return;
    }
    const hit = pickTargets();
    if (hit.screen && typeof onOpenAbout === "function") {
      onOpenAbout();
    }
  });

  let docDown = null;
  document.addEventListener("pointerdown", ev => {
    if (ev.target === renderer.domElement) {
      docDown = null;
      return;
    }
    if (ev.target.closest("button, a, input, select, textarea, .fs-viewer, .win95-win")) {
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

  // Reset to default size & rotation when scrolling outside the model or scrolling the page
  renderer.domElement.addEventListener(
    "wheel",
    () => {
      if (!controls.enabled) resetCameraView();
    },
    { passive: true }
  );
  const scrollHost = container.closest("#view-work");
  if (scrollHost) {
    scrollHost.addEventListener("scroll", resetCameraView, { passive: true });
  }
  window.addEventListener("scroll", resetCameraView, { passive: true });

  // Resize observer
  const ro = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    applyResponsiveFraming(false);
  });
  ro.observe(container);

  let lastFrame = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    const sec = now * 0.001;

    // Update animated TV static at ~24fps to stay lightweight
    if (now - lastFrame > 40) {
      drawScreen(sec);
      lastFrame = now;
    }

    // Smoothly animate key hover + click bounce
    keyStates.forEach(k => {
      const hoverTarget = hoveredKey === k ? -0.14 : 0;
      const pressTarget = k.press * -0.32;
      const target = Math.min(hoverTarget, pressTarget);
      k.offset += (target - k.offset) * 0.25;
      k.press *= 0.82;
      if (k.press < 0.01) k.press = 0;
      k.obj.position.y = k.baseY + k.offset;
    });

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
};
