import * as THREE from 'three';
import {
  createBrushedMetalMaps,
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createStudio3D,
} from './_studio3d.js';

const PALETTES = {
  neutral: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7') },
  root: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9') },
  walk: { body: new THREE.Color('#F59E0B'), cap: new THREE.Color('#B45309') },
  found: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#047857') },
  tour: { body: new THREE.Color('#6366F1'), cap: new THREE.Color('#4338CA') },
};

function pathToPos(path, spread = [3.2, 1.75, 1.05]) {
  let x = 0;
  let y = 3.85;
  for (let i = 0; i < path.length; i++) {
    const step = spread[i] ?? 0.85;
    x += path[i] === 'L' ? -step : step;
    y -= 1.05;
  }
  return new THREE.Vector3(x, y, 0);
}

export function createBST3DScene(container, { labels }) {
  const dynamicGroup = new THREE.Group();
  const nodeEntries = [];
  const redrawQueue = [];
  let dynamicDisposables = [];

  const studio = createStudio3D(container, {
    legend: [
      { color: '#7C3AED', label: 'Root' },
      { color: '#D97706', label: 'Compare path' },
      { color: '#059669', label: 'Found / Inserted' },
      { color: '#0284C7', label: 'Tree node' },
    ],
    minVisibleW: 14.5,
    minVisibleH: 7.8,
    cameraTarget: new THREE.Vector3(0, 2.0, 0),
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

  // Rounded studio pedestal
  const baseDark = new THREE.Mesh(
    track(new THREE.CylinderGeometry(5.6, 5.8, 0.28, 48)),
    track(new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.72, roughness: 0.34, roughnessMap: metal.roughness }))
  );
  baseDark.scale.set(1, 1, 0.42);
  baseDark.position.y = 0.14;
  baseDark.castShadow = true;
  baseDark.receiveShadow = true;
  scene.add(baseDark);

  const baseTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(5.4, 5.45, 0.14, 48)),
    track(new THREE.MeshStandardMaterial({ color: 0xc7d2fe, metalness: 0.2, roughness: 0.64 }))
  );
  baseTop.scale.set(1, 1, 0.41);
  baseTop.position.y = 0.34;
  baseTop.receiveShadow = true;
  scene.add(baseTop);

  scene.add(dynamicGroup);

  const clearDynamic = () => {
    while (dynamicGroup.children.length) dynamicGroup.remove(dynamicGroup.children[0]);
    dynamicDisposables.forEach((d) => d.dispose());
    dynamicDisposables = [];
    nodeEntries.length = 0;
  };

  let lastTreeSig = '';
  const buildTree = (treeMap, ghostPath) => {
    const sig = `${JSON.stringify(treeMap)}|${ghostPath || ''}`;
    if (sig === lastTreeSig) return;
    lastTreeSig = sig;
    clearDynamic();
    const dTrack = (d) => {
      dynamicDisposables.push(d);
      return d;
    };

    const entries = Object.entries(treeMap);
    const posByPath = new Map();
    entries.forEach(([id, path]) => posByPath.set(path, pathToPos(path)));

    const strutMat = dTrack(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.32 }));
    const hotStrutMat = dTrack(new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.45, roughness: 0.3 }));

    // Edges
    entries.forEach(([, path]) => {
      if (!path) return;
      const parentPath = path.slice(0, -1);
      const p0 = posByPath.get(parentPath);
      const p1 = posByPath.get(path);
      if (!p0 || !p1) return;
      const dist = p0.distanceTo(p1);
      const cyl = new THREE.Mesh(dTrack(new THREE.CylinderGeometry(0.06, 0.06, dist, 12)), strutMat);
      cyl.position.copy(p0).add(p1).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      cyl.castShadow = true;
      dynamicGroup.add(cyl);
    });

    // Nodes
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

      const body = new THREE.Mesh(dTrack(createChamferedRectGeometry(1.02, 0.72, 0.78, 0.08, 0.02)), bodyMat);
      body.position.y = -0.36;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const cap = new THREE.Mesh(dTrack(createChamferedRectGeometry(0.9, 0.04, 0.66, 0.06, 0.01)), capMat);
      cap.position.y = 0.35;
      g.add(cap);

      const lbl = createLabelTexture(labels[id] ?? id, '#FFFFFF', { fontSize: 138, maxAniso });
      dTrack(lbl.texture);
      redrawQueue.push(lbl.redraw);
      const decal = new THREE.Mesh(
        dTrack(new THREE.PlaneGeometry(0.72, 0.56)),
        dTrack(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
      );
      decal.position.set(0, 0, 0.41);
      g.add(decal);

      nodeEntries.push({ id, path, role: path === '' ? 'root' : 'neutral', bodyMat, capMat, hotStrutMat });
    });

    // Ghost miss slot
    if (ghostPath) {
      const pPos = posByPath.get(ghostPath.slice(0, -1));
      const gPos = pathToPos(ghostPath);
      if (pPos) {
        const dist = pPos.distanceTo(gPos);
        const cyl = new THREE.Mesh(
          dTrack(new THREE.CylinderGeometry(0.045, 0.045, dist, 10)),
          dTrack(new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.45 }))
        );
        cyl.position.copy(pPos).add(gPos).multiplyScalar(0.5);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), gPos.clone().sub(pPos).normalize());
        dynamicGroup.add(cyl);
      }
      const ghostGeo = dTrack(createChamferedRectGeometry(0.98, 0.68, 0.74, 0.08, 0.02));
      const ghost = new THREE.LineSegments(
        dTrack(new THREE.EdgesGeometry(ghostGeo)),
        dTrack(new THREE.LineBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.8 }))
      );
      ghost.position.copy(gPos).add(new THREE.Vector3(0, -0.34, 0));
      dynamicGroup.add(ghost);
    }
  };

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { tree = {}, walk = [], found = [], lit = [], ghost = null, tour = null, notes = [] } = state;
      buildTree(tree, ghost);

      const walkSet = new Set(walk);
      const foundSet = new Set([...found, ...lit]);
      nodeEntries.forEach((n) => {
        if (foundSet.has(n.id)) n.role = 'found';
        else if (walkSet.has(n.id)) n.role = 'walk';
        else if (tour === 'in') n.role = 'tour';
        else if (n.path === '') n.role = 'root';
        else n.role = 'neutral';

        if (intro || !animate) {
          const pal = PALETTES[n.role];
          n.bodyMat.color.copy(pal.body);
          n.capMat.color.copy(pal.cap);
        }
      });

      const lastNote = notes.length ? notes[notes.length - 1] : tour === 'in' ? '20 30 40 45 50 60 70 80' : 'left < node < right';
      const nodeCount = Object.keys(tree).length;
      studio.setReadout(
        `<span style="color:#5E4496;">${lastNote}</span>`,
        `<span>nodes = <strong>${nodeCount}</strong></span><span style="color:#CBD5E1;">·</span><span>visited = <strong style="color:#D97706;">${walk.length || '–'}</strong></span>`
      );

      studio.requestRender();
    },
    destroy() {
      clearDynamic();
      studio.dispose();
    },
  };
}
