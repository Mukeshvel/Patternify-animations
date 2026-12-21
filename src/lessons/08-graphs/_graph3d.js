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
  visited: { body: new THREE.Color('#0F766E'), cap: new THREE.Color('#0D9488'), collar: new THREE.Color('#115E59') },
  frontier: { body: new THREE.Color('#92400E'), cap: new THREE.Color('#B45309'), collar: new THREE.Color('#78350F') },
  found: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  lit: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  dim: { body: new THREE.Color('#1E293B'), cap: new THREE.Color('#334155'), collar: new THREE.Color('#0F172A') },
  bad: { body: new THREE.Color('#991B1B'), cap: new THREE.Color('#B91C1C'), collar: new THREE.Color('#7F1D1D') },
};

const GROUP_PALETTES = [
  PALETTES.base,
  PALETTES.found,
  PALETTES.lit,
  PALETTES.frontier,
  PALETTES.bad,
];

const DECK_Y = 0.58;
const BAY_H = 0.05;

export function createGraph3DScene(container, { nodes, edges, directed = false, multiGroup = false, foundPalette = null, hotEdgeColor = 0x059669 }) {
  const customFoundPal = foundPalette
    ? {
        body: new THREE.Color(foundPalette.body),
        cap: new THREE.Color(foundPalette.cap),
        collar: new THREE.Color(foundPalette.collar),
      }
    : PALETTES.found;
  const hotHex = hotEdgeColor;
  const nodeIds = Object.keys(nodes);
  const rawPts = nodeIds.map((id) => {
    const [r, c] = nodes[id].at;
    return { id, x: (r + c) * 0.5, z: (r - c) * 0.5 };
  });
  const xs = rawPts.map((p) => p.x);
  const zs = rawPts.map((p) => p.z);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const spanX = Math.max(1, Math.max(...xs) - Math.min(...xs));
  const spanZ = Math.max(1, Math.max(...zs) - Math.min(...zs));
  const scale = Math.min(11.5 / spanX, 6.2 / spanZ, 2.75);

  const posMap = new Map(
    rawPts.map((p) => [p.id, new THREE.Vector3((p.x - cx) * scale, DECK_Y, (p.z - cz) * scale)])
  );

  const nodeMap = new Map();
  const redrawQueue = [];
  const edgeGroup = new THREE.Group();
  let edgeDisposables = [];

  let curBadge;
  let sayBadge;
  let tourTimer = 0;
  const targetCur = new THREE.Vector3();

  const studio = createStudio3D(container, {
    legend: multiGroup
      ? [
          { color: '#0EA5E9', label: 'Group 1' },
          { color: '#10B981', label: 'Group 2' },
          { color: '#8B5CF6', label: 'Group 3' },
        ]
      : [
          { color: '#0EA5E9', label: 'Unvisited' },
          { color: '#F59E0B', label: 'Frontier / Active' },
          { color: '#14B8A6', label: 'Visited' },
          { color: foundPalette?.body || '#10B981', label: 'Path / MST' },
        ],
    minVisibleW: 16.2,
    minVisibleH: 10.2,
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    initialAzimuth: 0,
    initialElevation: THREE.MathUtils.degToRad(78),
    ariaLabel: 'Interactive 3D graph visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 8.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);

      nodeMap.forEach((n) => {
        n.grp.visible = n.visible;
        if (!n.visible) return;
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
        const pal = n.pal || PALETTES.base;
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

      if (curBadge.visible) {
        if (reduced) curBadge.position.copy(targetCur);
        else if (curBadge.position.distanceTo(targetCur) > 0.004) {
          curBadge.position.lerp(targetCur, alpha);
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

  createStudioPedestal(studio, { width: 15.4, depth: 9.0, deckColor: 0xc7d2fe, plinthColor: 0x3730a3 });
  scene.add(edgeGroup);

  const w = 1.15;
  const h = 0.78;
  const d = 1.15;
  const collarGeo = track(createChamferedRectGeometry(w + 0.08, BAY_H, d + 0.08, 0.14, 0.01));
  const bodyGeo = track(createChamferedRectGeometry(w, h, d, 0.18, 0.025));
  const capGeo = track(createChamferedRectGeometry(w - 0.14, 0.044, d - 0.14, 0.12, 0.012));

  nodeIds.forEach((id) => {
    const grp = new THREE.Group();
    grp.position.copy(posMap.get(id));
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

    const str = String(nodes[id].label);
    const fLbl = createLabelTexture(str, '#000000', { maxAniso });
    const tLbl = createLabelTexture(str, '#000000', { borderTick: true, maxAniso });
    track(fLbl.texture);
    track(tLbl.texture);
    redrawQueue.push(fLbl.redraw, tLbl.redraw);

    const fDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.7, 0.54)),
      track(new THREE.MeshBasicMaterial({ map: fLbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    fDecal.position.set(0, BAY_H + h * 0.54, d / 2 + 0.032);
    grp.add(fDecal);

    const tDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.7, 0.7)),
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
    const np = posMap.get(id);
    markBadge.position.set(np.x + 0.62, np.y + 1.05, np.z - 0.52);
    markBadge.visible = false;

    nodeMap.set(id, { id, grp, markBadge, bodyMat, capMat, collarMat, fDecalMat: fDecal.material, tDecalMat: tDecal.material, visible: true, faded: false, pal });
  });

  curBadge = createPointerBadge3D(studio, redrawQueue, { label: 'cur', color: 0xd97706, width: 0.92, mono: true, stemLen: 0.3 });
  sayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'found', color: 0x059669, width: 1.85, mono: false, stemLen: 0.3 });
  curBadge.visible = false;
  sayBadge.visible = false;

  studio.compile();

  let prevVisibleEdgeKeys = new Set();
  let prevMarkedIds = new Set();
  let edgeTimers = [];
  let edgeRafs = [];
  let showToken = 0;

  const clearEdges = () => {
    edgeTimers.forEach((t) => window.clearTimeout(t));
    edgeTimers = [];
    edgeRafs.forEach((id) => window.cancelAnimationFrame(id));
    edgeRafs = [];
    while (edgeGroup.children.length) edgeGroup.remove(edgeGroup.children[0]);
    edgeDisposables.forEach((x) => x.dispose());
    edgeDisposables = [];
  };

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      showToken += 1;
      const myToken = showToken;
      window.clearTimeout(tourTimer);
      clearEdges();

      const {
        nodes: activeNodes = nodeIds,
        edges: activeEdges = null,
        visited = [],
        frontier = [],
        found = [],
        lit = [],
        dim = [],
        bad = [],
        hot = [],
        cold = [],
        marks = {},
        tour = [],
        groups = null,
        edgeMarks = {},
        say = null,
        hideNodes = [],
        weights = true,
      } = state;

      const activeNodeSet = new Set(activeNodes);
      const activeEdgeSet = activeEdges ? new Set(activeEdges) : null;
      const visitedSet = new Set(visited);
      const frontierSet = new Set(frontier);
      const foundSet = new Set(found);
      const litSet = new Set(lit);
      const dimSet = new Set(dim);
      const badSet = new Set(bad);
      const hotSet = new Set(hot);
      const coldSet = new Set(cold);
      const hideSet = new Set(hideNodes);
      const rawTour = Array.isArray(tour) ? tour : [];
      const tourArr = rawTour.map((item) =>
        typeof item === 'string' ? { to: item, from: null } : item
      );
      const fullTourTargets = new Set(tourArr.map((t) => t.to));
      const alreadyMarked = prevMarkedIds;
      const nextMarked = new Set(
        Object.keys(marks).filter((k) => marks[k] !== undefined && marks[k] !== null)
      );
      prevMarkedIds = nextMarked;

      const edgeMeshes = [];
      const nextVisibleEdgeKeys = new Set();
      const newEdgeAnims = [];
      edges.forEach(([a, b, weight]) => {
        const key = `${a}-${b}`;
        const revKey = `${b}-${a}`;
        if (hideSet.has(a) || hideSet.has(b) || !activeNodeSet.has(a) || !activeNodeSet.has(b)) return;
        if (activeEdgeSet && !activeEdgeSet.has(key) && !activeEdgeSet.has(revKey)) return;
        const pa = posMap.get(a);
        const pb = posMap.get(b);
        if (!pa || !pb) return;
        nextVisibleEdgeKeys.add(key);
        const isNewlyAppearing = animate && !intro && !prevVisibleEdgeKeys.has(key);

        const mark = edgeMarks[key] || edgeMarks[revKey] || '';
        const isHot = hotSet.has(key) || hotSet.has(revKey) || mark === 'tree' || mark === 'used' || mark === 'path';
        const isCold = coldSet.has(key) || coldSet.has(revKey);
        const isDim = isCold || mark === 'dim' || dimSet.has(a) || dimSet.has(b);
        const color = isHot
          ? hotHex
          : mark === 'bad'
            ? 0xe11d48
            : mark === 'lit' || mark === 'relax'
              ? 0xd97706
              : isDim
                ? 0x64748b
                : 0x1e3a8a;

        const mat = new THREE.MeshStandardMaterial({
          color,
          metalness: 0.45,
          roughness: 0.35,
          transparent: isDim,
          opacity: isDim ? 0.32 : 1,
        });
        edgeDisposables.push(mat);

        const dir = pb.clone().sub(pa);
        const len = dir.length();
        const unit = dir.clone().normalize();
        const trim = directed ? 0.72 : 0.55;
        const shaftLen = Math.max(0.1, len - trim * 2);
        const radius = isHot ? 0.068 : 0.048;
        const shaftGeo = new THREE.CylinderGeometry(radius, radius, shaftLen, 10);
        edgeDisposables.push(shaftGeo);

        const shaft = new THREE.Mesh(shaftGeo, mat);
        shaft.position.copy(pa).addScaledVector(unit, len / 2);
        shaft.position.y = DECK_Y + 0.25;
        shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
        edgeGroup.add(shaft);

        let cone = null;
        if (directed) {
          const coneGeo = new THREE.ConeGeometry(isHot ? 0.16 : 0.13, 0.28, 14);
          edgeDisposables.push(coneGeo);
          cone = new THREE.Mesh(coneGeo, mat);
          cone.position.copy(pb).addScaledVector(unit, -0.74);
          cone.position.y = DECK_Y + 0.25;
          cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
          if (isNewlyAppearing) cone.visible = false;
          edgeGroup.add(cone);
        }

        if (isNewlyAppearing) {
          shaft.visible = false;
          shaft.scale.set(1, 0.001, 1);
          newEdgeAnims.push({ shaft, cone, pa, unit, trim, shaftLen });
        }

        edgeMeshes.push({ key, revKey, a, b, mat, baseColor: color, isDim });

        if (weight !== undefined && weights !== false) {
          const wLbl = createLabelTexture(String(weight), '#0F172A', { maxAniso, mono: true });
          const wGeo = new THREE.PlaneGeometry(0.55, 0.42);
          const wMat = new THREE.MeshBasicMaterial({ map: wLbl.texture, transparent: true, depthWrite: false });
          edgeDisposables.push(wLbl.texture, wGeo, wMat);
          const wp = new THREE.Mesh(wGeo, wMat);
          wp.rotation.x = -Math.PI / 2;
          wp.position.copy(pa).addScaledVector(unit, len / 2);
          wp.position.y = DECK_Y + 0.02;
          wp.position.z += 0.32;
          edgeGroup.add(wp);
        }
      });

      prevVisibleEdgeKeys = nextVisibleEdgeKeys;

      if (newEdgeAnims.length > 0) {
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
        newEdgeAnims.forEach((ea, idx) => {
          const delay = idx * 480;
          const dur = 420;
          edgeTimers.push(
            window.setTimeout(() => {
              if (myToken !== showToken) return;
              const startTs = performance.now();
              ea.shaft.visible = true;
              const tick = (now) => {
                if (myToken !== showToken) return;
                const raw = Math.min(1, (now - startTs) / dur);
                const f = Math.max(0.001, ease(raw));
                ea.shaft.scale.set(1, f, 1);
                ea.shaft.position.copy(ea.pa).addScaledVector(ea.unit, ea.trim + (ea.shaftLen * f) / 2);
                ea.shaft.position.y = DECK_Y + 0.25;
                studio.requestRender();
                if (raw < 1) {
                  edgeRafs.push(window.requestAnimationFrame(tick));
                } else if (ea.cone) {
                  ea.cone.visible = true;
                  studio.requestRender();
                }
              };
              edgeRafs.push(window.requestAnimationFrame(tick));
            }, delay)
          );
        });
      }

      const applyStep = (tourIdx) => {
        const activeTour = tourIdx >= 0 ? tourArr.slice(0, tourIdx + 1) : [];
        const tourSet = new Set(activeTour.map((t) => t.to));
        const activeTourEdges = new Set();
        activeTour.forEach((t, i) => {
          const src = t.from ?? (i > 0 ? activeTour[i - 1].to : null);
          if (src && src !== t.to) {
            activeTourEdges.add(`${src}-${t.to}`);
            if (!directed) activeTourEdges.add(`${t.to}-${src}`);
          }
        });

        edgeMeshes.forEach((em) => {
          if (activeTourEdges.has(em.key) || activeTourEdges.has(em.revKey)) {
            em.mat.color.setHex(0xd97706);
            em.mat.transparent = false;
            em.mat.opacity = 1;
          } else {
            em.mat.color.setHex(em.baseColor);
            em.mat.transparent = em.isDim;
            em.mat.opacity = em.isDim ? 0.32 : 1;
          }
        });

        nodeMap.forEach((n, id) => {
          n.visible = !hideSet.has(id) && activeNodeSet.has(id);
          if (!n.visible) {
            n.markBadge.visible = false;
            return;
          }
          n.faded = dimSet.has(id);

          const markVal = marks[id];
          const showMark =
            markVal !== undefined &&
            markVal !== null &&
            (alreadyMarked.has(id) || !fullTourTargets.has(id) || tourSet.has(id));
          if (showMark) {
            n.markBadge.setLabel(String(markVal));
            n.markBadge.visible = true;
          } else {
            n.markBadge.visible = false;
          }

          if (badSet.has(id)) n.pal = PALETTES.bad;
          else if (foundSet.has(id)) n.pal = customFoundPal;
          else if (tourSet.has(id)) n.pal = PALETTES.frontier;
          else if (frontierSet.has(id)) n.pal = PALETTES.frontier;
          else if (visitedSet.has(id)) n.pal = PALETTES.visited;
          else if (litSet.has(id)) n.pal = PALETTES.lit;
          else if (dimSet.has(id)) n.pal = PALETTES.dim;
          else if (multiGroup && (groups?.[id] !== undefined || marks[id] !== undefined)) {
            const gIdx = groups?.[id] ?? marks[id];
            n.pal = GROUP_PALETTES[Number(gIdx) % GROUP_PALETTES.length];
          } else {
            n.pal = PALETTES.base;
          }

          if (intro || !animate) {
            n.bodyMat.color.copy(n.pal.body);
            n.capMat.color.copy(n.pal.cap);
            n.collarMat.color.copy(n.pal.collar);
          }
        });

        const curEntry = activeTour.length ? activeTour[activeTour.length - 1] : null;
        const prevEntry = activeTour.length > 1 ? activeTour[activeTour.length - 2] : null;
        const curId = curEntry ? curEntry.to : null;
        if (curId && posMap.has(curId)) {
          const cp = posMap.get(curId);
          targetCur.set(cp.x, cp.y + 1.85, cp.z + 0.18);
          if (curEntry.from && prevEntry && curEntry.from !== prevEntry.to && posMap.has(curEntry.from) && animate && !intro) {
            const fp = posMap.get(curEntry.from);
            curBadge.position.set(fp.x, fp.y + 1.85, fp.z + 0.18);
          } else if (!curBadge.visible || intro || !animate) {
            curBadge.position.copy(targetCur);
          }
          curBadge.visible = true;
        } else {
          curBadge.visible = false;
        }
        studio.requestRender();
      };

      if (say && say.at && posMap.has(say.at)) {
        const sp = posMap.get(say.at);
        if (say.text) sayBadge.setLabel(say.text);
        sayBadge.visible = true;
        sayBadge.position.set(sp.x, sp.y + 2.38, sp.z);
      } else {
        sayBadge.visible = false;
      }

      if (tourArr.length > 1 && animate) {
        let idx = 0;
        let lastTourTo = null;
        const advance = () => {
          if (idx < tourArr.length - 1) {
            idx++;
            tourTimer = window.setTimeout(stepT, 720);
          }
        };
        const stepT = () => {
          const entry = tourArr[idx];
          if (idx > 0 && entry.from && entry.from !== lastTourTo && posMap.has(entry.from)) {
            const fp = posMap.get(entry.from);
            targetCur.set(fp.x, fp.y + 1.85, fp.z + 0.18);
            curBadge.position.copy(targetCur);
            curBadge.visible = true;
            studio.requestRender();
            lastTourTo = entry.from;
            tourTimer = window.setTimeout(() => {
              applyStep(idx);
              lastTourTo = entry.to;
              advance();
            }, 240);
          } else {
            applyStep(idx);
            lastTourTo = entry.to;
            advance();
          }
        };
        stepT();
      } else {
        applyStep(tourArr.length - 1);
      }

      studio.setReadout(
        `<span>vertices = <strong>${nodeIds.length - hideSet.size}</strong></span>`,
        `<span>${directed ? 'directed' : 'undirected'} · edges = <strong>${edges.length}</strong></span>`
      );
    },
    destroy() {
      window.clearTimeout(tourTimer);
      clearEdges();
      studio.dispose();
    },
  };
}

export function createGrid3DScene(container, { rows, cols, across = [], down = [], palette = null, padColor = 0xffffff, legend = null }) {
  const cellMap = new Map();
  const redrawQueue = [];
  const PITCH_X = 2.05;
  const PITCH_Z = 2.05;
  const slotX = (c) => (c - (cols - 1) / 2) * PITCH_X;
  const slotZ = (r) => (r - (rows - 1) / 2) * PITCH_Z;
  const paletteOverrides = palette
    ? Object.fromEntries(
        Object.entries(palette).map(([k, v]) => [
          k,
          { body: new THREE.Color(v.body), cap: new THREE.Color(v.cap), collar: new THREE.Color(v.collar) },
        ])
      )
    : null;

  const studio = createStudio3D(container, {
    legend: legend || [
      { color: '#0EA5E9', label: 'Cell' },
      { color: '#F59E0B', label: 'Updating' },
      { color: '#10B981', label: 'Optimal / Final' },
      { color: '#64748B', label: 'Unused' },
    ],
    minVisibleW: Math.max(13, cols * 2.5 + 3),
    minVisibleH: Math.max(8.5, rows * 2.4 + 3),
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    ariaLabel: 'Interactive 3D DP/matrix grid visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const alpha = reduced ? 1 : 1 - Math.exp(-9 * dt);
      const GRID_PALETTES = {
        ...PALETTES,
        base: { body: new THREE.Color('#FEF08A'), cap: new THREE.Color('#FEF9C3'), collar: new THREE.Color('#FDE047') },
        frontier: { body: new THREE.Color('#EA580C'), cap: new THREE.Color('#F97316'), collar: new THREE.Color('#C2410C') },
        found: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
        dim: { body: new THREE.Color('#334155'), cap: new THREE.Color('#475569'), collar: new THREE.Color('#1E293B') },
        ...paletteOverrides,
      };
      cellMap.forEach((c) => {
        c.grp.visible = c.visible && !(c.delay > 0 && c.grp.position.y > DECK_Y + 0.5);
        if (!c.visible) return;
        if (c.delay > 0 && !reduced) {
          c.delay = Math.max(0, c.delay - dt);
          anim = true;
        } else if (reduced) {
          c.grp.position.y = DECK_Y;
          c.delay = 0;
        } else if (Math.abs(c.grp.position.y - DECK_Y) > 0.004) {
          c.grp.position.y = THREE.MathUtils.damp(c.grp.position.y, DECK_Y, 12, dt);
          anim = true;
        } else {
          c.grp.position.y = DECK_Y;
        }
        const pal = GRID_PALETTES[c.role] || GRID_PALETTES.base;
        const diff =
          Math.abs(c.bodyMat.color.r - pal.body.r) +
          Math.abs(c.bodyMat.color.g - pal.body.g) +
          Math.abs(c.bodyMat.color.b - pal.body.b);
        if (diff > 0.004) {
          c.bodyMat.color.lerp(pal.body, alpha);
          c.capMat.color.lerp(pal.cap, alpha);
          c.collarMat.color.lerp(pal.collar, alpha);
          anim = true;
        }
        const targetOp = c.role === 'dim' ? 0.42 : 1;
        if (Math.abs(c.bodyMat.opacity - targetOp) > 0.01) {
          const nextOp = reduced ? targetOp : THREE.MathUtils.lerp(c.bodyMat.opacity, targetOp, alpha);
          c.bodyMat.opacity = nextOp;
          c.capMat.opacity = nextOp;
          c.collarMat.opacity = nextOp;
          anim = true;
        }
      });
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

  const pedW = Math.max(8, cols * PITCH_X + 2.8);
  const pedD = Math.max(5.5, rows * PITCH_Z + 2.8);
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(pedW + 2, pedD + 2)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: pedW, depth: pedD, deckColor: 0x93c5fd, plinthColor: 0x1e40af });

  const padGeo = track(createChamferedRectGeometry(1.62, 0.1, 1.62, 0.1, 0.02));
  const padMat = track(new THREE.MeshStandardMaterial({ color: padColor, metalness: 0.08, roughness: 0.32 }));
  const collarGeo = track(createChamferedRectGeometry(1.42, BAY_H, 1.42, 0.1, 0.01));
  const bodyGeo = track(createChamferedRectGeometry(1.34, 0.62, 1.34, 0.12, 0.022));
  const capGeo = track(createChamferedRectGeometry(1.2, 0.04, 1.2, 0.08, 0.012));

  createStandingIndexMarkers(studio, redrawQueue, across, {
    getPos: (c) => new THREE.Vector3(slotX(c), 0.02, pedD / 2 + 0.58),
  });
  createStandingIndexMarkers(studio, redrawQueue, down, {
    getPos: (r) => new THREE.Vector3(-(pedW / 2 + 0.72), 0.02, slotZ(r)),
    plaqueW: 0.92,
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(slotX(c), DECK_Y - 0.05, slotZ(r));
      pad.receiveShadow = true;
      scene.add(pad);

      const grp = new THREE.Group();
      grp.position.set(slotX(c), DECK_Y, slotZ(r));
      grp.visible = false;
      scene.add(grp);

      const pal = paletteOverrides?.base ?? PALETTES.base;
      const bodyMat = track(
        new THREE.MeshPhysicalMaterial({ color: pal.body.clone(), map: ceramic.albedo, roughnessMap: ceramic.roughness, metalness: 0.14, roughness: 0.4, transparent: true, opacity: 1 })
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
      cap.position.y = BAY_H + 0.62 - 0.008;
      grp.add(cap);

      const cvs = document.createElement('canvas');
      cvs.width = 128;
      cvs.height = 128;
      const ctx = cvs.getContext('2d');
      const tex = track(new THREE.CanvasTexture(cvs));
      tex.anisotropy = maxAniso;
      tex.colorSpace = THREE.SRGBColorSpace;
      const tDecal = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.95, 0.95)),
        track(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
      );
      tDecal.rotation.x = -Math.PI / 2;
      tDecal.position.set(0, BAY_H + 0.62 + 0.046, 0);
      grp.add(tDecal);

      cellMap.set(`${r},${c}`, { grp, bodyMat, capMat, collarMat, cvs, ctx, tex, text: '', visible: false, role: 'base' });
    }
  }

  const gridSayBadge = createPointerBadge3D(studio, redrawQueue, { label: 'note', color: 0x059669, width: 2.05, mono: false, stemLen: 0.3 });
  gridSayBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { cells = {}, values = {}, lit = [], found = [], dim = [], say = null } = state;
      const valMap = Object.keys(cells).length ? cells : values;
      const litSet = new Set(lit);
      const foundSet = new Set(found);
      const dimSet = new Set(dim);

      const newlyVisible = [];
      cellMap.forEach((cell, key) => {
        const val = valMap[key];
        if (val === undefined || val === null) {
          cell.visible = false;
          cell.delay = 0;
          return;
        }
        const wasVis = cell.visible;
        cell.visible = true;
        const str = String(val);
        if (cell.text !== str) {
          cell.text = str;
          const { ctx, cvs, tex } = cell;
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          if (str) {
            ctx.fillStyle = '#000000';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `700 ${str.length > 2 ? 42 : 56}px system-ui, sans-serif`;
            ctx.fillText(str, cvs.width / 2, cvs.height / 2);
          }
          tex.needsUpdate = true;
        }
        if (foundSet.has(key)) cell.role = 'found';
        else if (litSet.has(key)) cell.role = 'frontier';
        else if (dimSet.has(key)) cell.role = 'dim';
        else cell.role = 'base';

        if (!wasVis && animate && !intro) {
          newlyVisible.push({ cell, num: Number(str) });
        } else {
          cell.grp.position.y = DECK_Y;
          cell.delay = 0;
        }
      });

      newlyVisible
        .sort((a, b) => (Number.isFinite(a.num) ? a.num : 999) - (Number.isFinite(b.num) ? b.num : 999))
        .forEach(({ cell }, idx) => {
          cell.grp.position.y = DECK_Y + 1.95;
          cell.delay = idx * 0.22;
        });

      if (say && say.at && cellMap.has(say.at)) {
        const sc = cellMap.get(say.at);
        if (say.text) gridSayBadge.setLabel(say.text);
        gridSayBadge.visible = true;
        gridSayBadge.position.set(sc.grp.position.x, DECK_Y + 1.55, sc.grp.position.z);
      } else {
        gridSayBadge.visible = false;
      }

      studio.setReadout(
        `<span>grid = <strong>${rows}×${cols}</strong>${say?.text ? ` · <strong style="color:#059669;">${say.text}</strong>` : ''}</span>`,
        `<span>filled = <strong>${Object.keys(valMap).length}</strong></span>`
      );
      studio.requestRender();
    },
    destroy() {
      studio.dispose();
    },
  };
}
