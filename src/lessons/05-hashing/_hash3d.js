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
  tray: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  over: { body: new THREE.Color('#F43F5E'), cap: new THREE.Color('#BE123C'), collar: new THREE.Color('#881337') },
  lit: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  found: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#047857'), collar: new THREE.Color('#065F46') },
  zero: { body: new THREE.Color('#475569'), cap: new THREE.Color('#334155'), collar: new THREE.Color('#1E293B') },
};

const DECK_Y = 0.58;
const BAY_H = 0.055;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function makeBlock(studio, redrawQueue, label, { w = 1.36, h = 0.72, d = 1.24, maxAniso = 4 } = {}) {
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
    })
  );
  const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.34 }));
  const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.48, roughness: 0.36 }));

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
  const fLbl = createLabelTexture(str, '#FFFFFF', { maxAniso });
  const tLbl = createLabelTexture(str, '#FFFFFF', { borderTick: true, maxAniso });
  track(fLbl.texture);
  track(tLbl.texture);
  redrawQueue.push(fLbl.redraw, tLbl.redraw);

  const decalW = Math.min(w * 0.78, 0.92);
  const decalH = Math.min(h * 0.74, 0.54);
  const fDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, decalH)),
    track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  );
  fDecal.position.set(0, BAY_H + h * 0.54, d / 2 + 0.032);
  grp.add(fDecal);

  const tDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(decalW, Math.min(d * 0.74, 0.84))),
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
    targetPos: new THREE.Vector3(),
    startPos: new THREE.Vector3(),
    moveT: 1,
    delay: 0,
    arcH: 0,
    visible: false,
    role: 'base',
  };
}

function animateBlocks(blockMap, dt, reduced) {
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

function scheduleMove(b, targetPos, { animate, intro, delay = 0, arcH = 0.45 }) {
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
  } else if (!wasVis) {
    b.startPos.set(targetPos.x, targetPos.y + 1.8, targetPos.z);
    b.targetPos.copy(targetPos);
    b.grp.position.copy(b.startPos);
    b.moveT = 0;
    b.delay = delay;
    b.arcH = 0;
  } else if (b.targetPos.distanceTo(targetPos) > 0.05) {
    b.startPos.copy(b.grp.position);
    b.targetPos.copy(targetPos);
    b.moveT = 0;
    b.delay = delay;
    b.arcH = arcH;
  }
}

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

function addCellPads(studio, redrawQueue, count, pitch, z, { rows = 1, maxAniso = 4, slotW = 1.48 } = {}) {
  const { scene, track } = studio;
  const cellGeo = track(createChamferedRectGeometry(slotW, 0.1, slotW, 0.1, 0.02));
  const cellMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.35, roughness: 0.45 }));
  const slotX = (i) => (i - (count - 1) / 2) * pitch;

  for (let r = 0; r < rows; r++) {
    const rz = z - r * 1.65;
    for (let i = 0; i < count; i++) {
      const pad = new THREE.Mesh(cellGeo, cellMat);
      pad.position.set(slotX(i), DECK_Y - 0.05, rz);
      pad.receiveShadow = true;
      scene.add(pad);
    }
  }
  for (let i = 0; i < count; i++) {
    const lbl = createLabelTexture(String(i), '#0F172A', { maxAniso, mono: true });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const plane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.5, 0.5)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(slotX(i), DECK_Y + 0.015, z + 1.05);
    scene.add(plane);
  }
  return slotX;
}

// 1. Hash Tables, Collision Handling & Sets/Maps
export function createHashTable3DScene(container, { keys, cells, rows = 1 }) {
  const keyIds = Object.keys(keys);
  const blockMap = new Map();
  const redrawQueue = [];
  const linkGroup = new THREE.Group();
  let linkDisposables = [];

  const PITCH = cells > 6 ? 1.82 : 2.1;
  const TABLE_Z = rows > 1 ? -0.45 : -0.95;
  const TRAY_POS = new THREE.Vector3(0, DECK_Y, 2.25);

  let lookBadge;
  let hashBadge;
  let clashBadge;

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#8B5CF6', label: 'Hashing (tray)' },
        { color: '#0EA5E9', label: 'Stored' },
        { color: '#10B981', label: 'Lookup hit' },
        { color: '#F43F5E', label: 'Collision' },
      ],
      minVisibleW: 15.8,
      minVisibleH: 9.2,
      cameraTarget: new THREE.Vector3(0, 1.15, 0.3),
      ariaLabel: 'Interactive 3D hash table visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlocks(blockMap, dt, reduced),
    },
    { width: 14.8, depth: 6.8 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(linkGroup);

  const slotX = addCellPads(studio, redrawQueue, cells, PITCH, TABLE_Z, { rows, maxAniso, slotW: 1.42 });

  // HASH tray pad in front
  const trayPad = new THREE.Mesh(
    track(createChamferedRectGeometry(2.1, 0.14, 1.9, 0.12, 0.02)),
    track(new THREE.MeshStandardMaterial({ color: 0x312e81, metalness: 0.4, roughness: 0.4 }))
  );
  trayPad.position.set(TRAY_POS.x, DECK_Y - 0.06, TRAY_POS.z);
  trayPad.receiveShadow = true;
  scene.add(trayPad);

  const trayLbl = createLabelTexture('HASH TRAY', '#C7D2FE', { maxAniso, mono: true });
  track(trayLbl.texture);
  redrawQueue.push(trayLbl.redraw);
  const trayPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.5, 0.36)),
    track(new THREE.MeshBasicMaterial({ map: trayLbl.texture, transparent: true, depthWrite: false }))
  );
  trayPlane.rotation.x = -Math.PI / 2;
  trayPlane.position.set(TRAY_POS.x, DECK_Y + 0.015, TRAY_POS.z + 1.18);
  scene.add(trayPlane);

  keyIds.forEach((id) => {
    const b = makeBlock(studio, redrawQueue, keys[id].label, { w: 1.28, h: 0.7, d: 1.18, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(id, b);
  });

  hashBadge = createPointerBadge3D(studio, redrawQueue, { label: 'hash()', color: 0x6d28d9, width: 1.15, mono: true, stemLen: 0.25 });
  lookBadge = createPointerBadge3D(studio, redrawQueue, { label: 'lookup', color: 0x059669, width: 1.65, mono: true, stemLen: 0.28 });
  clashBadge = createPointerBadge3D(studio, redrawQueue, { label: 'collision', color: 0xe11d48, width: 1.35, mono: true, stemLen: 0.28 });
  const hashSayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'note', color: 0x0284c7, width: 1.85, stemLen: 0.28 });
  hashBadge.visible = false;
  lookBadge.visible = false;
  clashBadge.visible = false;
  hashSayBadge.visible = false;

  studio.compile();

  let lookTimer = 0;
  let showToken = 0;

  const clearLinks = () => {
    while (linkGroup.children.length) linkGroup.remove(linkGroup.children[0]);
    linkDisposables.forEach((d) => d.dispose());
    linkDisposables = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      showToken += 1;
      const myToken = showToken;
      window.clearTimeout(lookTimer);
      clearLinks();
      const { table = {}, tray = null, over = null, look = null, values = null, say = null } = state;
      const targets = new Map();
      let enterIdx = 0;

      const lookPath = Array.isArray(look?.path) ? look.path : typeof look === 'number' ? [[look, 0]] : [];
      const finalLook = lookPath.length ? lookPath[lookPath.length - 1] : null;

      for (const [colStr, list] of Object.entries(table)) {
        const col = +colStr;
        list.forEach((id, rowIdx) => {
          const z = TABLE_Z - rowIdx * 1.65;
          const isFoundCol = finalLook && finalLook[0] === col && finalLook[1] === rowIdx && look?.found !== false;
          targets.set(id, {
            pos: new THREE.Vector3(slotX(col), DECK_Y, z),
            role: isFoundCol ? 'found' : 'base',
            order: enterIdx++,
          });

          // Render map value chip when state.values is provided (sets-and-maps steps 4-6)
          if (values && values[id] !== undefined) {
            const canvas = document.createElement('canvas');
            canvas.width = 192;
            canvas.height = 72;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#0F172A';
            ctx.beginPath();
            ctx.roundRect(8, 8, 176, 56, 14);
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = isFoundCol ? '#10B981' : '#38BDF8';
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 30px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`→ ${values[id]}`, 96, 37);
            const tex = new THREE.CanvasTexture(canvas);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
            linkDisposables.push(tex, mat);
            const sp = new THREE.Sprite(mat);
            sp.scale.set(1.25, 0.47, 1);
            sp.position.set(slotX(col), DECK_Y + 1.18, z);
            sp.renderOrder = 16;
            linkGroup.add(sp);
          }
        });
        // Draw chaining link arrow between row 0 and row 1
        if (list.length > 1) {
          const mat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.45, roughness: 0.35 });
          linkDisposables.push(mat);
          const geo = new THREE.CylinderGeometry(0.045, 0.045, 0.52, 10);
          linkDisposables.push(geo);
          const link = new THREE.Mesh(geo, mat);
          link.rotation.x = Math.PI / 2;
          link.position.set(slotX(col), DECK_Y + 0.42, TABLE_Z - 0.82);
          linkGroup.add(link);
        }
      }

      if (tray) {
        targets.set(tray, { pos: TRAY_POS.clone(), role: 'tray', order: enterIdx++ });
      }
      if (over) {
        targets.set(over.id, {
          pos: new THREE.Vector3(slotX(over.index), DECK_Y + 1.05, TABLE_Z),
          role: 'over',
          order: enterIdx++,
        });
      }

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        b.role = t.role;
        scheduleMove(b, t.pos, {
          animate,
          intro,
          delay: !b.visible ? t.order * 0.12 : 0,
          arcH: 1.45,
        });
      });

      hashBadge.visible = Boolean(tray);
      if (tray) hashBadge.position.set(TRAY_POS.x, DECK_Y + 1.45, TRAY_POS.z);

      if (lookPath.length > 0) {
        const setLookAt = (idx) => {
          if (myToken !== showToken) return;
          const [c, r = 0] = lookPath[idx];
          const isLast = idx === lookPath.length - 1;
          const note = isLast && look?.note ? look.note : look?.found === false && isLast ? 'miss' : 'probe';
          lookBadge.setLabel(note);
          lookBadge.visible = true;
          lookBadge.position.set(slotX(c), DECK_Y + 1.55, TABLE_Z - r * 1.65);
          studio.requestRender();
        };
        if (animate && !intro && lookPath.length > 1) {
          let pIdx = 0;
          const stepProbe = () => {
            if (myToken !== showToken) return;
            setLookAt(pIdx);
            if (pIdx < lookPath.length - 1) {
              pIdx++;
              lookTimer = window.setTimeout(stepProbe, 420);
            }
          };
          stepProbe();
        } else {
          setLookAt(lookPath.length - 1);
        }
      } else {
        lookBadge.visible = false;
      }

      clashBadge.visible = Boolean(over);
      if (over) clashBadge.position.set(slotX(over.index), DECK_Y + 2.5, TABLE_Z);

      if (say && Array.isArray(say.at)) {
        const [sc, sr = 0] = say.at;
        if (say.text) hashSayBadge.setLabel(say.text);
        hashSayBadge.visible = true;
        hashSayBadge.position.set(slotX(sc), DECK_Y + 1.75, TABLE_Z - sr * 1.65);
      } else {
        hashSayBadge.visible = false;
      }

      const stored = Object.values(table).reduce((s, a) => s + a.length, 0);
      const noteText = say?.text || look?.note || (values ? 'key → value map' : null);
      studio.setReadout(
        `<span>buckets = <strong>${cells}</strong>${noteText ? ` · <strong style="color:#5E4496;">${noteText}</strong>` : ''}</span>`,
        `<span>stored = <strong>${stored}</strong></span>`
      );
      studio.requestRender();
    },
    destroy() {
      showToken += 1;
      window.clearTimeout(lookTimer);
      clearLinks();
      studio.dispose();
    },
  };
}

// 2. Resizing & Bloom Filters
export function createArrayStrip3DScene(container, { values, cells, behind = null, markers = [] }) {
  const keys = Object.keys(values);
  const blockMap = new Map();
  const redrawQueue = [];

  const maxCells = Math.max(cells, behind?.cells ?? 0);
  const PITCH = maxCells >= 8 ? 1.68 : 2.15;
  const FRONT_Z = behind ? 1.45 : 0;
  const BACK_Z = -1.55;

  let m1Badge;
  let m2Badge;
  let sayBadge;

  const studio = initPedestal(
    container,
    {
      legend: behind
        ? [
            { color: '#0EA5E9', label: 'Table entry' },
            { color: '#F59E0B', label: 'Collision / Rehash' },
          ]
        : [
            { color: '#475569', label: 'Bit = 0' },
            { color: '#10B981', label: 'Bit = 1' },
            { color: '#F59E0B', label: 'Checked' },
          ],
      minVisibleW: 15.6,
      minVisibleH: 9.0,
      cameraTarget: new THREE.Vector3(0, 1.15, 0),
      ariaLabel: behind ? 'Interactive 3D hash table resize visualization' : 'Interactive 3D Bloom filter visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlocks(blockMap, dt, reduced),
    },
    { width: 14.8, depth: behind ? 6.4 : 4.8 }
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso } = studio;

  const frontSlotX = addCellPads(studio, redrawQueue, cells, PITCH, FRONT_Z, { maxAniso, slotW: 1.38 });
  const backSlotX = behind ? addCellPads(studio, redrawQueue, behind.cells, PITCH, BACK_Z, { maxAniso, slotW: 1.38 }) : null;

  keys.forEach((k) => {
    const b = makeBlock(studio, redrawQueue, values[k], { w: 1.24, h: 0.72, d: 1.18, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(k, b);
  });

  if (markers[0]) {
    m1Badge = createPointerBadge3D(studio, redrawQueue, { label: markers[0], color: 0x6d28d9, width: 0.9, mono: true, stemLen: 0.25 });
    m1Badge.visible = false;
  }
  if (markers[1]) {
    m2Badge = createPointerBadge3D(studio, redrawQueue, { label: markers[1], color: 0x0f766e, width: 0.9, mono: true, stemLen: 0.62 });
    m2Badge.visible = false;
  }
  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'note', color: 0xe11d48, width: 1.3, stemLen: 0.28 });
  sayBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { row = [], piles = [], marks = {}, lit = [], found = [], say = null } = state;
      const litSet = new Set(lit);
      const foundSet = new Set(found);
      const targets = new Map();
      let enterIdx = 0;

      row.forEach((id, i) => {
        if (!id) return;
        const val = String(values[id]);
        let role = val === '0' ? 'zero' : val === '1' ? 'found' : 'base';
        if (litSet.has(id)) role = 'lit';
        if (foundSet.has(id)) role = 'found';
        targets.set(id, { pos: new THREE.Vector3(frontSlotX(i), DECK_Y, FRONT_Z), role, order: enterIdx++ });
      });

      if (backSlotX && Array.isArray(piles)) {
        piles.forEach((bucketList, col) => {
          if (!Array.isArray(bucketList)) return;
          bucketList.forEach((id) => {
            const role = litSet.has(id) ? 'lit' : 'base';
            targets.set(id, { pos: new THREE.Vector3(backSlotX(col), DECK_Y, BACK_Z), role, order: enterIdx++ });
          });
        });
      }

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        b.role = t.role;
        const movingAcross = b.visible && Math.abs(b.grp.position.z - t.pos.z) > 0.5;
        scheduleMove(b, t.pos, {
          animate,
          intro,
          delay: !b.visible || movingAcross ? t.order * 0.14 : 0,
          arcH: movingAcross ? 1.65 : 0.35,
        });
      });

      if (m1Badge && marks[markers[0]] !== undefined) {
        m1Badge.visible = true;
        m1Badge.position.set(frontSlotX(marks[markers[0]]), DECK_Y + 1.55, FRONT_Z - 0.2);
      } else if (m1Badge) {
        m1Badge.visible = false;
      }

      if (m2Badge && marks[markers[1]] !== undefined) {
        m2Badge.visible = true;
        m2Badge.position.set(frontSlotX(marks[markers[1]]), DECK_Y + 2.25, FRONT_Z + 0.2);
      } else if (m2Badge) {
        m2Badge.visible = false;
      }

      if (say && say.over !== undefined) {
        if (say.text) sayBadge.setLabel(say.text);
        sayBadge.visible = true;
        sayBadge.position.set(frontSlotX(say.over), DECK_Y + 1.6, FRONT_Z);
      } else {
        sayBadge.visible = false;
      }

      studio.setReadout(
        `<span>${behind ? `front: ${cells} → back: ${behind.cells}` : `bits = ${cells}`}${say?.text ? ` · <strong style="color:#5E4496;">${say.text}</strong>` : ''}</span>`,
        `<span>active = <strong>${targets.size}</strong></span>`
      );
      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}
