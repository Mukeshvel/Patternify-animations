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
  top: { body: new THREE.Color('#D946EF'), cap: new THREE.Color('#A21CAF'), collar: new THREE.Color('#701A75') },
  peek: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  out: { body: new THREE.Color('#F43F5E'), cap: new THREE.Color('#BE123C'), collar: new THREE.Color('#881337') },
  inbox: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  lit: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  dim: { body: new THREE.Color('#64748B'), cap: new THREE.Color('#475569'), collar: new THREE.Color('#334155') },
  found: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#047857'), collar: new THREE.Color('#065F46') },
};

const DECK_Y = 0.58;
const BAY_H = 0.055;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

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

  const collarGeo = track(createChamferedRectGeometry(w + 0.08, BAY_H, d + 0.08, 0.1, 0.01));
  const bodyGeo = track(createChamferedRectGeometry(w, h, d, 0.12, 0.024));
  const capGeo = track(createChamferedRectGeometry(w - 0.14, 0.044, d - 0.14, 0.08, 0.012));

  grp.add(new THREE.Mesh(collarGeo, collarMat));
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = BAY_H;
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = BAY_H + h - 0.008;
  grp.add(cap);

  const str = String(label);
  const fLbl = createLabelTexture(str, '#FFFFFF', { maxAniso });
  const tLbl = createLabelTexture(str, '#FFFFFF', { borderTick: true, maxAniso });
  track(fLbl.texture);
  track(tLbl.texture);
  redrawQueue.push(fLbl.redraw, tLbl.redraw);

  const decalW = Math.min(w * 0.72, 0.95);
  const decalH = Math.min(h * 0.74, 0.56);
  const fDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, decalH)),
    track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  );
  fDecal.position.set(0, BAY_H + h * 0.54, d / 2 + 0.032);
  grp.add(fDecal);

  const tDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, Math.min(d * 0.68, 0.85))),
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
    arcH: 0,
    visible: false,
    faded: false,
    role: 'base',
  };
}

function animateBlockMap(blockMap, dt, reduced) {
  let anim = false;
  const lambda = reduced ? 100 : 10;
  const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

  for (const b of blockMap.values()) {
    b.grp.visible = b.visible;
    if (!b.visible) continue;

    if (reduced || b.moveT >= 1) {
      if (b.grp.position.distanceTo(b.targetPos) > 0.004 && !reduced) {
        b.grp.position.lerp(b.targetPos, alpha);
        anim = true;
      } else {
        b.grp.position.copy(b.targetPos);
        b.moveT = 1;
      }
    } else {
      b.moveT = Math.min(1, b.moveT + dt * 1.55);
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
      b.bodyMat.color.lerp(pal.body, alpha);
      b.capMat.color.lerp(pal.cap, alpha);
      b.collarMat.color.lerp(pal.collar, alpha);
      anim = true;
    } else {
      b.bodyMat.color.copy(pal.body);
      b.capMat.color.copy(pal.cap);
      b.collarMat.color.copy(pal.collar);
    }
  }
  return anim;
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
    deckColor: pedOpts.deckColor ?? 0xdbeafe,
    plinthColor: 0x334155,
  });
  return studio;
}

// 1. Stack & Balanced Brackets (and Monotonic Stack with variable widths)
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
        { color: '#10B981', label: 'Inbox / Push' },
        { color: '#D946EF', label: 'Top' },
        { color: '#0EA5E9', label: 'Stacked' },
        { color: '#F43F5E', label: 'Popped' },
      ],
      minVisibleW: 13.8,
      minVisibleH: 8.2,
      cameraTarget: new THREE.Vector3(0, 1.85, 0),
      ariaLabel: 'Interactive 3D stack visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlockMap(blockMap, dt, reduced),
    },
    { width: 12.6, depth: 5.0, deckColor: 0xe0e7ff }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;

  // Inbox pad (left), Stack glass sleeve (center), Outbox pad (right)
  const padGeo = track(createChamferedRectGeometry(2.3, 0.14, 2.1, 0.14, 0.02));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4, roughness: 0.45 }));
  [-3.6, 0, 3.6].forEach((x) => {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(x, DECK_Y - 0.06, 0);
    pad.receiveShadow = true;
    scene.add(pad);
  });

  // Translucent glass sleeve around center stack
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
    const w = monotonic && Number.isFinite(raw) ? 0.9 + (raw / 8) * 1.1 : 1.58;
    const b = makeBlock(studio, redrawQueue, labelsById[id], { w, h: 0.66, d: 1.38, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(id, b);
  });

  pushBadge = createPointerBadge3D(studio, redrawQueue, { label: 'push', color: 0x059669, width: 1.05, mono: true, stemLen: 0.25 });
  topBadge = createPointerBadge3D(studio, redrawQueue, { label: 'top', color: 0xa21caf, width: 0.95, mono: true, stemLen: 0.25 });
  popBadge = createPointerBadge3D(studio, redrawQueue, { label: 'pop', color: 0xe11d48, width: 0.95, mono: true, stemLen: 0.25 });
  pushBadge.visible = false;
  topBadge.visible = false;
  popBadge.visible = false;

  studio.compile();

  const STEP_Y = 0.74;

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { stack = [], inbox = null, out = null, peek = false } = state;

      const targets = new Map();
      stack.forEach((id, i) => {
        targets.set(id, {
          pos: new THREE.Vector3(0, DECK_Y + i * STEP_Y, 0),
          role: i === stack.length - 1 ? (peek ? 'peek' : 'top') : 'base',
        });
      });
      if (inbox) targets.set(inbox, { pos: new THREE.Vector3(-3.6, DECK_Y, 0), role: 'inbox' });
      if (out) targets.set(out, { pos: new THREE.Vector3(3.6, DECK_Y, 0), role: 'out' });

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        const wasVis = b.visible;
        b.visible = true;
        b.role = t.role;
        if (intro || !animate || !wasVis) {
          b.targetPos.copy(t.pos);
          b.startPos.copy(t.pos);
          b.grp.position.copy(t.pos);
          b.moveT = 1;
          const pal = PALETTES[b.role];
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
          b.collarMat.color.copy(pal.collar);
        } else if (b.targetPos.distanceTo(t.pos) > 0.05) {
          b.startPos.copy(b.grp.position);
          b.targetPos.copy(t.pos);
          b.moveT = 0;
          b.arcH = Math.abs(b.startPos.x - t.pos.x) > 0.5 ? 2.1 : 0.25;
        }
      });

      if (inbox) {
        pushBadge.visible = true;
        pushBadge.position.set(-3.6, DECK_Y + 1.45, 0);
      } else {
        pushBadge.visible = false;
      }

      if (stack.length > 0) {
        topBadge.visible = true;
        topBadge.position.set(0, DECK_Y + (stack.length - 1) * STEP_Y + 1.45, 0);
      } else {
        topBadge.visible = false;
      }

      if (out) {
        popBadge.visible = true;
        popBadge.position.set(3.6, DECK_Y + 1.45, 0);
      } else {
        popBadge.visible = false;
      }

      const topVal = stack.length ? labelsById[stack[stack.length - 1]] : '–';
      studio.setReadout(
        `<span>top = <strong style="color:#A21CAF;">${topVal}</strong></span>`,
        `<span>size = <strong>${stack.length}</strong></span><span style="color:#CBD5E1;">·</span><span>LIFO stack</span>`
      );
      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}

// 2. Queues & Deques
export function createQueue3DScene(container, labelsById, { deque = false } = {}) {
  const ids = Object.keys(labelsById);
  const blockMap = new Map();
  const redrawQueue = [];
  let frontBadge;
  let backBadge;
  let inboxBadge;
  let outBadge;

  const studio = initStudioWithPedestal(
    container,
    {
      legend: deque
        ? [
            { color: '#10B981', label: 'Front' },
            { color: '#0EA5E9', label: 'In deque' },
            { color: '#8B5CF6', label: 'Back' },
            { color: '#F43F5E', label: 'Removed' },
          ]
        : [
            { color: '#10B981', label: 'Inbox / Enqueue' },
            { color: '#0EA5E9', label: 'In queue' },
            { color: '#D946EF', label: 'Front (next)' },
            { color: '#F43F5E', label: 'Dequeued' },
          ],
      minVisibleW: 15.2,
      minVisibleH: 8.6,
      cameraTarget: new THREE.Vector3(0, 1.2, 0),
      ariaLabel: deque ? 'Interactive 3D deque visualization' : 'Interactive 3D FIFO queue visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlockMap(blockMap, dt, reduced),
    },
    { width: 14.4, depth: 5.4, deckColor: 0xdbeafe }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso } = studio;

  ids.forEach((id) => {
    const b = makeBlock(studio, redrawQueue, labelsById[id], { w: 1.42, h: 0.72, d: 1.32, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(id, b);
  });

  frontBadge = createPointerBadge3D(studio, redrawQueue, { label: 'front', color: 0xa21caf, width: 1.05, mono: true, stemLen: 0.28 });
  backBadge = createPointerBadge3D(studio, redrawQueue, { label: 'back', color: 0x0284c7, width: 1.0, mono: true, stemLen: 0.28 });
  inboxBadge = createPointerBadge3D(studio, redrawQueue, { label: 'in', color: 0x059669, width: 0.85, mono: true, stemLen: 0.24 });
  outBadge = createPointerBadge3D(studio, redrawQueue, { label: 'out', color: 0xe11d48, width: 0.9, mono: true, stemLen: 0.24 });
  frontBadge.visible = false;
  backBadge.visible = false;
  inboxBadge.visible = false;
  outBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { line = [], inbox = null, out = null, front = null, back = null, peek = false } = state;
      const pitch = 2.05;
      const cx = ((line.length - 1) / 2) * pitch;

      const targets = new Map();
      // In 2D queues/deques, index 0 is the back (left) or front (right) depending on lesson; keep consistent left->right order
      line.forEach((id, i) => {
        const x = i * pitch - cx;
        let role = 'base';
        if (!deque && i === 0) role = peek ? 'peek' : 'top';
        if (deque && i === 0) role = 'peek';
        if (deque && i === line.length - 1) role = 'inbox';
        targets.set(id, { pos: new THREE.Vector3(x, DECK_Y, 0), role });
      });

      if (inbox) targets.set(inbox, { pos: new THREE.Vector3(cx + 2.6, DECK_Y, -1.45), role: 'inbox' });
      const outId = out || front || back;
      if (outId) {
        const sideX = front ? cx + 2.5 : -(cx + 2.5);
        targets.set(outId, { pos: new THREE.Vector3(sideX, DECK_Y, 1.45), role: 'out' });
      }

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        const wasVis = b.visible;
        b.visible = true;
        b.role = t.role;
        if (intro || !animate || !wasVis) {
          b.targetPos.copy(t.pos);
          b.startPos.copy(t.pos);
          b.grp.position.copy(t.pos);
          b.moveT = 1;
          const pal = PALETTES[b.role];
          b.bodyMat.color.copy(pal.body);
          b.capMat.color.copy(pal.cap);
          b.collarMat.color.copy(pal.collar);
        } else if (b.targetPos.distanceTo(t.pos) > 0.05) {
          b.startPos.copy(b.grp.position);
          b.targetPos.copy(t.pos);
          b.moveT = 0;
          b.arcH = Math.abs(b.startPos.z - t.pos.z) > 0.2 ? 0.95 : 0.2;
        }
      });

      if (line.length > 0) {
        const fPos = targets.get(deque ? line[line.length - 1] : line[0]).pos;
        const bPos = targets.get(deque ? line[0] : line[line.length - 1]).pos;
        frontBadge.visible = true;
        frontBadge.position.set(fPos.x, fPos.y + 1.55, fPos.z);
        backBadge.visible = line.length > 1;
        backBadge.position.set(bPos.x, bPos.y + 1.55, bPos.z);
      } else {
        frontBadge.visible = false;
        backBadge.visible = false;
      }

      if (inbox) {
        inboxBadge.visible = true;
        inboxBadge.position.set(cx + 2.6, DECK_Y + 1.45, -1.45);
      } else {
        inboxBadge.visible = false;
      }

      if (outId) {
        const sideX = front ? cx + 2.5 : -(cx + 2.5);
        outBadge.visible = true;
        outBadge.position.set(sideX, DECK_Y + 1.45, 1.45);
      } else {
        outBadge.visible = false;
      }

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

  // Render empty cell pads + bold dark index numerals 0..cells-1
  const cellGeo = track(createChamferedRectGeometry(1.62, 0.12, 1.62, 0.1, 0.02));
  const cellMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.35, roughness: 0.45 }));

  for (let i = 0; i < cells; i++) {
    const x = slotX(i);
    const pad = new THREE.Mesh(cellGeo, cellMat);
    pad.position.set(x, DECK_Y - 0.06, 0);
    pad.receiveShadow = true;
    scene.add(pad);

    const idxLbl = createLabelTexture(String(i), '#0F172A', { maxAniso, mono: true });
    track(idxLbl.texture);
    redrawQueue.push(idxLbl.redraw);
    const idxPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.54, 0.54)),
      track(new THREE.MeshBasicMaterial({ map: idxLbl.texture, transparent: true, depthWrite: false }))
    );
    idxPlane.rotation.x = -Math.PI / 2;
    idxPlane.position.set(x, DECK_Y + 0.015, 1.25);
    scene.add(idxPlane);
  }

  // Sliding window translucent frame for Monotonic Queue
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
      row.forEach((id, i) => {
        if (!id) return;
        let role = 'base';
        if (foundSet.has(id)) role = 'found';
        else if (dimSet.has(id)) role = 'dim';
        else if (litSet.has(id)) role = 'lit';
        targets.set(id, { pos: new THREE.Vector3(slotX(i), DECK_Y, 0), role, faded: dimSet.has(id) });
      });

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        const wasVis = b.visible;
        b.visible = true;
        b.role = t.role;
        b.faded = t.faded;
        if (intro || !animate || !wasVis) {
          b.targetPos.copy(t.pos);
          b.startPos.copy(t.pos);
          b.grp.position.copy(t.pos);
          b.moveT = 1;
        } else if (b.targetPos.distanceTo(t.pos) > 0.05) {
          b.startPos.copy(b.grp.position);
          b.targetPos.copy(t.pos);
          b.moveT = 0;
          b.arcH = 0.25;
        }
      });

      if (headBadge && marks.head !== undefined) {
        headBadge.visible = true;
        headBadge.position.set(slotX(marks.head), DECK_Y + 1.55, -0.25);
      } else if (headBadge) {
        headBadge.visible = false;
      }

      if (tailBadge && marks.tail !== undefined) {
        tailBadge.visible = true;
        // Staggered higher than headBadge so head === tail never overlaps!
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
