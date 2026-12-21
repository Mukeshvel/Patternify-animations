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
  base: { body: new THREE.Color('#1D4ED8'), cap: new THREE.Color('#2563EB'), collar: new THREE.Color('#1E3A8A') },
  emerald: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  violet: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  amber: { body: new THREE.Color('#92400E'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  rose: { body: new THREE.Color('#991B1B'), cap: new THREE.Color('#B91C1C'), collar: new THREE.Color('#7F1D1D') },
  dim: { body: new THREE.Color('#0B1429'), cap: new THREE.Color('#101D36'), collar: new THREE.Color('#070E20') },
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

  createStudioPedestal(studio, { width: ped.width, depth: ped.depth, deckColor: ped.deckColor ?? 0x93c5fd, plinthColor: ped.plinthColor ?? 0x1e40af });
  return studio;
}

// 1. Big-O Notation: 4 growth lanes (O(1), O(log n), O(n), O(n^2)) with equal work units
export function createBigO3DScene(container) {
  const redrawQueue = [];
  const FOCUS_MAP = { constant: 'one', linear: 'lin', one: 'one', log: 'log', lin: 'lin', quad: 'quad' };
  const lanes = [
    { key: 'one', label: 'O(1)', pal: PALETTES.emerald, x: -5.55 },
    { key: 'log', label: 'O(log n)', pal: PALETTES.base, x: -1.9 },
    { key: 'lin', label: 'O(n)', pal: PALETTES.amber, x: 1.75 },
    { key: 'quad', label: 'O(n²)', pal: PALETTES.rose, x: 5.45 },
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
        { color: '#1C365B', label: 'O(1)' },
        { color: '#11234A', label: 'O(log n)' },
        { color: '#233E68', label: 'O(n)' },
        { color: '#26355F', label: 'O(n²)' },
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
    { width: 16.0, depth: 5.8 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(barGroup);

  const padGeo = track(createChamferedRectGeometry(3.15, 0.12, 3.25, 0.12, 0.02));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.08, roughness: 0.32 }));

  lanes.forEach((l) => {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(l.x, DECK_Y - 0.06, 0);
    pad.receiveShadow = true;
    scene.add(pad);
  });
  createStandingIndexMarkers(studio, redrawQueue, lanes.map((l) => l.label), {
    getPos: (i) => new THREE.Vector3(lanes[i].x, 0.02, 2.9 + 0.56),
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
  const UNIT_W = 0.34;
  const UNIT_H = 0.32;
  const UNIT_D = 0.34;
  const UNIT_STEP = 0.38;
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
      color: 0x1c365b,
      emissive: 0x152841,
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
        { color: '#11234A', label: 'Value cell' },
        { color: '#202A58', label: 'Pointer (address)' },
        { color: '#1C365B', label: 'Dereferenced' },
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
  const basePadColor = new THREE.Color(0xffffff);
  const litPadColor = new THREE.Color(0xe0e7ff);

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
      color: isPtr ? 0x202a58 : 0x091630,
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
    ctx.strokeStyle = '#1C365B';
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
        : { body: new THREE.Color('#11234A'), cap: new THREE.Color('#1B365F'), collar: new THREE.Color('#091630') };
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
      const lbl = createLabelTexture(labelStr, '#000000', { maxAniso });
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
      const colorHex = aName === 'q' ? 0x273863 : 0x1c294e;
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

// 3. Recursion: Lab 15 Stack-style 3D Call Stack (acrylic chute, 3 pedestals, arc-over-chute unwinding & Lab 15 palettes)
export function createRecursion3DScene(container, config = {}) {
  const frames = config.frames || ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)', 'fact(0)', 'fact(−1)'];
  const limit = config.limit ?? 4;
  const redrawQueue = [];
  const blockMap = new Map();

  const BLOCK_W = 2.05;
  const BLOCK_H = 0.68;
  const BLOCK_D = 1.5;
  const STACK_STEP_Y = 0.76;
  const INBOX_X = -3.6;
  const OUTBOX_X = 3.6;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  // Blend the light- and dark-mode SVG gradient stops in frame order.
  const frameColors = [
    ['#3c14ee', '#3c14ee', '#3c14ee', '#3c14ee', '#3c14ee', '#3c14ee'],
    ['#403AB3', '#403AB3', '#403AB3', '#403AB3', '#403AB3', '#403AB3'],
    ['#642BC1', '#642BC1', '#642BC1', '#642BC1', '#642BC1', '#642BC1'],
    ['#0F6F8A', '#0F6F8A', '#0F6F8A', '#0F6F8A', '#0F6F8A', '#0F6F8A'],
    ['#A8560A', '#A8560A', '#A8560A', '#A8560A', '#A8560A',  '#A8560A'],
    ['#B4183F', '#B4183F','#B4183F','#B4183F','#B4183F','#B4183F'],
  ];

  function paintFrame(geometry, palette, isCap = false) {
    const [topStart, topEnd, frontStart, frontEnd, sideStart, sideEnd] = palette.map((hex) => new THREE.Color(hex));
    const positions = geometry.getAttribute('position');
    const normals = geometry.getAttribute('normal');
    const colors = new Float32Array(positions.count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i) / BLOCK_W + 0.5;
      const z = 0.5 - positions.getZ(i) / BLOCK_D;
      const y = 1 - positions.getY(i) / BLOCK_H;
      if (isCap || normals.getY(i) > 0.5) {
        color.copy(topStart).lerp(topEnd, THREE.MathUtils.clamp((x + z) / 2, 0, 1));
      } else if (Math.abs(normals.getZ(i)) > 0.5) {
        color.copy(frontStart).lerp(frontEnd, THREE.MathUtils.clamp(0.15 * x + 0.85 * y, 0, 1));
      } else {
        color.copy(sideStart).lerp(sideEnd, THREE.MathUtils.clamp((z + y) / 2, 0, 1));
      }
      color.toArray(colors, i * 3);
    }

    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  }

  let topBadge;
  let popBadge;
  const sideBadges = [];
  let prevCalls = 0;

  const studio = createStudio3D(container, {
    legend: [
      ...frameColors.map(([color], index) => ({ color, label: `Frame ${index + 1}` })),
    ],
    minVisibleW: 13.8,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 2.05, 0),
    ariaLabel: 'Interactive 3D recursion call stack visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;

      for (const b of blockMap.values()) {
        b.group.visible = b.visible;
        if (!b.visible) continue;

        if (b.delay > 0 && !reduced) {
          b.delay = Math.max(0, b.delay - dt);
          anim = true;
        } else if (reduced || b.moveT >= 1) {
          b.group.position.copy(b.targetPos);
          b.moveT = 1;
          if (b.hideOnArrive) b.visible = false;
        } else {
          b.moveT = Math.min(1, b.moveT + dt / 0.58);
          const e = easeInOut(b.moveT);
          b.group.position.lerpVectors(b.startPos, b.targetPos, e);
          if (Math.abs(b.startPos.x - b.targetPos.x) > 0.25) {
            b.group.position.y += Math.sin(e * Math.PI) * 2.55;
          }
          if (b.moveT < 1) anim = true;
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

  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(13.5, 6)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  // Center Lab-15 pedestal + translucent acrylic chute (no side trays, matching 2D CALL STACK)
  createStudioPedestal(studio, { width: 3.3, depth: 2.8, x: 0, deckColor: 0xede9fe, plinthColor: 0x8b5cf6 });

  // Translucent purple acrylic stack chute (matching Lab 15 stacks-3d)
  const chuteW = 2.48;
  const chuteH = limit * STACK_STEP_Y + 0.35;
  const chuteD = 1.92;
  const wallT = 0.07;
  const acrylicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xddd6fe,
      metalness: 0.02,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  const edgeMat = track(new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.68 }));

  const addWall = (w, h, d, x, y, z) => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const m = new THREE.Mesh(geo, acrylicMat);
    m.position.set(x, y, z);
    m.renderOrder = 8;
    scene.add(m);
    const l = new THREE.LineSegments(track(new THREE.EdgesGeometry(geo)), edgeMat);
    l.position.set(x, y, z);
    l.renderOrder = 9;
    scene.add(l);
  };

  const cy = DECK_Y + chuteH / 2;
  addWall(chuteW, chuteH, wallT, 0, cy, -chuteD / 2);
  addWall(chuteW, chuteH, wallT, 0, cy, chuteD / 2);
  addWall(wallT, chuteH, chuteD, -chuteW / 2, cy, 0);
  addWall(wallT, chuteH, chuteD, chuteW / 2, cy, 0);

  frames.forEach((label, idx) => {
    const grp = new THREE.Group();
    grp.visible = false;
    scene.add(grp);

    const palette = frameColors[idx] ?? frameColors[2];
    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.14,
        roughness: 0.4,
        clearcoat: 0.24,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.22, roughness: 0.34 }));

    const body = new THREE.Mesh(track(paintFrame(createChamferedRectGeometry(BLOCK_W, BLOCK_H, BLOCK_D, 0.12, 0.025), palette)), bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(track(paintFrame(createChamferedRectGeometry(BLOCK_W - 0.14, 0.048, BLOCK_D - 0.14, 0.08, 0.012), palette, true)), capMat);
    cap.position.y = BLOCK_H - 0.01;
    grp.add(cap);

    const labelColor = '#000000';
    const fLbl = createLabelTexture(label, labelColor, { fontSize: 120, mono: true, maxAniso });
    track(fLbl.texture);
    redrawQueue.push(fLbl.redraw);
    const frontDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.55, 0.56)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    frontDecal.position.set(0, BLOCK_H * 0.5, BLOCK_D / 2 + 0.032);
    frontDecal.renderOrder = 5;
    grp.add(frontDecal);

    blockMap.set(idx, {
      idx,
      label,
      group: grp,
      startPos: new THREE.Vector3(0, DECK_Y, 0),
      targetPos: new THREE.Vector3(0, DECK_Y, 0),
      moveT: 1,
      delay: 0,
      visible: false,
    });
  });

  topBadge = createPointerBadge3D(studio, redrawQueue, { label: 'active', color: 0xbae6fd, textColor: '#000000', width: 1.15, mono: true, stemLen: 0.28 });
  popBadge = createPointerBadge3D(studio, redrawQueue, { label: '↩ 1', color: 0xbae6fd, textColor: '#000000', width: 1.15, mono: true, stemLen: 0.24 });
  topBadge.visible = false;
  popBadge.visible = false;

  frames.forEach((_, idx) => {
    const grp = new THREE.Group();
    grp.visible = false;
    scene.add(grp);

    const sb = createPointerBadge3D(studio, redrawQueue, {
      label: '',
      color: 0xbae6fd,
      textColor: '#000000',
      width: 2.05,
      height: 0.54,
      withStem: false,
      mono: true,
    });
    sb.position.set(2.55, 0, 0);
    grp.add(sb);

    // Horizontal pointer stem + arrowhead pointing directly into the right face of frame idx
    const stemMat = track(new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.35, roughness: 0.35 }));
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 12)), stemMat);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(1.36, 0.27, 0);
    grp.add(stem);

    const tip = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.2, 16)), stemMat);
    tip.rotation.z = Math.PI / 2;
    tip.position.set(1.12, 0.27, 0);
    grp.add(tip);

    grp.position.set(0, DECK_Y + idx * STACK_STEP_Y + 0.08, 0);
    sideBadges.push({ grp, sb });
  });

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { calls = 1, active = 0, says = [], got = null, done = false, overflow = false } = state;
      const wasCalls = prevCalls;
      prevCalls = calls;

      edgeMat.color.setHex(overflow ? 0xc084fc : 0xa78bfa);
      acrylicMat.color.setHex(overflow ? 0xe9d5ff : 0xddd6fe);

      const poppedIdx = got && wasCalls > calls ? wasCalls - 1 : -1;

      blockMap.forEach((b, i) => {
        if (i < calls) {
          const target = new THREE.Vector3(0, DECK_Y + i * STACK_STEP_Y, 0);
          const wasVis = b.visible;
          b.visible = true;
          b.hideOnArrive = false;
          if (intro || !animate) {
            b.group.position.copy(target);
            b.startPos.copy(target);
            b.targetPos.copy(target);
            b.moveT = 1;
            b.delay = 0;
          } else if (!wasVis) {
            b.startPos.set(0, DECK_Y + 4.4, 0);
            b.group.position.copy(b.startPos);
            b.targetPos.copy(target);
            b.moveT = 0;
            b.delay = Math.max(0, i - wasCalls) * 0.14;
          } else {
            b.startPos.copy(b.group.position);
            b.targetPos.copy(target);
            b.moveT = b.startPos.distanceTo(target) > 0.02 ? 0 : 1;
            b.delay = 0;
          }
        } else if (i === poppedIdx) {
          const target = new THREE.Vector3(0, DECK_Y + 4.5, 0);
          b.visible = true;
          if (intro || !animate) {
            b.visible = false;
            b.moveT = 1;
          } else {
            b.startPos.copy(b.group.position);
            b.targetPos.copy(target);
            b.moveT = 0;
            b.delay = 0;
            b.hideOnArrive = true;
          }
        } else {
          b.visible = false;
          b.moveT = 1;
        }
      });

      sideBadges.forEach(({ grp, sb }, i) => {
        const text = i < calls ? says[i] : null;
        if (text) {
          sb.setLabel(text);
          grp.position.set(0, DECK_Y + i * STACK_STEP_Y + 0.08, 0);
          grp.visible = true;
        } else {
          grp.visible = false;
        }
      });

      if (calls > 0) {
        const actIdx = Math.min(active, calls - 1);
        const ay = DECK_Y + actIdx * STACK_STEP_Y;
        topBadge.visible = true;
        topBadge.position.set(got ? -0.52 : 0, ay + BLOCK_H + 0.26, 0.15);
      } else {
        topBadge.visible = false;
      }

      if (got && calls > 0) {
        const actIdx = Math.min(active, calls - 1);
        const ay = DECK_Y + actIdx * STACK_STEP_Y;
        popBadge.setLabel(`↩ ${got}`);
        popBadge.visible = true;
        popBadge.position.set(0.55, ay + BLOCK_H + 0.26, 0.15);
      } else {
        popBadge.visible = false;
      }

      studio.setReadout(
        `<span>stack depth = <strong>${calls}</strong>${overflow ? ' <strong style="color:inherit;">(OVERFLOW)</strong>' : ''}</span>`,
        `<span>${done ? 'fact(4) = 24' : got ? `returned ${got}` : 'call stack'}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}
