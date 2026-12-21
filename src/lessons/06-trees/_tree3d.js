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
  base: { body: new THREE.Color('#1D4ED8'), cap: new THREE.Color('#2563EB'), collar: new THREE.Color('#1E3A8A') },
  walk: { body: new THREE.Color('#92400E'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  lit: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  found: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  dim: { body: new THREE.Color('#1E293B'), cap: new THREE.Color('#334155'), collar: new THREE.Color('#0F172A') },
  ghost: { body: new THREE.Color('#991B1B'), cap: new THREE.Color('#B91C1C'), collar: new THREE.Color('#7F1D1D') },
  end: { body: new THREE.Color('#9D174D'), cap: new THREE.Color('#BE185D'), collar: new THREE.Color('#831843') },
};

const DECK_Y = 0.58;
const BAY_H = 0.05;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createTree3DScene(container, { labels, spread = [192.5, 96.25] }) {
  const ids = Object.keys(labels);
  const nodeMap = new Map();
  const redrawQueue = [];
  const branchGroup = new THREE.Group();
  let branchDisposables = [];

  const baseSpread = spread;
  const pathToPos = (path, activeSpread = baseSpread) => {
    if (typeof path !== 'string') return new THREE.Vector3(0, DECK_Y, 0);
    const mult = activeSpread.length >= 3 ? 0.0168 : 0.022;
    const scaleSpread = activeSpread.map((s) => s * mult);
    const depthZ = activeSpread.length >= 3 ? 1.85 : 2.05;
    const maxDepth = Math.max(2, activeSpread.length);
    if (path === '^') {
      return new THREE.Vector3(0, DECK_Y, 2.35);
    }
    let x = 0;
    for (let i = 0; i < path.length; i++) {
      const step = scaleSpread[i] ?? scaleSpread[scaleSpread.length - 1] * 0.55;
      x += path[i] === 'L' ? -step : step;
    }
    const z = (path.length - maxDepth * 0.5) * depthZ;
    return new THREE.Vector3(x, DECK_Y, z);
  };

  let curBadge;
  let sayBadge;
  let walkTimer = 0;
  let litTimer = 0;
  let tourTimer = 0;
  let showToken = 0;
  const targetCurPos = new THREE.Vector3();

  const studio = createStudio3D(container, {
    legend: [
      { color: '#0EA5E9', label: 'Node' },
      { color: '#F59E0B', label: 'Visiting' },
      { color: '#10B981', label: 'Found / Match' },
      { color: '#8B5CF6', label: 'Highlighted' },
    ],
    minVisibleW: 16.5,
    minVisibleH: 10.5,
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    initialAzimuth: 0,
    initialElevation: THREE.MathUtils.degToRad(78),
    ariaLabel: 'Interactive 3D tree visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 8.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

      nodeMap.forEach((n) => {
        n.grp.visible = n.visible;
        if (!n.visible) return;

        if (n.delay > 0 && !reduced) {
          n.delay = Math.max(0, n.delay - dt);
          anim = true;
        } else if (reduced || n.moveT >= 1) {
          if (n.grp.position.distanceTo(n.targetPos) > 0.004 && !reduced) {
            n.grp.position.lerp(n.targetPos, alpha);
            anim = true;
          } else {
            n.grp.position.copy(n.targetPos);
            n.moveT = 1;
          }
        } else {
          n.moveT = Math.min(1, n.moveT + dt * 1.25);
          const e = easeInOut(n.moveT);
          n.grp.position.lerpVectors(n.startPos, n.targetPos, e);
          anim = true;
        }

        const targetOp = n.faded ? 0.42 : 1;
        if (Math.abs(n.bodyMat.opacity - targetOp) > 0.01) {
          const nextOp = reduced ? targetOp : THREE.MathUtils.lerp(n.bodyMat.opacity, targetOp, alpha);
          n.bodyMat.opacity = nextOp;
          n.capMat.opacity = nextOp;
          n.collarMat.opacity = nextOp;
          n.fDecalMat.opacity = nextOp;
          n.tDecalMat.opacity = nextOp;
          anim = true;
        }

        const pal = PALETTES[n.role] || PALETTES.base;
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
      });

      if (curBadge.visible) {
        if (reduced) {
          curBadge.position.copy(targetCurPos);
        } else if (curBadge.position.distanceTo(targetCurPos) > 0.004) {
          curBadge.position.lerp(targetCurPos, alpha);
          anim = true;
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
    track(new THREE.PlaneGeometry(17, 11)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: 15.6, depth: 9.2, deckColor: 0xbae6fd, plinthColor: 0x0f766e });
  scene.add(branchGroup);

  const w = 1.15;
  const h = 0.78;
  const d = 1.15;
  const collarGeo = track(createChamferedRectGeometry(w + 0.08, BAY_H, d + 0.08, 0.14, 0.01));
  const bodyGeo = track(createChamferedRectGeometry(w, h, d, 0.18, 0.025));
  const capGeo = track(createChamferedRectGeometry(w - 0.14, 0.044, d - 0.14, 0.12, 0.012));
  const ringGeo = track(new THREE.TorusGeometry(0.68, 0.045, 10, 28));

  ids.forEach((id) => {
    const grp = new THREE.Group();
    grp.visible = false;
    scene.add(grp);

    const pal = PALETTES.base;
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
    const capMat = track(new THREE.MeshStandardMaterial({ color: pal.cap.clone(), metalness: 0.22, roughness: 0.34, transparent: true, opacity: 1 }));
    const collarMat = track(new THREE.MeshStandardMaterial({ color: pal.collar.clone(), metalness: 0.48, roughness: 0.36, transparent: true, opacity: 1 }));

    grp.add(new THREE.Mesh(collarGeo, collarMat));
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = BAY_H;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = BAY_H + h - 0.008;
    grp.add(cap);

    const endRing = new THREE.Mesh(
      ringGeo,
      track(new THREE.MeshStandardMaterial({ color: 0xec4899, metalness: 0.45, roughness: 0.3 }))
    );
    endRing.rotation.x = Math.PI / 2;
    endRing.position.y = BAY_H + 0.08;
    endRing.visible = false;
    grp.add(endRing);

    const str = String(labels[id]);
    const fLbl = createLabelTexture(str, '#000000', { maxAniso });
    const tLbl = createLabelTexture(str, '#000000', { borderTick: true, maxAniso });
    track(fLbl.texture);
    track(tLbl.texture);
    redrawQueue.push(fLbl.redraw, tLbl.redraw);

    const fDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.72, 0.56)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    fDecal.position.set(0, BAY_H + h * 0.54, d / 2 + 0.032);
    grp.add(fDecal);

    const tDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.72, 0.72)),
      track(new THREE.MeshBasicMaterial({ map: tLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    tDecal.rotation.x = -Math.PI / 2;
    tDecal.position.set(0, BAY_H + h + 0.048, 0);
    grp.add(tDecal);

    const markBadge = createPointerBadge3D(studio, redrawQueue, {
      label: '0',
      color: 0x0f766e,
      width: 0.72,
      height: 0.46,
      withStem: false,
      mono: true,
    });
    markBadge.visible = false;

    nodeMap.set(id, {
      id,
      grp,
      markBadge,
      endRing,
      bodyMat,
      capMat,
      collarMat,
      fDecalMat: fDecal.material,
      tDecalMat: tDecal.material,
      targetPos: new THREE.Vector3(),
      startPos: new THREE.Vector3(),
      moveT: 1,
      delay: 0,
      visible: false,
      faded: false,
      role: 'base',
    });
  });

  curBadge = createPointerBadge3D(studio, redrawQueue, { label: 'cur', color: 0xd97706, width: 0.92, mono: true, stemLen: 0.3 });
  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'found', color: 0x059669, width: 2.1, mono: false, stemLen: 0.3 });
  curBadge.visible = false;
  sayBadge.visible = false;

  studio.compile();

  const clearBranches = () => {
    while (branchGroup.children.length) branchGroup.remove(branchGroup.children[0]);
    branchDisposables.forEach((x) => x.dispose());
    branchDisposables = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      showToken += 1;
      const myToken = showToken;
      window.clearTimeout(walkTimer);
      window.clearTimeout(litTimer);
      window.clearTimeout(tourTimer);
      clearBranches();

      const {
        tree = {},
        walk = [],
        tour = null,
        spread: stateSpread = null,
        levels = false,
        notes = [],
        marks = {},
        lit = [],
        found = [],
        dim = [],
        ghost = [],
        ends = [],
        waiting = [],
        say = null,
      } = state;

      // Normalize deleted/undefined nodes before layout, counting, links, and traversal (preserving '' root)
      const treeEntries = Object.entries(tree).filter(([, path]) => typeof path === 'string');
      const activeSpread = Array.isArray(stateSpread) && stateSpread.length ? stateSpread : baseSpread;

      const litArr = Array.isArray(lit) ? lit : lit ? [lit] : [];
      const litSet = new Set(litArr);
      const foundSet = new Set(found);
      const dimSet = new Set(dim);
      const ghostPath = typeof ghost === 'string' && ghost.length > 0 ? ghost : null;
      const ghostSet = new Set(Array.isArray(ghost) ? ghost : []);
      const endSet = new Set(ends);
      const waitSet = new Set(waiting);
      const walkArr = Array.isArray(walk) ? walk : walk ? [walk] : [];

      const posMap = new Map();
      const pathToId = new Map();
      const idToPath = new Map();
      treeEntries.forEach(([id, path]) => {
        posMap.set(id, pathToPos(path, activeSpread));
        pathToId.set(path, id);
        idToPath.set(id, path);
      });
      waiting.forEach((id, i) => {
        posMap.set(id, new THREE.Vector3((i - (waiting.length - 1) / 2) * 1.8, DECK_Y + 0.35, -3.5));
      });

      // Build 3D branch cylinders connecting each child to its parent
      const branchByChild = new Map();
      treeEntries.forEach(([id, path]) => {
        if (!path || path === '^') return;
        const parentId = pathToId.get(path.slice(0, -1));
        if (!parentId || !posMap.has(parentId)) return;
        const p0 = posMap.get(parentId);
        const p1 = posMap.get(id);
        const dir = p1.clone().sub(p0);
        const len = dir.length();
        if (len < 0.05) return;
        const isLit = foundSet.has(id) || litSet.has(id);
        const isDim = dimSet.has(id) || ghostSet.has(id);
        const mat = new THREE.MeshStandardMaterial({
          color: isLit ? 0x059669 : isDim ? 0x64748b : 0x1e3a8a,
          metalness: 0.4,
          roughness: 0.38,
          transparent: isDim,
          opacity: isDim ? 0.4 : 1,
        });
        const geo = new THREE.CylinderGeometry(0.05, 0.05, len, 10);
        branchDisposables.push(mat, geo);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.position.y = DECK_Y + 0.25;
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        branchGroup.add(mesh);
        branchByChild.set(id, { mat, parentId });
      });

      let ghostPos = null;
      if (ghostPath) {
        ghostPos = pathToPos(ghostPath, activeSpread);
        const parentPath = ghostPath.slice(0, -1);
        const parentId = pathToId.get(parentPath);
        if (parentId && posMap.has(parentId)) {
          const pp = posMap.get(parentId);
          const p0 = new THREE.Vector3(pp.x, DECK_Y + 0.32, pp.z);
          const p1 = new THREE.Vector3(ghostPos.x, DECK_Y + 0.32, ghostPos.z);
          const dir = p1.clone().sub(p0);
          const len = dir.length();
          if (len >= 0.05) {
            const gMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, transparent: true, opacity: 0.55, roughness: 0.4 });
            const gGeo = new THREE.CylinderGeometry(0.036, 0.036, len, 10);
            branchDisposables.push(gMat, gGeo);
            const tube = new THREE.Mesh(gGeo, gMat);
            tube.position.copy(p0).addScaledVector(dir, 0.5);
            tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
            branchGroup.add(tube);
          }
        }
        const boxGeo = new THREE.BoxGeometry(1.12, 0.64, 1.12);
        const edgeGeo = new THREE.EdgesGeometry(boxGeo);
        const edgeMat = new THREE.LineBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.85 });
        const fillMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.1, depthWrite: false });
        branchDisposables.push(boxGeo, edgeGeo, edgeMat, fillMat);
        const wire = new THREE.LineSegments(edgeGeo, edgeMat);
        wire.position.set(ghostPos.x, DECK_Y + 0.34, ghostPos.z);
        const fill = new THREE.Mesh(boxGeo, fillMat);
        fill.position.copy(wire.position);
        branchGroup.add(wire, fill);
      }

      const applyWalkStep = (walkIdx, activeLitSet = litSet, overrideMarks = null, overrideFound = null, curOverride = null) => {
        const activeWalk = walkIdx >= 0 ? walkArr.slice(0, walkIdx + 1) : [];
        const walkSet = new Set(activeWalk);
        const effMarks = overrideMarks || marks;
        const effFound = overrideFound || foundSet;
        let order = 0;

        nodeMap.forEach((n, id) => {
          const p = posMap.get(id);
          if (!p) {
            n.visible = false;
            n.markBadge.visible = false;
            return;
          }
          const wasVis = n.visible;
          n.visible = true;
          n.endRing.visible = endSet.has(id);
          n.faded = dimSet.has(id) || ghostSet.has(id);

          const markVal = effMarks[id];
          const showMark = markVal !== undefined && markVal !== null && (overrideMarks || !walkArr.length || walkSet.has(id));
          if (showMark) {
            n.markBadge.setLabel(String(markVal));
            n.markBadge.position.set(p.x, p.y + 1.38, p.z - 0.34);
            n.markBadge.visible = true;
          } else {
            n.markBadge.visible = false;
          }

          if (ghostSet.has(id)) n.role = 'ghost';
          else if (curOverride === id) n.role = 'walk';
          else if (effFound.has(id)) n.role = 'found';
          else if (walkSet.has(id)) n.role = 'walk';
          else if (endSet.has(id)) n.role = 'end';
          else if (activeLitSet.has(id)) n.role = 'lit';
          else if (dimSet.has(id)) n.role = 'dim';
          else if (waitSet.has(id)) n.role = 'lit';
          else n.role = 'base';

          if (intro || !animate) {
            n.targetPos.copy(p);
            n.startPos.copy(p);
            n.grp.position.copy(p);
            n.moveT = 1;
            n.delay = 0;
            const pal = PALETTES[n.role];
            n.bodyMat.color.copy(pal.body);
            n.capMat.color.copy(pal.cap);
            n.collarMat.color.copy(pal.collar);
          } else if (!wasVis) {
            n.startPos.set(p.x, p.y + 1.65, p.z);
            n.targetPos.copy(p);
            n.grp.position.copy(n.startPos);
            n.moveT = 0;
            n.delay = order++ * 0.08;
          } else if (n.targetPos.distanceTo(p) > 0.05) {
            n.startPos.copy(n.grp.position);
            n.targetPos.copy(p);
            n.moveT = 0;
            n.delay = 0;
          }
        });

        const atGhost = ghostPos && walkIdx >= walkArr.length;
        const curId = atGhost ? null : curOverride || (activeWalk.length ? activeWalk[activeWalk.length - 1] : null);
        if (atGhost) {
          targetCurPos.set(ghostPos.x, ghostPos.y + 1.55, ghostPos.z + 0.16);
          if (!curBadge.visible || intro || !animate) curBadge.position.copy(targetCurPos);
          curBadge.visible = true;
          const noteText = Array.isArray(notes) && notes[walkArr.length] ? notes[walkArr.length] : 'nothing here';
          if (!(say && say.at)) {
            sayBadge.setLabel(noteText);
            sayBadge.position.set(ghostPos.x, ghostPos.y + 2.15, ghostPos.z);
            sayBadge.visible = true;
          }
        } else if (curId && posMap.has(curId)) {
          const cp = posMap.get(curId);
          targetCurPos.set(cp.x, cp.y + 1.85, cp.z + 0.16);
          if (!curBadge.visible || intro || !animate) curBadge.position.copy(targetCurPos);
          curBadge.visible = true;
          const noteText = Array.isArray(notes) && notes[walkIdx] ? notes[walkIdx] : null;
          if (noteText && !(say && say.at)) {
            sayBadge.setLabel(noteText);
            sayBadge.position.set(cp.x, cp.y + 2.42, cp.z);
            sayBadge.visible = true;
          }
        } else {
          curBadge.visible = false;
        }
        studio.requestRender();
      };

      if (say && say.at && posMap.has(say.at)) {
        const sp = posMap.get(say.at);
        if (say.text) sayBadge.setLabel(say.text);
        sayBadge.visible = true;
        sayBadge.position.set(sp.x, sp.y + 2.42, sp.z);
      } else {
        sayBadge.visible = false;
      }

      if (levels && treeEntries.length > 0) {
        const byDepth = new Map();
        treeEntries.forEach(([id, path]) => {
          const d = path.length;
          if (!byDepth.has(d)) byDepth.set(d, []);
          byDepth.get(d).push(id);
        });
        [...byDepth.entries()]
          .sort((a, b) => a[0] - b[0])
          .forEach(([depth, dIds]) => {
            const nums = dIds.map((id) => Number(labels[id])).filter((n) => !Number.isNaN(n));
            const sumText =
              nums.length === dIds.length && nums.length > 0
                ? `${dIds.length} × ${nums[0]} = ${nums.reduce((a, b) => a + b, 0)}`
                : `depth ${depth} (${dIds.length})`;
            const minX = Math.min(...dIds.map((id) => posMap.get(id).x));
            const rowZ = posMap.get(dIds[0]).z;

            const canvas = document.createElement('canvas');
            canvas.width = 320;
            canvas.height = 88;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#0F172A';
            ctx.beginPath();
            ctx.roundRect(10, 10, 300, 68, 18);
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#38BDF8';
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 32px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sumText, 160, 45);

            const tex = new THREE.CanvasTexture(canvas);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
            branchDisposables.push(tex, mat);
            const sp = new THREE.Sprite(mat);
            sp.scale.set(2.3, 0.63, 1);
            sp.position.set(minX - 1.9, DECK_Y + 0.95, rowZ);
            sp.renderOrder = 18;
            branchGroup.add(sp);
          });
      }

      if (tour && treeEntries.length > 0) {
        // Dynamically derive traversal events and visit order from the actual tree paths
        const tourEvents = [];
        if (tour === 'level') {
          const sorted = [...treeEntries].sort(([, a], [, b]) => a.length - b.length || a.localeCompare(b));
          sorted.forEach(([id, path]) => {
            const pId = path ? pathToId.get(path.slice(0, -1)) : null;
            tourEvents.push({ curId: id, visitId: id, edgeChild: pId ? id : null });
          });
        } else {
          const rootId = pathToId.get('');
          const visitDfs = (id, edgeChild = null) => {
            const path = idToPath.get(id);
            const left = pathToId.get(`${path}L`);
            const right = pathToId.get(`${path}R`);
            const immediateVisit =
              tour === 'pre' || (tour === 'in' && !left) || (tour === 'post' && !left && !right);
            tourEvents.push({ curId: id, visitId: immediateVisit ? id : null, edgeChild });
            if (left) {
              visitDfs(left, left);
              tourEvents.push({ curId: id, visitId: tour === 'in' ? id : null, edgeChild: left });
            }
            if (right) {
              visitDfs(right, right);
              tourEvents.push({ curId: id, visitId: tour === 'post' ? id : null, edgeChild: right });
            }
          };
          if (rootId) visitDfs(rootId, null);
        }

        const totalVisits = tourEvents.filter((e) => e.visitId).length;
        const tourLabel = `${tour}-order`;

        const applyTourAt = (stepIdx) => {
          if (myToken !== showToken) return;
          const tMarks = {};
          const tFound = new Set();
          const tEdges = new Set();
          const orderChars = [];
          let count = 0;

          for (let i = 0; i <= stepIdx; i++) {
            const ev = tourEvents[i];
            if (ev.edgeChild) tEdges.add(ev.edgeChild);
            if (ev.visitId && !(ev.visitId in tMarks)) {
              tMarks[ev.visitId] = ++count;
              tFound.add(ev.visitId);
              orderChars.push(labels[ev.visitId] ?? ev.visitId);
            }
          }

          const curEv = tourEvents[stepIdx];
          branchByChild.forEach(({ mat }, childId) => {
            if (curEv.edgeChild === childId) mat.color.setHex(0xd97706);
            else if (tEdges.has(childId)) mat.color.setHex(0x059669);
            else mat.color.setHex(0x1e3a8a);
          });

          const isDone = stepIdx >= tourEvents.length - 1;
          applyWalkStep(-1, litSet, tMarks, tFound, isDone ? null : curEv.curId);
          if (isDone) curBadge.visible = false;

          studio.setReadout(
            `<span>nodes = <strong>${treeEntries.length}</strong></span>`,
            `<span>${tourLabel}: <strong>${orderChars.join(' ') || '…'}</strong>${isDone ? ` (${count}/${totalVisits})` : ''}</span>`
          );
          studio.requestRender();
        };

        if (animate && tourEvents.length > 1) {
          let eIdx = 0;
          const stepTour = () => {
            if (myToken !== showToken) return;
            applyTourAt(eIdx);
            if (eIdx < tourEvents.length - 1) {
              eIdx++;
              tourTimer = window.setTimeout(stepTour, tour === 'level' ? 420 : 340);
            }
          };
          stepTour();
        } else {
          applyTourAt(tourEvents.length - 1);
        }
        return;
      }

      const maxWalkIdx = ghostPos ? walkArr.length : walkArr.length - 1;
      if ((walkArr.length > 1 || (walkArr.length >= 1 && ghostPos)) && animate) {
        let idx = 0;
        const stepW = () => {
          if (myToken !== showToken) return;
          applyWalkStep(idx);
          if (idx < maxWalkIdx) {
            idx++;
            walkTimer = window.setTimeout(stepW, 720);
          }
        };
        stepW();
      } else if (!walkArr.length && litArr.length > 1 && animate && !intro) {
        // Animate bottom-up ancestor recomputation (e.g. Segment Tree update path)
        let lIdx = 0;
        const stepLit = () => {
          if (myToken !== showToken) return;
          applyWalkStep(-1, new Set(litArr.slice(0, lIdx + 1)));
          if (lIdx < litArr.length - 1) {
            lIdx++;
            litTimer = window.setTimeout(stepLit, 480);
          }
        };
        stepLit();
      } else {
        applyWalkStep(maxWalkIdx);
      }

      studio.setReadout(
        `<span>nodes = <strong>${treeEntries.length}</strong></span>`,
        `<span>${walkArr.length ? `path = <strong>${walkArr.length}</strong>` : 'tree'}</span>`
      );
    },
    destroy() {
      showToken += 1;
      window.clearTimeout(walkTimer);
      window.clearTimeout(litTimer);
      window.clearTimeout(tourTimer);
      clearBranches();
      studio.dispose();
    },
  };
}
