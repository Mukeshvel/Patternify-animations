import * as THREE from 'three';
import {
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createPointerBadge3D,
  createStudio3D,
  createStudioPedestal,
} from '../15-lab/_studio3d.js';

const PALETTES = {
  base: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0369A1') },
  emerald: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#047857'), collar: new THREE.Color('#065F46') },
  violet: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  amber: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  rose: { body: new THREE.Color('#F43F5E'), cap: new THREE.Color('#BE123C'), collar: new THREE.Color('#881337') },
  dim: { body: new THREE.Color('#64748B'), cap: new THREE.Color('#475569'), collar: new THREE.Color('#334155') },
};

const DECK_Y = 0.58;
const BAY_H = 0.05;

function initPedestal(container, opts, ped) {
  const studio = createStudio3D(container, opts);
  if (!studio) return null;
  const { scene, maxAniso, track } = studio;
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
  track(ceramic.albedo);
  track(ceramic.roughness);
  track(contactTex);
  studio._ceramic = ceramic;

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(ped.width + 2, ped.depth + 2)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: ped.width, depth: ped.depth, deckColor: 0xe0e7ff, plinthColor: 0x334155 });
  return studio;
}

// 1. Big-O Notation: 4 growth lanes (O(1), O(log n), O(n), O(n^2))
export function createBigO3DScene(container) {
  const redrawQueue = [];
  const lanes = [
    { key: 'constant', label: 'O(1)', pal: PALETTES.emerald, x: -4.65 },
    { key: 'log', label: 'O(log n)', pal: PALETTES.base, x: -1.55 },
    { key: 'linear', label: 'O(n)', pal: PALETTES.amber, x: 1.55 },
    { key: 'quad', label: 'O(n²)', pal: PALETTES.rose, x: 4.65 },
  ];
  const barGroup = new THREE.Group();
  let barDisposables = [];

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#10B981', label: 'O(1)' },
        { color: '#0EA5E9', label: 'O(log n)' },
        { color: '#F59E0B', label: 'O(n)' },
        { color: '#F43F5E', label: 'O(n²)' },
      ],
      minVisibleW: 14.5,
      minVisibleH: 9.2,
      cameraTarget: new THREE.Vector3(0, 1.4, 0),
      ariaLabel: 'Interactive 3D Big-O growth comparison',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    },
    { width: 13.5, depth: 5.2 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(barGroup);

  const padGeo = track(createChamferedRectGeometry(2.3, 0.12, 2.3, 0.12, 0.02));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.38, roughness: 0.44 }));

  lanes.forEach((l) => {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(l.x, DECK_Y - 0.06, 0);
    pad.receiveShadow = true;
    scene.add(pad);

    const lbl = createLabelTexture(l.label, '#0F172A', { maxAniso, mono: true });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const pl = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.65, 0.48)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
    );
    pl.rotation.x = -Math.PI / 2;
    pl.position.set(l.x, DECK_Y + 0.015, 1.58);
    scene.add(pl);
  });

  studio.compile();

  const clearBars = () => {
    while (barGroup.children.length) barGroup.remove(barGroup.children[0]);
    barDisposables.forEach((d) => d.dispose());
    barDisposables = [];
  };

  return {
    show(state = {}) {
      clearBars();
      const { n = 2, focus = null } = state;
      const counts = {
        constant: 1,
        log: Math.max(1, Math.round(Math.log2(n))),
        linear: n,
        quad: n * n,
      };

      lanes.forEach((l) => {
        const count = counts[l.key];
        const isDim = focus && focus !== l.key;
        const pal = isDim ? PALETTES.dim : l.pal;
        const mat = new THREE.MeshPhysicalMaterial({
          color: pal.body,
          map: studio._ceramic.albedo,
          roughnessMap: studio._ceramic.roughness,
          metalness: 0.14,
          roughness: 0.4,
          transparent: isDim,
          opacity: isDim ? 0.35 : 1,
        });
        barDisposables.push(mat);

        const cols = l.key === 'quad' ? Math.min(4, Math.ceil(Math.sqrt(count))) : 1;
        const layers = Math.ceil(count / (cols * cols));
        const bw = cols > 1 ? 0.44 : 1.35;
        const bh = l.key === 'quad' ? 0.46 : Math.max(0.28, Math.min(0.62, 2.8 / Math.max(1, count)));
        const geo = createChamferedRectGeometry(bw, bh, bw, 0.06, 0.015);
        barDisposables.push(geo);

        let placed = 0;
        for (let y = 0; y < layers && placed < count; y++) {
          for (let rz = 0; rz < cols && placed < count; rz++) {
            for (let rx = 0; rx < cols && placed < count; rx++) {
              const m = new THREE.Mesh(geo, mat);
              const ox = cols > 1 ? (rx - (cols - 1) / 2) * 0.5 : 0;
              const oz = cols > 1 ? (rz - (cols - 1) / 2) * 0.5 : 0;
              m.position.set(l.x + ox, DECK_Y + bh / 2 + y * (bh + 0.06), oz);
              m.castShadow = !isDim;
              barGroup.add(m);
              placed++;
            }
          }
        }
      });

      studio.setReadout(
        `<span>n = <strong>${n}</strong></span>`,
        `<span>steps: 1 · ${counts.log} · ${counts.linear} · ${counts.quad}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      clearBars();
      studio.dispose();
    },
  };
}

// 2. Memory & Pointers: 7 numbered cells (100..106) with pointer arrow
export function createMemory3DScene(container) {
  const redrawQueue = [];
  const CELLS = 7;
  const PITCH = 1.95;
  const slotX = (i) => (i - (CELLS - 1) / 2) * PITCH;
  const blockGroup = new THREE.Group();
  let disposables = [];
  let xBadge;
  let pBadge;

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#0EA5E9', label: 'Value cell' },
        { color: '#8B5CF6', label: 'Pointer (address)' },
        { color: '#10B981', label: 'Dereferenced' },
      ],
      minVisibleW: 15.2,
      minVisibleH: 8.6,
      cameraTarget: new THREE.Vector3(0, 1.1, 0),
      ariaLabel: 'Interactive 3D memory and pointers visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    },
    { width: 14.6, depth: 5.2 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(blockGroup);

  const padGeo = track(createChamferedRectGeometry(1.52, 0.1, 1.52, 0.1, 0.02));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.35, roughness: 0.45 }));

  for (let i = 0; i < CELLS; i++) {
    const x = slotX(i);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(x, DECK_Y - 0.05, 0);
    pad.receiveShadow = true;
    scene.add(pad);

    const lbl = createLabelTexture(String(100 + i), '#0F172A', { maxAniso, mono: true });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const pl = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.85, 0.42)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
    );
    pl.rotation.x = -Math.PI / 2;
    pl.position.set(x, DECK_Y + 0.015, 1.15);
    scene.add(pl);
  }

  xBadge = createPointerBadge3D(studio, redrawQueue, { label: 'x', color: 0x0284c7, width: 0.78, mono: true, stemLen: 0.25 });
  pBadge = createPointerBadge3D(studio, redrawQueue, { label: 'p', color: 0x6d28d9, width: 0.78, mono: true, stemLen: 0.25 });
  xBadge.visible = false;
  pBadge.visible = false;

  studio.compile();

  const clear = () => {
    while (blockGroup.children.length) blockGroup.remove(blockGroup.children[0]);
    disposables.forEach((d) => d.dispose());
    disposables = [];
  };

  return {
    show(state = {}) {
      clear();
      const { blocks = [], names = [], arrows = [], lit = [] } = state;
      const slots = { v42: { idx: 2, label: '42', pal: PALETTES.base }, p102: { idx: 5, label: '102', pal: PALETTES.violet } };

      blocks.forEach((id) => {
        const info = slots[id] || { idx: 2, label: id, pal: PALETTES.base };
        const pal = lit.includes(id) ? PALETTES.emerald : info.pal;
        const geo = createChamferedRectGeometry(1.32, 0.76, 1.24, 0.12, 0.024);
        const mat = new THREE.MeshPhysicalMaterial({ color: pal.body, map: studio._ceramic.albedo, roughnessMap: studio._ceramic.roughness, metalness: 0.14, roughness: 0.4 });
        const lbl = createLabelTexture(info.label, '#FFFFFF', { maxAniso });
        const dGeo = new THREE.PlaneGeometry(0.84, 0.84);
        const dMat = new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
        disposables.push(geo, mat, lbl.texture, dGeo, dMat);

        const m = new THREE.Mesh(geo, mat);
        m.position.set(slotX(info.idx), DECK_Y + 0.38, 0);
        m.castShadow = true;
        blockGroup.add(m);

        const topD = new THREE.Mesh(dGeo, dMat);
        topD.rotation.x = -Math.PI / 2;
        topD.position.set(slotX(info.idx), DECK_Y + 0.78, 0);
        blockGroup.add(topD);
      });

      xBadge.visible = names.includes('x');
      if (xBadge.visible) xBadge.position.set(slotX(2), DECK_Y + 1.55, 0);

      pBadge.visible = names.includes('p');
      if (pBadge.visible) pBadge.position.set(slotX(5), DECK_Y + 1.55, 0);

      if (arrows.includes('p')) {
        const p0 = new THREE.Vector3(slotX(5), DECK_Y + 0.85, -0.35);
        const p1 = new THREE.Vector3(slotX(2), DECK_Y + 0.85, -0.35);
        const mid = new THREE.Vector3((p0.x + p1.x) / 2, DECK_Y + 2.05, -0.85);
        const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
        const tGeo = new THREE.TubeGeometry(curve, 24, 0.05, 10, false);
        const tMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, metalness: 0.45, roughness: 0.35 });
        const cGeo = new THREE.ConeGeometry(0.13, 0.28, 14);
        disposables.push(tGeo, tMat, cGeo);
        blockGroup.add(new THREE.Mesh(tGeo, tMat));
        const cone = new THREE.Mesh(cGeo, tMat);
        cone.position.copy(p1);
        cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1).normalize());
        blockGroup.add(cone);
      }

      studio.setReadout(
        `<span>cells = <strong>100..106</strong></span>`,
        `<span>stored = <strong>${blocks.length}</strong></span>`
      );
      studio.requestRender();
    },
    destroy() {
      clear();
      studio.dispose();
    },
  };
}

// 3. Recursion: Call Stack of frames fact(4)..fact(1)
export function createRecursion3DScene(container) {
  const redrawQueue = [];
  const stackGroup = new THREE.Group();
  let disposables = [];
  let curBadge;
  let sayBadge;

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#0EA5E9', label: 'Waiting frame' },
        { color: '#F59E0B', label: 'Active frame' },
        { color: '#10B981', label: 'Base / Returning' },
      ],
      minVisibleW: 11.5,
      minVisibleH: 8.8,
      cameraTarget: new THREE.Vector3(0, 1.9, 0),
      ariaLabel: 'Interactive 3D recursion call stack visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    },
    { width: 9.5, depth: 5.0 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(stackGroup);

  const sleeve = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 3.6, 2.2))),
    track(new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.4 }))
  );
  sleeve.position.set(0, DECK_Y + 1.8, 0);
  scene.add(sleeve);

  curBadge = createPointerBadge3D(studio, redrawQueue, { label: 'active', color: 0xd97706, width: 1.05, mono: true, stemLen: 0.28 });
  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'return', color: 0x059669, width: 1.5, mono: true, stemLen: 0.28 });
  curBadge.visible = false;
  sayBadge.visible = false;

  studio.compile();

  const clear = () => {
    while (stackGroup.children.length) stackGroup.remove(stackGroup.children[0]);
    disposables.forEach((d) => d.dispose());
    disposables = [];
  };

  return {
    show(state = {}) {
      clear();
      const { calls = 1, active = 0, says = [] } = state;
      const frames = ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'];
      const STEP_Y = 0.78;

      for (let i = 0; i < calls; i++) {
        const isAct = i === active;
        const isBase = i === 3;
        const pal = isBase ? PALETTES.emerald : isAct ? PALETTES.amber : PALETTES.base;
        const geo = createChamferedRectGeometry(2.4, 0.66, 1.5, 0.12, 0.022);
        const mat = new THREE.MeshPhysicalMaterial({ color: pal.body, map: studio._ceramic.albedo, roughnessMap: studio._ceramic.roughness, metalness: 0.14, roughness: 0.4 });
        const lbl = createLabelTexture(frames[i] || `call(${i})`, '#FFFFFF', { maxAniso, mono: true });
        const dGeo = new THREE.PlaneGeometry(1.75, 0.54);
        const dMat = new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
        disposables.push(geo, mat, lbl.texture, dGeo, dMat);

        const y = DECK_Y + 0.33 + i * STEP_Y;
        const m = new THREE.Mesh(geo, mat);
        m.position.set(0, y, 0);
        m.castShadow = true;
        stackGroup.add(m);

        const fD = new THREE.Mesh(dGeo, dMat);
        fD.position.set(0, y, 0.78);
        stackGroup.add(fD);
      }

      if (calls > 0) {
        const ay = DECK_Y + 0.66 + Math.min(active, calls - 1) * STEP_Y;
        curBadge.visible = true;
        curBadge.position.set(-1.95, ay + 0.35, 0);
        const sayText = says[active];
        if (sayText) {
          sayBadge.setLabel(sayText);
          sayBadge.visible = true;
          sayBadge.position.set(2.1, ay + 0.35, 0);
        } else {
          sayBadge.visible = false;
        }
      } else {
        curBadge.visible = false;
        sayBadge.visible = false;
      }

      studio.setReadout(
        `<span>stack depth = <strong>${calls}</strong></span>`,
        `<span>call stack</span>`
      );
      studio.requestRender();
    },
    destroy() {
      clear();
      studio.dispose();
    },
  };
}
