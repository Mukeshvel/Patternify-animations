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
  neutral: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0369A1') },
  walk: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  fresh: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  found: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#047857'), collar: new THREE.Color('#065F46') },
  off: { body: new THREE.Color('#6366F1'), cap: new THREE.Color('#4338CA'), collar: new THREE.Color('#312E81') },
  dead: { body: new THREE.Color('#F43F5E'), cap: new THREE.Color('#BE123C'), collar: new THREE.Color('#881337') },
  cur: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  prev: { body: new THREE.Color('#14B8A6'), cap: new THREE.Color('#0F766E'), collar: new THREE.Color('#115E59') },
  next: { body: new THREE.Color('#EC4899'), cap: new THREE.Color('#BE185D'), collar: new THREE.Color('#831843') },
  slow: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0369A1') },
  fast: { body: new THREE.Color('#EC4899'), cap: new THREE.Color('#BE185D'), collar: new THREE.Color('#831843') },
};

const BLOCK_W = 1.18;
const BLOCK_H = 0.96;
const BLOCK_D = 1.18;
const DECK_Y = 0.6;
const BAY_H = 0.055;

function createArrowMesh(studio, p0, p1, colorHex, { curvedArc = 0, radius = 0.055 } = {}) {
  const { track } = studio;
  const g = new THREE.Group();
  const mat = track(new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.55, roughness: 0.32 }));

  const dir = p1.clone().sub(p0);
  const len = dir.length();
  if (len < 0.05) return g;

  if (curvedArc > 0.05) {
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    mid.y += curvedArc;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    const tube = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, radius, 10, false)), mat);
    tube.castShadow = true;
    g.add(tube);

    const tangent = curve.getTangent(1).normalize();
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(radius * 2.5, radius * 4.5, 16)), mat);
    cone.position.copy(p1);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    g.add(cone);
  } else {
    const unit = dir.clone().normalize();
    const shaftLen = Math.max(0.05, len - 0.22);
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius, shaftLen, 12)), mat);
    shaft.position.copy(p0).addScaledVector(unit, shaftLen / 2);
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    shaft.castShadow = true;
    g.add(shaft);

    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(radius * 2.6, 0.24, 16)), mat);
    cone.position.copy(p1).addScaledVector(unit, -0.1);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    g.add(cone);
  }
  return g;
}

export function createLinkedList3DScene(container, valuesById, { double = false } = {}) {
  const ids = Object.keys(valuesById);
  const nodeMap = new Map();
  const redrawQueue = [];
  const linkGroup = new THREE.Group();
  let linkDisposables = [];
  let headBadge;
  let tailBadge;
  let walkBadge;
  let nullEndBadge;
  let walkTimer = 0;

  const studio = createStudio3D(container, {
    legend: double
      ? [
          { color: '#0EA5E9', label: 'Node / next' },
          { color: '#14B8A6', label: 'back (prev)' },
          { color: '#8B5CF6', label: 'Updated link' },
          { color: '#F43F5E', label: 'Removed' },
        ]
      : [
          { color: '#0EA5E9', label: 'List node' },
          { color: '#F59E0B', label: 'Walking' },
          { color: '#8B5CF6', label: 'New link' },
          { color: '#F43F5E', label: 'Removed' },
        ],
    minVisibleW: 15.5,
    minVisibleH: 9.0,
    cameraTarget: new THREE.Vector3(0, 1.15, 0),
    ariaLabel: 'Interactive 3D linked list visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

      for (const n of nodeMap.values()) {
        n.grp.visible = n.visible;
        if (!n.visible) continue;
        if (reduced) {
          n.grp.position.copy(n.targetPos);
        } else if (n.grp.position.distanceTo(n.targetPos) > 0.004) {
          n.grp.position.lerp(n.targetPos, alpha);
          anim = true;
        } else {
          n.grp.position.copy(n.targetPos);
        }

        const pal = PALETTES[n.role] || PALETTES.neutral;
        const diff =
          Math.abs(n.bodyMat.color.r - pal.body.r) +
          Math.abs(n.bodyMat.color.g - pal.body.g) +
          Math.abs(n.bodyMat.color.b - pal.body.b);
        if (diff > 0.004) {
          n.bodyMat.color.lerp(pal.body, alpha);
          n.capMat.color.lerp(pal.cap, alpha);
          n.collarMat.color.lerp(pal.collar, alpha);
          anim = true;
        } else {
          n.bodyMat.color.copy(pal.body);
          n.capMat.color.copy(pal.cap);
          n.collarMat.color.copy(pal.collar);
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

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(16, 8)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: 13.6, depth: 5.4, deckColor: 0xc7d2fe, plinthColor: 0x334155 });
  scene.add(linkGroup);

  const collarGeo = track(createChamferedRectGeometry(BLOCK_W + 0.12, BAY_H, BLOCK_D + 0.12, 0.1, 0.01));
  const bodyGeo = track(createChamferedRectGeometry(BLOCK_W, BLOCK_H, BLOCK_D, 0.12, 0.025));
  const capGeo = track(createChamferedRectGeometry(BLOCK_W - 0.14, 0.048, BLOCK_D - 0.14, 0.08, 0.012));

  ids.forEach((id) => {
    const grp = new THREE.Group();
    grp.visible = false;
    scene.add(grp);

    const pal = PALETTES.neutral;
    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: pal.body.clone(),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.14,
        roughness: 0.4,
        clearcoat: 0.22,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.34 }));
    const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.48, roughness: 0.36 }));

    grp.add(new THREE.Mesh(collarGeo, collarMat));
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = BAY_H;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = BAY_H + BLOCK_H - 0.008;
    grp.add(cap);

    const val = valuesById[id];
    const fLbl = createLabelTexture(val, '#FFFFFF', { maxAniso });
    const tLbl = createLabelTexture(val, '#FFFFFF', { borderTick: true, maxAniso });
    track(fLbl.texture);
    track(tLbl.texture);
    redrawQueue.push(fLbl.redraw, tLbl.redraw);

    const fDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.76, 0.76)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    fDecal.position.set(0, BAY_H + BLOCK_H * 0.54, BLOCK_D / 2 + 0.032);
    grp.add(fDecal);

    const tDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.76, 0.76)),
      track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    tDecal.rotation.x = -Math.PI / 2;
    tDecal.position.set(0, BAY_H + BLOCK_H + 0.048, 0);
    grp.add(tDecal);

    nodeMap.set(id, { id, val, grp, bodyMat, capMat, collarMat, targetPos: new THREE.Vector3(), visible: false, role: 'neutral' });
  });

  headBadge = createPointerBadge3D(studio, redrawQueue, { label: 'head', color: 0x6d28d9, width: 1.05, mono: true, stemLen: 0.24 });
  tailBadge = createPointerBadge3D(studio, redrawQueue, { label: 'tail', color: 0x0f766e, width: 1.0, mono: true, stemLen: 0.24 });
  walkBadge = createPointerBadge3D(studio, redrawQueue, { label: 'visit', color: 0xf59e0b, width: 1.05, stemLen: 0.24 });
  nullEndBadge = createPointerBadge3D(studio, redrawQueue, { label: 'null', color: 0x475569, width: 0.92, height: 0.46, withStem: false, mono: true });
  headBadge.visible = false;
  tailBadge.visible = false;
  walkBadge.visible = false;
  nullEndBadge.visible = false;

  studio.compile();

  const clearLinks = () => {
    while (linkGroup.children.length) linkGroup.remove(linkGroup.children[0]);
    linkDisposables.forEach((d) => d.dispose());
    linkDisposables = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      window.clearTimeout(walkTimer);
      clearLinks();

      const {
        row = null,
        rows = null,
        off = {},
        next = {},
        back = {},
        head = null,
        tail = null,
        walk = [],
        fresh = [],
        freshBack = [],
        dead = [],
      } = state;

      const freshSet = new Set(fresh);
      const freshBackSet = new Set(freshBack);
      const deadSet = new Set(dead);

      const posMap = new Map();
      const activeRows = rows || (row ? [row] : []);
      const rowCount = activeRows.length;

      activeRows.forEach((rIds, rIdx) => {
        const z = rowCount === 2 ? (rIdx === 0 ? -1.45 : 1.45) : 0;
        const pitch = rIds.length > 5 ? 2.05 : 2.55;
        rIds.forEach((id, cIdx) => {
          const x = (cIdx - (rIds.length - 1) / 2) * pitch;
          posMap.set(id, { pos: new THREE.Vector3(x, DECK_Y, z), isOff: false });
        });
      });

      Object.entries(off).forEach(([id, yOff]) => {
        const yLift = yOff > 200 ? 1.55 : -1.55;
        posMap.set(id, { pos: new THREE.Vector3(0, DECK_Y + (yLift > 0 ? 0.45 : 0), yLift), isOff: true });
      });

      const applyWalkStep = (walkIdx) => {
        const activeWalk = walkIdx >= 0 ? walk.slice(0, walkIdx + 1) : [];
        const walkSet = new Set(activeWalk);

        nodeMap.forEach((n, id) => {
          const entry = posMap.get(id);
          if (!entry) {
            n.visible = false;
            return;
          }
          const wasVis = n.visible;
          n.visible = true;
          n.targetPos.copy(entry.pos);
          if (intro || !animate || !wasVis) n.grp.position.copy(entry.pos);

          if (deadSet.has(id)) n.role = 'dead';
          else if (walkSet.has(id)) n.role = 'walk';
          else if (freshSet.has(id)) n.role = 'fresh';
          else if (entry.isOff) n.role = 'off';
          else n.role = 'neutral';

          if (intro || !animate) {
            const pal = PALETTES[n.role];
            n.bodyMat.color.copy(pal.body);
            n.capMat.color.copy(pal.cap);
            n.collarMat.color.copy(pal.collar);
          }
        });

        const curWalkId = activeWalk.length ? activeWalk[activeWalk.length - 1] : null;
        if (curWalkId && posMap.has(curWalkId)) {
          const p = posMap.get(curWalkId).pos;
          walkBadge.visible = true;
          walkBadge.position.set(p.x, p.y + 1.85, p.z);
        } else {
          walkBadge.visible = false;
        }
        studio.requestRender();
      };

      // Build 3D pointer arrows for next and back links
      const linkStudio = {
        track: (d) => {
          linkDisposables.push(d);
          return d;
        },
      };

      Object.entries(next).forEach(([u, v]) => {
        if (!v || !posMap.has(u) || !posMap.has(v)) return;
        const pu = posMap.get(u).pos;
        const pv = posMap.get(v).pos;
        const isDiag = Math.abs(pu.z - pv.z) > 0.2;
        const p0 = pu.clone().add(new THREE.Vector3(isDiag ? 0 : BLOCK_W / 2 + 0.04, 0.56, 0));
        const p1 = pv.clone().add(new THREE.Vector3(isDiag ? 0 : -(BLOCK_W / 2 + 0.04), 0.56, 0));
        const isFresh = freshSet.has(u);
        const arrow = createArrowMesh(linkStudio, p0, p1, isFresh ? 0x8b5cf6 : 0x0284c7, {
          curvedArc: isDiag || Math.abs(pu.x - pv.x) > 3.2 ? 0.55 : 0,
        });
        linkGroup.add(arrow);
      });

      if (double) {
        Object.entries(back).forEach(([u, v]) => {
          if (!v || !posMap.has(u) || !posMap.has(v)) return;
          const pu = posMap.get(u).pos;
          const pv = posMap.get(v).pos;
          const p0 = pu.clone().add(new THREE.Vector3(-(BLOCK_W / 2 + 0.04), 0.34, 0.26));
          const p1 = pv.clone().add(new THREE.Vector3(BLOCK_W / 2 + 0.04, 0.34, 0.26));
          const isFreshB = freshBackSet.has(u);
          const arrow = createArrowMesh(linkStudio, p0, p1, isFreshB ? 0x8b5cf6 : 0x14b8a6, { radius: 0.042 });
          linkGroup.add(arrow);
        });
      }

      if (head && posMap.has(head)) {
        const hp = posMap.get(head).pos;
        headBadge.visible = true;
        headBadge.position.set(hp.x, hp.y + 1.85, hp.z - 0.25);
      } else {
        headBadge.visible = false;
      }

      if (double && tail && posMap.has(tail)) {
        const tp = posMap.get(tail).pos;
        tailBadge.visible = true;
        tailBadge.position.set(tp.x, tp.y + 1.85, tp.z + 0.25);
        nullEndBadge.visible = true;
        nullEndBadge.position.set(tp.x + 1.45, tp.y + 0.32, tp.z);
      } else {
        tailBadge.visible = false;
        const lastRow = activeRows[0] || [];
        const tailId = lastRow[lastRow.length - 1];
        if (tailId && posMap.has(tailId) && next[tailId] === null) {
          const tp = posMap.get(tailId).pos;
          nullEndBadge.visible = true;
          nullEndBadge.position.set(tp.x + 1.45, tp.y + 0.32, tp.z);
        } else {
          nullEndBadge.visible = false;
        }
      }

      if (walk.length > 1 && animate) {
        let idx = 0;
        const stepW = () => {
          applyWalkStep(idx);
          if (idx < walk.length - 1) {
            idx++;
            walkTimer = window.setTimeout(stepW, 900);
          }
        };
        stepW();
      } else {
        applyWalkStep(walk.length - 1);
      }

      const headLbl = head ? valuesById[head] : '–';
      studio.setReadout(
        `<span>head → <strong style="color:#6D28D9;">${headLbl}</strong>${double && tail ? ` · tail → <strong style="color:#0F766E;">${valuesById[tail]}</strong>` : ''}</span>`,
        `<span>nodes = <strong>${activeRows.flat().length}</strong></span><span style="color:#CBD5E1;">·</span><span>${double ? 'doubly linked' : 'singly linked'}</span>`
      );
    },
    destroy() {
      window.clearTimeout(walkTimer);
      clearLinks();
      studio.dispose();
    },
  };
}

export function createPointerList3DScene(container, cfg) {
  const { labels } = cfg;
  const ids = Object.keys(labels);
  const PITCH = ids.length > 4 ? 1.95 : 2.55;
  const slotX = (i) => (i - (ids.length - 1) / 2) * PITCH;
  const cursorPosX = (key) => {
    if (key === 'before') return slotX(0) - PITCH * 0.72;
    if (key === 'after') return slotX(ids.length - 1) + PITCH * 0.72;
    const idx = ids.indexOf(key);
    return idx >= 0 ? slotX(idx) : slotX(0);
  };

  const nodes = [];
  const redrawQueue = [];
  const linkGroup = new THREE.Group();
  let linkDisposables = [];
  const cursorBadges = {};
  const cursorTargets = {};
  const cursorPos = {};
  const cursorVel = {};

  const studio = createStudio3D(container, {
    legend: Object.entries(cfg.cursors || {}).map(([k, v]) => ({
      color: v.tone === 'tag--coral' ? '#F59E0B' : v.tone === 'tag--pink' ? '#EC4899' : '#0EA5E9',
      label: k,
    })),
    minVisibleW: 16.0,
    ariaLabel: 'Interactive 3D pointer list visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      for (const k of Object.keys(cursorBadges)) {
        const b = cursorBadges[k];
        const t = cursorTargets[k];
        b.visible = Boolean(t);
        if (!t) continue;
        const tx = cursorPosX(t);
        if (reduced) {
          cursorPos[k] = tx;
          cursorVel[k] = 0;
        } else if (Math.abs(tx - cursorPos[k]) > 0.002 || Math.abs(cursorVel[k]) > 0.002) {
          cursorVel[k] += ((tx - cursorPos[k]) * 140 - cursorVel[k] * 22.5) * dt;
          cursorPos[k] += cursorVel[k] * dt;
          anim = true;
        } else {
          cursorPos[k] = tx;
          cursorVel[k] = 0;
        }
        b.position.x = cursorPos[k];
      }

      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const n of nodes) {
        const pal = PALETTES[n.role] || PALETTES.neutral;
        const diff =
          Math.abs(n.bodyMat.color.r - pal.body.r) +
          Math.abs(n.bodyMat.color.g - pal.body.g) +
          Math.abs(n.bodyMat.color.b - pal.body.b);
        if (diff > 0.004) {
          n.bodyMat.color.lerp(pal.body, alpha);
          n.capMat.color.lerp(pal.cap, alpha);
          anim = true;
        } else {
          n.bodyMat.color.copy(pal.body);
          n.capMat.color.copy(pal.cap);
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

  const platformW = ids.length * PITCH + 2.2;
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 4, 6)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: platformW, depth: 3.4, deckColor: 0xc7d2fe, plinthColor: 0x334155 });
  scene.add(linkGroup);

  const collarGeo = track(createChamferedRectGeometry(BLOCK_W + 0.12, BAY_H, BLOCK_D + 0.12, 0.1, 0.01));
  const bodyGeo = track(createChamferedRectGeometry(BLOCK_W, BLOCK_H, BLOCK_D, 0.12, 0.025));
  const capGeo = track(createChamferedRectGeometry(BLOCK_W - 0.14, 0.048, BLOCK_D - 0.14, 0.08, 0.012));

  ids.forEach((id, idx) => {
    const grp = new THREE.Group();
    grp.position.set(slotX(idx), DECK_Y, 0);
    scene.add(grp);

    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: PALETTES.neutral.body.clone(),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.14,
        roughness: 0.4,
        clearcoat: 0.22,
      })
    );
    const capMat = track(new THREE.MeshStandardMaterial({ color: PALETTES.neutral.cap.clone(), metalness: 0.22, roughness: 0.34 }));
    grp.add(new THREE.Mesh(collarGeo, track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.48, roughness: 0.36 }))));

    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = BAY_H;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = BAY_H + BLOCK_H - 0.008;
    grp.add(cap);

    const fLbl = createLabelTexture(labels[id], '#FFFFFF', { maxAniso });
    track(fLbl.texture);
    redrawQueue.push(fLbl.redraw);
    const decal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.76, 0.76)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    decal.position.set(0, BAY_H + BLOCK_H * 0.54, BLOCK_D / 2 + 0.032);
    grp.add(decal);

    nodes.push({ id, idx, pos: grp.position, role: 'neutral', bodyMat, capMat });
  });

  Object.entries(cfg.cursors || {}).forEach(([k, v], i) => {
    const color = v.tone === 'tag--coral' ? 0xf59e0b : v.tone === 'tag--pink' ? 0xec4899 : 0x0284c7;
    cursorBadges[k] = createPointerBadge3D(studio, redrawQueue, { label: k, color, width: 1.0, mono: true, stemLen: 0.22 });
    cursorBadges[k].position.set(slotX(0), 1.9 + i * 0.52, i === 0 ? -0.25 : 0.25);
    cursorBadges[k].visible = false;
    cursorPos[k] = slotX(0);
    cursorVel[k] = 0;
  });

  const nullBadge = createPointerBadge3D(studio, redrawQueue, { label: 'null', color: 0x475569, width: 0.9, height: 0.45, withStem: false, mono: true });
  nullBadge.visible = false;

  studio.compile();

  const clearLinks = () => {
    while (linkGroup.children.length) linkGroup.remove(linkGroup.children[0]);
    linkDisposables.forEach((d) => d.dispose());
    linkDisposables = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      clearLinks();
      const { next = {}, head = null, cursors = {}, found = null, say = null } = state;

      for (const k of Object.keys(cursorBadges)) {
        cursorTargets[k] = cursors[k] || null;
        if ((intro || !animate) && cursorTargets[k]) {
          cursorPos[k] = cursorPosX(cursorTargets[k]);
          cursorVel[k] = 0;
        }
      }

      const linkStudio = {
        track: (d) => {
          linkDisposables.push(d);
          return d;
        },
      };

      let hasLoop = false;
      Object.entries(next).forEach(([u, v]) => {
        if (!v) return;
        const iu = ids.indexOf(u);
        const iv = ids.indexOf(v);
        if (iu < 0 || iv < 0) return;
        const pu = nodes[iu].pos;
        const pv = nodes[iv].pos;
        const isBackJump = iv < iu && iu - iv > 1;
        if (isBackJump) hasLoop = true;
        const p0 = pu.clone().add(new THREE.Vector3(iv > iu ? BLOCK_W / 2 + 0.04 : -(BLOCK_W / 2 + 0.04), 0.56, 0));
        const p1 = pv.clone().add(new THREE.Vector3(iv > iu ? -(BLOCK_W / 2 + 0.04) : BLOCK_W / 2 + 0.04, 0.56, 0));
        const arrow = createArrowMesh(linkStudio, p0, p1, isBackJump ? 0x8b5cf6 : iv < iu ? 0x7c3aed : 0x0284c7, {
          curvedArc: isBackJump ? 1.45 : 0,
        });
        linkGroup.add(arrow);
      });

      const lastId = ids[ids.length - 1];
      if (next[lastId] === null) {
        nullBadge.visible = true;
        nullBadge.position.set(slotX(ids.length - 1) + 1.35, DECK_Y + 0.32, 0);
      } else {
        nullBadge.visible = false;
      }

      nodes.forEach((n) => {
        if (found && cursors.slow === n.id && cursors.fast === n.id) n.role = 'found';
        else if (cursors.fast === n.id) n.role = 'fast';
        else if (cursors.slow === n.id || cursors.cur === n.id) n.role = cursors.cur ? 'cur' : 'slow';
        else if (cursors.prev === n.id) n.role = 'prev';
        else if (cursors.next === n.id) n.role = 'next';
        else n.role = 'neutral';

        if (intro || !animate) {
          const pal = PALETTES[n.role];
          n.bodyMat.color.copy(pal.body);
          n.capMat.color.copy(pal.cap);
        }
      });

      const msg = say?.text || (hasLoop ? 'Cycle: 60 → 30' : head ? `head → ${labels[head]}` : 'Linked list');
      studio.setReadout(
        `<span style="color:#5E4496;">${msg}</span>`,
        `<span>nodes = <strong>${ids.length}</strong></span><span style="color:#CBD5E1;">·</span><span>${hasLoop ? 'cycle present' : 'linear'}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      clearLinks();
      studio.dispose();
    },
  };
}
