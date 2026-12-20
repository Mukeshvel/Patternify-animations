import * as THREE from 'three';
import {
  createBrushedMetalMaps,
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createPointerBadge3D,
  createStudio3D,
} from './_studio3d.js';

const PALETTES = {
  neutral: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7') },
  root: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9') },
  walk: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309') },
  found: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#047857') },
  tour: { body: new THREE.Color('#EC4899'), cap: new THREE.Color('#BE185D') },
};

function pathToPos(path, centerShiftX = 0, spread = [2.8, 1.55, 0.95]) {
  let x = centerShiftX;
  let y = 4.05;
  for (let i = 0; i < path.length; i++) {
    const step = spread[i] ?? 0.85;
    x += path[i] === 'L' ? -step : step;
    y -= 1.0;
  }
  return new THREE.Vector3(x, y, 0);
}

export function createBST3DScene(container, { labels }) {
  const dynamicGroup = new THREE.Group();
  const nodeEntries = [];
  const edgeEntries = [];
  const orderBadges = new Map();
  const redrawQueue = [];
  let dynamicDisposables = [];
  let walkBadge;
  const targetBadgePos = new THREE.Vector3(0, 4.6, 0);
  let waypointQueue = [];
  let showWalkBadge = false;
  let walkTimer = 0;
  let tourTimer = 0;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#8B5CF6', label: 'Root' },
      { color: '#F59E0B', label: 'Compare path' },
      { color: '#10B981', label: 'Found / Inserted' },
      { color: '#EC4899', label: 'In-order visit' },
    ],
    minVisibleW: 14.5,
    minVisibleH: 8.2,
    cameraTarget: new THREE.Vector3(0, 2.2, 0),
    ariaLabel: 'Interactive 3D binary search tree visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const n of nodeEntries) {
        const pal = PALETTES[n.role];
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
      for (const e of edgeEntries) {
        const diff =
          Math.abs(e.mat.color.r - e.targetColor.r) +
          Math.abs(e.mat.color.g - e.targetColor.g) +
          Math.abs(e.mat.color.b - e.targetColor.b);
        if (diff > 0.004) {
          e.mat.color.lerp(e.targetColor, alpha);
          anim = true;
        } else {
          e.mat.color.copy(e.targetColor);
        }
      }
      if (walkBadge) {
        walkBadge.visible = showWalkBadge;
        if (showWalkBadge) {
          if (reduced) {
            if (waypointQueue.length) {
              targetBadgePos.copy(waypointQueue[waypointQueue.length - 1]);
              waypointQueue = [];
            }
            walkBadge.position.copy(targetBadgePos);
          } else {
            if (waypointQueue.length && walkBadge.position.distanceTo(targetBadgePos) < 0.08) {
              targetBadgePos.copy(waypointQueue.shift());
            }
            if (walkBadge.position.distanceTo(targetBadgePos) > 0.004) {
              const speed = waypointQueue.length > 0 ? 11 : 8;
              walkBadge.position.lerp(targetBadgePos, 1 - Math.exp(-speed * dt));
              anim = true;
            } else if (waypointQueue.length) {
              targetBadgePos.copy(waypointQueue.shift());
              anim = true;
            }
          }
        }
      }
      return anim;
    },
  });

  if (!studio) {
    return { show() {}, destroy() { container.classList.remove('system-view__stage--3d'); container.innerHTML = ''; } };
  }

  const { scene, maxAniso, track } = studio;
  const metal = createBrushedMetalMaps(maxAniso);
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
  track(metal.roughness);
  track(ceramic.albedo);
  track(ceramic.roughness);
  track(contactTex);

  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(14, 7)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  const baseDark = new THREE.Mesh(
    track(new THREE.CylinderGeometry(5.8, 6.0, 0.28, 48)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.36, roughnessMap: metal.roughness }))
  );
  baseDark.scale.set(1, 1, 0.42);
  baseDark.position.y = 0.14;
  baseDark.castShadow = true;
  baseDark.receiveShadow = true;
  scene.add(baseDark);

  const baseTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(5.6, 5.65, 0.14, 48)),
    track(new THREE.MeshStandardMaterial({ color: 0xc7d2fe, metalness: 0.2, roughness: 0.58 }))
  );
  baseTop.scale.set(1, 1, 0.41);
  baseTop.position.y = 0.34;
  baseTop.receiveShadow = true;
  scene.add(baseTop);

  // Pre-generate numbered 1..8 step-order badge textures
  const numTex = {};
  for (let n = 1; n <= 8; n++) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const draw = () => {
      ctx.clearRect(0, 0, 128, 128);
      ctx.fillStyle = '#6D28D9';
      ctx.beginPath();
      ctx.arc(64, 64, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 66px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), 64, 68);
    };
    draw();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    track(tex);
    redrawQueue.push(() => {
      draw();
      tex.needsUpdate = true;
    });
    numTex[n] = tex;
  }

  scene.add(dynamicGroup);

  walkBadge = createPointerBadge3D(studio, redrawQueue, { label: 'visit', color: 0xf59e0b, width: 1.15, stemLen: 0.24 });
  walkBadge.visible = false;

  const clearDynamic = () => {
    while (dynamicGroup.children.length) dynamicGroup.remove(dynamicGroup.children[0]);
    dynamicDisposables.forEach((d) => d.dispose());
    dynamicDisposables = [];
    nodeEntries.length = 0;
    edgeEntries.length = 0;
    orderBadges.clear();
  };

  let lastTreeSig = '';
  let ghostPosVec = null;
  const buildTree = (treeMap, ghostPath) => {
    const sig = `${JSON.stringify(treeMap)}|${ghostPath || ''}`;
    if (sig === lastTreeSig) return;
    lastTreeSig = sig;
    clearDynamic();
    ghostPosVec = null;
    const dTrack = (d) => {
      dynamicDisposables.push(d);
      return d;
    };

    const entries = Object.entries(treeMap);
    const allRight = entries.length > 1 && entries.every(([, p]) => !p.includes('L'));
    const centerShiftX = allRight ? -2.4 : 0;

    const posByPath = new Map();
    const idByPath = new Map();
    entries.forEach(([id, path]) => {
      posByPath.set(path, pathToPos(path, centerShiftX));
      idByPath.set(path, id);
    });

    entries.forEach(([id, path]) => {
      if (!path) return;
      const parentPath = path.slice(0, -1);
      const p0 = posByPath.get(parentPath);
      const p1 = posByPath.get(path);
      if (!p0 || !p1) return;
      const dist = p0.distanceTo(p1);
      const mat = dTrack(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.55, roughness: 0.34 }));
      const cyl = new THREE.Mesh(dTrack(new THREE.CylinderGeometry(0.065, 0.065, dist, 12)), mat);
      cyl.position.copy(p0).add(p1).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      cyl.castShadow = true;
      dynamicGroup.add(cyl);
      edgeEntries.push({ parentId: idByPath.get(parentPath), childId: id, mat, targetColor: new THREE.Color(0x64748b) });
    });

    entries.forEach(([id, path]) => {
      const pos = posByPath.get(path);
      const g = new THREE.Group();
      g.position.copy(pos);
      dynamicGroup.add(g);

      const bodyMat = dTrack(
        new THREE.MeshPhysicalMaterial({
          color: PALETTES.neutral.body.clone(),
          map: ceramic.albedo,
          roughnessMap: ceramic.roughness,
          metalness: 0.14,
          roughness: 0.4,
          clearcoat: 0.22,
        })
      );
      const capMat = dTrack(new THREE.MeshStandardMaterial({ color: PALETTES.neutral.cap.clone(), metalness: 0.22, roughness: 0.35 }));

      const body = new THREE.Mesh(dTrack(createChamferedRectGeometry(1.02, 0.72, 0.78, 0.1, 0.024)), bodyMat);
      body.position.y = -0.36;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const cap = new THREE.Mesh(dTrack(createChamferedRectGeometry(0.9, 0.04, 0.66, 0.08, 0.01)), capMat);
      cap.position.y = 0.35;
      g.add(cap);

      const lbl = createLabelTexture(labels[id] ?? id, '#000000', { fontSize: 138, maxAniso });
      dTrack(lbl.texture);
      redrawQueue.push(lbl.redraw);
      const decal = new THREE.Mesh(
        dTrack(new THREE.PlaneGeometry(0.72, 0.56)),
        dTrack(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
      );
      decal.position.set(0, 0, 0.42);
      g.add(decal);

      // Step-order number sprite (1..8)
      const nMat = dTrack(new THREE.SpriteMaterial({ map: numTex[1], transparent: true, depthWrite: false }));
      const nSprite = new THREE.Sprite(nMat);
      nSprite.position.set(0.56, 0.48, 0.2);
      nSprite.scale.set(0.52, 0.52, 1);
      nSprite.renderOrder = 16;
      nSprite.visible = false;
      g.add(nSprite);
      orderBadges.set(id, { sprite: nSprite, mat: nMat });

      nodeEntries.push({ id, path, pos, role: path === '' ? 'root' : 'neutral', bodyMat, capMat });
    });

    if (ghostPath) {
      const pPos = posByPath.get(ghostPath.slice(0, -1));
      const gPos = pathToPos(ghostPath, centerShiftX);
      ghostPosVec = gPos;
      if (pPos) {
        const dist = pPos.distanceTo(gPos);
        const cyl = new THREE.Mesh(
          dTrack(new THREE.CylinderGeometry(0.05, 0.05, dist, 10)),
          dTrack(new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.65 }))
        );
        cyl.position.copy(pPos).add(gPos).multiplyScalar(0.5);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), gPos.clone().sub(pPos).normalize());
        dynamicGroup.add(cyl);
      }
      const ghostGeo = dTrack(createChamferedRectGeometry(0.98, 0.68, 0.74, 0.1, 0.02));
      const ghost = new THREE.LineSegments(
        dTrack(new THREE.EdgesGeometry(ghostGeo)),
        dTrack(new THREE.LineBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.9 }))
      );
      ghost.position.copy(gPos).add(new THREE.Vector3(0, -0.34, 0));
      dynamicGroup.add(ghost);

      const qLbl = createLabelTexture('?', '#F43F5E', { fontSize: 150, maxAniso });
      dTrack(qLbl.texture);
      const qDecal = new THREE.Mesh(
        dTrack(new THREE.PlaneGeometry(0.64, 0.54)),
        dTrack(new THREE.MeshBasicMaterial({ map: qLbl.texture, transparent: true, depthWrite: false }))
      );
      qDecal.position.copy(gPos).add(new THREE.Vector3(0, 0, 0.42));
      dynamicGroup.add(qDecal);
    }
  };

  studio.compile();

  return {
    show(state = {}, { animate = true } = {}) {
      window.clearTimeout(walkTimer);
      window.clearTimeout(tourTimer);
      waypointQueue = [];
      const { tree = {}, walk = [], found = [], lit = [], ghost = null, tour = null, notes = [], levels = false } = state;
      buildTree(tree, ghost);

      const posForNode = (id) => {
        const n = nodeEntries.find((x) => x.id === id);
        return n ? n.pos : null;
      };
      const pathForNode = (id) => {
        const n = nodeEntries.find((x) => x.id === id);
        return n ? n.path : '';
      };

      const buildBranchWaypoints = (fromId, toId) => {
        if (!fromId || fromId === toId) {
          const p = posForNode(toId);
          return p ? [new THREE.Vector3(p.x, p.y + 0.56, p.z)] : [];
        }
        const pFrom = pathForNode(fromId);
        const pTo = pathForNode(toId);
        let lca = 0;
        while (lca < pFrom.length && lca < pTo.length && pFrom[lca] === pTo[lca]) lca++;
        const pts = [];
        for (let len = pFrom.length - 1; len >= lca; len--) {
          const sub = pFrom.slice(0, len);
          const n = nodeEntries.find((x) => x.path === sub);
          if (n) pts.push(new THREE.Vector3(n.pos.x, n.pos.y + 0.56, n.pos.z));
        }
        for (let len = lca + 1; len <= pTo.length; len++) {
          const sub = pTo.slice(0, len);
          const n = nodeEntries.find((x) => x.path === sub);
          if (n) pts.push(new THREE.Vector3(n.pos.x, n.pos.y + 0.56, n.pos.z));
        }
        return pts;
      };

      let lastBadgeNodeId = null;

      const applyRoles = (activeWalkCount, tourVisited = [], pointAtGhost = false) => {
        const activeWalk = walk.slice(0, activeWalkCount);
        const walkSet = new Set(activeWalk);
        const foundSet = new Set(activeWalkCount >= walk.length ? [...found, ...lit] : []);
        const tourSet = new Set(tourVisited);
        const activeTourId = tourVisited.length ? tourVisited[tourVisited.length - 1] : null;

        nodeEntries.forEach((n) => {
          if (activeTourId === n.id) n.role = 'tour';
          else if (tourSet.has(n.id)) n.role = 'found';
          else if (foundSet.has(n.id)) n.role = 'found';
          else if (walkSet.has(n.id)) n.role = 'walk';
          else if (n.path === '') n.role = 'root';
          else n.role = 'neutral';

          if (!animate) {
            const pal = PALETTES[n.role];
            n.bodyMat.color.copy(pal.body);
            n.capMat.color.copy(pal.cap);
          }

          const ob = orderBadges.get(n.id);
          if (ob) {
            const num = tourVisited.length
              ? tourVisited.indexOf(n.id) + 1
              : activeWalk.includes(n.id)
                ? activeWalk.indexOf(n.id) + 1
                : 0;
            if (num > 0 && numTex[num]) {
              ob.sprite.visible = true;
              ob.mat.map = numTex[num];
              ob.mat.needsUpdate = true;
            } else {
              ob.sprite.visible = false;
            }
          }
        });

        edgeEntries.forEach((e) => {
          const inWalk = walkSet.has(e.parentId) && (walkSet.has(e.childId) || foundSet.has(e.childId));
          e.targetColor.setHex(inWalk ? 0xf59e0b : 0x64748b);
          if (!animate) e.mat.color.copy(e.targetColor);
        });

        if (pointAtGhost && ghostPosVec) {
          showWalkBadge = true;
          waypointQueue = [];
          targetBadgePos.set(ghostPosVec.x, ghostPosVec.y + 0.56, ghostPosVec.z);
        } else {
          const focusId = activeTourId || (activeWalk.length ? activeWalk[activeWalk.length - 1] : null);
          const focusNode = nodeEntries.find((n) => n.id === focusId);
          if (focusNode) {
            showWalkBadge = true;
            const pts = buildBranchWaypoints(lastBadgeNodeId, focusId);
            if (pts.length) {
              targetBadgePos.copy(pts[0]);
              waypointQueue = pts.slice(1);
            }
            lastBadgeNodeId = focusId;
          } else {
            showWalkBadge = false;
            waypointQueue = [];
            lastBadgeNodeId = null;
          }
        }
        studio.requestRender();
      };

      if (tour === 'in') {
        const byPath = new Map(nodeEntries.map((n) => [n.path, n.id]));
        const order = [];
        const dfs = (p) => {
          if (!byPath.has(p)) return;
          dfs(`${p}L`);
          order.push(byPath.get(p));
          dfs(`${p}R`);
        };
        dfs('');

        let idx = 0;
        const stepTour = () => {
          if (idx >= order.length) return;
          const visited = order.slice(0, idx + 1);
          applyRoles(0, visited);
          studio.setReadout(
            `<span style="color:#BE185D;">In-order: ${visited.map((id) => labels[id]).join(' → ')}</span>`,
            `<span>sorted = <strong>${idx + 1}/${order.length}</strong></span><span style="color:#CBD5E1;">·</span><span>left → node → right</span>`
          );
          idx++;
          tourTimer = window.setTimeout(stepTour, 1350);
        };
        stepTour();
      } else if (walk.length > 0 && animate) {
        let stepCount = 1;
        const totalSteps = ghost ? walk.length + 1 : walk.length;
        const advanceWalk = () => {
          const atGhost = Boolean(ghost) && stepCount > walk.length;
          applyRoles(Math.min(stepCount, walk.length), [], atGhost);
          const noteText = notes[stepCount - 1] || notes[notes.length - 1] || 'Comparing…';
          studio.setReadout(
            `<span style="color:#5E4496;">${noteText}</span>`,
            `<span>nodes = <strong>${Object.keys(tree).length}</strong></span><span style="color:#CBD5E1;">·</span><span>step = <strong style="color:#D97706;">${stepCount}/${totalSteps}</strong></span>`
          );
          if (stepCount < totalSteps) {
            stepCount++;
            walkTimer = window.setTimeout(advanceWalk, 1250);
          }
        };
        advanceWalk();
      } else {
        applyRoles(walk.length, [], Boolean(ghost));
        const lastNote = notes.length
          ? notes[notes.length - 1]
          : levels
            ? 'Skewed chain: O(n) height = 4'
            : 'left < node < right';
        studio.setReadout(
          `<span style="color:#5E4496;">${lastNote}</span>`,
          `<span>nodes = <strong>${Object.keys(tree).length}</strong></span><span style="color:#CBD5E1;">·</span><span>visited = <strong style="color:#D97706;">${walk.length || '–'}</strong></span>`
        );
      }
    },
    destroy() {
      window.clearTimeout(walkTimer);
      window.clearTimeout(tourTimer);
      clearDynamic();
      studio.dispose();
    },
  };
}
