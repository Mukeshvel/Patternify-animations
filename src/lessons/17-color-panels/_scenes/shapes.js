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
  resolveColors,
} from '../_palette.js';

export const SHAPE_MODES = [
  { id: 'stacked', label: 'Stacked' },
  { id: 'bars', label: 'Tall Bars' },
  { id: 'slabs', label: 'Wide Slabs' },
  { id: 'nodes', label: 'Nodes' },
  { id: 'tiles', label: 'Tiles' },
];

function createShapeLabelTexture(colorItem, maxAniso = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  let cur = colorItem;

  const draw = () => {
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = cur.textColor;
    ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cur.name, 128, 48);

    ctx.globalAlpha = 0.88;
    ctx.font = '700 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(cur.hex, 128, 88);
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

function createShapes3DScene(container) {
  const redrawQueue = [];
  const DECK_Y = 0.58;
  const STACK_STEP_Y = 0.48;

  const items = new Map();
  let unitPlinth;
  let unitDeck;
  let shadowMesh;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#1D4ED8', label: 'Stacked' },
      { color: '#5B21B6', label: 'Tall Bars' },
      { color: '#047857', label: 'Wide Slabs' },
      { color: '#991B1B', label: 'Nodes & Tiles' },
    ],
    minVisibleW: 12.2,
    minVisibleH: 9.8,
    cameraTarget: new THREE.Vector3(0, 1.05, 0.1),
    ariaLabel: 'Interactive 3D stacked boxes and other project shapes color panel',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      for (const item of items.values()) {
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

  const geos = {
    stacked: track(createChamferedRectGeometry(1.52, 0.44, 1.12, 0.09, 0.024)),
    bars: track(createChamferedRectGeometry(1.1, 1.32, 1.1, 0.09, 0.026)),
    slabs: track(createChamferedRectGeometry(1.88, 0.4, 0.9, 0.08, 0.022)),
    nodes: track(new THREE.SphereGeometry(0.56, 28, 22)),
    tiles: track(createChamferedRectGeometry(1.26, 0.22, 1.26, 0.08, 0.018)),
  };

  const labelPlaneStacked = track(new THREE.PlaneGeometry(1.34, 0.34));
  const labelPlaneTop = track(new THREE.PlaneGeometry(1.06, 0.56));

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
    const meshes = {};
    for (const [k, geo] of Object.entries(geos)) {
      const m = new THREE.Mesh(geo, bodyMat);
      m.castShadow = true;
      m.receiveShadow = true;
      if (k === 'nodes') m.position.y = 0.56;
      m.visible = false;
      grp.add(m);
      meshes[k] = m;
    }

    const lbl = createShapeLabelTexture(c, maxAniso);
    track(lbl.texture);
    redrawQueue.push(() => lbl.redraw());
    const lblMat = track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }));

    const frontLbl = new THREE.Mesh(labelPlaneStacked, lblMat);
    frontLbl.position.set(0, 0.22, 0.575);
    grp.add(frontLbl);

    const topLbl = new THREE.Mesh(labelPlaneTop, lblMat);
    topLbl.rotation.x = -Math.PI / 2;
    topLbl.position.set(0, 0.25, 0);
    grp.add(topLbl);

    grp.visible = false;
    grp.scale.setScalar(0.01);
    scene.add(grp);

    items.set(c.id, {
      id: c.id,
      grp,
      bodyMat,
      meshes,
      frontLbl,
      topLbl,
      lbl,
      active: false,
      targetPos: new THREE.Vector3(),
    });
  });

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { group = 'all', count = null, version = 'v1', shape = 'stacked' } = state;
      const activeList = resolveColors(group, count, version);
      const activeMap = new Map(activeList.map((c) => [c.id, c]));

      for (const item of items.values()) {
        const nextC = activeMap.get(item.id);
        item.active = Boolean(nextC);
        if (nextC) {
          item.bodyMat.color.set(nextC.hex);
          item.lbl.setColor(nextC);
          for (const [k, m] of Object.entries(item.meshes)) {
            m.visible = k === shape;
          }
          item.frontLbl.visible = shape === 'stacked' || shape === 'slabs' || shape === 'bars';
          item.frontLbl.position.set(0, shape === 'bars' ? 0.66 : shape === 'slabs' ? 0.2 : 0.22, shape === 'slabs' ? 0.465 : 0.575);
          item.topLbl.visible = shape === 'tiles' || shape === 'nodes';
          item.topLbl.position.set(0, shape === 'nodes' ? 1.15 : 0.25, 0);
        }
      }

      if (shape === 'stacked') {
        const stackHeight = 4;
        const numStacks = Math.ceil(activeList.length / stackHeight);
        const cols = Math.min(4, numStacks);
        const rows = Math.ceil(numStacks / cols);
        const pitchX = 1.95;
        const pitchZ = 1.65;
        const platW = cols * pitchX + 1.2;
        const platD = rows * pitchZ + 1.2;
        unitPlinth.scale.set(platW, 1, platD);
        unitDeck.scale.set(platW - 0.24, 1, platD - 0.24);
        shadowMesh.scale.set(platW + 3.2, platD + 2.8, 1);

        activeList.forEach((c, idx) => {
          const stackIdx = Math.floor(idx / stackHeight);
          const level = idx % stackHeight;
          const col = stackIdx % cols;
          const row = Math.floor(stackIdx / cols);
          const x = (col - (cols - 1) / 2) * pitchX;
          const z = (row - (rows - 1) / 2) * pitchZ;
          const y = DECK_Y + level * STACK_STEP_Y;
          const item = items.get(c.id);
          item.targetPos.set(x, y, z);
          if (intro || !animate) {
            item.grp.position.copy(item.targetPos);
            item.grp.scale.setScalar(1);
            item.grp.visible = true;
          } else if (!item.grp.visible) {
            item.grp.position.set(x, y + 0.9, z);
            item.grp.scale.setScalar(0.25);
            item.grp.visible = true;
          }
        });
        studio.setReadout(
          `${activeList.length} stacked box${activeList.length === 1 ? '' : 'es'} · ${numStacks} stack${numStacks === 1 ? '' : 's'}`,
          `${version === 'v1' ? 'v1 Dark Vibrant' : 'Original'} · stacked 4 high`
        );
      } else {
        const { cols, rows } = getGridLayout(activeList.length);
        const pitchX = shape === 'slabs' ? 2.15 : 1.56;
        const pitchZ = 1.56;
        const platW = cols * pitchX + 1.2;
        const platD = rows * pitchZ + 1.2;
        unitPlinth.scale.set(platW, 1, platD);
        unitDeck.scale.set(platW - 0.24, 1, platD - 0.24);
        shadowMesh.scale.set(platW + 3.2, platD + 2.8, 1);

        activeList.forEach((c, idx) => {
          const r = Math.floor(idx / cols);
          const col = idx % cols;
          const x = (col - (cols - 1) / 2) * pitchX;
          const z = (r - (rows - 1) / 2) * pitchZ;
          const item = items.get(c.id);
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
          `${activeList.length} ${shape} · ${rows}×${cols}`,
          `${version === 'v1' ? 'v1 Dark Vibrant' : 'Original'} · ${group === 'all' ? 'All groups' : group}`
        );
      }

      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}

function createShapes2DScene(container) {
  const STAGE_VIEW = [0, 0, 680, 460];
  const STAGE_ORIGIN = [340, 140];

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
    defs: `${SCENE_DEFS}${makeDefs(DARK_VIBRANT_COLORS, 's2d-v1')}${makeDefs(PROJECT_COLORS, 's2d-orig')}`,
    sceneClass: 'scene--glass',
    label: 'Isometric 2D view of stacked boxes and other project shapes',
  });

  function renderShapes(group = 'all', count = null, version = 'v1', shape = 'stacked') {
    const active = resolveColors(group, count, version);
    const prefix = version === 'v1' ? 's2d-v1' : 's2d-orig';
    let slabMarkupStr = '';
    let shapesMarkup = '';

    if (shape === 'stacked') {
      const stackH = 4;
      const numStacks = Math.ceil(active.length / stackH);
      const cols = Math.min(4, numStacks);
      const rows = Math.ceil(numStacks / cols);
      const scale = Math.min(1, 3.6 / Math.max(cols, rows));
      const cellX = 86 * scale;
      const cellY = 74 * scale;
      const boxW = 68 * scale;
      const boxD = 50 * scale;
      const boxH = 22 * scale;
      const sw = cols * cellX + 28 * scale;
      const sd = rows * cellY + 28 * scale;
      const sx = -sw / 2;
      const sy = -sd / 2 + 44;
      const [slabPx, slabPy] = defaultIso.project(sx, sy, 0);
      slabMarkupStr = `<g transform="translate(${slabPx.toFixed(1)}, ${slabPy.toFixed(1)})">${slabMarkup({ w: sw, d: sd, r: 10, h: 18, top: '', face: '' })}</g>`;

      shapesMarkup = active
        .map((c, idx) => {
          const stackIdx = Math.floor(idx / stackH);
          const level = idx % stackH;
          const col = stackIdx % cols;
          const row = Math.floor(stackIdx / cols);
          const bx = sx + 14 * scale + col * cellX + (cellX - boxW) / 2;
          const by = sy + 14 * scale + row * cellY + (cellY - boxD) / 2;
          const bz = 18 + level * (boxH + 3 * scale);
          const b = defaultIso.prism({ x: bx, y: by, z: bz, w: boxW, d: boxD, h: boxH, r: 5 * scale });
          const pt = b.center.top;
          const fontSize = Math.max(7, 9.5 * scale);
          return `
            <g>
              <path d="${b.left.d}" fill="url(#${prefix}-left-${c.id})"/>
              <path d="${b.right.d}" fill="url(#${prefix}-right-${c.id})"/>
              <path d="${b.top.d}" fill="url(#${prefix}-top-${c.id})" stroke="rgba(15,23,42,0.16)" stroke-width="0.8"/>
              <text transform="${defaultIso.onFace.top(pt)}" text-anchor="middle" dominant-baseline="central"
                style="font:800 ${fontSize}px var(--font-sans,system-ui,sans-serif);fill:${c.textColor};pointer-events:none;">
                ${c.name}
              </text>
            </g>`;
        })
        .join('');
    } else {
      const { cols, rows } = getGridLayout(active.length);
      const scale = Math.min(1, 4.8 / Math.max(cols, rows));
      const cellX = (shape === 'slabs' ? 84 : 62) * scale;
      const cellY = 62 * scale;
      const boxW = (shape === 'slabs' ? 74 : 50) * scale;
      const boxD = (shape === 'slabs' ? 40 : 50) * scale;
      const boxH = (shape === 'bars' ? 54 : shape === 'tiles' ? 12 : 24) * scale;
      const sw = cols * cellX + 24 * scale;
      const sd = rows * cellY + 24 * scale;
      const sx = -sw / 2;
      const sy = -sd / 2 + 24;
      const [slabPx, slabPy] = defaultIso.project(sx, sy, 0);
      slabMarkupStr = `<g transform="translate(${slabPx.toFixed(1)}, ${slabPy.toFixed(1)})">${slabMarkup({ w: sw, d: sd, r: 10, h: 18, top: '', face: '' })}</g>`;

      shapesMarkup = active
        .map((c, idx) => {
          const r = Math.floor(idx / cols);
          const col = idx % cols;
          const bx = sx + 12 * scale + col * cellX + (cellX - boxW) / 2;
          const by = sy + 12 * scale + r * cellY + (cellY - boxD) / 2;
          if (shape === 'nodes') {
            const [cx, cy] = defaultIso.project(bx + boxW / 2, by + boxD / 2, 34);
            const rad = 20 * scale;
            const fontSize = Math.max(7, 9 * scale);
            return `
              <g>
                <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="url(#${prefix}-top-${c.id})" stroke="${c.collar}" stroke-width="1.5"/>
                <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
                  style="font:800 ${fontSize}px var(--font-sans,system-ui,sans-serif);fill:${c.textColor};pointer-events:none;">
                  ${c.name}
                </text>
              </g>`;
          }
          const b = defaultIso.prism({ x: bx, y: by, z: 18, w: boxW, d: boxD, h: boxH, r: 5 * scale });
          const pt = b.center.top;
          const fontSize = Math.max(7, 9.5 * scale);
          return `
            <g>
              <path d="${b.left.d}" fill="url(#${prefix}-left-${c.id})"/>
              <path d="${b.right.d}" fill="url(#${prefix}-right-${c.id})"/>
              <path d="${b.top.d}" fill="url(#${prefix}-top-${c.id})" stroke="rgba(15,23,42,0.16)" stroke-width="0.8"/>
              <text transform="${defaultIso.onFace.top(pt)}" text-anchor="middle" dominant-baseline="central"
                style="font:800 ${fontSize}px var(--font-sans,system-ui,sans-serif);fill:${c.textColor};pointer-events:none;">
                ${c.name}
              </text>
            </g>`;
        })
        .join('');
    }

    const svg = container.querySelector('svg.scene');
    if (!svg) return;
    let layer = svg.querySelector('[data-s2d-layer]');
    if (!layer) {
      layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.setAttribute('data-s2d-layer', '');
      layer.setAttribute('transform', `translate(${STAGE_ORIGIN[0]}, ${STAGE_ORIGIN[1]})`);
      svg.appendChild(layer);
    }
    layer.innerHTML = `${slabMarkupStr}${shapesMarkup}`;
  }

  return {
    show(state = {}) {
      renderShapes(state.group ?? 'all', state.count ?? null, state.version ?? 'v1', state.shape ?? 'stacked');
    },
    destroy() {
      stage.destroy?.();
    },
  };
}

export function createShapesCompareScene(container) {
  let activeGroup = 'all';
  let activeCount = null;
  let activeVersion = 'v1';
  let activeShape = 'stacked';

  const compare = createCompare16Scene(container, createShapes3DScene, createShapes2DScene, 'lab17-shapes');

  const bar = document.createElement('div');
  bar.setAttribute('data-shapes-switcher', '');
  bar.style.cssText =
    'position:absolute;top:12px;left:12px;z-index:22;display:flex;flex-wrap:wrap;align-items:center;gap:4px;max-width:calc(100% - 170px);padding:4px 6px;border-radius:10px;border:1px solid rgba(15,23,42,0.12);background:rgba(255,255,255,0.94);backdrop-filter:blur(8px);box-shadow:0 6px 20px -8px rgba(15,23,42,0.18);font-family:var(--font-sans,system-ui,sans-serif);';

  const verBtns = [
    { id: 'v1', label: 'v1 Dark' },
    { id: 'orig', label: 'Original' },
  ].map((v) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = v.label;
    btn.dataset.shapeVer = v.id;
    btn.style.cssText =
      'border:0;border-radius:6px;height:23px;padding:0 8px;font-size:11px;font-weight:800;cursor:pointer;transition:all 0.15s ease;';
    btn.addEventListener('click', () => {
      activeVersion = v.id;
      syncBar();
      compare.show({ group: activeGroup, count: activeCount, version: activeVersion, shape: activeShape }, { animate: true });
    });
    bar.appendChild(btn);
    return btn;
  });

  const sep0 = document.createElement('span');
  sep0.style.cssText = 'width:1px;height:16px;background:rgba(15,23,42,0.16);margin:0 2px;';
  bar.appendChild(sep0);

  const shapeBtns = SHAPE_MODES.map((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = s.label;
    btn.dataset.shapeMode = s.id;
    btn.style.cssText =
      'border:0;border-radius:6px;height:23px;padding:0 8px;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s ease;';
    btn.addEventListener('click', () => {
      activeShape = s.id;
      syncBar();
      compare.show({ group: activeGroup, count: activeCount, version: activeVersion, shape: activeShape }, { animate: true });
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
    btn.dataset.shapeGroup = g.id;
    btn.style.cssText =
      'border:0;border-radius:6px;height:23px;padding:0 7px;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s ease;';
    btn.addEventListener('click', () => {
      activeGroup = g.id;
      activeCount = null;
      syncBar();
      compare.show({ group: activeGroup, count: activeCount, version: activeVersion, shape: activeShape }, { animate: true });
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
  minusBtn.style.cssText =
    'border:1px solid rgba(15,23,42,0.14);border-radius:6px;width:22px;height:22px;background:#fff;color:#0f172a;font-weight:800;cursor:pointer;';

  const countLabel = document.createElement('span');
  countLabel.style.cssText = 'font-size:11px;font-weight:700;color:#334155;min-width:34px;text-align:center;';

  const plusBtn = document.createElement('button');
  plusBtn.type = 'button';
  plusBtn.textContent = '+';
  plusBtn.style.cssText =
    'border:1px solid rgba(15,23,42,0.14);border-radius:6px;width:22px;height:22px;background:#fff;color:#0f172a;font-weight:800;cursor:pointer;';

  minusBtn.addEventListener('click', () => {
    const maxLen = resolveColors(activeGroup, null, activeVersion).length;
    const cur = activeCount ?? maxLen;
    activeCount = Math.max(1, cur - 1);
    syncBar();
    compare.show({ group: activeGroup, count: activeCount, version: activeVersion, shape: activeShape }, { animate: true });
  });

  plusBtn.addEventListener('click', () => {
    const maxLen = resolveColors(activeGroup, null, activeVersion).length;
    const cur = activeCount ?? maxLen;
    activeCount = Math.min(maxLen, cur + 1);
    if (activeCount === maxLen) activeCount = null;
    syncBar();
    compare.show({ group: activeGroup, count: activeCount, version: activeVersion, shape: activeShape }, { animate: true });
  });

  bar.append(minusBtn, countLabel, plusBtn);
  container.appendChild(bar);

  function syncBar() {
    const totalInGroup = resolveColors(activeGroup, null, activeVersion).length;
    const shown = activeCount ?? totalInGroup;
    countLabel.textContent = `${shown}/${totalInGroup}`;
    verBtns.forEach((btn) => {
      const active = btn.dataset.shapeVer === activeVersion;
      btn.style.background = active ? '#0f172a' : 'transparent';
      btn.style.color = active ? '#ffffff' : '#475569';
    });
    shapeBtns.forEach((btn) => {
      const active = btn.dataset.shapeMode === activeShape;
      btn.style.background = active ? '#334155' : 'transparent';
      btn.style.color = active ? '#ffffff' : '#475569';
    });
    groupBtns.forEach((btn) => {
      const active = btn.dataset.shapeGroup === activeGroup;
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
      activeShape = state.shape ?? 'stacked';
      syncBar();
      compare.show({ group: activeGroup, count: activeCount, version: activeVersion, shape: activeShape }, opts);
    },
    destroy() {
      bar.remove();
      compare.destroy();
    },
  };
}
