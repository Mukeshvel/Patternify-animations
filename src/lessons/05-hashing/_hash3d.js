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
  tray: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  over: { body: new THREE.Color('#991B1B'), cap: new THREE.Color('#B91C1C'), collar: new THREE.Color('#7F1D1D') },
  lit: { body: new THREE.Color('#92400E'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  found: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  zero: { body: new THREE.Color('#1E293B'), cap: new THREE.Color('#334155'), collar: new THREE.Color('#0F172A') },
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
  const fLbl = createLabelTexture(str, '#000000', { maxAniso });
  const tLbl = createLabelTexture(str, '#000000', { borderTick: true, maxAniso });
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

function createBoardPedestal(studio, { width, depth, x = 0, z = 0, deckColor = 0xe0e7ff, plinthColor = 0x334155, trimColor = 0x94a3b8 }) {
  const { scene, track } = studio;
  const contactTex = studio._contactTex;
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(width + 1.8, depth + 1.8)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.58, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, 0.002, z);
  scene.add(shadow);

  const plinth = new THREE.Mesh(
    track(createChamferedRectGeometry(width, 0.34, depth, 0.16, 0.03)),
    track(new THREE.MeshStandardMaterial({ color: plinthColor, metalness: 0.42, roughness: 0.38 }))
  );
  plinth.position.set(x, 0.06, z);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const trim = new THREE.Mesh(
    track(createChamferedRectGeometry(width - 0.06, 0.04, depth - 0.06, 0.14, 0.01)),
    track(new THREE.MeshStandardMaterial({ color: trimColor, metalness: 0.45, roughness: 0.28 }))
  );
  trim.position.set(x, 0.39, z);
  scene.add(trim);

  const deck = new THREE.Mesh(
    track(createChamferedRectGeometry(width - 0.14, 0.17, depth - 0.14, 0.14, 0.025)),
    track(new THREE.MeshStandardMaterial({ color: deckColor, metalness: 0.12, roughness: 0.52 }))
  );
  deck.position.set(x, 0.42, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  scene.add(deck);
}

function createSumCallout3D(studio, redrawQueue, trayPos, maxAniso) {
  const { scene, track } = studio;
  const grp = new THREE.Group();
  grp.visible = false;
  scene.add(grp);

  let line1 = '';
  let line2 = '';

  const cvs = document.createElement('canvas');
  cvs.width = 480;
  cvs.height = 148;
  const ctx = cvs.getContext('2d');

  const draw = () => {
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(8, 8, cvs.width - 16, cvs.height - 16, 24);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#0284C7';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 36px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(line1, cvs.width / 2, 50);

    ctx.fillStyle = '#0369A1';
    ctx.font = '800 34px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(line2, cvs.width / 2, 100);
  };

  draw();
  const tex = track(new THREE.CanvasTexture(cvs));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  redrawQueue.push(() => {
    draw();
    tex.needsUpdate = true;
  });

  const cardPos = new THREE.Vector3(trayPos.x - 2.75, DECK_Y + 1.88, trayPos.z + 0.42);
  const anchorPos = new THREE.Vector3(trayPos.x - 0.62, DECK_Y + 0.68, trayPos.z);

  const sprite = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }))
  );
  sprite.position.copy(cardPos);
  sprite.scale.set(3.85, 1.18, 1);
  sprite.renderOrder = 22;
  grp.add(sprite);

  const linePts = [anchorPos, new THREE.Vector3(cardPos.x + 1.35, cardPos.y - 0.2, cardPos.z)];
  const tubeGeo = track(new THREE.TubeGeometry(new THREE.LineCurve3(linePts[0], linePts[1]), 4, 0.025, 8, false));
  const lineMat = track(new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
  grp.add(new THREE.Mesh(tubeGeo, lineMat));

  const dot = new THREE.Mesh(track(new THREE.SphereGeometry(0.065, 12, 12)), lineMat);
  dot.position.copy(anchorPos);
  grp.add(dot);

  return {
    grp,
    setText(l1, l2) {
      line1 = l1 || '';
      line2 = l2 || '';
      draw();
      tex.needsUpdate = true;
    },
  };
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
  studio._contactTex = contactTex;

  if (ped) {
    const shadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(ped.width + 2, ped.depth + 2)),
      track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.002;
    scene.add(shadow);

    createStudioPedestal(studio, { width: ped.width, depth: ped.depth, deckColor: 0xe0e7ff, plinthColor: 0x334155 });
  }
  return studio;
}

function addCellPads(studio, redrawQueue, count, pitch, z, { rows = 1, maxAniso = 4, slotW = 1.48, padColor = 0x334155, padMetalness = 0.35, padRoughness = 0.45, markerZ = null, markerBg = '#0F172A' } = {}) {
  const { scene, track } = studio;
  const cellGeo = track(createChamferedRectGeometry(slotW, 0.1, slotW, 0.1, 0.02));
  const cellMat = track(new THREE.MeshStandardMaterial({ color: padColor, metalness: padMetalness, roughness: padRoughness }));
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
  createStandingIndexMarkers(
    studio,
    redrawQueue,
    Array.from({ length: count }, (_, i) => i),
    {
      bgColor: markerBg,
      getPos: (i) => new THREE.Vector3(slotX(i), 0.02, markerZ !== null ? markerZ : z + (z < 0 ? 1.35 : 1.75)),
    }
  );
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
  const TABLE_Z = rows > 1 ? -1.05 : -1.25;
  const TABLE_BOARD_Z = rows > 1 ? -1.85 : -1.25;
  const BOARD_W = cells * PITCH + 1.05;
  const BOARD_D = rows > 1 ? 4.25 : 2.6;
  const TRAY_POS = new THREE.Vector3(0, DECK_Y, rows > 1 ? 2.45 : 2.35);

  let lookBadge;
  let hashBadge;
  let clashBadge;
  let hashSayBadge;
  let sumCallout;
  let lookupOrb;

  const studio = initPedestal(
    container,
    {
      legend: [
        { color: '#8B5CF6', label: 'Hashing (tray)' },
        { color: '#0EA5E9', label: 'Stored' },
        { color: '#10B981', label: 'Lookup hit' },
        { color: '#F43F5E', label: 'Collision' },
      ],
      minVisibleW: 16.0,
      minVisibleH: 10.2,
      cameraTarget: new THREE.Vector3(0, 1.05, 0.35),
      ariaLabel: 'Interactive 3D hash table visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlocks(blockMap, dt, reduced),
    },
    null
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;
  scene.add(linkGroup);

  // Main bucket board (2D-matched blue border, lighter blue deck, very light pads)
  createBoardPedestal(studio, {
    width: BOARD_W,
    depth: BOARD_D,
    z: TABLE_BOARD_Z,
    plinthColor: 0x0284c7,
    trimColor: 0x38bdf8,
    deckColor: 0xbae6fd,
  });

  const slotX = addCellPads(studio, redrawQueue, cells, PITCH, TABLE_Z, {
    rows,
    maxAniso,
    slotW: 1.42,
    padColor: 0xf0f9ff,
    padMetalness: 0.08,
    padRoughness: 0.34,
    markerZ: TABLE_BOARD_Z + BOARD_D / 2 + 0.38,
    markerBg: '#0284C7',
  });

  // Separate HASH box in front with its own stick labeled HASH
  createBoardPedestal(studio, {
    width: 2.35,
    depth: 2.15,
    x: TRAY_POS.x,
    z: TRAY_POS.z,
    plinthColor: 0x0284c7,
    trimColor: 0x38bdf8,
    deckColor: 0xbae6fd,
  });

  const trayPad = new THREE.Mesh(
    track(createChamferedRectGeometry(1.62, 0.1, 1.52, 0.1, 0.02)),
    track(new THREE.MeshStandardMaterial({ color: 0xf0f9ff, metalness: 0.08, roughness: 0.34 }))
  );
  trayPad.position.set(TRAY_POS.x, DECK_Y - 0.05, TRAY_POS.z);
  trayPad.receiveShadow = true;
  scene.add(trayPad);

  createStandingIndexMarkers(studio, redrawQueue, ['HASH'], {
    bgColor: '#0284C7',
    plaqueW: 1.08,
    getPos: () => new THREE.Vector3(TRAY_POS.x, 0.02, TRAY_POS.z + 1.32),
  });

  sumCallout = createSumCallout3D(studio, redrawQueue, TRAY_POS, maxAniso);

  lookupOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.16, 16, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.65, roughness: 0.25 }))
  );
  lookupOrb.visible = false;
  scene.add(lookupOrb);

  keyIds.forEach((id) => {
    const b = makeBlock(studio, redrawQueue, keys[id].label, { w: 1.28, h: 0.7, d: 1.18, maxAniso });
    b.grp.visible = false;
    scene.add(b.grp);
    blockMap.set(id, b);
  });

  hashBadge = createPointerBadge3D(studio, redrawQueue, { label: 'hash()', color: 0x6d28d9, width: 1.15, mono: true, stemLen: 0.25 });
  lookBadge = createPointerBadge3D(studio, redrawQueue, { label: 'lookup', color: 0x059669, width: 1.65, mono: true, stemLen: 0.28 });
  clashBadge = createPointerBadge3D(studio, redrawQueue, { label: 'collision', color: 0xe11d48, width: 1.35, mono: true, stemLen: 0.28 });
  hashSayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'note', color: 0x0284c7, width: 1.85, stemLen: 0.28 });
  hashBadge.visible = false;
  lookBadge.visible = false;
  clashBadge.visible = false;
  hashSayBadge.visible = false;

  studio.compile();

  let activeTimers = [];
  let activeRafs = [];
  let showToken = 0;
  let prevBoardIds = new Set();

  const clearTimers = () => {
    activeTimers.forEach((t) => window.clearTimeout(t));
    activeTimers = [];
    activeRafs.forEach((id) => window.cancelAnimationFrame(id));
    activeRafs = [];
  };

  const showSumForKey = (id) => {
    const info = keys[id];
    if (!info?.sum) {
      sumCallout.grp.visible = false;
      return;
    }
    const sumTotal = info.sum.includes(' = ') ? info.sum.split(' = ')[1] : '';
    const line2 = sumTotal ? `${sumTotal} mod ${cells} = ${info.index}` : `bucket ${info.index}`;
    sumCallout.setText(info.sum, line2);
    sumCallout.grp.visible = true;
  };

  const clearLinks = () => {
    while (linkGroup.children.length) linkGroup.remove(linkGroup.children[0]);
    linkDisposables.forEach((d) => d.dispose());
    linkDisposables = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      showToken += 1;
      const myToken = showToken;
      clearTimers();
      clearLinks();
      lookupOrb.visible = false;
      const { table = {}, tray = null, over = null, look = null, values = null, say = null } = state;
      const targets = new Map();
      const feedQueue = [];
      let enterIdx = 0;

      const lookPath = Array.isArray(look?.path) ? look.path : typeof look === 'number' ? [[look, 0]] : [];
      const finalLook = lookPath.length ? lookPath[lookPath.length - 1] : null;

      const shouldFeedFromHash = animate && !intro && !tray && !over && prevBoardIds.size > 0;
      const nextBoardIds = new Set();

      for (const [colStr, list] of Object.entries(table)) {
        const col = +colStr;
        list.forEach((id, rowIdx) => {
          nextBoardIds.add(id);
          const z = TABLE_Z - rowIdx * 1.65;
          const isFoundCol = finalLook && finalLook[0] === col && finalLook[1] === rowIdx && look?.found !== false;
          const destPos = new THREE.Vector3(slotX(col), DECK_Y, z);
          const wasOnBoard = prevBoardIds.has(id);
          const existingBlock = blockMap.get(id);

          if (shouldFeedFromHash && !wasOnBoard && !existingBlock?.visible) {
            feedQueue.push({ id, destPos, role: isFoundCol ? 'found' : 'base' });
          } else {
            targets.set(id, {
              pos: destPos,
              role: isFoundCol ? 'found' : 'base',
              order: enterIdx++,
            });
          }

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
          const mat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.35, roughness: 0.35 });
          linkDisposables.push(mat);
          const geo = new THREE.CylinderGeometry(0.045, 0.045, 0.42, 10);
          linkDisposables.push(geo);
          const link = new THREE.Mesh(geo, mat);
          link.rotation.x = Math.PI / 2;
          link.position.set(slotX(col), DECK_Y + 0.42, TABLE_Z - 0.72);
          linkGroup.add(link);

          const coneGeo = new THREE.ConeGeometry(0.12, 0.24, 12);
          linkDisposables.push(coneGeo);
          const cone = new THREE.Mesh(coneGeo, mat);
          cone.rotation.x = -Math.PI / 2;
          cone.position.set(slotX(col), DECK_Y + 0.42, TABLE_Z - 0.98);
          linkGroup.add(cone);
        }
      }

      prevBoardIds = nextBoardIds;

      if (tray) {
        targets.set(tray, { pos: TRAY_POS.clone(), role: 'tray', order: enterIdx++ });
      }
      if (over) {
        if (animate) {
          targets.set(over.id, { pos: TRAY_POS.clone(), role: 'tray', order: 0 });
        } else {
          targets.set(over.id, {
            pos: new THREE.Vector3(slotX(over.index), DECK_Y + 1.42, TABLE_Z),
            role: 'over',
            order: enterIdx++,
          });
        }
      }

      blockMap.forEach((b, id) => {
        const t = targets.get(id);
        if (!t) {
          b.visible = false;
          return;
        }
        b.role = t.role;
        const isOverStart = over && id === over.id && animate;
        scheduleMove(b, t.pos, {
          animate,
          intro: isOverStart ? false : intro,
          delay: isOverStart ? 0 : !b.visible ? t.order * 0.12 : 0,
          arcH: 1.45,
        });
      });

      if (tray) {
        hashBadge.visible = true;
        hashBadge.position.set(TRAY_POS.x, DECK_Y + 1.45, TRAY_POS.z);
        showSumForKey(tray);
      } else if (over && animate) {
        hashBadge.visible = true;
        hashBadge.position.set(TRAY_POS.x, DECK_Y + 1.45, TRAY_POS.z);
        showSumForKey(over.id);
        const overBlock = blockMap.get(over.id);
        if (overBlock) {
          activeTimers.push(
            window.setTimeout(() => {
              if (myToken !== showToken) return;
              overBlock.role = 'over';
              scheduleMove(overBlock, new THREE.Vector3(slotX(over.index), DECK_Y + 1.42, TABLE_Z), {
                animate: true,
                intro: false,
                delay: 0,
                arcH: 1.55,
              });
              hashBadge.visible = false;
              sumCallout.grp.visible = false;
              clashBadge.visible = true;
              clashBadge.position.set(slotX(over.index), DECK_Y + 2.65, TABLE_Z);
              studio.requestRender();
            }, 1050)
          );
        }
      } else {
        hashBadge.visible = false;
        sumCallout.grp.visible = false;
      }

      // Step 4 style sequential feed: each new key appears on HASH box, shows sum, then arcs to its bucket
      if (feedQueue.length > 0) {
        feedQueue.forEach(({ id, destPos, role }, idx) => {
          const b = blockMap.get(id);
          if (!b) return;
          const tStart = idx * 1450;
          const tLaunch = tStart + 650;

          activeTimers.push(
            window.setTimeout(() => {
              if (myToken !== showToken) return;
              b.role = 'tray';
              scheduleMove(b, TRAY_POS.clone(), { animate: true, intro: false, delay: 0, arcH: 0 });
              hashBadge.visible = true;
              hashBadge.position.set(TRAY_POS.x, DECK_Y + 1.45, TRAY_POS.z);
              showSumForKey(id);
              studio.requestRender();
            }, tStart)
          );

          activeTimers.push(
            window.setTimeout(() => {
              if (myToken !== showToken) return;
              b.role = role;
              scheduleMove(b, destPos, { animate: true, intro: false, delay: 0, arcH: 1.65 });
              if (idx === feedQueue.length - 1) {
                activeTimers.push(
                  window.setTimeout(() => {
                    if (myToken !== showToken) return;
                    hashBadge.visible = false;
                    sumCallout.grp.visible = false;
                    studio.requestRender();
                  }, 550)
                );
              }
              studio.requestRender();
            }, tLaunch)
          );
        });
      }

      if (lookPath.length > 0) {
        const ptrColor = look?.found === false ? 0x0284c7 : 0x10b981;
        const ptrMat = new THREE.MeshStandardMaterial({
          color: ptrColor,
          emissive: ptrColor,
          emissiveIntensity: 0.25,
          roughness: 0.3,
        });
        linkDisposables.push(ptrMat);

        const buildArc = (p0, p1, peakY, startHidden) => {
          const mid = new THREE.Vector3((p0.x + p1.x) / 2, peakY, (p0.z + p1.z) / 2);
          const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
          const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.06, 8, false);
          if (startHidden && tubeGeo.index) tubeGeo.setDrawRange(0, 0);
          linkDisposables.push(tubeGeo);
          const mesh = new THREE.Mesh(tubeGeo, ptrMat);
          mesh.visible = !startHidden;
          linkGroup.add(mesh);
          return { curve, tubeGeo, mesh, totalCount: tubeGeo.index ? tubeGeo.index.count : 0 };
        };

        const isAnimatedLook = animate && !intro;
        const startPt = new THREE.Vector3(TRAY_POS.x, DECK_Y + 0.88, TRAY_POS.z - 0.15);
        const pathPts = lookPath.map(([c, r = 0]) => new THREE.Vector3(slotX(c), DECK_Y + 0.86, TABLE_Z - r * 1.65));

        const segments = [];
        segments.push(buildArc(startPt, pathPts[0], DECK_Y + 2.05, isAnimatedLook));
        for (let i = 1; i < pathPts.length; i++) {
          segments.push(buildArc(pathPts[i - 1], pathPts[i], DECK_Y + 1.55, isAnimatedLook));
        }

        // Arrowhead pointing down/into the final probed bucket
        const endPt = pathPts[pathPts.length - 1];
        const prevPt = pathPts.length > 1 ? pathPts[pathPts.length - 2] : startPt;
        const dir = new THREE.Vector3().subVectors(endPt, new THREE.Vector3((prevPt.x + endPt.x) / 2, DECK_Y + 2.05, (prevPt.z + endPt.z) / 2)).normalize();
        const coneGeo = new THREE.ConeGeometry(0.18, 0.42, 12);
        linkDisposables.push(coneGeo);
        const cone = new THREE.Mesh(coneGeo, ptrMat);
        cone.position.copy(endPt);
        cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        cone.visible = !isAnimatedLook;
        linkGroup.add(cone);

        lookupOrb.material.color.setHex(ptrColor);
        lookupOrb.material.emissive.setHex(ptrColor);

        const setLookAt = (idx) => {
          if (myToken !== showToken) return;
          const [c, r = 0] = lookPath[idx];
          const isLast = idx === lookPath.length - 1;
          const note = isLast && look?.note ? look.note : look?.found === false && isLast ? 'miss' : 'probe';
          lookBadge.setLabel(note);
          lookBadge.visible = true;
          lookBadge.position.set(slotX(c), DECK_Y + 1.6, TABLE_Z - r * 1.65);
          lookupOrb.visible = true;
          lookupOrb.position.set(slotX(c), DECK_Y + 0.95, TABLE_Z - r * 1.65);
          studio.requestRender();
        };

        if (isAnimatedLook) {
          // Phase 1: let the key block drop onto the HASH box first; keep pointer hidden
          lookupOrb.visible = false;
          lookBadge.visible = false;

          const runSegment = (segIdx) => {
            if (myToken !== showToken) return;
            const seg = segments[segIdx];
            const hopDur = segIdx === 0 ? 580 : 400;
            const startTs = performance.now();
            seg.mesh.visible = true;
            lookupOrb.visible = true;

            const tick = (now) => {
              if (myToken !== showToken) return;
              const raw = Math.min(1, (now - startTs) / hopDur);
              const eased = easeInOut(raw);
              if (seg.tubeGeo.index) {
                seg.tubeGeo.setDrawRange(0, Math.floor(eased * seg.totalCount));
              }
              lookupOrb.position.copy(seg.curve.getPoint(eased));
              studio.requestRender();

              if (raw < 1) {
                activeRafs.push(window.requestAnimationFrame(tick));
              } else {
                setLookAt(segIdx);
                if (segIdx < segments.length - 1) {
                  activeTimers.push(window.setTimeout(() => runSegment(segIdx + 1), 260));
                } else {
                  cone.visible = true;
                  studio.requestRender();
                }
              }
            };
            activeRafs.push(window.requestAnimationFrame(tick));
          };

          // Wait for block to finish dropping onto HASH tray (~870ms + settle), then trace pointer from HASH -> bucket
          activeTimers.push(window.setTimeout(() => runSegment(0), 1050));
        } else {
          setLookAt(lookPath.length - 1);
        }
      } else {
        lookBadge.visible = false;
      }

      clashBadge.visible = Boolean(over) && !animate;
      if (over) clashBadge.position.set(slotX(over.index), DECK_Y + 2.65, TABLE_Z);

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
      clearTimers();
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
            { color: '#0369A1', label: 'Table entry' },
            { color: '#92400E', label: 'Collision / Rehash' },
          ]
        : [
            { color: '#1E293B', label: 'Bit = 0' },
            { color: '#047857', label: 'Bit = 1' },
            { color: '#92400E', label: 'Checked' },
          ],
      minVisibleW: 15.6,
      minVisibleH: 9.0,
      cameraTarget: new THREE.Vector3(0, 1.15, 0),
      ariaLabel: behind ? 'Interactive 3D hash table resize visualization' : 'Interactive 3D Bloom filter visualization',
      onFontsReady: () => redrawQueue.forEach((fn) => fn()),
      onStepFrame: (dt, reduced) => animateBlocks(blockMap, dt, reduced),
    },
    null
  );

  if (!studio) return { show() {}, destroy() {} };
  const { scene, maxAniso, track } = studio;

  const addBoardAt = (w, d, zPos, deckColor, plinthColor) => {
    const shadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(w + 2, d + 2)),
      track(new THREE.MeshBasicMaterial({ map: studio._contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.002, zPos);
    scene.add(shadow);

    const before = scene.children.length;
    createStudioPedestal(studio, { width: w, depth: d, deckColor, plinthColor });
    for (let i = before; i < scene.children.length; i++) {
      scene.children[i].position.z = zPos;
    }
  };

  if (behind) {
    addBoardAt(cells * PITCH + 1.4, 2.75, FRONT_Z, 0x93c5fd, 0x1e40af);
    addBoardAt(behind.cells * PITCH + 1.4, 2.75, BACK_Z, 0xc4b5fd, 0x5b21b6);
  } else {
    addBoardAt(cells * PITCH + 1.4, 3.2, 0, 0x99f6e4, 0x0f766e);
  }

  const frontSlotX = addCellPads(studio, redrawQueue, cells, PITCH, FRONT_Z, {
    maxAniso,
    slotW: 1.38,
    padColor: 0xffffff,
    padMetalness: 0.08,
    padRoughness: 0.32,
    markerZ: FRONT_Z + (behind ? 1.85 : 2.05),
  });
  const backSlotX = behind
    ? addCellPads(studio, redrawQueue, behind.cells, PITCH, BACK_Z, {
        maxAniso,
        slotW: 1.38,
        padColor: 0xffffff,
        padMetalness: 0.08,
        padRoughness: 0.32,
        markerZ: BACK_Z + 1.82,
      })
    : null;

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
