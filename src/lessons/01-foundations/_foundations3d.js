import * as THREE from 'three';
import { createStandingIndexMarkers } from '../16-arrays-3d/_array3d.js';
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

// 1. Big-O Notation: 4 growth lanes (O(1), O(log n), O(n), O(n^2)) with equal work units
export function createBigO3DScene(container) {
  const redrawQueue = [];
  const FOCUS_MAP = { constant: 'one', linear: 'lin', one: 'one', log: 'log', lin: 'lin', quad: 'quad' };
  const lanes = [
    { key: 'one', label: 'O(1)', pal: PALETTES.emerald, x: -5.1 },
    { key: 'log', label: 'O(log n)', pal: PALETTES.base, x: -1.9 },
    { key: 'lin', label: 'O(n)', pal: PALETTES.amber, x: 1.3 },
    { key: 'quad', label: 'O(n²)', pal: PALETTES.rose, x: 4.85 },
  ];
  const barGroup = new THREE.Group();
  let barDisposables = [];
  const countSprites = {};
  let prevCounts = { one: 0, log: 0, lin: 0, quad: 0 };
  let anim = null;
  let animToken = 0;

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#10B981', label: 'O(1)' },
        { color: '#0EA5E9', label: 'O(log n)' },
        { color: '#F59E0B', label: 'O(n)' },
        { color: '#F43F5E', label: 'O(n²)' },
      ],
      minVisibleW: 16.2,
      minVisibleH: 9.8,
      cameraTarget: new THREE.Vector3(0, 1.35, 0),
      ariaLabel: 'Interactive 3D Big-O growth comparison',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => {
        if (!anim) return false;
        anim.t = reduced ? anim.dur : Math.min(anim.dur, anim.t + dt);
        const p = anim.dur > 0 ? anim.t / anim.dur : 1;
        anim.update(p);
        if (p >= 1) {
          anim = null;
          return false;
        }
        return true;
      },
    },
    { width: 14.8, depth: 5.4 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(barGroup);

  const padGeo = track(createChamferedRectGeometry(2.55, 0.12, 2.75, 0.12, 0.02));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.38, roughness: 0.44 }));

  lanes.forEach((l) => {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(l.x, DECK_Y - 0.06, 0);
    pad.receiveShadow = true;
    scene.add(pad);
  });
  createStandingIndexMarkers(studio, redrawQueue, lanes.map((l) => l.label), {
    getPos: (i) => new THREE.Vector3(lanes[i].x, 0.02, 2.7 + 0.56),
    plaqueW: 1.05,
  });

  studio.compile();

  const clearBars = () => {
    while (barGroup.children.length) barGroup.remove(barGroup.children[0]);
    barDisposables.forEach((d) => d.dispose());
    barDisposables = [];
    for (const k of Object.keys(countSprites)) {
      const sp = countSprites[k];
      if (sp) {
        scene.remove(sp);
        sp.material.map?.dispose();
        sp.material.dispose();
        delete countSprites[k];
      }
    }
  };

  const setLaneCounter = (lane, count, isDim, isFocused) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 88;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = isFocused ? '#0F172A' : isDim ? 'rgba(100,116,139,0.55)' : 'rgba(15,23,42,0.86)';
    ctx.beginPath();
    ctx.roundRect(12, 10, 232, 68, 18);
    ctx.fill();
    if (isFocused) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = `#${lane.pal.body.getHexString()}`;
      ctx.stroke();
    }
    ctx.fillStyle = isDim ? '#E2E8F0' : '#FFFFFF';
    ctx.font = '700 32px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${count} ${count === 1 ? 'step' : 'steps'}`, 128, 45);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(1.85, 0.64, 1);
    const topY = lane.key === 'quad' ? DECK_Y + 0.95 : DECK_Y + Math.min(2.6, 0.75 + count * 0.24);
    sp.position.set(lane.x, topY, 0);
    sp.renderOrder = 15;
    scene.add(sp);
    countSprites[lane.key] = sp;
  };

  // Equal work-unit dimensions across all 4 lanes
  const UNIT_W = 0.24;
  const UNIT_H = 0.22;
  const UNIT_D = 0.24;
  const UNIT_STEP = 0.29;
  const unitGeo = track(createChamferedRectGeometry(UNIT_W, UNIT_H, UNIT_D, 0.04, 0.01));

  const getUnitPos = (lane, idx, n) => {
    if (lane.key === 'quad') {
      const side = Math.max(1, n);
      const r = Math.floor(idx / side);
      const c = idx % side;
      const ox = (c - (side - 1) / 2) * UNIT_STEP;
      const oz = (r - (side - 1) / 2) * UNIT_STEP;
      return new THREE.Vector3(lane.x + ox, DECK_Y + UNIT_H / 2, oz);
    }
    // Stack/line up along Y for one, log, lin so equal units are clearly comparable
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ox = lane.key === 'lin' && n > 4 ? (col - 0.5) * UNIT_STEP : 0;
    const yIdx = lane.key === 'lin' && n > 4 ? row : idx;
    return new THREE.Vector3(lane.x + ox, DECK_Y + UNIT_H / 2 + yIdx * (UNIT_H + 0.05), 0);
  };

  return {
    show(state = {}, { animate = true } = {}) {
      animToken += 1;
      const myToken = animToken;
      anim = null;
      clearBars();

      const { n = 2, focus = null } = state;
      const normFocus = focus ? FOCUS_MAP[focus] || focus : null;
      const counts = {
        one: 1,
        log: Math.max(1, Math.round(Math.log2(n))),
        lin: n,
        quad: n * n,
      };

      const animatedUnits = [];
      const shrinkingUnits = [];

      lanes.forEach((l) => {
        const count = counts[l.key];
        const prev = prevCounts[l.key] || 0;
        const isFocused = normFocus === l.key;
        const isDim = Boolean(normFocus) && !isFocused;
        const pal = isDim ? PALETTES.dim : l.pal;

        const mat = new THREE.MeshPhysicalMaterial({
          color: pal.body,
          map: studio._ceramic.albedo,
          roughnessMap: studio._ceramic.roughness,
          metalness: 0.14,
          roughness: 0.4,
          transparent: isDim,
          opacity: isDim ? 0.34 : 1,
        });
        barDisposables.push(mat);

        const maxUnits = Math.max(count, animate ? prev : count);
        for (let i = 0; i < maxUnits; i++) {
          const m = new THREE.Mesh(unitGeo, mat);
          const pos = getUnitPos(l, i, i < count ? n : Math.max(2, Math.round(Math.sqrt(prev))));
          m.position.copy(pos);
          m.castShadow = !isDim;
          barGroup.add(m);

          if (i >= count) {
            // Removed unit when shrinking backward (e.g. n=8 -> 4 -> 2)
            shrinkingUnits.push({ mesh: m, startY: pos.y });
          } else if (animate && prev > 0 && i >= prev) {
            // Newly added unit when growing (e.g. n=2 -> 4 -> 8)
            m.scale.setScalar(0.01);
            m.position.y = pos.y + 0.55;
            animatedUnits.push({ mesh: m, targetY: pos.y, delay: ((i - prev) / Math.max(1, count - prev)) * 0.45 });
          }
        }

        setLaneCounter(l, count, isDim, isFocused);
      });

      prevCounts = { ...counts };

      if (animate && (animatedUnits.length > 0 || shrinkingUnits.length > 0)) {
        anim = {
          dur: 0.75,
          t: 0,
          update: (p) => {
            if (myToken !== animToken) return;
            for (const u of animatedUnits) {
              const localP = Math.max(0, Math.min(1, (p - u.delay) / (1 - u.delay)));
              const s = 0.01 + 0.99 * localP;
              u.mesh.scale.setScalar(s);
              u.mesh.position.y = u.targetY + (1 - localP) * 0.55;
            }
            for (const s of shrinkingUnits) {
              const scale = Math.max(0.001, 1 - p);
              s.mesh.scale.setScalar(scale);
              s.mesh.position.y = s.startY + p * 0.4;
              if (p >= 1) s.mesh.visible = false;
            }
          },
        };
      }

      studio.setReadout(
        `<span>n = <strong>${n}</strong></span>`,
        `<span>steps: 1 · ${counts.log} · ${counts.lin} · ${counts.quad}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      animToken += 1;
      anim = null;
      clearBars();
      studio.dispose();
    },
  };
}

// 2. Memory & Pointers: numbered cells (100..106) with pointer arrows, sweep & follow
export function createMemory3DScene(container, config = {}) {
  const addresses = config.addresses || [100, 101, 102, 103, 104, 105, 106];
  const blockDefs = config.blocks || {
    v42: { cell: 2, label: '42' },
    v7: { cell: 2, label: '7' },
    p102: { cell: 5, label: '102', pointer: true },
    pNull: { cell: 5, label: 'null', pointer: true },
    q102: { cell: 0, label: '102', pointer: true },
  };
  const nameDefs = config.names || { x: 2, p: 5, q: 0 };
  const arrowDefs = config.arrows || { p: [5, 2], q: [0, 2] };

  const redrawQueue = [];
  const CELLS = addresses.length;
  const PITCH = 1.95;
  const slotX = (i) => (i - (CELLS - 1) / 2) * PITCH;
  const blockGroup = new THREE.Group();
  let disposables = [];
  const nameBadges = {};
  const padMeshes = [];

  let anim = null;
  let animToken = 0;
  let prevBlockIds = [];

  const readerOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.75,
      metalness: 0.2,
      roughness: 0.25,
    })
  );
  readerOrb.visible = false;
  readerOrb.castShadow = true;

  let saySprite = null;
  let sayTexture = null;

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
      onStepFrame: (dt, reduced) => {
        if (!anim) return false;
        anim.t = reduced ? anim.dur : Math.min(anim.dur, anim.t + dt);
        const p = anim.dur > 0 ? anim.t / anim.dur : 1;
        anim.update(p);
        if (p >= 1) {
          anim = null;
          return false;
        }
        return true;
      },
    },
    { width: Math.max(14.6, CELLS * PITCH + 0.95), depth: 5.2 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(blockGroup);
  scene.add(readerOrb);
  track(readerOrb.geometry);
  track(readerOrb.material);

  const padGeo = track(createChamferedRectGeometry(1.52, 0.1, 1.52, 0.1, 0.02));
  const basePadColor = new THREE.Color(0x334155);
  const litPadColor = new THREE.Color(0x059669);

  for (let i = 0; i < CELLS; i++) {
    const x = slotX(i);
    const padMat = track(new THREE.MeshStandardMaterial({ color: basePadColor.clone(), metalness: 0.35, roughness: 0.45 }));
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(x, DECK_Y - 0.05, 0);
    pad.receiveShadow = true;
    scene.add(pad);
    padMeshes.push(pad);
  }
  createStandingIndexMarkers(studio, redrawQueue, addresses, {
    getPos: (i) => new THREE.Vector3(slotX(i), 0.02, 2.6 + 0.56),
    plaqueW: 0.78,
  });

  for (const [name, cellIdx] of Object.entries(nameDefs)) {
    const isPtr = Object.values(blockDefs).some((b) => b.pointer && b.cell === cellIdx);
    const badge = createPointerBadge3D(studio, redrawQueue, {
      label: name,
      color: isPtr ? 0x6d28d9 : 0x0284c7,
      width: 0.78,
      mono: true,
      stemLen: 0.25,
    });
    badge.visible = false;
    nameBadges[name] = badge;
  }

  studio.compile();

  const clearDynamic = () => {
    while (blockGroup.children.length) blockGroup.remove(blockGroup.children[0]);
    disposables.forEach((d) => d.dispose());
    disposables = [];
    if (saySprite) {
      scene.remove(saySprite);
      saySprite.material.dispose();
      saySprite = null;
    }
    if (sayTexture) {
      sayTexture.dispose();
      sayTexture = null;
    }
  };

  const makeArrowCurve = (name, pair) => {
    const [fromCell, toCell] = pair;
    const isRight = fromCell > toCell;
    const xStart = slotX(fromCell);
    const xEnd = slotX(toCell) + (isRight ? 0.52 : -0.52);
    const zOffset = name === 'q' ? 0.35 : -0.35;
    const arcZ = name === 'q' ? 0.85 : -0.85;
    const arcY = name === 'q' ? DECK_Y + 1.85 : DECK_Y + 2.05;
    const p0 = new THREE.Vector3(xStart, DECK_Y + 0.82, zOffset);
    const p1 = new THREE.Vector3(xEnd, DECK_Y + 0.82, zOffset);
    const mid = new THREE.Vector3((p0.x + p1.x) / 2, arcY, arcZ);
    return new THREE.QuadraticBezierCurve3(p0, mid, p1);
  };

  const setSayCallout = (text, cellIdx) => {
    if (saySprite) {
      scene.remove(saySprite);
      saySprite.material.dispose();
      saySprite = null;
    }
    if (sayTexture) {
      sayTexture.dispose();
      sayTexture = null;
    }
    if (!text || cellIdx === null || cellIdx === undefined) return;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(16, 16, 480, 96, 24);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#10B981';
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 42px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 65);

    sayTexture = new THREE.CanvasTexture(canvas);
    sayTexture.colorSpace = THREE.SRGBColorSpace;
    sayTexture.anisotropy = maxAniso;
    const mat = new THREE.SpriteMaterial({ map: sayTexture, transparent: true, depthTest: false });
    saySprite = new THREE.Sprite(mat);
    saySprite.scale.set(3.2, 0.8, 1);
    saySprite.position.set(slotX(cellIdx), DECK_Y + 2.45, 0);
    saySprite.renderOrder = 20;
    scene.add(saySprite);
  };

  const buildSceneContent = ({
    blocks = [],
    names = [],
    arrows = [],
    lit = null,
    derefActive = false,
    swapPreLabel = null,
    dropProgress = null,
    newBlocks = new Set(),
    arrowProgress = null,
    newArrows = new Set(),
  }) => {
    clearDynamic();

    const dropEase = (t) => {
      if (t >= 1) return 1;
      const n1 = 7.5625;
      const d1 = 2.75;
      if (t < 1 / d1) return n1 * t * t;
      if (t < 2 / d1) { const u = t - 1.5 / d1; return n1 * u * u + 0.75; }
      if (t < 2.5 / d1) { const u = t - 2.25 / d1; return n1 * u * u + 0.9375; }
      const u = t - 2.625 / d1;
      return n1 * u * u + 0.984375;
    };

    blocks.forEach((id) => {
      const def = blockDefs[id] || { cell: 2, label: id };
      const isLit =
        lit !== null &&
        lit !== undefined &&
        (Array.isArray(lit) ? lit.includes(id) || lit.includes(def.cell) : def.cell === lit);
      const isNull = def.label === 'null';
      let pal = def.pointer
        ? isNull
          ? PALETTES.dim
          : PALETTES.violet
        : { body: new THREE.Color('#4F46E5'), cap: new THREE.Color('#4338CA'), collar: new THREE.Color('#312E81') };
      if (isLit && derefActive) pal = PALETTES.amber;

      const labelStr = swapPreLabel && isLit ? swapPreLabel : def.label;
      const geo = createChamferedRectGeometry(1.32, 0.76, 1.24, 0.12, 0.024);
      const mat = new THREE.MeshPhysicalMaterial({
        color: pal.body,
        map: studio._ceramic.albedo,
        roughnessMap: studio._ceramic.roughness,
        metalness: 0.14,
        roughness: 0.4,
      });
      const lbl = createLabelTexture(labelStr, '#FFFFFF', { maxAniso });
      const dGeo = new THREE.PlaneGeometry(0.86, 0.86);
      const fGeo = new THREE.PlaneGeometry(0.96, 0.64);
      const dMat = new THREE.MeshBasicMaterial({
        map: lbl.texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      disposables.push(geo, mat, lbl.texture, dGeo, fGeo, dMat);

      const liftY = isLit && derefActive ? 0.28 : 0;
      const isFalling = dropProgress !== null && newBlocks.has(id);
      const fallOffset = isFalling ? (1 - dropEase(dropProgress)) * 2.45 : 0;
      const yPos = DECK_Y + 0.02 + liftY + fallOffset;

      const m = new THREE.Mesh(geo, mat);
      m.position.set(slotX(def.cell), yPos, 0);
      m.castShadow = true;
      blockGroup.add(m);

      const topD = new THREE.Mesh(dGeo, dMat);
      topD.rotation.x = -Math.PI / 2;
      topD.position.set(slotX(def.cell), yPos + 0.785, 0);
      blockGroup.add(topD);

      const frontD = new THREE.Mesh(fGeo, dMat);
      frontD.position.set(slotX(def.cell), yPos + 0.39, 0.66);
      blockGroup.add(frontD);
    });

    for (const [name, badge] of Object.entries(nameBadges)) {
      badge.visible = names.includes(name);
      if (badge.visible) {
        const cell = nameDefs[name];
        const isLit = lit !== null && lit !== undefined && cell === lit && derefActive;
        badge.position.set(slotX(cell), DECK_Y + 1.48 + (isLit ? 0.28 : 0), 0.42);
      }
    }

    arrows.forEach((aName) => {
      const pair = arrowDefs[aName];
      if (!pair) return;
      const fullCurve = makeArrowCurve(aName, pair);
      const frac = arrowProgress !== null && newArrows.has(aName) ? Math.max(0.04, arrowProgress) : 1;
      const pts = [];
      const steps = Math.max(4, Math.round(24 * frac));
      for (let s = 0; s <= steps; s++) {
        pts.push(fullCurve.getPoint((s / steps) * frac));
      }
      const subCurve = new THREE.CatmullRomCurve3(pts);
      const tGeo = new THREE.TubeGeometry(subCurve, steps, 0.052, 10, false);
      const colorHex = aName === 'q' ? 0x6366f1 : 0x9333ea;
      const tMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.45, roughness: 0.32 });
      const cGeo = new THREE.ConeGeometry(0.14, 0.3, 14);
      disposables.push(tGeo, tMat, cGeo);
      blockGroup.add(new THREE.Mesh(tGeo, tMat));
      const cone = new THREE.Mesh(cGeo, tMat);
      cone.position.copy(fullCurve.getPoint(frac));
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fullCurve.getTangent(frac).normalize());
      blockGroup.add(cone);
    });

    padMeshes.forEach((pad, idx) => {
      const active = lit !== null && lit !== undefined && idx === lit && derefActive;
      pad.material.color.copy(active ? litPadColor : basePadColor);
    });
  };

  let prevArrowIds = [];

  return {
    show(state = {}, { animate = true } = {}) {
      animToken += 1;
      const myToken = animToken;
      anim = null;

      const {
        blocks = [],
        names = [],
        arrows = [],
        follow = null,
        lit = null,
        say = '',
        sweep = false,
      } = state;

      const isWriteThrough = blocks.includes('v7') && prevBlockIds.includes('v42') && follow === 'p';
      const newBlocks = new Set(blocks.filter((id) => !prevBlockIds.includes(id)));
      const newArrows = new Set(arrows.filter((id) => !prevArrowIds.includes(id)));
      prevBlockIds = [...blocks];
      prevArrowIds = [...arrows];

      readerOrb.visible = false;
      padMeshes.forEach((p) => p.material.color.copy(basePadColor));

      if (!animate) {
        buildSceneContent({ blocks, names, arrows, lit, derefActive: Boolean(follow && lit !== null) });
        setSayCallout(say, lit);
        studio.setReadout(
          `<span>cells = <strong>${addresses[0]}..${addresses[CELLS - 1]}</strong></span>`,
          `<span>stored = <strong>${blocks.length}</strong>${say ? ` · <strong>${say}</strong>` : ''}</span>`
        );
        studio.requestRender();
        return;
      }

      if (sweep) {
        buildSceneContent({ blocks, names, arrows, lit: null, derefActive: false });
        setSayCallout('', null);
        readerOrb.visible = true;
        readerOrb.position.set(slotX(0), DECK_Y + 0.35, 0);
        anim = {
          dur: 1.4,
          t: 0,
          update: (p) => {
            if (myToken !== animToken) return;
            const pos = p * (CELLS - 1);
            const activeIdx = Math.min(CELLS - 1, Math.round(pos));
            readerOrb.position.set(slotX(pos), DECK_Y + 0.35 + Math.sin(p * Math.PI * 6) * 0.08, 0);
            padMeshes.forEach((pad, idx) => {
              pad.material.color.copy(idx === activeIdx ? litPadColor : basePadColor);
            });
            if (p >= 1) {
              readerOrb.visible = false;
              padMeshes.forEach((pad) => pad.material.color.copy(basePadColor));
            }
          },
        };
      } else if (follow && arrowDefs[follow]) {
        const curve = makeArrowCurve(follow, arrowDefs[follow]);
        let swapped = false;
        buildSceneContent({
          blocks,
          names,
          arrows,
          lit,
          derefActive: false,
          swapPreLabel: isWriteThrough ? '42' : null,
          dropProgress: 0,
          newBlocks,
          arrowProgress: 0,
          newArrows,
        });
        setSayCallout('', null);
        readerOrb.visible = true;
        readerOrb.position.copy(curve.getPoint(0));

        anim = {
          dur: 1.25,
          t: 0,
          update: (p) => {
            if (myToken !== animToken) return;
            const travelP = Math.min(1, p / 0.65);
            readerOrb.position.copy(curve.getPoint(travelP));
            if (p < 0.65 && (newBlocks.size || newArrows.size)) {
              buildSceneContent({
                blocks,
                names,
                arrows,
                lit,
                derefActive: false,
                swapPreLabel: isWriteThrough ? '42' : null,
                dropProgress: Math.min(1, p / 0.45),
                newBlocks,
                arrowProgress: Math.min(1, p / 0.45),
                newArrows,
              });
            }
            if (p >= 0.65 && !swapped) {
              swapped = true;
              buildSceneContent({ blocks, names, arrows, lit, derefActive: true });
              setSayCallout(say, lit);
            }
            if (p >= 1) {
              readerOrb.visible = false;
            }
          },
        };
      } else if (newBlocks.size > 0 || newArrows.size > 0) {
        buildSceneContent({
          blocks,
          names,
          arrows,
          lit,
          derefActive: false,
          dropProgress: 0,
          newBlocks,
          arrowProgress: 0,
          newArrows,
        });
        setSayCallout(say, lit);
        anim = {
          dur: 0.85,
          t: 0,
          update: (p) => {
            if (myToken !== animToken) return;
            const dropP = Math.min(1, p / 0.6);
            const arrowP = newBlocks.size > 0 ? Math.max(0, Math.min(1, (p - 0.35) / 0.65)) : p;
            buildSceneContent({
              blocks,
              names,
              arrows,
              lit,
              derefActive: false,
              dropProgress: dropP,
              newBlocks,
              arrowProgress: arrowP,
              newArrows,
            });
          },
        };
      } else {
        buildSceneContent({ blocks, names, arrows, lit, derefActive: false });
        setSayCallout(say, lit);
      }

      studio.setReadout(
        `<span>cells = <strong>${addresses[0]}..${addresses[CELLS - 1]}</strong></span>`,
        `<span>stored = <strong>${blocks.length}</strong>${say ? ` · <strong>${say}</strong>` : ''}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      animToken += 1;
      anim = null;
      clearDynamic();
      studio.dispose();
    },
  };
}

// 3. Recursion: Call Stack of frames fact(4)..fact(1) with unwinding, return values & overflow
export function createRecursion3DScene(container, config = {}) {
  const frames = config.frames || ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)', 'fact(0)', 'fact(−1)'];
  const limit = config.limit ?? 4;
  const redrawQueue = [];
  const stackGroup = new THREE.Group();
  let disposables = [];
  let curBadge;
  let sayBadge;
  let gotBadge;
  let prevCalls = 0;
  let anim = null;
  let animToken = 0;

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#0EA5E9', label: 'Waiting frame' },
        { color: '#F59E0B', label: 'Active frame' },
        { color: '#10B981', label: 'Base / Returning' },
        { color: '#F43F5E', label: 'Overflow' },
      ],
      minVisibleW: 12.2,
      minVisibleH: 10.6,
      cameraTarget: new THREE.Vector3(0, 2.25, 0),
      ariaLabel: 'Interactive 3D recursion call stack visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => {
        if (!anim) return false;
        anim.t = reduced ? anim.dur : Math.min(anim.dur, anim.t + dt);
        const p = anim.dur > 0 ? anim.t / anim.dur : 1;
        anim.update(p);
        if (p >= 1) {
          anim = null;
          return false;
        }
        return true;
      },
    },
    { width: 9.8, depth: 5.0 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(stackGroup);

  const STEP_Y = 0.78;
  const sleeveH = limit * STEP_Y + 0.25;
  const sleeveMat = track(new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.45 }));
  const sleeve = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, sleeveH, 2.2))),
    sleeveMat
  );
  sleeve.position.set(0, DECK_Y + sleeveH / 2, 0);
  scene.add(sleeve);

  curBadge = createPointerBadge3D(studio, redrawQueue, { label: 'active', color: 0xd97706, width: 1.05, mono: true, stemLen: 0.28 });
  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'return', color: 0x059669, width: 1.95, mono: true, stemLen: 0.28 });
  gotBadge = createPointerBadge3D(studio, redrawQueue, { label: '↩ 1', color: 0x10b981, width: 1.05, mono: true, stemLen: 0.25 });
  curBadge.visible = false;
  sayBadge.visible = false;
  gotBadge.visible = false;

  studio.compile();

  const clear = () => {
    while (stackGroup.children.length) stackGroup.remove(stackGroup.children[0]);
    disposables.forEach((d) => d.dispose());
    disposables = [];
  };

  const makeFrameMesh = (label, pal, y, opacity = 1) => {
    const geo = createChamferedRectGeometry(2.4, 0.66, 1.5, 0.12, 0.022);
    const mat = new THREE.MeshPhysicalMaterial({
      color: pal.body,
      map: studio._ceramic.albedo,
      roughnessMap: studio._ceramic.roughness,
      metalness: 0.14,
      roughness: 0.4,
      transparent: opacity < 1,
      opacity,
    });
    const lbl = createLabelTexture(label, '#FFFFFF', { maxAniso, mono: true });
    const dGeo = new THREE.PlaneGeometry(1.75, 0.54);
    const dMat = new THREE.MeshBasicMaterial({
      map: lbl.texture,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    disposables.push(geo, mat, lbl.texture, dGeo, dMat);

    const grp = new THREE.Group();
    grp.position.set(0, y, 0);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = opacity > 0.5;
    grp.add(m);
    const fD = new THREE.Mesh(dGeo, dMat);
    fD.position.set(0, 0, 0.78);
    grp.add(fD);
    stackGroup.add(grp);
    return { grp, mat, dMat };
  };

  return {
    show(state = {}, { animate = true } = {}) {
      animToken += 1;
      const myToken = animToken;
      anim = null;
      clear();

      const { calls = 1, active = 0, says = [], got = null, done = false, overflow = false } = state;
      const wasCalls = prevCalls;
      prevCalls = calls;

      sleeveMat.color.setHex(overflow ? 0xf43f5e : 0x6366f1);
      sleeveMat.opacity = overflow ? 0.85 : 0.45;

      const overflowMeshes = [];
      const frameObjs = [];

      for (let i = 0; i < calls; i++) {
        const isAct = i === active;
        const isBase = i === limit - 1 && !overflow;
        const isOver = overflow && i >= limit;
        const pal = isOver
          ? PALETTES.rose
          : done && isAct
            ? PALETTES.emerald
            : isBase
              ? PALETTES.emerald
              : isAct
                ? PALETTES.amber
                : PALETTES.base;

        const y = DECK_Y + 0.33 + i * STEP_Y;
        const obj = makeFrameMesh(frames[i] || `call(${i})`, pal, y);
        frameObjs.push(obj);
        if (isOver) overflowMeshes.push(obj.grp);
      }

      // Popping/unwinding ghost frame when returning a value (steps 4, 5, 6)
      let poppedObj = null;
      if (animate && got && wasCalls > calls) {
        const popIdx = wasCalls - 1;
        const popY = DECK_Y + 0.33 + popIdx * STEP_Y;
        poppedObj = makeFrameMesh(frames[popIdx] || `call(${popIdx})`, PALETTES.emerald, popY, 0.9);
      }

      if (calls > 0) {
        const actIdx = Math.min(active, calls - 1);
        const ay = DECK_Y + 0.66 + actIdx * STEP_Y;
        curBadge.visible = true;
        curBadge.position.set(-1.95, ay + 0.25, 0);

        const sayText = says[active];
        if (sayText) {
          sayBadge.setLabel(sayText);
          sayBadge.visible = true;
          sayBadge.position.set(2.25, ay + 0.25, 0);
        } else {
          sayBadge.visible = false;
        }

        if (got) {
          gotBadge.setLabel(`↩ ${got}`);
          gotBadge.visible = true;
          gotBadge.position.set(0, ay + (poppedObj ? 0.95 : 0.45), 0.95);
        } else {
          gotBadge.visible = false;
        }
      } else {
        curBadge.visible = false;
        sayBadge.visible = false;
        gotBadge.visible = false;
      }

      if (animate && (poppedObj || (overflow && overflowMeshes.length > 0) || (wasCalls > 0 && calls > wasCalls))) {
        const topFrame = calls > wasCalls ? frameObjs[calls - 1] : null;
        const topTargetY = topFrame ? topFrame.grp.position.y : 0;
        if (topFrame) topFrame.grp.position.y = topTargetY + 1.1;

        anim = {
          dur: overflow ? 0.85 : 0.7,
          t: 0,
          update: (p) => {
            if (myToken !== animToken) return;
            if (topFrame) {
              topFrame.grp.position.y = topTargetY + (1 - p) * 1.1;
            }
            if (poppedObj) {
              const popStartY = DECK_Y + 0.33 + (wasCalls - 1) * STEP_Y;
              poppedObj.grp.position.y = popStartY + p * 1.1;
              const op = Math.max(0, 1 - p);
              poppedObj.mat.opacity = op;
              poppedObj.dMat.opacity = op;
              if (p >= 1) poppedObj.grp.visible = false;

              const actY = DECK_Y + 0.66 + Math.min(active, calls - 1) * STEP_Y;
              gotBadge.position.set(0, actY + 0.45 + (1 - p) * 0.65, 0.95);
            }
            if (overflow && overflowMeshes.length > 0) {
              const shake = (1 - p) * Math.sin(p * Math.PI * 10) * 0.14;
              overflowMeshes.forEach((g) => {
                g.position.x = shake;
              });
              if (p >= 1) overflowMeshes.forEach((g) => (g.position.x = 0));
            }
          },
        };
      }

      studio.setReadout(
        `<span>stack depth = <strong>${calls}</strong>${overflow ? ' <strong style="color:#F43F5E;">(OVERFLOW)</strong>' : ''}</span>`,
        `<span>${done ? 'fact(4) = 24' : got ? `returned ${got}` : 'call stack'}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      animToken += 1;
      anim = null;
      clear();
      studio.dispose();
    },
  };
}
