import * as THREE from 'three';
import {
  createBrushedMetalMaps,
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createStudio3D,
} from './_studio3d.js';

const NODE_POS = {
  a: new THREE.Vector3(-1.4, 3.6, 0),
  b: new THREE.Vector3(-2.8, 2.35, 0),
  c: new THREE.Vector3(0.0, 2.35, 0),
  d: new THREE.Vector3(-3.8, 1.1, 0),
  e: new THREE.Vector3(-1.8, 1.1, 0),
  f: new THREE.Vector3(0.2, 1.1, 0),
};

const PALETTES = {
  neutral: { body: new THREE.Color('#64748B'), cap: new THREE.Color('#475569') },
  lit: { body: new THREE.Color('#0EA5E9'), cap: new THREE.Color('#0284C7') },
  found: { body: new THREE.Color('#10B981'), cap: new THREE.Color('#047857') },
  start: { body: new THREE.Color('#8B5CF6'), cap: new THREE.Color('#6D28D9') },
};

export function createBFS3DScene(container, { nodes, edges }) {
  const nodeMeshes = new Map();
  const edgeMeshes = new Map();
  const queueSlots = [];
  const redrawQueue = [];

  const studio = createStudio3D(container, {
    legend: [
      { color: '#7C3AED', label: 'Start (A)' },
      { color: '#0284C7', label: 'In queue' },
      { color: '#059669', label: 'Visited' },
    ],
    minVisibleW: 15.0,
    minVisibleH: 7.8,
    cameraTarget: new THREE.Vector3(0.4, 2.0, 0),
    ariaLabel: 'Interactive 3D breadth-first search graph and FIFO queue visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const n of nodeMeshes.values()) {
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
    track(new THREE.PlaneGeometry(15, 7)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.72, roughness: 0.34, roughnessMap: metal.roughness }));
  const deckMat = track(new THREE.MeshStandardMaterial({ color: 0xc7d2fe, metalness: 0.2, roughness: 0.64 }));

  // Graph pedestal (left)
  const gPlinth = new THREE.Mesh(track(createChamferedRectGeometry(6.4, 0.3, 2.8, 0.16, 0.02)), darkMat);
  gPlinth.position.set(-1.6, 0.08, 0);
  gPlinth.castShadow = true;
  gPlinth.receiveShadow = true;
  scene.add(gPlinth);

  const gDeck = new THREE.Mesh(track(createChamferedRectGeometry(6.2, 0.14, 2.6, 0.12, 0.015)), deckMat);
  gDeck.position.set(-1.6, 0.38, 0);
  gDeck.receiveShadow = true;
  scene.add(gDeck);

  // Edges
  edges.forEach(([u, v]) => {
    const p0 = NODE_POS[u];
    const p1 = NODE_POS[v];
    const dist = p0.distanceTo(p1);
    const mat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.55, roughness: 0.35 }));
    const cyl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, dist, 12)), mat);
    cyl.position.copy(p0).add(p1).multiplyScalar(0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    cyl.castShadow = true;
    scene.add(cyl);
    edgeMeshes.set(`${u}-${v}`, { cyl, mat });
  });

  // Graph nodes
  Object.entries(nodes).forEach(([id, cfg]) => {
    const g = new THREE.Group();
    g.position.copy(NODE_POS[id]);
    scene.add(g);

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
    const capMat = track(new THREE.MeshStandardMaterial({ color: PALETTES.neutral.cap.clone(), metalness: 0.22, roughness: 0.35 }));

    const body = new THREE.Mesh(track(createChamferedRectGeometry(0.94, 0.72, 0.78, 0.14, 0.02)), bodyMat);
    body.position.y = -0.36;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const cap = new THREE.Mesh(track(createChamferedRectGeometry(0.8, 0.04, 0.64, 0.1, 0.01)), capMat);
    cap.position.y = 0.35;
    g.add(cap);

    const lbl = createLabelTexture(cfg.label, '#FFFFFF', { fontSize: 144, maxAniso });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const decal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.68, 0.56)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false }))
    );
    decal.position.set(0, 0, 0.41);
    g.add(decal);

    nodeMeshes.set(id, { id, label: cfg.label, role: 'neutral', bodyMat, capMat });
  });

  // Side Queue (FIFO) Acrylic Rack
  const qX = 3.6;
  const qPlinth = new THREE.Mesh(track(createChamferedRectGeometry(3.8, 0.3, 1.8, 0.12, 0.02)), darkMat);
  qPlinth.position.set(qX, 0.08, 0);
  qPlinth.castShadow = true;
  scene.add(qPlinth);

  const qDeck = new THREE.Mesh(track(createChamferedRectGeometry(3.6, 0.14, 1.6, 0.1, 0.015)), deckMat);
  qDeck.position.set(qX, 0.38, 0);
  scene.add(qDeck);

  const qAcrylicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7a57c2,
      metalness: 0.02,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    })
  );
  const qBoxGeo = track(new THREE.BoxGeometry(3.4, 1.25, 1.35));
  const qBox = new THREE.Mesh(qBoxGeo, qAcrylicMat);
  qBox.position.set(qX, 1.15, 0);
  qBox.renderOrder = 8;
  scene.add(qBox);
  const qEdges = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(qBoxGeo)),
    track(new THREE.LineBasicMaterial({ color: 0x5c38a3, transparent: true, opacity: 0.65 }))
  );
  qEdges.position.copy(qBox.position);
  qEdges.renderOrder = 9;
  scene.add(qEdges);

  const qHeaderLbl = createLabelTexture('Queue (FIFO)', '#4B347D', { fontSize: 64, mono: false, maxAniso });
  track(qHeaderLbl.texture);
  redrawQueue.push(qHeaderLbl.redraw);
  const qHeader = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.2, 0.55)),
    track(new THREE.MeshBasicMaterial({ map: qHeaderLbl.texture, transparent: true, depthWrite: false }))
  );
  qHeader.position.set(qX, 2.08, 0);
  scene.add(qHeader);

  // 3 queue item slots inside rack
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    g.position.set(qX - 1.0 + i * 1.0, 0.88, 0);
    g.visible = false;
    scene.add(g);

    const mesh = new THREE.Mesh(
      track(createChamferedRectGeometry(0.82, 0.72, 0.82, 0.06, 0.02)),
      track(new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, metalness: 0.16, roughness: 0.34, clearcoat: 0.25 }))
    );
    mesh.position.y = -0.36;
    mesh.castShadow = true;
    g.add(mesh);

    const texMap = {};
    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((ch) => {
      const l = createLabelTexture(ch, '#FFFFFF', { fontSize: 136, maxAniso });
      track(l.texture);
      redrawQueue.push(l.redraw);
      texMap[ch] = l.texture;
    });

    const decalMat = track(new THREE.MeshBasicMaterial({ map: texMap.A, transparent: true, depthWrite: false }));
    const decal = new THREE.Mesh(track(new THREE.PlaneGeometry(0.62, 0.52)), decalMat);
    decal.position.set(0, 0, 0.43);
    g.add(decal);

    queueSlots.push({ group: g, decalMat, texMap });
  }

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { found = [], lit = [], marks = {}, hot = [], cold = [] } = state;
      const foundSet = new Set(found);
      const litSet = new Set(lit);
      const hotSet = new Set(hot);
      const coldSet = new Set(cold);

      nodeMeshes.forEach((n, id) => {
        if (id === 'a' && (foundSet.has('a') || litSet.has('a'))) n.role = 'start';
        else if (foundSet.has(id)) n.role = 'found';
        else if (litSet.has(id)) n.role = 'lit';
        else n.role = 'neutral';

        if (intro || !animate) {
          const pal = PALETTES[n.role];
          n.bodyMat.color.copy(pal.body);
          n.capMat.color.copy(pal.cap);
        }
      });

      edgeMeshes.forEach((e, key) => {
        if (hotSet.has(key)) e.mat.color.setHex(0x7c3aed);
        else if (coldSet.has(key)) e.mat.color.setHex(0xcbd5e1);
        else e.mat.color.setHex(0x64748b);
      });

      // Update FIFO queue rack (lit nodes represent queued frontier)
      const qLabels = lit.map((id) => nodes[id]?.label || id.toUpperCase());
      queueSlots.forEach((slot, i) => {
        if (i < qLabels.length) {
          slot.group.visible = true;
          const ch = qLabels[i];
          if (slot.texMap[ch]) {
            slot.decalMat.map = slot.texMap[ch];
            slot.decalMat.needsUpdate = true;
          }
        } else {
          slot.group.visible = false;
        }
      });

      const qText = qLabels.length ? `[${qLabels.join(', ')}]` : 'empty';
      const distText = Object.keys(marks).length
        ? Object.entries(marks)
            .map(([k, d]) => `${k.toUpperCase()}:${d}`)
            .join(' ')
        : 'start at A';
      studio.setReadout(
        `<span>Queue: <strong style="color:#0284C7;">${qText}</strong></span>`,
        `<span>visited = <strong style="color:#059669;">${found.length}/6</strong></span><span style="color:#CBD5E1;">·</span><span>${distText}</span>`
      );

      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}
