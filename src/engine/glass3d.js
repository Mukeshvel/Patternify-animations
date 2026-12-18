import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const GLASS_EASE = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  back: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  drop: (t) => {
    if (t < 0.72) {
      const u = t / 0.72;
      return u * u;
    }
    const u = (t - 0.72) / 0.28;
    return 1 - Math.sin(u * Math.PI) * 0.08 * (1 - u);
  },
};

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (t) => Math.max(0, Math.min(1, t));

export function isDarkMode() {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark';
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function createNumberTexture(
  label,
  {
    bgTop = '#ffffff',
    bgBottom = '#edf2ff',
    fg = '#1e1b4b',
    border = 'rgba(199, 210, 254, 0.75)',
  } = {}
) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle top highlight edge
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const text = String(label);
  const fontSize = text.length >= 3 ? 185 : text.length === 2 ? 225 : 260;
  ctx.fillStyle = fg;
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, size / 2 + 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createSoftShadowTexture(rgb = '76, 29, 149') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, `rgba(${rgb}, 0.28)`);
  grad.addColorStop(0.55, `rgba(${rgb}, 0.11)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function makeRoundedBox(w, h, d, radius = 0.16, segments = 5) {
  return new RoundedBoxGeometry(w, h, d, segments, radius);
}

export function createGlassStage(
  container,
  {
    label = '3D algorithm diagram',
    cameraPos = [0.55, 4.4, 8.8],
    lookAt = [0, 0.3, 0],
    fov = 28,
    onFrame = null,
  } = {}
) {
  const root = document.createElement('div');
  root.className = 'glass3d';
  root.setAttribute('role', 'img');
  root.setAttribute('aria-label', label);

  const canvas = document.createElement('canvas');
  canvas.className = 'glass3d__canvas';
  const overlay = document.createElement('div');
  overlay.className = 'glass3d__overlay';
  root.append(canvas, overlay);
  container.replaceChildren(root);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;

  const camera = new THREE.PerspectiveCamera(fov, 16 / 10, 0.1, 100);
  const baseCam = new THREE.Vector3(...cameraPos);
  const targetLook = new THREE.Vector3(...lookAt);
  camera.position.copy(baseCam);
  camera.lookAt(targetLook);

  // Studio 3-point lighting
  const hemi = new THREE.HemisphereLight(0xf8faff, 0xdbeafe, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(4.5, 9.5, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.camera.left = -6;
  keyLight.shadow.camera.right = 6;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc4b5fd, 0.65);
  fillLight.position.set(-6, 4.5, 3);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
  rimLight.position.set(-2, 5, -7);
  scene.add(rimLight);

  const world = new THREE.Group();
  scene.add(world);

  // Invisible shadow catcher floor
  const floorGeo = new THREE.PlaneGeometry(30, 20);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.12 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.52;
  floor.receiveShadow = true;
  scene.add(floor);

  let width = 640;
  let height = 400;
  function resize() {
    const rect = root.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || 640));
    height = Math.max(240, Math.round(rect.height || 400));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(root);

  // Subtle pointer parallax
  let pointerX = 0;
  let pointerY = 0;
  let curCamX = 0;
  let curCamY = 0;
  const onPointerMove = (e) => {
    if (prefersReducedMotion()) return;
    const r = root.getBoundingClientRect();
    pointerX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    pointerY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
  };
  const onPointerLeave = () => {
    pointerX = 0;
    pointerY = 0;
  };
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerleave', onPointerLeave);

  function projectToOverlay(worldPos) {
    const v = worldPos.clone().project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * width,
      y: (-v.y * 0.5 + 0.5) * height,
    };
  }

  let rafId = 0;
  let destroyed = false;
  let lastTs = performance.now();

  function tick(now) {
    if (destroyed) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    const ease = 1 - Math.exp(-dt * 6);
    curCamX = lerp(curCamX, pointerX * 0.28, ease);
    curCamY = lerp(curCamY, -pointerY * 0.16, ease);
    camera.position.set(baseCam.x + curCamX, baseCam.y + curCamY, baseCam.z);
    camera.lookAt(targetLook);

    if (onFrame) onFrame(now, dt);
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);

  return {
    root,
    overlay,
    scene,
    world,
    camera,
    projectToOverlay,
    setOnFrame(fn) {
      onFrame = fn;
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m.map) m.map.dispose();
            m.dispose();
          }
        }
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      root.remove();
    },
  };
}
