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
  neutral: { body: new THREE.Color('#0369A1'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#0C4A6E') },
  walk: { body: new THREE.Color('#92400E'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  fresh: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  found: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  off: { body: new THREE.Color('#3730A3'), cap: new THREE.Color('#4338CA'), collar: new THREE.Color('#312E81') },
  dead: { body: new THREE.Color('#991B1B'), cap: new THREE.Color('#B91C1C'), collar: new THREE.Color('#7F1D1D') },
  slow: { body: new THREE.Color('#075985'), cap: new THREE.Color('#0369A1'), collar: new THREE.Color('#082F49') },
  fast: { body: new THREE.Color('#9D174D'), cap: new THREE.Color('#BE185D'), collar: new THREE.Color('#831843') },
};

const DECK_Y = 0.6;
const BAY_H = 0.055;
const PITCH_2D = 137.5;

function createArrowMesh(
  studio,
  p0,
  p1,
  colorHex,
  { curvedArc = 0, curvedZ = 0, radius = 0.05, opacity = 1 } = {}
) {
  const { track } = studio;
  const g = new THREE.Group();
  const isTrans = opacity < 0.99;
  const mat = track(
    new THREE.MeshStandardMaterial({
      color: colorHex,
      metalness: 0.45,
      roughness: 0.36,
      transparent: isTrans,
      opacity,
    })
  );

  const dir = p1.clone().sub(p0);
  const len = dir.length();
  if (len < 0.05) return g;

  if (Math.abs(curvedArc) > 0.05 || Math.abs(curvedZ) > 0.05) {
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    mid.y += curvedArc;
    mid.z += curvedZ;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    const tube = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 28, radius, 10, false)), mat);
    tube.castShadow = !isTrans;
    g.add(tube);

    const tangent = curve.getTangent(1).normalize();
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(radius * 2.5, radius * 4.6, 16)), mat);
    cone.position.copy(p1).addScaledVector(tangent, -radius * 1.4);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    g.add(cone);
  } else {
    const unit = dir.clone().normalize();
    const shaftLen = Math.max(0.05, len - 0.24);
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius, shaftLen, 12)), mat);
    shaft.position.copy(p0).addScaledVector(unit, shaftLen / 2);
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    shaft.castShadow = !isTrans;
    g.add(shaft);

    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(radius * 2.6, 0.25, 16)), mat);
    cone.position.copy(p1).addScaledVector(unit, -0.11);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    g.add(cone);
  }
  return g;
}

function createCompartmentNode(studio, redrawQueue, val, addr, { double = false, maxAniso = 4 } = {}) {
  const { track } = studio;
  const grp = new THREE.Group();
  const w = double ? 1.68 : 1.48;
  const h = 0.92;
  const d = double ? 1.16 : 1.12;

  const ceramic = studio._ceramic;
  const pal = PALETTES.neutral;
  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: pal.body.clone(),
      map: ceramic.albedo,
      roughnessMap: ceramic.roughness,
      metalness: 0.14,
      roughness: 0.4,
      clearcoat: 0.22,
      transparent: true,
      opacity: 1,
    })
  );
  const capMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.cap.clone(),
      metalness: 0.22,
      roughness: 0.34,
      transparent: true,
      opacity: 1,
    })
  );
  const collarMat = track(
    new THREE.MeshStandardMaterial({
      color: pal.collar.clone(),
      metalness: 0.48,
      roughness: 0.36,
      transparent: true,
      opacity: 1,
    })
  );
  const cellMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.35,
      roughness: 0.42,
      transparent: true,
      opacity: 0.85,
    })
  );
  const portMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.65,
      roughness: 0.25,
      transparent: true,
      opacity: 1,
    })
  );

  const collarGeo = track(createChamferedRectGeometry(w + 0.1, BAY_H, d + 0.1, 0.1, 0.01));
  const bodyGeo = track(createChamferedRectGeometry(w, h, d, 0.12, 0.025));
  const capGeo = track(createChamferedRectGeometry(w - 0.14, 0.045, d - 0.14, 0.08, 0.012));

  grp.add(new THREE.Mesh(collarGeo, collarMat));
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = BAY_H;
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = BAY_H + h - 0.008;
  grp.add(cap);

  // Pointer compartment bays on top + side sockets
  const cellW = double ? 0.34 : 0.42;
  const cellGeo = track(new THREE.BoxGeometry(cellW, 0.055, d - 0.28));
  const nextCellX = w / 2 - cellW / 2 - 0.09;
  const nextCell = new THREE.Mesh(cellGeo, cellMat);
  nextCell.position.set(nextCellX, BAY_H + h + 0.022, 0);
  grp.add(nextCell);

  const studGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.07, 14));
  const nextStud = new THREE.Mesh(studGeo, portMat);
  nextStud.rotation.z = Math.PI / 2;
  nextStud.position.set(w / 2 + 0.02, BAY_H + h * 0.56, double ? -0.22 : 0);
  grp.add(nextStud);

  if (double) {
    const prevCellX = -w / 2 + cellW / 2 + 0.09;
    const prevCell = new THREE.Mesh(cellGeo, cellMat);
    prevCell.position.set(prevCellX, BAY_H + h + 0.022, 0);
    grp.add(prevCell);

    const prevStud = new THREE.Mesh(studGeo, portMat);
    prevStud.rotation.z = Math.PI / 2;
    prevStud.position.set(-w / 2 - 0.02, BAY_H + h * 0.38, 0.22);
    grp.add(prevStud);
  }

  // Value label (shifted to data compartment)
  const dataOffsetX = double ? 0 : -0.18;
  const fLbl = createLabelTexture(val, '#000000', { maxAniso });
  const tLbl = createLabelTexture(val, '#000000', { borderTick: true, maxAniso });
  track(fLbl.texture);
  track(tLbl.texture);
  redrawQueue.push(fLbl.redraw, tLbl.redraw);

  const fDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.68, 0.68)),
    track(
      new THREE.MeshBasicMaterial({
        map: fLbl.texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    )
  );
  fDecal.position.set(dataOffsetX, BAY_H + h * 0.56, d / 2 + 0.032);
  grp.add(fDecal);

  const tDecal = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.66, 0.66)),
    track(
      new THREE.MeshBasicMaterial({
        map: tLbl.texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    )
  );
  tDecal.rotation.x = -Math.PI / 2;
  tDecal.position.set(dataOffsetX, BAY_H + h + 0.048, 0);
  grp.add(tDecal);

  // Optional memory address plate on the front-lower plinth of the node
  if (addr) {
    const aLbl = createLabelTexture(addr, '#000000', { maxAniso, mono: true });
    track(aLbl.texture);
    redrawQueue.push(aLbl.redraw);
    const aDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.62, 0.24)),
      track(
        new THREE.MeshBasicMaterial({
          map: aLbl.texture,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
        })
      )
    );
    aDecal.position.set(0, BAY_H + 0.14, d / 2 + 0.036);
    grp.add(aDecal);
  }

  return {
    grp,
    w,
    h,
    d,
    bodyMat,
    capMat,
    collarMat,
    cellMat,
    portMat,
    fDecalMat: fDecal.material,
    tDecalMat: tDecal.material,
  };
}

export function createLinkedList3DScene(container, valuesById, { double = false, addrs = null } = {}) {
  const ids = Object.keys(valuesById);
  const nodeMap = new Map();
  const redrawQueue = [];
  const linkGroup = new THREE.Group();
  let linkDisposables = [];
  let headBadge;
  let tailBadge;
  let walkBadge;
  let prevBadge;
  let nullEndBadge;
  let nullBackBadge;
  let walkTimer = 0;

  const targetHeadPos = new THREE.Vector3();
  const targetTailPos = new THREE.Vector3();
  const targetWalkPos = new THREE.Vector3();
  const targetPrevPos = new THREE.Vector3();

  const studio = createStudio3D(container, {
    legend: double
      ? [
          { color: '#1E3A8A', label: 'next' },
          { color: '#0F766E', label: 'prev' },
          { color: '#6D28D9', label: 'Rewired' },
          { color: '#F43F5E', label: 'Unhooked' },
        ]
      : [
          { color: '#1E3A8A', label: 'next ptr' },
          { color: '#F59E0B', label: 'Visiting' },
          { color: '#6D28D9', label: 'Rewired' },
          { color: '#F43F5E', label: 'Bypassed' },
        ],
    minVisibleW: 16.5,
    minVisibleH: 9.8,
    cameraTarget: new THREE.Vector3(0, 1.15, 0),
    ariaLabel: 'Interactive 3D linked list visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 9.5;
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

        const targetOp = n.faded ? 0.48 : 1;
        if (Math.abs(n.bodyMat.opacity - targetOp) > 0.01) {
          const nextOp = reduced ? targetOp : THREE.MathUtils.lerp(n.bodyMat.opacity, targetOp, alpha);
          n.bodyMat.opacity = nextOp;
          n.capMat.opacity = nextOp;
          n.collarMat.opacity = nextOp;
          n.cellMat.opacity = nextOp * 0.85;
          n.portMat.opacity = nextOp;
          n.fDecalMat.opacity = nextOp;
          n.tDecalMat.opacity = nextOp;
          anim = true;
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

      const lerpBadge = (badge, target) => {
        if (!badge || !badge.visible) return;
        if (reduced) {
          badge.position.copy(target);
        } else if (badge.position.distanceTo(target) > 0.004) {
          badge.position.lerp(target, alpha);
          anim = true;
        } else {
          badge.position.copy(target);
        }
      };

      lerpBadge(headBadge, targetHeadPos);
      lerpBadge(tailBadge, targetTailPos);
      lerpBadge(walkBadge, targetWalkPos);
      lerpBadge(prevBadge, targetPrevPos);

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
  studio._ceramic = ceramic;

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(17, 9)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: 15.2, depth: 6.8, deckColor: 0xc7d2fe, plinthColor: 0x334155 });
  createStandingIndexMarkers(studio, redrawQueue, [double ? 'DOUBLY LINKED LIST' : 'LINKED LIST'], {
    getPos: () => new THREE.Vector3(0, 0.02, 3.4 + 0.56),
    plaqueW: 2.35,
    plaqueH: 0.48,
  });
  scene.add(linkGroup);

  ids.forEach((id) => {
    const built = createCompartmentNode(studio, redrawQueue, valuesById[id], addrs?.[id] || null, {
      double,
      maxAniso,
    });
    built.grp.visible = false;
    scene.add(built.grp);
    nodeMap.set(id, {
      id,
      val: valuesById[id],
      ...built,
      targetPos: new THREE.Vector3(),
      visible: false,
      faded: false,
      role: 'neutral',
    });
  });

  // Staggered non-overlapping badge tiers:
  // Tier 1 (back-top): head, tail
  // Tier 1b (front-top): prev
  // Tier 2 (high center): cur / visit
  headBadge = createPointerBadge3D(studio, redrawQueue, { label: 'head', color: 0x6d28d9, width: 1.04, mono: true, stemLen: 0.24 });
  tailBadge = createPointerBadge3D(studio, redrawQueue, { label: 'tail', color: 0x0f766e, width: 0.98, mono: true, stemLen: 0.24 });
  prevBadge = createPointerBadge3D(studio, redrawQueue, { label: 'prev', color: 0xe11d48, width: 0.98, mono: true, stemLen: 0.24 });
  walkBadge = createPointerBadge3D(studio, redrawQueue, { label: 'cur', color: 0xd97706, width: 0.98, mono: true, stemLen: 0.56 });
  nullEndBadge = createPointerBadge3D(studio, redrawQueue, { label: 'null', color: 0x334155, width: 0.92, height: 0.46, withStem: false, mono: true });
  nullBackBadge = createPointerBadge3D(studio, redrawQueue, { label: 'null', color: 0x334155, width: 0.92, height: 0.46, withStem: false, mono: true });

  headBadge.visible = false;
  tailBadge.visible = false;
  prevBadge.visible = false;
  walkBadge.visible = false;
  nullEndBadge.visible = false;
  nullBackBadge.visible = false;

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
        prev = null,
        walk = [],
        fresh = [],
        freshBack = [],
        dead = [],
      } = state;

      const freshSet = new Set(Array.isArray(fresh) ? fresh : []);
      const freshBackSet = new Set(Array.isArray(freshBack) ? freshBack : []);
      const deadSet = new Set(Array.isArray(dead) ? dead : []);
      const walkArr = Array.isArray(walk) ? walk : walk ? [walk] : [];

      const posMap = new Map();
      const activeRows = rows || (row ? [row] : []);
      const primaryRow = activeRows[0] || [];
      const hasOff = Object.keys(off).length > 0;
      const maxLen = Math.max(primaryRow.length, 1);
      const pitch3D = maxLen > 5 ? 2.25 : 2.75;
      const cx2d = ((primaryRow.length - 1) / 2) * PITCH_2D;

      const mainZ = activeRows.length === 2 ? -1.45 : 0;

      activeRows.forEach((rIds, rIdx) => {
        const z = activeRows.length === 2 ? (rIdx === 0 ? -1.45 : 1.45) : mainZ;
        const rowCx = ((rIds.length - 1) / 2) * PITCH_2D;
        rIds.forEach((id, cIdx) => {
          const x = (cIdx * PITCH_2D - rowCx) * (pitch3D / PITCH_2D);
          posMap.set(id, { pos: new THREE.Vector3(x, DECK_Y, z), isOff: false });
        });
      });

      // Map 2D off-row X coordinates accurately onto the back lane so merge-sorted-lists & unhooked nodes line up
      Object.entries(off).forEach(([id, x2d]) => {
        const x = (x2d - cx2d) * (pitch3D / PITCH_2D);
        const isDead = deadSet.has(id);
        posMap.set(id, {
          pos: new THREE.Vector3(x, DECK_Y + (isDead ? -0.14 : 0), -2.0),
          isOff: true,
        });
      });

      const applyWalkStep = (walkIdx) => {
        const activeWalk = walkIdx >= 0 ? walkArr.slice(0, walkIdx + 1) : [];
        const walkSet = new Set(activeWalk);

        nodeMap.forEach((n, id) => {
          const entry = posMap.get(id);
          if (!entry) {
            n.visible = false;
            return;
          }
          const wasVis = n.visible;
          n.visible = true;
          n.faded = deadSet.has(id);
          n.targetPos.copy(entry.pos);
          if (intro || !animate || !wasVis) {
            n.grp.position.copy(entry.pos);
            if (!wasVis && animate && !intro) {
              n.grp.position.y += 1.25;
            }
          }

          if (deadSet.has(id)) n.role = 'dead';
          else if (walkSet.has(id)) n.role = 'walk';
          else if (freshSet.has(id) || freshBackSet.has(id)) n.role = 'fresh';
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
          targetWalkPos.set(p.x, p.y + 2.38, p.z + 0.14);
          if (!walkBadge.visible || intro || !animate) walkBadge.position.copy(targetWalkPos);
          walkBadge.visible = true;
        } else {
          walkBadge.visible = false;
        }
        studio.requestRender();
      };

      const linkStudio = {
        track: (d) => {
          linkDisposables.push(d);
          return d;
        },
      };

      const sampleNode = nodeMap.get(ids[0]);
      const halfW = sampleNode ? sampleNode.w / 2 : 0.74;
      const nextY = BAY_H + 0.52;
      const backY = BAY_H + 0.34;
      const nextZ = double ? -0.22 : 0;
      const backZ = 0.22;

      // Forward (next) arrows
      Object.entries(next).forEach(([u, v]) => {
        if (!v || !posMap.has(u) || !posMap.has(v)) return;
        const pu = posMap.get(u).pos;
        const pv = posMap.get(v).pos;
        const isOffJump = Math.abs(pu.z - pv.z) > 0.25;
        const isSkip = Math.abs(pu.x - pv.x) > pitch3D * 1.35;
        const isDeadLink = deadSet.has(u);
        const isFresh = freshSet.has(u);

        const p0 = pu.clone().add(new THREE.Vector3(isOffJump ? 0 : halfW + 0.04, nextY, nextZ));
        const p1 = pv.clone().add(new THREE.Vector3(isOffJump ? 0 : -(halfW + 0.04), nextY, nextZ));

        const color = isDeadLink ? 0x64748b : isFresh ? 0x6d28d9 : 0x1e3a8a;
        const arrow = createArrowMesh(linkStudio, p0, p1, color, {
          curvedArc: isOffJump ? 0.52 : isSkip ? 0.72 : 0,
          opacity: isDeadLink ? 0.42 : 1,
          radius: 0.048,
        });
        linkGroup.add(arrow);
      });

      // Backward (prev) arrows for doubly linked lists
      if (double) {
        Object.entries(back).forEach(([u, v]) => {
          if (!v || !posMap.has(u) || !posMap.has(v)) return;
          const pu = posMap.get(u).pos;
          const pv = posMap.get(v).pos;
          const isOffJump = Math.abs(pu.z - pv.z) > 0.25;
          const isDeadLink = deadSet.has(u);
          const isFreshB = freshBackSet.has(u);

          const p0 = pu.clone().add(new THREE.Vector3(isOffJump ? 0 : -(halfW + 0.04), backY, backZ));
          const p1 = pv.clone().add(new THREE.Vector3(isOffJump ? 0 : halfW + 0.04, backY, backZ));

          const color = isDeadLink ? 0x64748b : isFreshB ? 0x6d28d9 : 0x0f766e;
          const arrow = createArrowMesh(linkStudio, p0, p1, color, {
            curvedArc: isOffJump ? 0.42 : 0,
            opacity: isDeadLink ? 0.42 : 1,
            radius: 0.044,
          });
          linkGroup.add(arrow);
        });
      }

      // Head badge (top tier) + sideways head arrow pointing into the node
      if (head && posMap.has(head)) {
        const hp = posMap.get(head).pos;
        targetHeadPos.set(hp.x, hp.y + 1.48, hp.z - 0.34);
        if (!headBadge.visible || intro || !animate) headBadge.position.copy(targetHeadPos);
        headBadge.visible = true;
        if (!double) {
          const hpSide0 = hp.clone().add(new THREE.Vector3(-(halfW + 0.85), nextY, nextZ));
          const hpSide1 = hp.clone().add(new THREE.Vector3(-(halfW + 0.06), nextY, nextZ));
          linkGroup.add(createArrowMesh(linkStudio, hpSide0, hpSide1, 0x6d28d9, { radius: 0.044 }));
        }
      } else {
        headBadge.visible = false;
      }

      // Prev cursor badge (front-top tier, for singly linked insert/delete)
      if (!double && prev && posMap.has(prev)) {
        const pp = posMap.get(prev).pos;
        targetPrevPos.set(pp.x, pp.y + 1.48, pp.z + 0.36);
        if (!prevBadge.visible || intro || !animate) prevBadge.position.copy(targetPrevPos);
        prevBadge.visible = true;
      } else {
        prevBadge.visible = false;
      }

      // Tail badge + explicit null pointers at ends
      const tailId = double && tail ? tail : primaryRow[primaryRow.length - 1];
      if (double && tail && posMap.has(tail)) {
        const tp = posMap.get(tail).pos;
        targetTailPos.set(tp.x, tp.y + 1.48, tp.z - 0.34);
        if (!tailBadge.visible || intro || !animate) tailBadge.position.copy(targetTailPos);
        tailBadge.visible = true;
      } else {
        tailBadge.visible = false;
      }

      // Tail -> null arrow
      if (tailId && posMap.has(tailId) && next[tailId] === null) {
        const tp = posMap.get(tailId).pos;
        const nullX = tp.x + halfW + 1.35;
        nullEndBadge.visible = true;
        nullEndBadge.position.set(nullX, tp.y + nextY - 0.04, tp.z + nextZ);
        const p0 = tp.clone().add(new THREE.Vector3(halfW + 0.04, nextY, nextZ));
        const p1 = new THREE.Vector3(nullX - 0.48, tp.y + nextY, tp.z + nextZ);
        linkGroup.add(createArrowMesh(linkStudio, p0, p1, 0x334155, { radius: 0.042 }));
      } else {
        nullEndBadge.visible = false;
      }

      // Doubly linked: head.prev -> null arrow on the left!
      if (double && head && posMap.has(head) && back[head] === null) {
        const hp = posMap.get(head).pos;
        const nullX = hp.x - halfW - 1.35;
        nullBackBadge.visible = true;
        nullBackBadge.position.set(nullX, hp.y + backY - 0.04, hp.z + backZ);
        const p0 = hp.clone().add(new THREE.Vector3(-(halfW + 0.04), backY, backZ));
        const p1 = new THREE.Vector3(nullX + 0.48, hp.y + backY, hp.z + backZ);
        linkGroup.add(createArrowMesh(linkStudio, p0, p1, 0x0f766e, { radius: 0.042 }));
      } else {
        nullBackBadge.visible = false;
      }

      if (walkArr.length > 1 && animate) {
        let idx = 0;
        const stepW = () => {
          applyWalkStep(idx);
          if (idx < walkArr.length - 1) {
            idx++;
            walkTimer = window.setTimeout(stepW, 850);
          }
        };
        stepW();
      } else {
        applyWalkStep(walkArr.length - 1);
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
  const PITCH = ids.length > 4 ? 2.15 : 2.65;
  const slotX = (i) => (i - (ids.length - 1) / 2) * PITCH;

  const nodeMap = new Map();
  const redrawQueue = [];
  const linkGroup = new THREE.Group();
  let linkDisposables = [];
  let slowBadge;
  let fastBadge;
  let headBadge;
  let nullBadge;
  let sayBadge;
  let hopTimer = 0;

  const targetSlow = new THREE.Vector3();
  const targetFast = new THREE.Vector3();

  // Active hop animation paths (node-to-node step-by-step)
  const animState = {
    slowPath: [],
    slowIdx: 0,
    slowT: 1,
    fastPath: [],
    fastIdx: 0,
    fastT: 1,
    nextMap: {},
  };

  const posOfNode = (id) => {
    const n = nodeMap.get(id);
    return n ? n.grp.position : new THREE.Vector3();
  };

  const evalHopPos = (u, v, t, yBase, zOff, nextMap) => {
    const pu = posOfNode(u);
    const pv = posOfNode(v);
    const isLoopBack = pv.x < pu.x - 0.5 && nextMap[u] === v;
    if (isLoopBack) {
      // Follow the high 3D loop arc from u back to v!
      const p0 = new THREE.Vector3(pu.x, yBase, zOff);
      const p1 = new THREE.Vector3(pv.x, yBase, zOff);
      const mid = new THREE.Vector3((pu.x + pv.x) / 2, yBase + 1.95, zOff - 0.65);
      const omt = 1 - t;
      return new THREE.Vector3(
        omt * omt * p0.x + 2 * omt * t * mid.x + t * t * p1.x,
        omt * omt * p0.y + 2 * omt * t * mid.y + t * t * p1.y,
        omt * omt * p0.z + 2 * omt * t * mid.z + t * t * p1.z
      );
    }
    const x = THREE.MathUtils.lerp(pu.x, pv.x, t);
    const arc = Math.sin(t * Math.PI) * 0.48;
    return new THREE.Vector3(x, yBase + arc, zOff);
  };

  const studio = createStudio3D(container, {
    legend: [
      { color: '#0EA5E9', label: 'slow (1x)' },
      { color: '#EC4899', label: 'fast (2x)' },
      { color: '#10B981', label: 'Target / Meet' },
    ],
    minVisibleW: 15.5,
    minVisibleH: 9.8,
    cameraTarget: new THREE.Vector3(0, 1.35, 0),
    ariaLabel: 'Interactive 3D fast and slow pointer visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

      nodeMap.forEach((n) => {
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
        }
      });

      // Step-by-step hop progression for slow (1 hop) and fast (2 hops)
      const advanceCursor = (badge, pathKey, idxKey, tKey, yBase, zOff, targetVec, speed) => {
        const path = animState[pathKey];
        if (!reduced && path.length >= 2 && animState[idxKey] < path.length - 1) {
          animState[tKey] += dt * speed;
          if (animState[tKey] >= 1) {
            animState[idxKey]++;
            if (animState[idxKey] >= path.length - 1) {
              animState[tKey] = 1;
              const endId = path[path.length - 1];
              const ep = posOfNode(endId);
              badge.position.set(ep.x, yBase, zOff);
            } else {
              animState[tKey] = 0;
            }
          }
          if (animState[idxKey] < path.length - 1) {
            const u = path[animState[idxKey]];
            const v = path[animState[idxKey] + 1];
            badge.position.copy(evalHopPos(u, v, animState[tKey], yBase, zOff, animState.nextMap));
          }
          anim = true;
        } else if (badge.position.distanceTo(targetVec) > 0.005) {
          badge.position.lerp(targetVec, alpha);
          anim = true;
        } else {
          badge.position.copy(targetVec);
        }
      };

      advanceCursor(slowBadge, 'slowPath', 'slowIdx', 'slowT', DECK_Y + 1.65, -0.35, targetSlow, 1.55);
      advanceCursor(fastBadge, 'fastPath', 'fastIdx', 'fastT', DECK_Y + 2.38, 0.28, targetFast, 2.15);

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
  studio._ceramic = ceramic;

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(16, 8)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: 14.2, depth: 5.8, deckColor: 0xe0e7ff, plinthColor: 0x334155 });
  createStandingIndexMarkers(studio, redrawQueue, [cfg.title || 'LINKED LIST'], {
    getPos: () => new THREE.Vector3(0, 0.02, 2.9 + 0.56),
    plaqueW: 2.2,
    plaqueH: 0.48,
  });
  scene.add(linkGroup);

  ids.forEach((id, i) => {
    const built = createCompartmentNode(studio, redrawQueue, labels[id], null, { double: false, maxAniso });
    built.grp.position.set(slotX(i), DECK_Y, 0);
    scene.add(built.grp);
    nodeMap.set(id, { id, ...built, role: 'neutral' });
  });

  // Staggered heights so head, slow, fast, and the loop arc never collide
  headBadge = createPointerBadge3D(studio, redrawQueue, { label: 'head', color: 0x6d28d9, width: 1.0, mono: true, stemLen: 0.25 });
  slowBadge = createPointerBadge3D(studio, redrawQueue, { label: 'slow', color: 0x0284c7, width: 1.05, mono: true, stemLen: 0.28 });
  fastBadge = createPointerBadge3D(studio, redrawQueue, { label: 'fast', color: 0xdb2777, width: 1.05, mono: true, stemLen: 0.62 });
  nullBadge = createPointerBadge3D(studio, redrawQueue, { label: 'null', color: 0x334155, width: 0.9, height: 0.44, withStem: false, mono: true });
  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'found', color: 0x059669, width: 1.45, withStem: false });
  headBadge.visible = false;
  nullBadge.visible = false;
  sayBadge.visible = false;

  studio.compile();

  const clearLinks = () => {
    while (linkGroup.children.length) linkGroup.remove(linkGroup.children[0]);
    linkDisposables.forEach((d) => d.dispose());
    linkDisposables = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      window.clearTimeout(hopTimer);
      clearLinks();
      const { next = {}, head = null, cursors = {}, hops = null, found = null, say = null } = state;
      animState.nextMap = next;
      if (head && nodeMap.has(head)) {
        const hp = nodeMap.get(head).grp.position;
        headBadge.position.set(hp.x, DECK_Y + 1.48, -0.78);
        headBadge.visible = true;
      } else {
        headBadge.visible = false;
      }

      const linkStudio = {
        track: (d) => {
          linkDisposables.push(d);
          return d;
        },
      };

      const sampleNode = nodeMap.get(ids[0]);
      const halfW = sampleNode ? sampleNode.w / 2 : 0.74;
      const ptrY = DECK_Y + BAY_H + 0.52;

      let hasLoop = false;
      Object.entries(next).forEach(([u, v]) => {
        if (!v || !nodeMap.has(u) || !nodeMap.has(v)) return;
        const pu = nodeMap.get(u).grp.position;
        const pv = nodeMap.get(v).grp.position;
        const isBack = pv.x < pu.x;
        if (isBack) hasLoop = true;

        const p0 = isBack
          ? pu.clone().add(new THREE.Vector3(0, BAY_H + 0.94, -0.3))
          : pu.clone().add(new THREE.Vector3(halfW + 0.04, BAY_H + 0.52, 0));
        const p1 = isBack
          ? pv.clone().add(new THREE.Vector3(0, BAY_H + 0.94, -0.3))
          : pv.clone().add(new THREE.Vector3(-(halfW + 0.04), BAY_H + 0.52, 0));

        // High arched loop curve behind the badges so it never merges with slow/fast
        const arrow = createArrowMesh(linkStudio, p0, p1, isBack ? 0xd97706 : 0x1e3a8a, {
          curvedArc: isBack ? 1.85 : 0,
          curvedZ: isBack ? -0.95 : 0,
          radius: 0.048,
        });
        linkGroup.add(arrow);
      });

      // Explicit arrow to null when there is no loop
      const lastId = ids[ids.length - 1];
      if (!hasLoop && lastId && next[lastId] === null) {
        const lp = nodeMap.get(lastId).grp.position;
        const nullX = lp.x + halfW + 1.2;
        nullBadge.visible = true;
        nullBadge.position.set(nullX, ptrY - 0.04, 0);
        const p0 = lp.clone().add(new THREE.Vector3(halfW + 0.04, BAY_H + 0.52, 0));
        const p1 = new THREE.Vector3(nullX - 0.46, ptrY, 0);
        linkGroup.add(createArrowMesh(linkStudio, p0, p1, 0x334155, { radius: 0.042 }));
      } else {
        nullBadge.visible = false;
      }

      if (cursors.slow && nodeMap.has(cursors.slow)) {
        const p = nodeMap.get(cursors.slow).grp.position;
        targetSlow.set(p.x, DECK_Y + 1.65, -0.35);
      }
      if (cursors.fast && nodeMap.has(cursors.fast)) {
        const p = nodeMap.get(cursors.fast).grp.position;
        targetFast.set(p.x, DECK_Y + 2.38, 0.28);
      }

      if (animate && !intro && hops) {
        animState.slowPath = Array.isArray(hops.slow) ? hops.slow : [];
        animState.slowIdx = 0;
        animState.slowT = 0;
        animState.fastPath = Array.isArray(hops.fast) ? hops.fast : [];
        animState.fastIdx = 0;
        animState.fastT = 0;
      } else {
        animState.slowPath = [];
        animState.fastPath = [];
        slowBadge.position.copy(targetSlow);
        fastBadge.position.copy(targetFast);
      }

      nodeMap.forEach((n, id) => {
        if (found === id) n.role = 'found';
        else if (cursors.fast === id) n.role = 'fast';
        else if (cursors.slow === id) n.role = 'slow';
        else n.role = 'neutral';
      });

      if (say && say.at && nodeMap.has(say.at)) {
        const sp = nodeMap.get(say.at).grp.position;
        if (say.text) sayBadge.setLabel(say.text);
        sayBadge.visible = true;
        sayBadge.position.set(sp.x, DECK_Y - 0.05, 1.15);
      } else {
        sayBadge.visible = false;
      }

      studio.setReadout(
        `<span>${hasLoop ? 'Cycle: <strong style="color:#D97706;">27 → 8</strong>' : 'Linear list → <strong style="color:#334155;">null</strong>'}</span>`,
        `<span>nodes = <strong>${ids.length}</strong></span><span style="color:#CBD5E1;">·</span><span>${hasLoop ? 'cycle present' : 'acyclic'}</span>`
      );
      studio.requestRender();
    },
    destroy() {
      window.clearTimeout(hopTimer);
      clearLinks();
      studio.dispose();
    },
  };
}
