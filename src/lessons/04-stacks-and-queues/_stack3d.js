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
  base: { body: new THREE.Color('#0369A1'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0C4A6E') },
  top: { body: new THREE.Color('#701A75'), cap: new THREE.Color('#86198F'), collar: new THREE.Color('#4A044E') },
  peek: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  out: { body: new THREE.Color('#991B1B'), cap: new THREE.Color('#B91C1C'), collar: new THREE.Color('#7F1D1D') },
  inbox: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  lit: { body: new THREE.Color('#92400E'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  dim: { body: new THREE.Color('#1E293B'), cap: new THREE.Color('#334155'), collar: new THREE.Color('#0F172A') },
  found: { body: new THREE.Color('#064E3B'), cap: new THREE.Color('#065F46'), collar: new THREE.Color('#022C22') },
};

const DECK_Y = 0.58;
const BAY_H = 0.055;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function addFeedArrow(studio, p0, p1, colorHex = 0x475569, { doubleEnded = false, curvedArc = 0 } = {}) {
  const { scene, track } = studio;
  const g = new THREE.Group();
  const mat = track(new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.45, roughness: 0.35 }));
  const dir = p1.clone().sub(p0);
  const len = dir.length();
  if (len < 0.05) return g;

  if (curvedArc > 0.05) {
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    mid.y += curvedArc;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    g.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, 0.04, 10, false)), mat));
    const tan = curve.getTangent(1).normalize();
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.24, 14)), mat);
    cone.position.copy(p1);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    g.add(cone);
  } else {
    const unit = dir.clone().normalize();
    const trim = doubleEnded ? 0.42 : 0.22;
    const shaftLen = Math.max(0.05, len - trim);
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, shaftLen, 10)), mat);
    shaft.position.copy(p0).addScaledVector(unit, len / 2 + (doubleEnded ? 0 : -0.1));
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    g.add(shaft);

    const cone1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.24, 14)), mat);
    cone1.position.copy(p1).addScaledVector(unit, -0.11);
    cone1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    g.add(cone1);

    if (doubleEnded) {
      const cone0 = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.24, 14)), mat);
      cone0.position.copy(p0).addScaledVector(unit, 0.11);
      cone0.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit.clone().negate());
      g.add(cone0);
    }
  }
  scene.add(g);
  return g;
}

function addTrayPad(studio, redrawQueue, x, z, label, { w = 2.25, d = 2.1, outsideZ = 3.22, rimColor = 0x059669 } = {}) {
  const { scene, track } = studio;
  const rim = new THREE.Mesh(
    track(createChamferedRectGeometry(w + 0.12, 0.08, d + 0.12, 0.14, 0.015)),
    track(new THREE.MeshStandardMaterial({ color: rimColor, metalness: 0.2, roughness: 0.4 }))
  );
  rim.position.set(x, DECK_Y - 0.04, z);
  rim.receiveShadow = true;
  scene.add(rim);

  const pad = new THREE.Mesh(
    track(createChamferedRectGeometry(w, 0.14, d, 0.12, 0.02)),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.05, roughness: 0.28 }))
  );
  pad.position.set(x, DECK_Y - 0.02, z);
  pad.receiveShadow = true;
  scene.add(pad);

  if (label) {
    createStandingIndexMarkers(studio, redrawQueue, [label], {
      getPos: () => new THREE.Vector3(x, 0.02, outsideZ),
      plaqueW: label.length > 8 ? 1.65 : 1.05,
      plaqueH: 0.44,
    });
  }
}

function makeBlock(studio, redrawQueue, label, { w = 1.55, h = 0.68, d = 1.38, maxAniso = 4 } = {}) {
  const { track, _ceramic } = studio;
  const grp = new THREE.Group();
  const pal = PALETTES.base;

  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: pal.body.clone(),
      map: _ceramic.albedo,
      roughnessMap: _ceramic.roughness,
      metalness: 0.14,
      roughness: 0.4,
      clearcoat: 0.22,
      transparent: true,
      opacity: 1,
    })
  );
  const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.34, transparent: true, opacity: 1 }));
  const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.48, roughness: 0.36, transparent: true, opacity: 1 }));

  grp.add(new THREE.Mesh(track(createChamferedRectGeometry(w + 0.08, BAY_H, d + 0.08, 0.1, 0.01)), collarMat));
  const body = new THREE.Mesh(track(createChamferedRectGeometry(w, h, d, 0.12, 0.024)), bodyMat);
  body.position.y = BAY_H;
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  const cap = new THREE.Mesh(track(createChamferedRectGeometry(w - 0.14, 0.044, d - 0.14, 0.08, 0.012)), capMat);
  cap.position.y = BAY_H + h - 0.008;
  grp.add(cap);

  const str = String(label);
  const fLbl = createLabelTexture(str, '#000000', { maxAniso });
  const tLbl = createLabelTexture(str, '#000000', { borderTick: true, maxAniso });
  track(fLbl.texture);
  track(tLbl.texture);
  redrawQueue.push(fLbl.redraw, tLbl.redraw);

  const decalW = Math.min(w * 0.74, 0.95);
  const decalH = Math.min(h * 0.74, 0.56);
  const fDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, decalH)),
    track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  );
  fDecal.position.set(0, BAY_H + h * 0.54, d / 2 + 0.032);
  grp.add(fDecal);

  const tDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, Math.min(d * 0.72, 0.85))),
    track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  );
  tDecal.rotation.x = -Math.PI / 2;
  tDecal.position.set(0, BAY_H + h + 0.048, 0);
  grp.add(tDecal);

  return {
    grp,
    bodyMat,
    capMat,
    collarMat,
    fDecalMat: fDecal.material,
    tDecalMat: tDecal.material,
    targetPos: new THREE.Vector3(),
    startPos: new THREE.Vector3(),
    moveT: 1,
    delay: 0,
    arcH: 0,
    visible: false,
    faded: false,
    role: 'base',
  };
}

function animateBlockMap(blockMap, dt, reduced) {
  let anim = false;
  const lambda = reduced ? 100 : 8.5;
  const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

  for (const b of blockMap.values()) {
    b.grp.visible = b.visible;
    if (!b.visible) continue;

    if (b.delay > 0 && !reduced) {
      b.delay = Math.max(0, b.delay - dt);
      anim = true;
    } else if (reduced || b.moveT >= 1) {
      if (b.grp.position.distanceTo(b.targetPos) > 0.004 && !reduced) {
        b.grp.position.lerp(b.targetPos, alpha);
        anim = true;
      } else {
        b.grp.position.copy(b.targetPos);
        b.moveT = 1;
      }
    } else {
      b.moveT = Math.min(1, b.moveT + dt * 1.15);
      const e = easeInOut(b.moveT);
      b.grp.position.lerpVectors(b.startPos, b.targetPos, e);
      b.grp.position.y += Math.sin(e * Math.PI) * b.arcH;
      anim = true;
    }

    const targetOp = b.faded ? 0.45 : 1;
    if (Math.abs(b.bodyMat.opacity - targetOp) > 0.01) {
      const nextOp = reduced ? targetOp : THREE.MathUtils.lerp(b.bodyMat.opacity, targetOp, alpha);
      b.bodyMat.opacity = nextOp;
      b.capMat.opacity = nextOp;
      b.collarMat.opacity = nextOp;
      b.fDecalMat.opacity = nextOp;
      b.tDecalMat.opacity = nextOp;
      anim = true;
    }

    const pal = PALETTES[b.role] || PALETTES.base;
    const diff =
      Math.abs(b.bodyMat.color.r - pal.body.r) +
      Math.abs(b.bodyMat.color.g - pal.body.g) +
      Math.abs(b.bodyMat.color.b - pal.body.b);
    if (diff > 0.004) {
      nLerp(b, pal, alpha);
      anim = true;
    } else {
      b.bodyMat.color.copy(pal.body);
      b.capMat.color.copy(pal.cap);
      b.collarMat.color.copy(pal.collar);
    }
  }
  return anim;
}

function nLerp(b, pal, alpha) {
  b.bodyMat.color.lerp(pal.body, alpha);
  b.capMat.color.lerp(pal.cap, alpha);
  b.collarMat.color.lerp(pal.collar, alpha);
}

function initStudioWithPedestal(container, opts, pedOpts = { width: 13.0, depth: 5.2 }) {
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
    track(new THREE.PlaneGeometry(pedOpts.width + 2, pedOpts.depth + 2)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, {
    width: pedOpts.width,
    depth: pedOpts.depth,
    deckColor: pedOpts.deckColor ?? 0x6ee7b7,
    plinthColor: pedOpts.plinthColor ?? 0x059669,
  });
  return studio;
}

function scheduleBlockMove(b, targetPos, { animate, intro, delay = 0, arcH = 0.4, dropEnter = false }) {
  const wasVis = b.visible;
  b.visible = true;
  if (intro || !animate) {
    b.targetPos.copy(targetPos);
    b.startPos.copy(targetPos);
    b.grp.position.copy(targetPos);
    b.moveT = 1;
    b.delay = 0;
    const pal = PALETTES[b.role] || PALETTES.base;
    b.bodyMat.color.copy(pal.body);
    b.capMat.color.copy(pal.cap);
    b.collarMat.color.copy(pal.collar);
  } else if (!wasVis && dropEnter) {
    b.startPos.set(targetPos.x, targetPos.y + 1.85, targetPos.z);
    b.targetPos.copy(targetPos);
    b.grp.position.copy(b.startPos);
    b.moveT = 0;
    b.delay = delay;
    b.arcH = 0;
  } else if (!wasVis || b.targetPos.distanceTo(targetPos) > 0.05) {
    b.startPos.copy(wasVis ? b.grp.position : targetPos.clone().add(new THREE.Vector3(0, 1.4, 0)));
    b.targetPos.copy(targetPos);
    b.moveT = 0;
    b.delay = delay;
    b.arcH = arcH;
  }
}

// 1. Stack, Balanced Brackets & Monotonic Stack
export function createStack3DScene(container, labelsById, { monotonic = false } = {}) {
  const ids = Object.keys(labelsById);
  const blockMap = new Map();
  const redrawQueue = [];
  let pushBadge;
  let popBadge;
  let topBadge;

  const studio = initStudioWithPedestal(
    container,
    {
      legend: [
        { color: '#10B981', label: 'Push (+)' },
        { color: '#D946EF', label: 'Top of stack' },
        { color: '#0EA5E9', label: 'Stacked' },
        { color: '#F43F5E', label: 'Pop (−)' },
      ],
      minVisibleW: 14.2,
      minVisibleH: 8.6,
      cameraTarget: new THREE.Vector3(0, 1.85, 0),
      ariaLabel: 'Interactive 3D LIFO stack visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlockMap(blockMap, dt, reduced),
    },
    { width: 13.0, depth: 5.2, deckColor: 0x6ee7b7, plinthColor: 0x059669 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;

  addTrayPad(studio, redrawQueue, -3.75, 0, 'INPUT', { outsideZ: 3.55 });
  addTrayPad(studio, redrawQueue, 0, 0, monotonic ? 'WAITING STACK' : 'STACK', { outsideZ: 3.55 });
  addTrayPad(studio, redrawQueue, 3.75, 0, monotonic ? 'ANSWERED' : 'OUTPUT', { outsideZ: 3.55 });

  addFeedArrow(studio, new THREE.Vector3(-2.55, DECK_Y + 0.25, 0), new THREE.Vector3(-1.18, DECK_Y + 0.25, 0), 0x059669);
  addFeedArrow(studio, new THREE.Vector3(1.18, DECK_Y + 0.25, 0), new THREE.Vector3(2.55, DECK_Y + 0.25, 0), 0xe11d48);

  const sleeveH = 3.5;
  const sleeve = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.15, sleeveH, 1.95)),
    track(new THREE.MeshPhysicalMaterial({ color: 0xe0e7ff, transparent: true, opacity: 0.14, roughness: 0.15, depthWrite: false }))
  );
  sleeve.position.set(0, DECK_Y + sleeveH / 2, 0);
  scene.add(sleeve);

  const wire = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.15, sleeveH, 1.95))),
    track(new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.35 }))
  );
  wire.position.copy(sleeve.position);
  scene.add(wire);

  ids.forEach((id) => {
    const raw = Number(labelsById[id]);
    const w = monotonic && Number.isFinite(raw) ? 0.86 + (raw / 8) * 1.15 : 1.58;
    const d = monotonic && Number.isFinite(raw) ? 0.86 + (raw / 8) * 1.05 : 1.38;
    const b = makeBlock(studio, redrawQueue, labelsById[id], { w, h: 0.66, d, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(id, b);
  });

  pushBadge = createPointerBadge3D(studio, redrawQueue, { label: 'push', color: 0x059669, width: 1.05, mono: true, stemLen: 0.25 });
  topBadge = createPointerBadge3D(studio, redrawQueue, { label: 'top', color: 0xa21caf, width: 0.92, mono: true, withStem: false });
  const topSideArrow = addFeedArrow(studio, new THREE.Vector3(-1.68, 0, 0), new THREE.Vector3(-0.84, 0, 0), 0xa21caf);
  popBadge = createPointerBadge3D(studio, redrawQueue, { label: 'pop', color: 0xe11d48, width: 0.95, mono: true, stemLen: 0.25 });
  const stackSayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'note', color: 0x059669, width: 1.85, withStem: false });
  pushBadge.visible = false;
  topBadge.visible = false;
  topSideArrow.visible = false;
  popBadge.visible = false;
  stackSayBadge.visible = false;

  const opsCard = document.createElement('div');
  opsCard.setAttribute('data-stack3d-ops', '');
  opsCard.style.cssText =
    'position:absolute;bottom:12px;right:12px;z-index:12;min-width:128px;border-radius:10px;border:1px solid rgba(15,23,42,0.12);background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);box-shadow:0 8px 20px -8px rgba(15,23,42,0.2);overflow:hidden;font-family:var(--font-sans,system-ui,sans-serif);pointer-events:none;';
  const stageEl = container.querySelector('.stage3d');
  if (stageEl) stageEl.appendChild(opsCard);

  studio.compile();

  const STEP_Y = 0.74;
  let prevStack = [];
  let monoTimers = [];
  const clearMonoTimers = () => {
    monoTimers.forEach((id) => window.clearTimeout(id));
    monoTimers = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      clearMonoTimers();
      const { stack = [], inbox = null, out = [], peek = false, op = null, say = null, answer = null, cascade = null } = state;
      const outArr = Array.isArray(out) ? out : out ? [out] : [];

      const renderSnapshot = (curStack, curInbox, curOutArr, { skipClear = false } = {}) => {
        if (!skipClear) clearMonoTimers();
        const targets = new Map();
        curStack.forEach((id, i) => {
          targets.set(id, {
            pos: new THREE.Vector3(0, DECK_Y + i * STEP_Y, 0),
            role: i === curStack.length - 1 ? (peek ? 'peek' : 'top') : 'base',
            idx: i,
          });
        });
        if (curInbox) targets.set(curInbox, { pos: new THREE.Vector3(-3.75, DECK_Y, 0), role: 'inbox', idx: 0 });
        curOutArr.forEach((id, i) => {
          targets.set(id, { pos: new THREE.Vector3(3.75, DECK_Y + i * STEP_Y, 0), role: 'out', idx: i });
        });

        blockMap.forEach((b, id) => {
          const t = targets.get(id);
          if (!t) {
            b.visible = false;
            return;
          }
          b.role = t.role;
          const movingAcross = b.visible && Math.abs(b.grp.position.x - t.pos.x) > 0.5;
          scheduleBlockMove(b, t.pos, {
            animate,
            intro,
            delay: !b.visible ? t.idx * 0.14 : 0,
            arcH: movingAcross ? 2.15 : 0.22,
            dropEnter: true,
          });
        });

        pushBadge.visible = Boolean(curInbox);
        if (curInbox) pushBadge.position.set(-3.75, DECK_Y + 1.48, 0);

        topBadge.visible = curStack.length > 0;
        topSideArrow.visible = curStack.length > 0;
        if (curStack.length > 0) {
          const topCenterY = DECK_Y + (curStack.length - 1) * STEP_Y + 0.38;
          topBadge.position.set(-2.18, topCenterY, 0);
          topSideArrow.position.y = topCenterY;
        }

        popBadge.visible = curOutArr.length > 0;
        if (curOutArr.length > 0) popBadge.position.set(3.75, DECK_Y + (curOutArr.length - 1) * STEP_Y + 1.48, 0);
        studio.requestRender();
      };

      const poppedFromTop = monotonic && animate && !intro
        ? [...prevStack].reverse().filter((id) => !stack.includes(id))
        : [];

      if (poppedFromTop.length > 1) {
        const curStack = [...prevStack];
        const prevTopId = stack.find((id) => !prevStack.includes(id)) || null;
        poppedFromTop.forEach((popId, stepIdx) => {
          const tId = window.setTimeout(() => {
            const idx = curStack.indexOf(popId);
            if (idx >= 0) curStack.splice(idx, 1);
            renderSnapshot(curStack, prevTopId, [popId], { skipClear: true });
          }, stepIdx * 760);
          monoTimers.push(tId);
        });
        const finalT = window.setTimeout(() => {
          renderSnapshot(stack, inbox, outArr, { skipClear: true });
        }, poppedFromTop.length * 760);
        monoTimers.push(finalT);
      } else {
        renderSnapshot(stack, inbox, outArr);
      }
      prevStack = [...stack];

      const sayStr = typeof say === 'string' ? say : say?.text || '';
      if (sayStr) {
        stackSayBadge.setLabel(sayStr);
        stackSayBadge.visible = true;
        stackSayBadge.position.set(0, DECK_Y + (stack.length ? (stack.length - 1) * STEP_Y + 2.25 : 1.75), 0);
      } else {
        stackSayBadge.visible = false;
      }

      const topVal = stack.length ? labelsById[stack[stack.length - 1]] : '–';
      const opsList = [
        { id: 'push', label: 'Push (x)', val: inbox ? labelsById[inbox] : '' },
        { id: 'pop', label: 'Pop ()', val: outArr.length ? labelsById[outArr[outArr.length - 1]] : '' },
        { id: 'top', label: 'Top ()', val: stack.length ? topVal : '–' },
        { id: 'size', label: 'Size ()', val: String(stack.length) },
        { id: 'empty', label: 'Empty ()', val: String(stack.length === 0) },
      ];
      opsCard.innerHTML = `
        <div style="padding:5px 9px;background:#059669;color:#fff;font-size:9.5px;font-weight:800;letter-spacing:0.06em;">OPERATIONS</div>
        <div style="padding:4px 6px;display:flex;flex-direction:column;gap:2px;">
          ${opsList
            .map((o) => {
              const isAct = op === o.id || (peek && o.id === 'top');
              return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 6px;border-radius:5px;font-size:10.5px;font-weight:${isAct ? '800' : '600'};background:${isAct ? 'rgba(5,150,105,0.14)' : 'transparent'};color:${isAct ? '#065F46' : '#334155'};">
                <span>${o.label}</span>
                ${o.val ? `<span style="font-family:var(--font-mono,monospace);font-size:10px;opacity:0.85;">${o.val}</span>` : ''}
              </div>`;
            })
            .join('')}
        </div>`;
      const ansText = Array.isArray(answer) ? ` · ans=[${answer.map((v) => v ?? '–').join(',')}]` : '';
      const metaExtra = sayStr ? sayStr : cascade ? 'real-world LIFO' : op ? `op: ${op}` : 'LIFO stack';
      studio.setReadout(
        `<span>top = <strong style="color:#A21CAF;">${topVal}</strong>${ansText}</span>`,
        `<span>size = <strong>${stack.length}</strong></span><span style="color:#CBD5E1;">·</span><span>${metaExtra}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      clearMonoTimers();
      opsCard.remove();
      studio.dispose();
    },
  };
}

// 2. Queues (FIFO: INPUT on left -> QUEUE [rear..front] -> OUTPUT on right) & Deques (BACK on left <-> DEQUE <-> FRONT on right)
export function createQueue3DScene(container, labelsById, { deque = false } = {}) {
  const ids = Object.keys(labelsById);
  const blockMap = new Map();
  const redrawQueue = [];
  let frontBadge;
  let backBadge;
  let inBadge;
  let outBadge;

  const studio = initStudioWithPedestal(
    container,
    {
      legend: deque
        ? [
            { color: '#10B981', label: 'Back' },
            { color: '#0EA5E9', label: 'In deque' },
            { color: '#D946EF', label: 'Front' },
            { color: '#F43F5E', label: 'Popped' },
          ]
        : [
            { color: '#10B981', label: 'Input / Enqueue' },
            { color: '#0EA5E9', label: 'Waiting' },
            { color: '#D946EF', label: 'Front (next)' },
            { color: '#F43F5E', label: 'Dequeued' },
          ],
      minVisibleW: 16.2,
      minVisibleH: 8.8,
      cameraTarget: new THREE.Vector3(0, 1.2, 0),
      ariaLabel: deque ? 'Interactive 3D deque visualization' : 'Interactive 3D FIFO queue visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlockMap(blockMap, dt, reduced),
    },
    { width: 15.2, depth: 5.4, deckColor: 0x93c5fd, plinthColor: 0x2563eb }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso } = studio;

  const LEFT_TRAY_X = -5.65;
  const RIGHT_TRAY_X = 5.65;
  addTrayPad(studio, redrawQueue, LEFT_TRAY_X, 0, deque ? 'BACK' : 'INPUT', { w: 2.0, d: 2.0, outsideZ: 3.65, rimColor: 0x2563eb });
  addTrayPad(studio, redrawQueue, 0, 0, deque ? 'DEQUE' : 'QUEUE SYSTEM', { w: 7.4, d: 2.35, outsideZ: 3.65, rimColor: 0x2563eb });
  addTrayPad(studio, redrawQueue, RIGHT_TRAY_X, 0, deque ? 'FRONT' : 'OUTPUT', { w: 2.0, d: 2.0, outsideZ: 3.65, rimColor: 0x2563eb });

  addFeedArrow(studio, new THREE.Vector3(-4.5, DECK_Y + 0.25, 0), new THREE.Vector3(-3.8, DECK_Y + 0.25, 0), 0x10b981, {
    doubleEnded: deque,
  });
  addFeedArrow(studio, new THREE.Vector3(3.8, DECK_Y + 0.25, 0), new THREE.Vector3(4.5, DECK_Y + 0.25, 0), 0xf43f5e, {
    doubleEnded: deque,
  });

  ids.forEach((id) => {
    const b = makeBlock(studio, redrawQueue, labelsById[id], { w: 1.38, h: 0.72, d: 1.32, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(id, b);
  });

  frontBadge = createPointerBadge3D(studio, redrawQueue, { label: 'front', color: 0xa21caf, width: 1.02, mono: true, stemLen: 0.28 });
  backBadge = createPointerBadge3D(studio, redrawQueue, { label: deque ? 'back' : 'rear', color: 0x059669, width: 0.98, mono: true, stemLen: 0.28 });
  inBadge = createPointerBadge3D(studio, redrawQueue, { label: 'in', color: 0x059669, width: 0.85, mono: true, stemLen: 0.24 });
  outBadge = createPointerBadge3D(studio, redrawQueue, { label: 'out', color: 0xe11d48, width: 0.9, mono: true, stemLen: 0.24 });
  frontBadge.visible = false;
  backBadge.visible = false;
  inBadge.visible = false;
  outBadge.visible = false;
  const qSayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'note', color: 0x059669, width: 1.85, withStem: false });
  qSayBadge.visible = false;

  studio.compile();

  const SLOT_STEP = 1.68;

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { line = [], start = 0, inbox = null, out = null, front = null, back = null, peek = false, say = null, cascade = null } = state;
      const targets = new Map();

      if (deque) {
        // Fixed 4-5 slot track matching 2D deques: index 0 is BACK (left), higher indices move toward FRONT (right)
        line.forEach((id, i) => {
          const slot = start + i;
          const x = (slot - 2) * SLOT_STEP;
          let role = 'base';
          if (i === 0) role = 'inbox';
          if (i === line.length - 1) role = 'top';
          targets.set(id, { pos: new THREE.Vector3(x, DECK_Y, 0), role, order: i });
        });
        if (back) targets.set(back, { pos: new THREE.Vector3(LEFT_TRAY_X, DECK_Y, 0), role: 'out', order: 0 });
        if (front) targets.set(front, { pos: new THREE.Vector3(RIGHT_TRAY_X, DECK_Y, 0), role: 'out', order: 0 });
      } else {
        // FIFO Queue matching 2D: line[0] is FRONT (rightmost), rear grows leftward toward INPUT!
        line.forEach((id, i) => {
          const x = 2.6 - i * SLOT_STEP;
          const role = i === 0 ? (peek ? 'peek' : 'top') : 'base';
          targets.set(id, { pos: new THREE.Vector3(x, DECK_Y, 0), role, order: i });
        });
        if (inbox) targets.set(inbox, { pos: new THREE.Vector3(LEFT_TRAY_X, DECK_Y, 0), role: 'inbox', order: 0 });
        if (out) targets.set(out, { pos: new THREE.Vector3(RIGHT_TRAY_X, DECK_Y, 0), role: 'out', order: 0 });
      }

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        b.role = t.role;
        const movingAcross = b.visible && Math.abs(b.grp.position.x - t.pos.x) > 2.1;
        const slidingInLane = b.visible && Math.abs(b.grp.position.x - t.pos.x) > 0.2 && !movingAcross;
        scheduleBlockMove(b, t.pos, {
          animate,
          intro,
          delay: !b.visible ? t.order * 0.14 : slidingInLane ? 0.28 + t.order * 0.1 : 0,
          arcH: movingAcross ? 1.55 : 0.12,
          dropEnter: true,
        });
      });

      if (line.length > 0) {
        const frontId = deque ? line[line.length - 1] : line[0];
        const backId = deque ? line[0] : line[line.length - 1];
        const fp = targets.get(frontId).pos;
        const bp = targets.get(backId).pos;
        frontBadge.visible = true;
        frontBadge.position.set(fp.x, fp.y + 1.55, 0);
        backBadge.visible = line.length > 1;
        backBadge.position.set(bp.x, bp.y + 1.55, 0);
      } else {
        frontBadge.visible = false;
        backBadge.visible = false;
      }

      inBadge.visible = Boolean(inbox);
      if (inbox) inBadge.position.set(LEFT_TRAY_X, DECK_Y + 1.48, 0);

      const qSayStr = typeof say === 'string' ? say : say?.text || '';
      if (qSayStr) {
        qSayBadge.setLabel(qSayStr);
        qSayBadge.visible = true;
        qSayBadge.position.set(0, DECK_Y + 2.35, 0);
      } else {
        qSayBadge.visible = false;
      }

      if (qSayStr || cascade) {
        const frontId = deque ? line[line.length - 1] : line[0];
        const fVal = frontId ? labelsById[frontId] : '–';
        studio.setReadout(
          `<span>${deque ? 'deque' : 'front'} = <strong style="color:#A21CAF;">${fVal}</strong></span>`,
          `<span>${qSayStr || 'FIFO queue'}</span>`
        );
      }

      const outX = back ? LEFT_TRAY_X : out || front ? RIGHT_TRAY_X : null;
      outBadge.visible = outX !== null;
      if (outX !== null) outBadge.position.set(outX, DECK_Y + 1.48, 0);

      studio.setReadout(
        `<span>size = <strong>${line.length}</strong></span>`,
        `<span>${deque ? 'double-ended queue' : 'FIFO queue'}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}

// 3. Array Cells (Circular Buffer & Monotonic Queue)
export function createArrayCells3DScene(container, { values, cells = 6, markers = [], isWindow = false } = {}) {
  const ids = Object.keys(values);
  const blockMap = new Map();
  const redrawQueue = [];
  const PITCH = 2.08;
  const slotX = (i) => (i - (cells - 1) / 2) * PITCH;

  let headBadge;
  let tailBadge;
  let winFrame;
  let sayBadge;

  const studio = initStudioWithPedestal(
    container,
    {
      legend: isWindow
        ? [
            { color: '#0EA5E9', label: 'Candidate' },
            { color: '#10B981', label: 'Window max' },
            { color: '#F59E0B', label: 'Active' },
            { color: '#64748B', label: 'Dropped' },
          ]
        : [
            { color: '#6D28D9', label: 'head' },
            { color: '#0F766E', label: 'tail' },
            { color: '#0EA5E9', label: 'Buffered' },
          ],
      minVisibleW: 15.2,
      minVisibleH: 8.6,
      cameraTarget: new THREE.Vector3(0, 1.1, 0),
      ariaLabel: isWindow ? 'Interactive 3D monotonic queue visualization' : 'Interactive 3D circular buffer visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlockMap(blockMap, dt, reduced),
    },
    { width: 14.2, depth: 5.2, deckColor: 0xe0e7ff }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;

  const cellGeo = track(createChamferedRectGeometry(1.62, 0.12, 1.62, 0.1, 0.02));
  const cellMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.35, roughness: 0.45 }));

  for (let i = 0; i < cells; i++) {
    const x = slotX(i);
    const pad = new THREE.Mesh(cellGeo, cellMat);
    pad.position.set(x, DECK_Y - 0.06, 0);
    pad.receiveShadow = true;
    scene.add(pad);
  }
  createStandingIndexMarkers(
    studio,
    redrawQueue,
    Array.from({ length: cells }, (_, i) => i),
    { getPos: (i) => new THREE.Vector3(slotX(i), 0.02, 2.6 + 0.56) }
  );

  if (isWindow) {
    winFrame = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(new THREE.BoxGeometry(PITCH * 3 - 0.18, 1.25, 1.95))),
      track(new THREE.LineBasicMaterial({ color: 0x6d28d9 }))
    );
    winFrame.visible = false;
    scene.add(winFrame);
  }

  ids.forEach((id) => {
    const b = makeBlock(studio, redrawQueue, values[id], { w: 1.44, h: 0.78, d: 1.38, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(id, b);
  });

  if (markers.includes('head')) {
    headBadge = createPointerBadge3D(studio, redrawQueue, { label: 'head', color: 0x6d28d9, width: 1.0, mono: true, stemLen: 0.25 });
    headBadge.visible = false;
  }
  if (markers.includes('tail')) {
    tailBadge = createPointerBadge3D(studio, redrawQueue, { label: 'tail', color: 0x0f766e, width: 0.95, mono: true, stemLen: 0.62 });
    tailBadge.visible = false;
  }
  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'max', color: 0x059669, width: 0.95, mono: true, stemLen: 0.28 });
  sayBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { row = [], marks = {}, bands = [], lit = [], dim = [], found = [], say = null } = state;
      const litSet = new Set(lit);
      const dimSet = new Set(dim);
      const foundSet = new Set(found);

      const targets = new Map();
      let enterOrder = 0;
      row.forEach((id, i) => {
        if (!id) return;
        let role = 'base';
        if (foundSet.has(id)) role = 'found';
        else if (dimSet.has(id)) role = 'dim';
        else if (litSet.has(id)) role = 'lit';
        targets.set(id, { pos: new THREE.Vector3(slotX(i), DECK_Y, 0), role, faded: dimSet.has(id), order: enterOrder++ });
      });

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        b.role = t.role;
        b.faded = t.faded;
        scheduleBlockMove(b, t.pos, {
          animate,
          intro,
          delay: !b.visible ? t.order * 0.14 : 0,
          arcH: 0.25,
          dropEnter: true,
        });
      });

      if (headBadge && marks.head !== undefined) {
        headBadge.visible = true;
        headBadge.position.set(slotX(marks.head), DECK_Y + 1.55, -0.25);
      } else if (headBadge) {
        headBadge.visible = false;
      }

      if (tailBadge && marks.tail !== undefined) {
        tailBadge.visible = true;
        tailBadge.position.set(slotX(marks.tail), DECK_Y + 2.25, 0.25);
      } else if (tailBadge) {
        tailBadge.visible = false;
      }

      if (winFrame && bands.length > 0) {
        const [l, r] = bands[0];
        const cx = (slotX(l) + slotX(r)) / 2;
        const span = Math.max(1, r - l + 1);
        winFrame.visible = true;
        winFrame.scale.x = span / 3;
        winFrame.position.set(cx, DECK_Y + 0.56, 0);
      } else if (winFrame) {
        winFrame.visible = false;
      }

      if (say && say.over !== undefined) {
        if (say.text) sayBadge.setLabel(say.text);
        sayBadge.visible = true;
        sayBadge.position.set(slotX(say.over), DECK_Y + 1.65, 0);
      } else {
        sayBadge.visible = false;
      }

      const count = row.filter(Boolean).length;
      studio.setReadout(
        isWindow
          ? `<span>window = <strong>${bands.length ? `[${bands[0][0]}..${bands[0][1]}]` : '–'}</strong></span>`
          : `<span>head = <strong style="color:#6D28D9;">${marks.head ?? 0}</strong> · tail = <strong style="color:#0F766E;">${marks.tail ?? 0}</strong></span>`,
        `<span>items = <strong>${count}/${cells}</strong></span>`
      );
      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}
