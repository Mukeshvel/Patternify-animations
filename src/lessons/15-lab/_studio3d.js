import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

const MONO_STACK = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS_STACK = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

export const PRESET_ANGLES = {
  right: { azimuth: THREE.MathUtils.degToRad(31), elevation: THREE.MathUtils.degToRad(27.5) },
  left: { azimuth: THREE.MathUtils.degToRad(-31), elevation: THREE.MathUtils.degToRad(27.5) },
};

const _camOffset = new THREE.Vector3();

export function detectSoftwareGl() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createChamferedRectGeometry(width, height, depth, chamfer = 0.08, bevelThickness = 0.028) {
  const r = Math.min(chamfer, width * 0.22, depth * 0.22);
  const hw = Math.max(0.02, width / 2 - r);
  const hd = Math.max(0.02, depth / 2 - r);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd - r);
  shape.lineTo(hw, -hd - r);
  shape.absarc(hw, -hd, r, -Math.PI / 2, 0, false);
  shape.lineTo(hw + r, hd);
  shape.absarc(hw, hd, r, 0, Math.PI / 2, false);
  shape.lineTo(-hw, hd + r);
  shape.absarc(-hw, hd, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw - r, -hd);
  shape.absarc(-hw, -hd, r, Math.PI, Math.PI * 1.5, false);

  const innerH = Math.max(0.01, height - bevelThickness * 2);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: innerH,
    bevelEnabled: true,
    bevelThickness,
    bevelSize: bevelThickness * 0.85,
    bevelSegments: 4,
    curveSegments: 5,
  });
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, bevelThickness, 0);
  geom.computeVertexNormals();
  return geom;
}

export function createPointerBadge3D(
  studio,
  redrawQueue,
  { label, color, textColor = '#FFFFFF', width = 1.28, height = 0.64, withStem = true, stemLen = 0.26, mono = false }
) {
  const { scene, maxAniso, track } = studio;
  const g = new THREE.Group();

  const hexCss = `#${new THREE.Color(color).getHexString()}`;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  let curLabel = String(label);

  const drawBadge = () => {
    ctx.clearRect(0, 0, 512, 256);
    const pad = 18;
    const rw = 512 - pad * 2;
    const rh = 256 - pad * 2;
    const r = 56;

    // Soft drop shadow + glossy colored pill
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = hexCss;
    ctx.beginPath();
    ctx.roundRect(pad, pad, rw, rh, r);
    ctx.fill();
    ctx.restore();

    // Subtle crisp white inner border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(pad + 3, pad + 3, rw - 6, rh - 6, r - 3);
    ctx.stroke();

    // Crisp bold label
    ctx.fillStyle = textColor;
    const str = curLabel;
    let px =
      str.length <= 2
        ? 142
        : str.length <= 4
          ? 118
          : str.length <= 8
            ? 88
            : Math.max(54, Math.floor(460 / (str.length * 0.5)));
    const weight = str.length > 8 ? 800 : 700;
    ctx.font = `${weight} ${px}px ${mono ? MONO_STACK : SANS_STACK}`;
    const maxW = rw - 28;
    const measured = ctx.measureText(str).width;
    if (measured > maxW && measured > 0) {
      px = Math.max(32, Math.floor((px * maxW) / measured));
      ctx.font = `${weight} ${px}px ${mono ? MONO_STACK : SANS_STACK}`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, 256, 132);
  };

  drawBadge();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  track(tex);
  redrawQueue.push(() => {
    drawBadge();
    tex.needsUpdate = true;
  });

  const spriteMat = track(
    new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    })
  );
  const sprite = new THREE.Sprite(spriteMat);
  const spriteY = withStem ? stemLen + height / 2 + 0.04 : height / 2;
  sprite.position.set(0, spriteY, 0);
  sprite.scale.set(width, height, 1);
  sprite.renderOrder = 15;
  g.add(sprite);

  if (withStem) {
    const stemMat = track(new THREE.MeshStandardMaterial({ color, metalness: 0.28, roughness: 0.34 }));
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.052, stemLen, 16)), stemMat);
    stem.position.y = stemLen / 2 + 0.04;
    g.add(stem);

    const tip = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.22, 20)), stemMat);
    tip.rotation.x = Math.PI;
    tip.position.y = -0.02;
    g.add(tip);
  }

  g.setLabel = (nextLabel) => {
    const nextStr = String(nextLabel);
    if (nextStr === curLabel) return;
    curLabel = nextStr;
    sprite.scale.set(
      nextStr.length > 6 ? Math.max(width, Math.min(2.65, nextStr.length * 0.145)) : width,
      height,
      1
    );
    drawBadge();
    tex.needsUpdate = true;
  };

  scene.add(g);
  return g;
}

export function createStudioPedestal(studio, { width, depth, x = 0, deckColor = 0xeef2ff, plinthColor = 0x475569 }) {
  const { scene, track } = studio;
  const plinth = new THREE.Mesh(
    track(createChamferedRectGeometry(width, 0.34, depth, 0.16, 0.03)),
    track(new THREE.MeshStandardMaterial({ color: plinthColor, metalness: 0.58, roughness: 0.38 }))
  );
  plinth.position.set(x, 0.06, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const trim = new THREE.Mesh(
    track(createChamferedRectGeometry(width - 0.06, 0.04, depth - 0.06, 0.14, 0.01)),
    track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.26 }))
  );
  trim.position.set(x, 0.39, 0);
  scene.add(trim);

  const deck = new THREE.Mesh(
    track(createChamferedRectGeometry(width - 0.14, 0.17, depth - 0.14, 0.14, 0.025)),
    track(new THREE.MeshStandardMaterial({ color: deckColor, metalness: 0.18, roughness: 0.58 }))
  );
  deck.position.set(x, 0.42, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  scene.add(deck);
}

export function createBrushedMetalMaps(maxAniso) {
  const size = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const rand = seededRandom(1337);
  rCtx.fillStyle = 'rgb(112, 112, 112)';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const streak = Math.floor(82 + rand() * 58);
    rCtx.fillStyle = `rgba(${streak},${streak},${streak},0.5)`;
    rCtx.fillRect(0, y, size, 1);
    const bVal = Math.floor(110 + rand() * 36);
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.42)`;
    bCtx.fillRect(0, y, size, 1);
  }

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(3, 1);
  roughness.anisotropy = maxAniso;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3, 1);
  bump.anisotropy = maxAniso;

  return { roughness, bump };
}

export function createCeramicMaps(maxAniso) {
  const size = 256;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const aCtx = aCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  const rand = seededRandom(4242);
  aCtx.fillStyle = '#FFFFFF';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(142, 142, 142)';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(236 + rand() * 19);
    aCtx.fillStyle = `rgba(${v},${v},${v},0.48)`;
    aCtx.fillRect(x, y, 2, 2);
    const rv = Math.floor(118 + rand() * 54);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.38)`;
    rCtx.fillRect(x, y, 2, 2);
  }

  const albedo = new THREE.CanvasTexture(aCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = maxAniso;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.anisotropy = maxAniso;

  return { albedo, roughness };
}

export function createContactShadowTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(0.82, 'rgba(15, 23, 42, 0.05)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(1.0, 0.5);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLabelTexture(text, color = '#1A202C', { fontSize = 148, mono = true, borderTick = false, maxAniso = 4 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const draw = () => {
    ctx.clearRect(0, 0, 256, 256);
    if (borderTick) {
      ctx.strokeStyle = color === '#FFFFFF' ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.16)';
      ctx.lineWidth = 4;
      const inset = 22;
      const tick = 20;
      ctx.beginPath();
      ctx.moveTo(inset, inset + tick);
      ctx.lineTo(inset, inset);
      ctx.lineTo(inset + tick, inset);
      ctx.moveTo(256 - inset - tick, inset);
      ctx.lineTo(256 - inset, inset);
      ctx.lineTo(256 - inset, inset + tick);
      ctx.moveTo(inset, 256 - inset - tick);
      ctx.lineTo(inset, 256 - inset);
      ctx.lineTo(inset + tick, 256 - inset);
      ctx.moveTo(256 - inset - tick, 256 - inset);
      ctx.lineTo(256 - inset, 256 - inset);
      ctx.lineTo(256 - inset, 256 - inset - tick);
      ctx.stroke();
    }
    ctx.fillStyle = color;
    const str = String(text);
    const base = Math.min(fontSize, 128);
    let size =
      str.length <= 1
        ? base
        : str.length === 2
          ? Math.round(base * 0.86)
          : str.length === 3
            ? Math.round(base * 0.68)
            : str.length === 4
              ? Math.round(base * 0.54)
              : Math.round(base * 0.44);
    const family = mono ? MONO_STACK : SANS_STACK;
    ctx.font = `700 ${size}px ${family}`;
    const measured = ctx.measureText(str).width;
    if (measured > 196) {
      size = Math.max(32, Math.floor(size * (196 / measured)));
      ctx.font = `700 ${size}px ${family}`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, 128, 134);
  };

  draw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return {
    texture: tex,
    redraw: () => {
      draw();
      tex.needsUpdate = true;
    },
  };
}

export function createIndexStripTexture(labels, pitch, plateWidth, maxAniso = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  const draw = () => {
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#E3E8EE');
    grad.addColorStop(0.5, '#D7DEE6');
    grad.addColorStop(1, '#CCD4DF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillRect(0, 0, w, 4);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.fillRect(0, h - 4, w, 4);

    const pxPerUnit = w / plateWidth;
    const totalSpan = (labels.length - 1) * pitch;
    const firstSlotX = -totalSpan / 2;

    labels.forEach((lbl, i) => {
      const worldX = firstSlotX + i * pitch;
      const cx = (worldX + plateWidth / 2) * pxPerUnit;
      if (i < labels.length - 1) {
        const divX = (worldX + pitch / 2 + plateWidth / 2) * pxPerUnit;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
        ctx.lineWidth = 2.5;
        ctx.moveTo(divX, 26);
        ctx.lineTo(divX, h - 26);
        ctx.stroke();
      }
      ctx.fillStyle = '#0F172A';
      ctx.font = `800 116px ${MONO_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(lbl), cx, h * 0.54);
    });
  };

  draw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return {
    texture: tex,
    redraw: () => {
      draw();
      tex.needsUpdate = true;
    },
  };
}

export function createStudio3D(
  container,
  {
    legend = [],
    minVisibleW = 16.0,
    minVisibleH = 8.4,
    cameraTarget = new THREE.Vector3(0, 1.05, 0.15),
    cameraRadius = 24,
    initialAzimuth = PRESET_ANGLES.right.azimuth,
    initialElevation = PRESET_ANGLES.right.elevation,
    ariaLabel = 'Interactive 3D algorithm visualization',
    onStepFrame = null,
    onFontsReady = null,
  }
) {
  container.classList.add('system-view__stage--3d');
  const legendHtml = legend
    .map(
      (item) =>
        `<span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:8px;height:8px;border-radius:2px;background:${item.color};display:inline-block;"></span>${item.label}</span>`
    )
    .join('');

  container.innerHTML = `
    <div class="stage3d" style="background:#E8ECF1;">
      <div class="stage3d__canvas"></div>
      <div class="sw3d-hud" style="position:absolute;inset:0;pointer-events:none;z-index:4;font-family:var(--font-sans,system-ui,sans-serif);">
        <div class="sw3d-readout" style="position:absolute;top:12px;right:12px;pointer-events:auto;border-radius:12px;border:1px solid rgba(15,23,42,0.1);background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);padding:10px 14px;box-shadow:0 8px 28px -12px rgba(15,23,42,0.16);color:#1A202C;max-width:calc(100% - 24px);">
          <div data-sw3d-formula style="font-family:var(--font-mono,ui-monospace,monospace);font-size:14.5px;font-weight:600;line-height:1.2;letter-spacing:-0.01em;"></div>
          <div data-sw3d-meta style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(15,23,42,0.08);display:flex;align-items:center;gap:8px;font-size:11.5px;color:#4A5568;font-variant-numeric:tabular-nums;"></div>
          ${legendHtml ? `<div style="margin-top:5px;display:flex;align-items:center;gap:10px;font-size:10.5px;color:#556070;flex-wrap:wrap;">${legendHtml}</div>` : ''}
        </div>
        <div style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);pointer-events:auto;display:flex;align-items:center;border-radius:10px;border:1px solid rgba(15,23,42,0.1);background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);padding:3px;box-shadow:0 8px 24px -12px rgba(15,23,42,0.18);">
          <div role="group" aria-label="Camera orientation" style="display:flex;align-items:center;gap:3px;background:rgba(241,245,249,0.9);padding:2px;border-radius:8px;">
            <button type="button" data-sw3d-cam="left" style="border:0;border-radius:6px;padding:5px 11px;font-size:11.5px;font-weight:600;cursor:pointer;background:transparent;color:#475569;transition:all 0.15s ease;">Left-Facing</button>
            <button type="button" data-sw3d-cam="right" style="border:0;border-radius:6px;padding:5px 11px;font-size:11.5px;font-weight:600;cursor:pointer;background:#fff;color:#1A202C;box-shadow:0 1px 2px rgba(15,23,42,0.08);transition:all 0.15s ease;">Right-Facing</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const stageEl = container.querySelector('.stage3d');
  const canvasHost = container.querySelector('.stage3d__canvas');
  const formulaEl = container.querySelector('[data-sw3d-formula]');
  const metaEl = container.querySelector('[data-sw3d-meta]');
  const camBtns = [...container.querySelectorAll('[data-sw3d-cam]')];

  const isSoftwareGl = detectSoftwareGl();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
  } catch {
    canvasHost.innerHTML = `<div class="stage3d__fallback">WebGL is unavailable in this browser.</div>`;
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xf1f5f9, 1);

  const rect = canvasHost.getBoundingClientRect();
  const initW = Math.max(1, rect.width || 680);
  const initH = Math.max(1, rect.height || 420);
  renderer.setSize(initW, initH, false);
  renderer.domElement.className = 'stage3d__webgl';
  renderer.domElement.setAttribute('aria-label', ariaLabel);
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#F1F5F9');
  scene.fog = new THREE.Fog('#F1F5F9', 38, 82);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const computeFrustum = (w, h) => {
    const aspect = Math.max(0.4, w / Math.max(1, h));
    let visibleH = minVisibleH;
    if (visibleH * aspect < minVisibleW) visibleH = minVisibleW / aspect;
    return { halfW: (visibleH * aspect) / 2, halfH: visibleH / 2 };
  };

  const { halfW, halfH } = computeFrustum(initW, initH);
  const camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 120);
  let cameraOrientation = 'right';
  const setCameraFromAngles = (az, el, rad = cameraRadius) => {
    const cosE = Math.cos(el);
    _camOffset.set(Math.sin(az) * cosE * rad, Math.sin(el) * rad, Math.cos(az) * cosE * rad);
    camera.position.copy(cameraTarget).add(_camOffset);
    camera.lookAt(cameraTarget);
  };
  setCameraFromAngles(initialAzimuth, initialElevation);

  const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0xc9cfd8, 0.85);
  hemiLight.position.set(0, 20, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.55);
  keyLight.position.set(11, 16, 12);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -12;
  keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -9;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.85);
  fillLight.position.set(-12, 8, 8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf5f3ff, 0.9);
  rimLight.position.set(-4, 10, -14);
  scene.add(rimLight);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const topSoftbox = new THREE.RectAreaLight(0xffffff, 2.2, 12, 4);
    topSoftbox.position.set(0, 9.5, 2.5);
    topSoftbox.lookAt(0, 1.2, 0);
    scene.add(topSoftbox);

    const sideSoftbox = new THREE.RectAreaLight(0xeef2ff, 1.6, 4.5, 6);
    sideSoftbox.position.set(10, 5.5, 6);
    sideSoftbox.lookAt(0, 1.4, 0);
    scene.add(sideSoftbox);
  }

  // Studio ground plane
  const disposables = [];
  const track = (d) => {
    disposables.push(d);
    return d;
  };
  const floorMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(120, 120)),
    track(new THREE.MeshStandardMaterial({ color: 0xe6eaf0, roughness: 0.94, metalness: 0.0 }))
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.002;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(cameraTarget);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minZoom = 0.68;
  controls.maxZoom = 1.95;
  controls.minPolarAngle = THREE.MathUtils.degToRad(24);
  controls.maxPolarAngle = THREE.MathUtils.degToRad(76);
  controls.update();

  // Normal scroll scrolls the page; two-finger pinch (ctrl+wheel) zooms the 3D scene
  const onWheel = (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * 0.008);
    camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, 0.68, 1.95);
    camera.updateProjectionMatrix();
    requestRender();
  };
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

  const prefersReducedMotion = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  let disposed = false;
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();
  let camTransitionActive = false;
  let camTargetAzimuth = initialAzimuth;
  let camTargetElevation = initialElevation;
  let camTargetZoom = 1.0;

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = window.requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const reduced = prefersReducedMotion();

      let animating = false;
      if (onStepFrame) {
        animating = Boolean(onStepFrame(dt, reduced));
      }

      if (camTransitionActive) {
        if (reduced) {
          controls.target.copy(cameraTarget);
          camera.zoom = camTargetZoom;
          camera.updateProjectionMatrix();
          setCameraFromAngles(camTargetAzimuth, camTargetElevation, cameraRadius);
          controls.update();
          camTransitionActive = false;
        } else {
          const curOffset = _camOffset.copy(camera.position).sub(controls.target);
          const curRadius = curOffset.length() || cameraRadius;
          const curAz = Math.atan2(curOffset.x, curOffset.z);
          const curEl = Math.asin(THREE.MathUtils.clamp(curOffset.y / curRadius, -1, 1));
          const nextAz = THREE.MathUtils.damp(curAz, camTargetAzimuth, 7.2, dt);
          const nextEl = THREE.MathUtils.damp(curEl, camTargetElevation, 7.2, dt);
          controls.target.lerp(cameraTarget, 1 - Math.exp(-7.2 * dt));
          camera.zoom = THREE.MathUtils.damp(camera.zoom, camTargetZoom, 7.2, dt);
          camera.updateProjectionMatrix();
          const cosE = Math.cos(nextEl);
          _camOffset.set(
            Math.sin(nextAz) * cosE * curRadius,
            Math.sin(nextEl) * curRadius,
            Math.cos(nextAz) * cosE * curRadius
          );
          camera.position.copy(controls.target).add(_camOffset);
          camera.lookAt(controls.target);
          controls.update();

          if (
            Math.abs(nextAz - camTargetAzimuth) < 0.002 &&
            Math.abs(nextEl - camTargetElevation) < 0.002 &&
            Math.abs(camera.zoom - camTargetZoom) < 0.002
          ) {
            camTransitionActive = false;
          } else {
            animating = true;
          }
        }
      } else {
        controls.update();
      }

      renderer.render(scene, camera);
      renderBusy = false;
      if (!disposed && (renderDirty || animating)) requestRender();
    });
  }

  const onControlStart = () => {
    camTransitionActive = false;
  };
  const onControlChange = () => requestRender();
  controls.addEventListener('start', onControlStart);
  controls.addEventListener('change', onControlChange);

  camBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cameraOrientation = btn.dataset.sw3dCam === 'left' ? 'left' : 'right';
      const angles = PRESET_ANGLES[cameraOrientation];
      camTargetAzimuth = angles.azimuth;
      camTargetElevation = angles.elevation;
      camTargetZoom = 1.0;
      camTransitionActive = true;
      camBtns.forEach((b) => {
        const active = b.dataset.sw3dCam === cameraOrientation;
        b.style.background = active ? '#FFFFFF' : 'transparent';
        b.style.color = active ? '#1A202C' : '#475569';
        b.style.boxShadow = active ? '0 1px 2px rgba(15,23,42,0.08)' : 'none';
      });
      lastTime = performance.now();
      requestRender();
    });
  });

  const handleResize = () => {
    const r = canvasHost.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    const f = computeFrustum(w, h);
    camera.left = -f.halfW;
    camera.right = f.halfW;
    camera.top = f.halfH;
    camera.bottom = -f.halfH;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(canvasHost);

  let fontCancelled = false;
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (disposed || fontCancelled) return;
      onFontsReady?.();
      requestRender();
    });
  }

  return {
    scene,
    camera,
    renderer,
    isSoftwareGl,
    maxAniso: renderer.capabilities.getMaxAnisotropy(),
    track,
    setReadout(formulaHtml, metaHtml) {
      formulaEl.innerHTML = formulaHtml;
      metaEl.innerHTML = metaHtml;
    },
    requestRender() {
      lastTime = performance.now();
      requestRender();
    },
    compile() {
      if (!isSoftwareGl) renderer.compile(scene, camera);
    },
    dispose() {
      disposed = true;
      fontCancelled = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('wheel', onWheel);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (stageEl.parentNode === container) container.removeChild(stageEl);
      container.classList.remove('system-view__stage--3d');
    },
  };
}
