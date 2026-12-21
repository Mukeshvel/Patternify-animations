import * as THREE from 'three';
import { SCENE_DEFS, defaultIso } from '../../../engine/iso.js';
import { createStage } from '../../../engine/stage.js';
import { slabMarkup } from '../../../engine/shapes.js';
import {
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createStudio3D,
} from '../../15-lab/_studio3d.js';
import { createCompare16Scene } from '../../16-arrays-3d/_compare16.js';
import {
  COLOR_GROUPS,
  DARK_VIBRANT_COLORS,
  PROJECT_COLORS,
  getGridLayout,
  getPalette,
  resolveColors,
} from '../_palette.js';

function createColorTileTexture(colorItem, maxAniso = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  let cur = colorItem;

  const draw = () => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = cur.textColor;
    ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cur.name, 128, 108);

    ctx.globalAlpha = 0.88;
    ctx.font = '700 23px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(cur.hex, 128, 154);
    ctx.globalAlpha = 1;
  };

  draw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return {
    texture: tex,
    setColor(nextColor) {
      if (cur.hex === nextColor.hex && cur.name === nextColor.name && cur.textColor === nextColor.textColor) return;
      cur = nextColor;
      draw();
      tex.needsUpdate = true;
    },
    redraw() {
      draw();
      tex.needsUpdate = true;
    },
  };
}

function createColors3DScene(container) {
  const redrawQueue = [];
  const PITCH = 1.56;
  const BOX_W = 1.28;
  const BOX_H = 0.68;
  const DECK_Y = 0.58;

  const boxItems = new Map();
  let unitPlinth;
  let unitDeck;
  let shadowMesh;
  const pads = [];

  const studio = createStudio3D(container, {
    legend: [
      { color: '#1D4ED8', label: 'Blues' },
      { color: '#5B21B6', label: 'Violets' },
      { color: '#047857', label: 'Greens' },
      { color: '#991B1B', label: 'Yellows/Reds' },
      { color: '#0B1429', label: 'Darks' },
    ],
    minVisibleW: 11.8,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 0.75, 0.1),
    ariaLabel: 'Interactive 3D color boxes array',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      for (const item of boxItems.values()) {
        if (!item.active) {
          if (item.grp.visible) {
            if (reduced || item.grp.scale.x <= 0.04) {
              item.grp.visible = false;
              item.grp.scale.setScalar(0.01);
            } else {
              const s = THREE.MathUtils.damp(item.grp.scale.x, 0.01, 14, dt);
              item.grp.scale.setScalar(s);
              anim = true;
            }
          }
          continue;
        }
        item.grp.visible = true;
        if (reduced) {
          item.grp.position.copy(item.targetPos);
          item.grp.scale.setScalar(1);
        } else {
          if (item.grp.position.distanceTo(item.targetPos) > 0.004) {
            item.grp.position.lerp(item.targetPos, 1 - Math.exp(-12 * dt));
            anim = true;
          } else {
            item.grp.position.copy(item.targetPos);
          }
          if (Math.abs(1 - item.grp.scale.x) > 0.004) {
            const s = THREE.MathUtils.damp(item.grp.scale.x, 1, 12, dt);
            item.grp.scale.setScalar(s);
            anim = true;
          } else {
            item.grp.scale.setScalar(1);
          }
        }
      }
      return anim;
    },
  });

  if (!studio) return { show() {}, destroy() {} };

  const { scene, maxAniso, track } = studio;
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
  track(ceramic.albedo);
  track(ceramic.roughness);
  track(contactTex);

  shadowMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1, 1)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.62, depthWrite: false }))
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.002;
  scene.add(shadowMesh);

  const boardGroup = new THREE.Group();
  scene.add(boardGroup);
  const boardMatPlinth = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.25 }));
  const boardMatDeck = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.08 }));

  unitPlinth = new THREE.Mesh(track(createChamferedRectGeometry(1, 0.34, 1, 0.04, 0.015)), boardMatPlinth);
  unitPlinth.position.y = 0.02;
  unitPlinth.receiveShadow = true;
  unitPlinth.castShadow = true;
  boardGroup.add(unitPlinth);

  unitDeck = new THREE.Mesh(track(createChamferedRectGeometry(1, 0.24, 1, 0.04, 0.012)), boardMatDeck);
  unitDeck.position.y = 0.34;
  unitDeck.receiveShadow = true;
  boardGroup.add(unitDeck);

  const padGeo = track(createChamferedRectGeometry(1.36, 0.04, 1.36, 0.08, 0.01));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.3, roughness: 0.5 }));
  for (let i = 0; i < PROJECT_COLORS.length; i++) {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.receiveShadow = true;
    pad.visible = false;
    scene.add(pad);
    pads.push(pad);
  }

  const bodyGeo = track(createChamferedRectGeometry(BOX_W, BOX_H, BOX_W, 0.11, 0.03));
  const capGeo = track(createChamferedRectGeometry(BOX_W - 0.12, 0.06, BOX_W - 0.12, 0.07, 0.012));
  const labelGeo = track(new THREE.PlaneGeometry(BOX_W - 0.14, BOX_W - 0.14));

  DARK_VIBRANT_COLORS.forEach((c) => {
    const grp = new THREE.Group();
    const bodyMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(c.hex),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        roughness: 0.24,
        metalness: 0.06,
      })
    );
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    grp.add(bodyMesh);

    const capMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(c.cap),
        roughness: 0.18,
        metalness: 0.08,
      })
    );
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = BOX_H - 0.015;
    capMesh.castShadow = true;
    grp.add(capMesh);

    const tile = createColorTileTexture(c, maxAniso);
    track(tile.texture);
    redrawQueue.push(() => tile.redraw());

    const topLbl = new THREE.Mesh(
      labelGeo,
      track(new THREE.MeshBasicMaterial({ map: tile.texture, transparent: true, depthWrite: false }))
    );
    topLbl.rotation.x = -Math.PI / 2;
    topLbl.position.y = BOX_H + 0.05;
    grp.add(topLbl);

    grp.visible = false;
    grp.scale.setScalar(0.01);
    scene.add(grp);

    boxItems.set(c.id, {
      id: c.id,
      grp,
      bodyMat,
      capMat,
      tile,
      active: false,
      targetPos: new THREE.Vector3(),
    });
  });

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { group = 'all', count = null, version = 'v1' } = state;
      const activeList = resolveColors(group, count, version);
      const { cols, rows } = getGridLayout(activeList.length);

      const platW = cols * PITCH + 1.1;
      const platD = rows * PITCH + 1.1;
      unitPlinth.scale.set(platW, 1, platD);
      unitDeck.scale.set(platW - 0.24, 1, platD - 0.24);
      shadowMesh.scale.set(platW + 3.2, platD + 2.8, 1);

      const activeMap = new Map(activeList.map((c) => [c.id, c]));
      for (const item of boxItems.values()) {
        const nextC = activeMap.get(item.id);
        item.active = Boolean(nextC);
        if (nextC) {
          item.bodyMat.color.set(nextC.hex);
          item.capMat.color.set(nextC.cap);
          item.tile.setColor(nextC);
        }
      }

      pads.forEach((pad, idx) => {
        if (idx < activeList.length) {
          const r = Math.floor(idx / cols);
          const col = idx % cols;
          const x = (col - (cols - 1) / 2) * PITCH;
          const z = (r - (rows - 1) / 2) * PITCH;
          pad.position.set(x, DECK_Y - 0.01, z);
          pad.visible = true;
        } else {
          pad.visible = false;
        }
      });

      activeList.forEach((c, idx) => {
        const r = Math.floor(idx / cols);
        const col = idx % cols;
        const x = (col - (cols - 1) / 2) * PITCH;
        const z = (r - (rows - 1) / 2) * PITCH;
        const item = boxItems.get(c.id);
        item.targetPos.set(x, DECK_Y, z);
        if (intro || !animate) {
          item.grp.position.copy(item.targetPos);
          item.grp.scale.setScalar(1);
          item.grp.visible = true;
        } else if (!item.grp.visible) {
          item.grp.position.set(x, DECK_Y + 0.9, z);
          item.grp.scale.setScalar(0.25);
          item.grp.visible = true;
        }
      });

      studio.setReadout(
        `${activeList.length} color${activeList.length === 1 ? '' : 's'} · ${rows}×${cols}`,
        `${version === 'v1' ? 'v1 Dark Vibrant' : 'Original'} · ${group === 'all' ? 'All groups' : group}`
      );
      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}

function createColors2DScene(container) {
  const STAGE_VIEW = [0, 0, 680, 460];
  const STAGE_ORIGIN = [340, 128];

  const makeDefs = (list, prefix) =>
    list
      .map(
        (c) => `
    <linearGradient id="${prefix}-top-${c.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.cap}"/>
      <stop offset="100%" stop-color="${c.hex}"/>
    </linearGradient>
    <linearGradient id="${prefix}-left-${c.id}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${c.hex}"/>
      <stop offset="100%" stop-color="${c.collar}"/>
    </linearGradient>
    <linearGradient id="${prefix}-right-${c.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.collar}"/>
      <stop offset="100%" stop-color="${c.collar}"/>
    </linearGradient>`
      )
      .join('');

  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: `${SCENE_DEFS}${makeDefs(DARK_VIBRANT_COLORS, 'c2d-v1')}${makeDefs(PROJECT_COLORS, 'c2d-orig')}`,
    sceneClass: 'scene--glass',
    label: 'Isometric 2D grid of all project colors in continuous square boxes',
  });

  const CELL = 62;
  const BOX_S = 54;
  const BOX_H = 26;

  function renderGrid(group = 'all', count = null, version = 'v1') {
    const active = resolveColors(group, count, version);
    const { cols, rows } = getGridLayout(active.length);
    const prefix = version === 'v1' ? 'c2d-v1' : 'c2d-orig';

    const scale = Math.min(1, 5.2 / Math.max(cols, rows));
    const cell = CELL * scale;
    const boxS = BOX_S * scale;
    const boxH = BOX_H * scale;
    const sw = cols * cell + 24 * scale;
    const sd = rows * cell + 24 * scale;
    const sx = -sw / 2;
    const sy = -sd / 2 + 24;

    const slab = slabMarkup({ w: sw, d: sd, r: 10, h: 18, top: '', face: '' });
    const boxes = active
      .map((c, idx) => {
        const r = Math.floor(idx / cols);
        const col = idx % cols;
        const bx = sx + 12 * scale + col * cell + (cell - boxS) / 2;
        const by = sy + 12 * scale + r * cell + (cell - boxS) / 2;
        const b = defaultIso.prism({ x: bx, y: by, z: 18, w: boxS, d: boxS, h: boxH, r: 6 * scale });
        const pt = b.center.top;
        const fontSize = Math.max(7.2, 10 * scale);
        return `
          <g class="c2d-box">
            <path d="${b.left.d}" fill="url(#${prefix}-left-${c.id})"/>
            <path d="${b.right.d}" fill="url(#${prefix}-right-${c.id})"/>
            <path d="${b.top.d}" fill="url(#${prefix}-top-${c.id})" stroke="rgba(15,23,42,0.14)" stroke-width="0.8"/>
            <text transform="${defaultIso.onFace.top(pt)}" text-anchor="middle" dominant-baseline="central"
              style="font:800 ${fontSize}px var(--font-sans,system-ui,sans-serif);fill:${c.textColor};pointer-events:none;">
              ${c.name}
            </text>
          </g>`;
      })
      .join('');

    const svg = container.querySelector('svg.scene');
    if (!svg) return;
    let layer = svg.querySelector('[data-c2d-layer]');
    if (!layer) {
      layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.setAttribute('data-c2d-layer', '');
      layer.setAttribute('transform', `translate(${STAGE_ORIGIN[0]}, ${STAGE_ORIGIN[1]})`);
      svg.appendChild(layer);
    }
    const [slabPx, slabPy] = defaultIso.project(sx, sy, 0);
    layer.innerHTML = `
      <g transform="translate(${slabPx.toFixed(1)}, ${slabPy.toFixed(1)})">${slab}</g>
      ${boxes}
    `;
  }

  return {
    show(state = {}) {
      renderGrid(state.group ?? 'all', state.count ?? null, state.version ?? 'v1');
    },
    destroy() {
      stage.destroy?.();
    },
  };
}

export function createColorsCompareScene(container) {
  let activeGroup = 'all';
  let activeCount = null;
  let activeVersion = 'v1';

  const compare = createCompare16Scene(container, createColors3DScene, createColors2DScene, 'lab17-colors');

  const bar = document.createElement('div');
  bar.setAttribute('data-colors-switcher', '');
  bar.style.cssText =
    'position:absolute;top:12px;left:12px;z-index:22;display:flex;flex-wrap:wrap;align-items:center;gap:4px;max-width:calc(100% - 170px);padding:4px 6px;border-radius:10px;border:1px solid rgba(15,23,42,0.12);background:rgba(255,255,255,0.94);backdrop-filter:blur(8px);box-shadow:0 6px 20px -8px rgba(15,23,42,0.18);font-family:var(--font-sans,system-ui,sans-serif);';

  const verBtns = [
    { id: 'v1', label: 'v1 Dark' },
    { id: 'orig', label: 'Original' },
  ].map((v) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = v.label;
    btn.dataset.colorVer = v.id;
    btn.style.cssText =
      'border:0;border-radius:6px;height:23px;padding:0 8px;font-size:11px;font-weight:800;cursor:pointer;transition:all 0.15s ease;';
    btn.addEventListener('click', () => {
      activeVersion = v.id;
      syncBar();
      compare.show({ group: activeGroup, count: activeCount, version: activeVersion }, { animate: true });
    });
    bar.appendChild(btn);
    return btn;
  });

  const sep1 = document.createElement('span');
  sep1.style.cssText = 'width:1px;height:16px;background:rgba(15,23,42,0.16);margin:0 2px;';
  bar.appendChild(sep1);

  const groupBtns = COLOR_GROUPS.map((g) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = g.label;
    btn.dataset.colorGroup = g.id;
    btn.style.cssText =
      'border:0;border-radius:6px;height:23px;padding:0 8px;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s ease;';
    btn.addEventListener('click', () => {
      activeGroup = g.id;
      activeCount = null;
      syncBar();
      compare.show({ group: activeGroup, count: activeCount, version: activeVersion }, { animate: true });
    });
    bar.appendChild(btn);
    return btn;
  });

  const sep2 = document.createElement('span');
  sep2.style.cssText = 'width:1px;height:16px;background:rgba(15,23,42,0.16);margin:0 2px;';
  bar.appendChild(sep2);

  const minusBtn = document.createElement('button');
  minusBtn.type = 'button';
  minusBtn.textContent = '−';
  minusBtn.title = 'Fewer boxes';
  minusBtn.style.cssText =
    'border:1px solid rgba(15,23,42,0.14);border-radius:6px;width:22px;height:22px;background:#fff;color:#0f172a;font-weight:800;cursor:pointer;';

  const countLabel = document.createElement('span');
  countLabel.style.cssText = 'font-size:11px;font-weight:700;color:#334155;min-width:34px;text-align:center;';

  const plusBtn = document.createElement('button');
  plusBtn.type = 'button';
  plusBtn.textContent = '+';
  plusBtn.title = 'More boxes';
  plusBtn.style.cssText =
    'border:1px solid rgba(15,23,42,0.14);border-radius:6px;width:22px;height:22px;background:#fff;color:#0f172a;font-weight:800;cursor:pointer;';

  minusBtn.addEventListener('click', () => {
    const maxLen = resolveColors(activeGroup, null, activeVersion).length;
    const cur = activeCount ?? maxLen;
    activeCount = Math.max(1, cur - 1);
    syncBar();
    compare.show({ group: activeGroup, count: activeCount, version: activeVersion }, { animate: true });
  });

  plusBtn.addEventListener('click', () => {
    const maxLen = resolveColors(activeGroup, null, activeVersion).length;
    const cur = activeCount ?? maxLen;
    activeCount = Math.min(maxLen, cur + 1);
    if (activeCount === maxLen) activeCount = null;
    syncBar();
    compare.show({ group: activeGroup, count: activeCount, version: activeVersion }, { animate: true });
  });

  bar.append(minusBtn, countLabel, plusBtn);
  container.appendChild(bar);

  function syncBar() {
    const totalInGroup = resolveColors(activeGroup, null, activeVersion).length;
    const shown = activeCount ?? totalInGroup;
    countLabel.textContent = `${shown}/${totalInGroup}`;
    verBtns.forEach((btn) => {
      const active = btn.dataset.colorVer === activeVersion;
      btn.style.background = active ? '#0f172a' : 'transparent';
      btn.style.color = active ? '#ffffff' : '#475569';
    });
    groupBtns.forEach((btn) => {
      const active = btn.dataset.colorGroup === activeGroup;
      btn.style.background = active ? '#1e293b' : 'transparent';
      btn.style.color = active ? '#ffffff' : '#475569';
    });
  }

  syncBar();

  return {
    show(state = {}, opts = {}) {
      activeGroup = state.group ?? 'all';
      activeCount = state.count ?? null;
      activeVersion = state.version ?? 'v1';
      syncBar();
      compare.show({ group: activeGroup, count: activeCount, version: activeVersion }, opts);
    },
    destroy() {
      bar.remove();
      compare.destroy();
    },
  };
}
