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
import { createCompare16Scene } from '../_compare16.js';

export const PROJECT_COLORS = [
  // Blues & Cyans (7)
  { id: 'blue', name: 'Blue', group: 'blue', hex: '#3B82F6', cap: '#60A5FA', collar: '#2563EB', textColor: '#0F172A' },
  { id: 'royal-blue', name: 'Royal', group: 'blue', hex: '#1D4ED8', cap: '#3B82F6', collar: '#1E40AF', textColor: '#FFFFFF' },
  { id: 'navy-blue', name: 'Navy', group: 'blue', hex: '#1E3A8A', cap: '#2563EB', collar: '#172554', textColor: '#FFFFFF' },
  { id: 'sky', name: 'Sky', group: 'blue', hex: '#0EA5E9', cap: '#38BDF8', collar: '#0284C7', textColor: '#0F172A' },
  { id: 'light-sky', name: 'Ice Sky', group: 'blue', hex: '#38BDF8', cap: '#7DD3FC', collar: '#0284C7', textColor: '#0F172A' },
  { id: 'deep-sky', name: 'Deep Sky', group: 'blue', hex: '#0369A1', cap: '#0EA5E9', collar: '#075985', textColor: '#FFFFFF' },
  { id: 'cyan', name: 'Cyan', group: 'blue', hex: '#06B6D4', cap: '#22D3EE', collar: '#0891B2', textColor: '#0F172A' },

  // Purples & Pinks (6)
  { id: 'indigo', name: 'Indigo', group: 'purple', hex: '#6366F1', cap: '#818CF8', collar: '#4F46E5', textColor: '#FFFFFF' },
  { id: 'violet', name: 'Violet', group: 'purple', hex: '#8B5CF6', cap: '#A78BFA', collar: '#7C3AED', textColor: '#0F172A' },
  { id: 'lavender', name: 'Lavender', group: 'purple', hex: '#A78BFA', cap: '#C4B5FD', collar: '#7C3AED', textColor: '#0F172A' },
  { id: 'deep-violet', name: 'Plum', group: 'purple', hex: '#5B21B6', cap: '#7C3AED', collar: '#4C1D95', textColor: '#FFFFFF' },
  { id: 'pink', name: 'Pink', group: 'purple', hex: '#EC4899', cap: '#F472B6', collar: '#DB2777', textColor: '#0F172A' },
  { id: 'rose', name: 'Rose', group: 'purple', hex: '#F43F5E', cap: '#FB7185', collar: '#E11D48', textColor: '#0F172A' },

  // Greens & Teals (4)
  { id: 'teal', name: 'Teal', group: 'green', hex: '#14B8A6', cap: '#2DD4BF', collar: '#0D9488', textColor: '#0F172A' },
  { id: 'deep-teal', name: 'Pine', group: 'green', hex: '#0D9488', cap: '#14B8A6', collar: '#0F766E', textColor: '#FFFFFF' },
  { id: 'emerald', name: 'Emerald', group: 'green', hex: '#10B981', cap: '#34D399', collar: '#059669', textColor: '#0F172A' },
  { id: 'forest', name: 'Forest', group: 'green', hex: '#047857', cap: '#10B981', collar: '#065F46', textColor: '#FFFFFF' },

  // Yellows, Oranges & Reds (5)
  { id: 'yellow', name: 'Yellow', group: 'warm', hex: '#FBBF24', cap: '#FDE68A', collar: '#D97706', textColor: '#0F172A' },
  { id: 'amber', name: 'Amber', group: 'warm', hex: '#F59E0B', cap: '#FBBF24', collar: '#D97706', textColor: '#0F172A' },
  { id: 'ochre', name: 'Ochre', group: 'warm', hex: '#B45309', cap: '#D97706', collar: '#92400E', textColor: '#FFFFFF' },
  { id: 'orange', name: 'Orange', group: 'warm', hex: '#EA580C', cap: '#FB923C', collar: '#C2410C', textColor: '#0F172A' },
  { id: 'red', name: 'Red', group: 'warm', hex: '#B91C1C', cap: '#EF4444', collar: '#991B1B', textColor: '#FFFFFF' },

  // Neutrals & Darks (4)
  { id: 'slate', name: 'Slate', group: 'neutral', hex: '#64748B', cap: '#94A3B8', collar: '#475569', textColor: '#0F172A' },
  { id: 'charcoal', name: 'Charcoal', group: 'neutral', hex: '#334155', cap: '#475569', collar: '#1E293B', textColor: '#FFFFFF' },
  { id: 'dark-navy', name: 'Deep Navy', group: 'neutral', hex: '#11234A', cap: '#1B365F', collar: '#091630', textColor: '#FFFFFF' },
  { id: 'midnight', name: 'Midnight', group: 'neutral', hex: '#0B1429', cap: '#101D36', collar: '#070E20', textColor: '#FFFFFF' },
];

export const COLOR_GROUPS = [
  { id: 'all', label: 'All' },
  { id: 'blue', label: 'Blue' },
  { id: 'purple', label: 'Violet' },
  { id: 'green', label: 'Green' },
  { id: 'warm', label: 'Yellow/Red' },
  { id: 'neutral', label: 'Dark' },
];

function getGridLayout(count) {
  const n = Math.max(1, count);
  const cols = n <= 4 ? n : n <= 8 ? 4 : n <= 15 ? 5 : 6;
  const rows = Math.ceil(n / cols);
  return { cols, rows };
}

function resolveColors(group = 'all', count = null) {
  const filtered = group === 'all' ? PROJECT_COLORS : PROJECT_COLORS.filter((c) => c.group === group);
  if (count === null || count === undefined) return filtered;
  return filtered.slice(0, Math.max(1, Math.min(filtered.length, count)));
}

function createColorTileTexture(colorItem, maxAniso = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const draw = () => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = colorItem.textColor;
    ctx.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(colorItem.name, 128, 108);

    ctx.globalAlpha = 0.85;
    ctx.font = '700 24px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(colorItem.hex, 128, 154);
    ctx.globalAlpha = 1;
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

function createColors3DScene(container) {
  const redrawQueue = [];
  const PITCH = 1.56;
  const BOX_W = 1.28;
  const BOX_H = 0.68;
  const DECK_Y = 0.58;

  const boxItems = new Map();
  let boardGroup = null;
  let boardMatDeck;
  let boardMatPlinth;
  let shadowMesh;
  let padGeo;
  let padMat;
  const pads = [];

  const studio = createStudio3D(container, {
    legend: [
      { color: '#3B82F6', label: 'Blues' },
      { color: '#8B5CF6', label: 'Violets' },
      { color: '#10B981', label: 'Greens' },
      { color: '#F59E0B', label: 'Yellows' },
      { color: '#B91C1C', label: 'Reds' },
    ],
    minVisibleW: 11.8,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 0.75, 0.1),
    ariaLabel: 'Interactive 3D project color palette array',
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

  boardGroup = new THREE.Group();
  scene.add(boardGroup);
  boardMatPlinth = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.25 }));
  boardMatDeck = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.08 }));

  const unitPlinth = new THREE.Mesh(track(createChamferedRectGeometry(1, 0.34, 1, 0.04, 0.015)), boardMatPlinth);
  unitPlinth.position.y = 0.02;
  unitPlinth.receiveShadow = true;
  unitPlinth.castShadow = true;
  boardGroup.add(unitPlinth);

  const unitDeck = new THREE.Mesh(track(createChamferedRectGeometry(1, 0.24, 1, 0.04, 0.012)), boardMatDeck);
  unitDeck.position.y = 0.34;
  unitDeck.receiveShadow = true;
  boardGroup.add(unitDeck);

  padGeo = track(createChamferedRectGeometry(1.36, 0.04, 1.36, 0.08, 0.01));
  padMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.3, roughness: 0.5 }));
  for (let i = 0; i < PROJECT_COLORS.length; i++) {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.receiveShadow = true;
    pad.visible = false;
    scene.add(pad);
    pads.push(pad);
  }

  const bodyGeo = track(createChamferedRectGeometry(BOX_W, BOX_H, BOX_W, 0.11, 0.03));
  const capGeo = track(createChamferedRectGeometry(BOX_W - 0.12, 0.06, BOX_W - 0.12, 0.07, 0.012));
  const labelGeo = track(new THREE.PlaneGeometry(BOX_W - 0.16, BOX_W - 0.16));

  PROJECT_COLORS.forEach((c) => {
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
    redrawQueue.push(tile.redraw);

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
      color: c,
      grp,
      active: false,
      targetPos: new THREE.Vector3(),
    });
  });

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { group = 'all', count = null } = state;
      const activeList = resolveColors(group, count);
      const { cols, rows } = getGridLayout(activeList.length);

      const platW = cols * PITCH + 1.1;
      const platD = rows * PITCH + 1.1;
      unitPlinth.scale.set(platW, 1, platD);
      unitDeck.scale.set(platW - 0.24, 1, platD - 0.24);
      shadowMesh.scale.set(platW + 3.2, platD + 2.8, 1);

      const activeIds = new Set(activeList.map((c) => c.id));
      for (const item of boxItems.values()) {
        item.active = activeIds.has(item.color.id);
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
        `${activeList.length} color${activeList.length === 1 ? '' : 's'} · ${rows}×${cols} array`,
        `${group === 'all' ? 'All project colors' : `${group} group`} · continuous square boxes`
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

  const colorDefs = PROJECT_COLORS.map(
    (c) => `
    <linearGradient id="c2d-top-${c.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.cap}"/>
      <stop offset="100%" stop-color="${c.hex}"/>
    </linearGradient>
    <linearGradient id="c2d-left-${c.id}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${c.hex}"/>
      <stop offset="100%" stop-color="${c.collar}"/>
    </linearGradient>
    <linearGradient id="c2d-right-${c.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.collar}"/>
      <stop offset="100%" stop-color="${c.collar}"/>
    </linearGradient>`
  ).join('');

  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: `${SCENE_DEFS}${colorDefs}`,
    sceneClass: 'scene--glass',
    label: 'Isometric 2D grid of all project colors in continuous square boxes',
  });

  const CELL = 62;
  const BOX_S = 54;
  const BOX_H = 26;

  function renderGrid(group = 'all', count = null) {
    const active = resolveColors(group, count);
    const { cols, rows } = getGridLayout(active.length);
    const slabW = cols * CELL + 24;
    const slabD = rows * CELL + 24;
    const ox = -slabW / 2;
    const oy = -slabD / 2;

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
        const fontSize = Math.max(7.5, 10.5 * scale);
        return `
          <g class="c2d-box">
            <path d="${b.left.d}" fill="url(#c2d-left-${c.id})"/>
            <path d="${b.right.d}" fill="url(#c2d-right-${c.id})"/>
            <path d="${b.top.d}" fill="url(#c2d-top-${c.id})" stroke="rgba(15,23,42,0.12)" stroke-width="0.8"/>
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
      renderGrid(state.group ?? 'all', state.count ?? null);
    },
    destroy() {
      stage.destroy?.();
    },
  };
}

export function createColorsCompareScene(container) {
  let activeGroup = 'all';
  let activeCount = null;
  let lastOpts = {};

  const compare = createCompare16Scene(container, createColors3DScene, createColors2DScene, 'lab16-colors');

  const bar = document.createElement('div');
  bar.setAttribute('data-colors-switcher', '');
  bar.style.cssText =
    'position:absolute;top:12px;left:12px;z-index:22;display:flex;flex-wrap:wrap;align-items:center;gap:4px;max-width:calc(100% - 170px);padding:4px 6px;border-radius:10px;border:1px solid rgba(15,23,42,0.12);background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);box-shadow:0 6px 20px -8px rgba(15,23,42,0.18);font-family:var(--font-sans,system-ui,sans-serif);';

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
      compare.show({ group: activeGroup, count: activeCount }, { animate: true });
    });
    bar.appendChild(btn);
    return btn;
  });

  const divider = document.createElement('span');
  divider.style.cssText = 'width:1px;height:16px;background:rgba(15,23,42,0.14);margin:0 2px;';
  bar.appendChild(divider);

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
    const maxLen = resolveColors(activeGroup, null).length;
    const cur = activeCount ?? maxLen;
    activeCount = Math.max(1, cur - 1);
    syncBar();
    compare.show({ group: activeGroup, count: activeCount }, { animate: true });
  });

  plusBtn.addEventListener('click', () => {
    const maxLen = resolveColors(activeGroup, null).length;
    const cur = activeCount ?? maxLen;
    activeCount = Math.min(maxLen, cur + 1);
    if (activeCount === maxLen) activeCount = null;
    syncBar();
    compare.show({ group: activeGroup, count: activeCount }, { animate: true });
  });

  bar.append(minusBtn, countLabel, plusBtn);
  container.appendChild(bar);

  function syncBar() {
    const totalInGroup = resolveColors(activeGroup, null).length;
    const shown = activeCount ?? totalInGroup;
    countLabel.textContent = `${shown}/${totalInGroup}`;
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
      lastOpts = opts;
      syncBar();
      compare.show({ group: activeGroup, count: activeCount }, opts);
    },
    destroy() {
      bar.remove();
      compare.destroy();
    },
  };
}
