import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ARRAY_VALUES,
  MAX_WINDOW_START,
  WINDOW_STEPS,
  getElementRole,
} from './simulation.js';
import {
  ROLE_PALETTES,
  TRACK_CONFIG,
  buildSlidingWindowScene,
  getWindowCenterX,
} from './sceneBuilder.js';
import { createProceduralTextures } from './textures.js';

const CAMERA_RADIUS = 24;
const CAMERA_TARGET_DEFAULT = new THREE.Vector3(0, 1.08, 0.15);
const PLAYBACK_INTERVAL_MS = 1850;

const PRESET_ANGLES = {
  right: {
    azimuth: THREE.MathUtils.degToRad(31),
    elevation: THREE.MathUtils.degToRad(27.5),
  },
  left: {
    azimuth: THREE.MathUtils.degToRad(-31),
    elevation: THREE.MathUtils.degToRad(27.5),
  },
};

const _camOffset = new THREE.Vector3();
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

function detectSoftwareGl() {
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

function computeFrustumHalfSizes(width, height) {
  const aspect = Math.max(0.4, width / Math.max(1, height));
  const minVisibleW = 16.2;
  const minVisibleH = 8.4;
  let visibleH = minVisibleH;
  if (visibleH * aspect < minVisibleW) {
    visibleH = minVisibleW / aspect;
  }
  return {
    halfW: (visibleH * aspect) / 2,
    halfH: visibleH / 2,
  };
}

function setCameraFromAngles(camera, target, azimuth, elevation, radius) {
  const cosE = Math.cos(elevation);
  _camOffset.set(
    Math.sin(azimuth) * cosE * radius,
    Math.sin(elevation) * radius,
    Math.cos(azimuth) * cosE * radius
  );
  camera.position.copy(target).add(_camOffset);
  camera.lookAt(target);
}

function buildOverlayMarkup() {
  return `
    <div class="sw3d-hud" style="position:absolute;inset:0;pointer-events:none;z-index:4;font-family:var(--font-sans,system-ui,sans-serif);">
      <div class="sw3d-readout" style="position:absolute;top:12px;right:12px;pointer-events:auto;border-radius:12px;border:1px solid rgba(15,23,42,0.1);background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);padding:10px 14px;box-shadow:0 8px 28px -12px rgba(15,23,42,0.16);color:#1A202C;max-width:calc(100% - 24px);">
        <div data-sw3d-formula style="font-family:var(--font-mono,ui-monospace,monospace);font-size:15px;font-weight:600;line-height:1.15;letter-spacing:-0.01em;"></div>
        <div data-sw3d-meta style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(15,23,42,0.08);display:flex;align-items:center;gap:8px;font-size:11.5px;color:#4A5568;font-variant-numeric:tabular-nums;"></div>
        <div style="margin-top:5px;display:flex;align-items:center;gap:10px;font-size:10.5px;color:#556070;flex-wrap:wrap;">
          <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:8px;height:8px;border-radius:2px;background:#D97706;display:inline-block;"></span>Outgoing</span>
          <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:8px;height:8px;border-radius:2px;background:#6D4EA8;display:inline-block;"></span>Active window</span>
          <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:8px;height:8px;border-radius:2px;background:#0F766E;display:inline-block;"></span>Incoming</span>
        </div>
      </div>

      <div style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);pointer-events:none;display:flex;flex-direction:column;align-items:center;max-width:calc(100% - 16px);">
        <button type="button" data-sw3d-toggle-dock aria-expanded="true" style="pointer-events:auto;margin-bottom:4px;display:inline-flex;align-items:center;gap:4px;border-radius:8px 8px 3px 3px;border:1px solid rgba(15,23,42,0.1);background:rgba(255,255,255,0.92);padding:3px 10px;font-size:11px;font-weight:500;color:#334155;cursor:pointer;box-shadow:0 2px 6px rgba(15,23,42,0.08);">
          Hide controls
        </button>

        <div data-sw3d-dock style="pointer-events:auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;border-radius:11px;border:1px solid rgba(15,23,42,0.1);background:rgba(255,255,255,0.94);backdrop-filter:blur(8px);padding:6px 10px;box-shadow:0 12px 36px -14px rgba(15,23,42,0.2);transition:all 0.2s ease;">
          <div style="display:flex;align-items:center;gap:3px;">
            <button type="button" data-sw3d-reset title="Reset" aria-label="Reset to start" style="border:0;border-radius:7px;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;background:transparent;color:#475569;cursor:pointer;font-size:13px;">↺</button>
            <button type="button" data-sw3d-prev title="Previous window" aria-label="Previous window" style="border:0;border-radius:7px;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;background:transparent;color:#334155;cursor:pointer;font-size:13px;">‹</button>
            <button type="button" data-sw3d-play style="border:0;border-radius:7px;height:28px;padding:0 11px;display:inline-flex;align-items:center;gap:4px;background:#5E4496;color:#fff;font-size:11.5px;font-weight:600;cursor:pointer;">▶ Play</button>
            <button type="button" data-sw3d-next title="Next window" aria-label="Next window" style="border:0;border-radius:7px;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;background:transparent;color:#334155;cursor:pointer;font-size:13px;">›</button>
          </div>

          <div style="width:1px;height:16px;background:rgba(148,163,184,0.35);"></div>

          <div role="group" aria-label="Window position" style="display:flex;align-items:center;gap:3px;background:rgba(241,245,249,0.9);padding:2px;border-radius:8px;">
            ${WINDOW_STEPS.map(
              (s) =>
                `<button type="button" data-sw3d-step="${s.step}" style="border:0;border-radius:6px;padding:4px 8px;font-family:var(--font-mono,ui-monospace,monospace);font-size:11px;font-weight:600;cursor:pointer;background:transparent;color:#475569;transition:all 0.15s ease;">${s.startIndex}–${s.endIndex}</button>`
            ).join('')}
          </div>

          <div style="width:1px;height:16px;background:rgba(148,163,184,0.35);"></div>

          <div role="group" aria-label="Camera orientation" style="display:flex;align-items:center;gap:3px;background:rgba(241,245,249,0.9);padding:2px;border-radius:8px;">
            <button type="button" data-sw3d-cam="left" style="border:0;border-radius:6px;padding:4px 9px;font-size:11px;font-weight:600;cursor:pointer;background:transparent;color:#475569;transition:all 0.15s ease;">Left-Facing</button>
            <button type="button" data-sw3d-cam="right" style="border:0;border-radius:6px;padding:4px 9px;font-size:11px;font-weight:600;cursor:pointer;background:#fff;color:#1A202C;box-shadow:0 1px 2px rgba(15,23,42,0.08);transition:all 0.15s ease;">Right-Facing</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function createSlidingWindow3DScene(container) {
  container.classList.add('system-view__stage--3d');
  container.innerHTML = `
    <div class="stage3d" style="background:#E8ECF1;">
      <div class="stage3d__canvas"></div>
      ${buildOverlayMarkup()}
    </div>
  `;

  const stageEl = container.querySelector('.stage3d');
  const canvasHost = container.querySelector('.stage3d__canvas');
  const formulaEl = container.querySelector('[data-sw3d-formula]');
  const metaEl = container.querySelector('[data-sw3d-meta]');
  const dockEl = container.querySelector('[data-sw3d-dock]');
  const toggleDockBtn = container.querySelector('[data-sw3d-toggle-dock]');
  const resetBtn = container.querySelector('[data-sw3d-reset]');
  const prevBtn = container.querySelector('[data-sw3d-prev]');
  const playBtn = container.querySelector('[data-sw3d-play]');
  const nextBtn = container.querySelector('[data-sw3d-next]');
  const stepBtns = [...container.querySelectorAll('[data-sw3d-step]')];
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
    return {
      show() {},
      destroy() {
        container.classList.remove('system-view__stage--3d');
        container.innerHTML = '';
      },
    };
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xe8ecf1, 1);

  const rect = canvasHost.getBoundingClientRect();
  const initW = Math.max(1, rect.width || 680);
  const initH = Math.max(1, rect.height || 420);
  renderer.setSize(initW, initH, false);
  renderer.domElement.className = 'stage3d__webgl';
  renderer.domElement.setAttribute(
    'aria-label',
    'Interactive isometric 3D sliding window array visualization'
  );
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#E8ECF1');
  scene.fog = new THREE.Fog('#E8ECF1', 36, 78);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const { halfW, halfH } = computeFrustumHalfSizes(initW, initH);
  const camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 120);
  let cameraOrientation = 'right';
  const initialPreset = PRESET_ANGLES[cameraOrientation];
  setCameraFromAngles(
    camera,
    CAMERA_TARGET_DEFAULT,
    initialPreset.azimuth,
    initialPreset.elevation,
    CAMERA_RADIUS
  );

  const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0xc9cfd8, 0.85);
  hemiLight.position.set(0, 20, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.55);
  keyLight.position.set(11, 16, 12);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -10.5;
  keyLight.shadow.camera.right = 10.5;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
  fillLight.position.set(-12, 8, 8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf5f0ff, 0.72);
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

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createProceduralTextures(
    ARRAY_VALUES,
    TRACK_CONFIG.pitch,
    TRACK_CONFIG.indexPlateWidth,
    maxAniso
  );
  const assembly = buildSlidingWindowScene(ARRAY_VALUES, textures, isSoftwareGl);
  scene.add(assembly.root);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(CAMERA_TARGET_DEFAULT);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minZoom = 0.72;
  controls.maxZoom = 1.95;
  controls.minPolarAngle = THREE.MathUtils.degToRad(26);
  controls.maxPolarAngle = THREE.MathUtils.degToRad(74);
  controls.update();

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const prefersReducedMotion = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  let disposed = false;
  let frameId = 0;
  let sequenceTimer = 0;
  let playTimer = 0;
  let isPlaying = false;
  let dockCollapsed = false;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();

  let currentStepIndex = 0;
  let targetEnclosureX = getWindowCenterX(0);
  let currentEnclosureX = targetEnclosureX;
  let enclosureVelocity = 0;

  let camTransitionActive = false;
  let camTargetAzimuth = initialPreset.azimuth;
  let camTargetElevation = initialPreset.elevation;
  let camTargetZoom = 1.0;

  function stopPlayback() {
    isPlaying = false;
    window.clearTimeout(playTimer);
    updatePlaybackUi();
  }

  function updatePlaybackUi() {
    prevBtn.disabled = currentStepIndex === 0;
    prevBtn.style.opacity = currentStepIndex === 0 ? '0.35' : '1';
    prevBtn.style.cursor = currentStepIndex === 0 ? 'not-allowed' : 'pointer';

    nextBtn.disabled = currentStepIndex === MAX_WINDOW_START;
    nextBtn.style.opacity = currentStepIndex === MAX_WINDOW_START ? '0.35' : '1';
    nextBtn.style.cursor = currentStepIndex === MAX_WINDOW_START ? 'not-allowed' : 'pointer';

    if (isPlaying) {
      playBtn.textContent = '⏸ Pause';
    } else {
      playBtn.textContent = currentStepIndex >= MAX_WINDOW_START ? '↻ Replay' : '▶ Play';
    }
  }

  function scheduleNextPlayStep() {
    window.clearTimeout(playTimer);
    if (!isPlaying || disposed) return;
    playTimer = window.setTimeout(() => {
      if (!isPlaying || disposed) return;
      if (currentStepIndex >= MAX_WINDOW_START) {
        stopPlayback();
        return;
      }
      applyStepTargets(WINDOW_STEPS[currentStepIndex + 1], { instant: false });
      scheduleNextPlayStep();
    }, PLAYBACK_INTERVAL_MS);
  }

  function updateHud(stepData) {
    if (stepData.previousSum === null) {
      formulaEl.innerHTML = `
        <span style="color:#5E4496;">${stepData.elements[0]}</span>
        <span style="margin:0 4px;color:#94A3B8;">+</span>
        <span style="color:#5E4496;">${stepData.elements[1]}</span>
        <span style="margin:0 4px;color:#94A3B8;">+</span>
        <span style="color:#5E4496;">${stepData.elements[2]}</span>
        <span style="margin:0 4px;color:#94A3B8;">=</span>
        <span>${stepData.sum}</span>
      `;
    } else {
      formulaEl.innerHTML = `
        <span style="color:#334155;">${stepData.previousSum}</span>
        <span style="margin:0 4px;color:#B45309;">−</span>
        <span style="color:#B45309;">${stepData.outgoingValue}</span>
        <span style="margin:0 4px;color:#0F766E;">+</span>
        <span style="color:#0F766E;">${stepData.incomingValue}</span>
        <span style="margin:0 4px;color:#94A3B8;">=</span>
        <span>${stepData.sum}</span>
      `;
    }

    metaEl.innerHTML = `
      <span>sum = <strong style="font-family:var(--font-mono,monospace);color:#5E4496;">${stepData.sum}</strong></span>
      <span style="color:#CBD5E1;">·</span>
      <span>max = <strong style="font-family:var(--font-mono,monospace);color:#1A202C;">${stepData.maxSumSoFar}</strong></span>
      <span style="color:#CBD5E1;">·</span>
      <span style="font-family:var(--font-mono,monospace);">[${stepData.startIndex}–${stepData.endIndex}]</span>
    `;

    stepBtns.forEach((btn) => {
      const active = Number(btn.dataset.sw3dStep) === stepData.step;
      btn.style.background = active ? '#FFFFFF' : 'transparent';
      btn.style.color = active ? '#4B347D' : '#475569';
      btn.style.boxShadow = active ? '0 1px 2px rgba(15,23,42,0.08)' : 'none';
    });

    updatePlaybackUi();
  }

  function applyStepTargets(stepData, { instant = false } = {}) {
    currentStepIndex = stepData.step;
    assembly.enclosureGroup.visible = true;
    targetEnclosureX = getWindowCenterX(stepData.startIndex);
    if (instant) {
      currentEnclosureX = targetEnclosureX;
      enclosureVelocity = 0;
      assembly.enclosureGroup.position.x = currentEnclosureX;
    }

    assembly.blocks.forEach((b) => {
      const role = getElementRole(b.index, stepData);
      b.targetRole = role;
      const pal = ROLE_PALETTES[role];
      const nextFrontMap = pal.frontUseLightText
        ? textures.blockNumeralLight[b.index]
        : textures.blockNumeralDark[b.index];
      const nextTopMap = pal.topUseLightText
        ? textures.topNumeralLight[b.index]
        : textures.topNumeralDark[b.index];

      if (b.frontDecalMaterial.map !== nextFrontMap) {
        b.frontDecalMaterial.map = nextFrontMap;
        b.frontDecalMaterial.needsUpdate = true;
      }
      if (b.topDecalMaterial.map !== nextTopMap) {
        b.topDecalMaterial.map = nextTopMap;
        b.topDecalMaterial.needsUpdate = true;
      }

      if (instant) {
        b.bodyMaterial.color.copy(pal.body);
        b.bodyMaterial.metalness = pal.metalness;
        b.bodyMaterial.roughness = pal.roughness;
        b.topCapMaterial.color.copy(pal.topCap);
        b.collarMaterial.color.copy(pal.collar);
        b.indicatorMaterial.color.copy(pal.indicator);
        b.slotMarkerMaterial.color.copy(pal.slotMarker);
        b.slotMarkerMaterial.opacity = pal.slotMarkerOpacity;
      }
    });

    updateHud(stepData);
    lastTime = performance.now();
    requestRender();
  }

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function stepSimulation(dt) {
    let animating = false;
    const clampDt = Math.min(dt, 0.05);
    const reduced = prefersReducedMotion();

    const dx = targetEnclosureX - currentEnclosureX;
    if (reduced) {
      if (Math.abs(dx) > 0.0001) {
        currentEnclosureX = targetEnclosureX;
        enclosureVelocity = 0;
        assembly.enclosureGroup.position.x = currentEnclosureX;
      }
    } else if (Math.abs(dx) > 0.0015 || Math.abs(enclosureVelocity) > 0.0015) {
      const stiffness = 140;
      const damping = 22.5;
      const accel = dx * stiffness - enclosureVelocity * damping;
      enclosureVelocity += accel * clampDt;
      currentEnclosureX += enclosureVelocity * clampDt;
      assembly.enclosureGroup.position.x = currentEnclosureX;
      animating = true;
    } else if (dx !== 0) {
      currentEnclosureX = targetEnclosureX;
      enclosureVelocity = 0;
      assembly.enclosureGroup.position.x = currentEnclosureX;
    }

    const colorLambda = reduced ? 100 : 10.5;
    const alpha = reduced ? 1 : 1 - Math.exp(-colorLambda * clampDt);

    for (let i = 0; i < assembly.blocks.length; i++) {
      const b = assembly.blocks[i];
      const pal = ROLE_PALETTES[b.targetRole];

      const diffBody =
        Math.abs(b.bodyMaterial.color.r - pal.body.r) +
        Math.abs(b.bodyMaterial.color.g - pal.body.g) +
        Math.abs(b.bodyMaterial.color.b - pal.body.b);
      const diffCap =
        Math.abs(b.topCapMaterial.color.r - pal.topCap.r) +
        Math.abs(b.topCapMaterial.color.g - pal.topCap.g) +
        Math.abs(b.topCapMaterial.color.b - pal.topCap.b);
      const diffMarker = Math.abs(b.slotMarkerMaterial.opacity - pal.slotMarkerOpacity);

      if (diffBody > 0.004 || diffCap > 0.004 || diffMarker > 0.004) {
        b.bodyMaterial.color.lerp(pal.body, alpha);
        b.bodyMaterial.metalness = THREE.MathUtils.damp(
          b.bodyMaterial.metalness,
          pal.metalness,
          colorLambda,
          clampDt
        );
        b.bodyMaterial.roughness = THREE.MathUtils.damp(
          b.bodyMaterial.roughness,
          pal.roughness,
          colorLambda,
          clampDt
        );
        b.topCapMaterial.color.lerp(pal.topCap, alpha);
        b.collarMaterial.color.lerp(pal.collar, alpha);
        b.indicatorMaterial.color.lerp(pal.indicator, alpha);
        b.slotMarkerMaterial.color.lerp(pal.slotMarker, alpha);
        b.slotMarkerMaterial.opacity = THREE.MathUtils.damp(
          b.slotMarkerMaterial.opacity,
          pal.slotMarkerOpacity,
          colorLambda,
          clampDt
        );
        animating = true;
      } else {
        b.bodyMaterial.color.copy(pal.body);
        b.topCapMaterial.color.copy(pal.topCap);
        b.collarMaterial.color.copy(pal.collar);
        b.indicatorMaterial.color.copy(pal.indicator);
        b.slotMarkerMaterial.color.copy(pal.slotMarker);
        b.slotMarkerMaterial.opacity = pal.slotMarkerOpacity;
      }
    }

    if (camTransitionActive) {
      if (reduced) {
        controls.target.copy(CAMERA_TARGET_DEFAULT);
        camera.zoom = camTargetZoom;
        camera.updateProjectionMatrix();
        setCameraFromAngles(camera, controls.target, camTargetAzimuth, camTargetElevation, CAMERA_RADIUS);
        controls.update();
        camTransitionActive = false;
      } else {
        const curOffset = _camOffset.copy(camera.position).sub(controls.target);
        const curRadius = curOffset.length() || CAMERA_RADIUS;
        const curAz = Math.atan2(curOffset.x, curOffset.z);
        const curEl = Math.asin(THREE.MathUtils.clamp(curOffset.y / curRadius, -1, 1));

        const nextAz = THREE.MathUtils.damp(curAz, camTargetAzimuth, 7.2, clampDt);
        const nextEl = THREE.MathUtils.damp(curEl, camTargetElevation, 7.2, clampDt);
        controls.target.lerp(CAMERA_TARGET_DEFAULT, 1 - Math.exp(-7.2 * clampDt));
        camera.zoom = THREE.MathUtils.damp(camera.zoom, camTargetZoom, 7.2, clampDt);
        camera.updateProjectionMatrix();

        setCameraFromAngles(camera, controls.target, nextAz, nextEl, curRadius);
        controls.update();

        const settled =
          Math.abs(nextAz - camTargetAzimuth) < 0.002 &&
          Math.abs(nextEl - camTargetElevation) < 0.002 &&
          Math.abs(camera.zoom - camTargetZoom) < 0.002 &&
          controls.target.distanceTo(CAMERA_TARGET_DEFAULT) < 0.003;

        if (settled) {
          controls.target.copy(CAMERA_TARGET_DEFAULT);
          camera.zoom = camTargetZoom;
          camera.updateProjectionMatrix();
          setCameraFromAngles(camera, controls.target, camTargetAzimuth, camTargetElevation, curRadius);
          controls.update();
          camTransitionActive = false;
        } else {
          animating = true;
        }
      }
    }

    return animating;
  }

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
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const stillAnimating = stepSimulation(dt);
      if (!camTransitionActive) {
        controls.update();
      }
      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (!disposed && (renderDirty || stillAnimating)) {
          requestRender();
        }
      };
      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  const onControlStart = () => {
    camTransitionActive = false;
  };
  const onControlChange = () => {
    requestRender();
  };
  controls.addEventListener('start', onControlStart);
  controls.addEventListener('change', onControlChange);

  let pointerDownX = 0;
  let pointerDownY = 0;
  const onPointerDown = (e) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };
  const onPointerUp = (e) => {
    const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (moved > 5) return;
    const bounds = renderer.domElement.getBoundingClientRect();
    _pointer.x = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
    _pointer.y = -((e.clientY - bounds.top) / bounds.height) * 2 + 1;
    _raycaster.setFromCamera(_pointer, camera);
    const hits = _raycaster.intersectObjects(assembly.raycastTargets, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.blockIndex;
      if (typeof idx === 'number') {
        window.clearTimeout(sequenceTimer);
        stopPlayback();
        const clampedStart = THREE.MathUtils.clamp(idx - 1, 0, MAX_WINDOW_START);
        applyStepTargets(WINDOW_STEPS[clampedStart], { instant: false });
      }
    }
  };

  let lastHoverCheck = 0;
  const onPointerMove = (e) => {
    const now = performance.now();
    if (now - lastHoverCheck < 60) return;
    lastHoverCheck = now;
    const bounds = renderer.domElement.getBoundingClientRect();
    _pointer.x = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
    _pointer.y = -((e.clientY - bounds.top) / bounds.height) * 2 + 1;
    _raycaster.setFromCamera(_pointer, camera);
    const hits = _raycaster.intersectObjects(assembly.raycastTargets, false);
    renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  toggleDockBtn.addEventListener('click', () => {
    dockCollapsed = !dockCollapsed;
    toggleDockBtn.setAttribute('aria-expanded', String(!dockCollapsed));
    toggleDockBtn.textContent = dockCollapsed ? 'Show controls' : 'Hide controls';
    dockEl.style.opacity = dockCollapsed ? '0' : '1';
    dockEl.style.transform = dockCollapsed ? 'translateY(16px)' : 'translateY(0)';
    dockEl.style.pointerEvents = dockCollapsed ? 'none' : 'auto';
  });

  resetBtn.addEventListener('click', () => {
    window.clearTimeout(sequenceTimer);
    stopPlayback();
    applyStepTargets(WINDOW_STEPS[0], { instant: false });
  });

  prevBtn.addEventListener('click', () => {
    if (currentStepIndex <= 0) return;
    window.clearTimeout(sequenceTimer);
    stopPlayback();
    applyStepTargets(WINDOW_STEPS[currentStepIndex - 1], { instant: false });
  });

  nextBtn.addEventListener('click', () => {
    if (currentStepIndex >= MAX_WINDOW_START) return;
    window.clearTimeout(sequenceTimer);
    stopPlayback();
    applyStepTargets(WINDOW_STEPS[currentStepIndex + 1], { instant: false });
  });

  playBtn.addEventListener('click', () => {
    window.clearTimeout(sequenceTimer);
    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (currentStepIndex >= MAX_WINDOW_START) {
      applyStepTargets(WINDOW_STEPS[0], { instant: false });
    }
    isPlaying = true;
    updatePlaybackUi();
    scheduleNextPlayStep();
  });

  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.clearTimeout(sequenceTimer);
      stopPlayback();
      const step = Number(btn.dataset.sw3dStep);
      applyStepTargets(WINDOW_STEPS[step], { instant: false });
    });
  });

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
    const f = computeFrustumHalfSizes(w, h);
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
      textures.redrawTextTextures();
      requestRender();
    });
  }

  applyStepTargets(WINDOW_STEPS[0], { instant: true });

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      window.clearTimeout(sequenceTimer);
      stopPlayback();
      const frames = state?.frames || [];
      if (!frames.length) {
        applyStepTargets(WINDOW_STEPS[0], { instant: intro || !animate });
        return;
      }

      const firstStart = Math.max(0, Math.min(MAX_WINDOW_START, frames[0].start));
      applyStepTargets(WINDOW_STEPS[firstStart], { instant: intro || !animate });

      if (frames.length > 1) {
        const nextStart = Math.max(0, Math.min(MAX_WINDOW_START, frames[1].start));
        sequenceTimer = window.setTimeout(() => {
          if (!disposed) {
            applyStepTargets(WINDOW_STEPS[nextStart], { instant: !animate });
          }
        }, 1550);
      }
    },
    destroy() {
      disposed = true;
      fontCancelled = true;
      window.clearTimeout(sequenceTimer);
      window.clearTimeout(playTimer);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      assembly.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (stageEl.parentNode === container) {
        container.removeChild(stageEl);
      }
      container.classList.remove('system-view__stage--3d');
    },
  };
}
