import * as THREE from 'three';
import {
  createCeramicMaps,
  createChamferedRectGeometry,
  createContactShadowTexture,
  createLabelTexture,
  createPointerBadge3D,
  createStudio3D,
  createStudioPedestal,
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
  const distBadges = new Map();
  const queueSlots = [];
  const redrawQueue = [];
  let focusBadge;
  const targetBadgePos = new THREE.Vector3(0, 4.16, 0);
  let waypointQueue = [];
  let showFocusBadge = false;
  let tourTimer = 0;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#8B5CF6', label: 'Start (A)' },
      { color: '#0EA5E9', label: 'In queue' },
      { color: '#10B981', label: 'Visited' },
    ],
    minVisibleW: 15.2,
    minVisibleH: 8.2,
    cameraTarget: new THREE.Vector3(0.4, 2.05, 0),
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
      for (const e of edgeMeshes.values()) {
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
      if (focusBadge) {
        focusBadge.visible = showFocusBadge;
        if (showFocusBadge) {
          if (reduced) {
            if (waypointQueue.length) {
              targetBadgePos.copy(waypointQueue[waypointQueue.length - 1]);
              waypointQueue = [];
            }
            focusBadge.position.copy(targetBadgePos);
          } else {
            if (waypointQueue.length && focusBadge.position.distanceTo(targetBadgePos) < 0.08) {
              targetBadgePos.copy(waypointQueue.shift());
            }
            if (focusBadge.position.distanceTo(targetBadgePos) > 0.004) {
              const speed = waypointQueue.length > 0 ? 11 : 8;
              focusBadge.position.lerp(targetBadgePos, 1 - Math.exp(-speed * dt));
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
  const ceramic = createCeramicMaps(maxAniso);
  const contactTex = createContactShadowTexture();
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

  createStudioPedestal(studio, { width: 6.4, depth: 2.8, x: -1.6, deckColor: 0xc7d2fe, plinthColor: 0x334155 });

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
    edgeMeshes.set(`${u}-${v}`, { cyl, mat, targetColor: new THREE.Color(0x64748b) });
  });

  const distTex = {};
  [0, 1, 2].forEach((d) => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const draw = () => {
      ctx.clearRect(0, 0, 128, 128);
      ctx.fillStyle = d === 0 ? '#6D28D9' : d === 1 ? '#0284C7' : '#059669';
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
      ctx.fillText(String(d), 64, 68);
    };
    draw();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    track(tex);
    redrawQueue.push(() => {
      draw();
      tex.needsUpdate = true;
    });
    distTex[d] = tex;
  });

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
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    decal.position.set(0, 0, 0.41);
    g.add(decal);

    const dSpriteMat = track(new THREE.SpriteMaterial({ map: distTex[0], transparent: true, depthWrite: false }));
    const dSprite = new THREE.Sprite(dSpriteMat);
    dSprite.position.set(0.55, 0.52, 0.2);
    dSprite.scale.set(0.52, 0.52, 1);
    dSprite.renderOrder = 16;
    dSprite.visible = false;
    g.add(dSprite);
    distBadges.set(id, { sprite: dSprite, mat: dSpriteMat });

    nodeMeshes.set(id, { id, label: cfg.label, role: 'neutral', bodyMat, capMat });
  });

  focusBadge = createPointerBadge3D(studio, redrawQueue, { label: 'visit', color: 0xf59e0b, width: 1.15, stemLen: 0.22 });
  focusBadge.visible = false;

  // Side Queue (FIFO) Acrylic Rack
  const qX = 3.6;
  createStudioPedestal(studio, { width: 3.8, depth: 1.8, x: qX, deckColor: 0xddd6fe, plinthColor: 0x334155 });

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

  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    g.position.set(qX - 1.0 + i * 1.0, 0.88, 0);
    g.visible = false;
    scene.add(g);

    const meshMat = track(new THREE.MeshPhysicalMaterial({ color: i === 0 ? 0xf59e0b : 0x0ea5e9, metalness: 0.16, roughness: 0.34, clearcoat: 0.25 }));
    const mesh = new THREE.Mesh(track(createChamferedRectGeometry(0.82, 0.72, 0.82, 0.06, 0.02)), meshMat);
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

    const decalMat = track(new THREE.MeshBasicMaterial({ map: texMap.A, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    const decal = new THREE.Mesh(track(new THREE.PlaneGeometry(0.62, 0.52)), decalMat);
    decal.position.set(0, 0, 0.43);
    g.add(decal);

    queueSlots.push({ group: g, decalMat, texMap });
  }

  studio.compile();

  return {
    show(state = {}, { animate = true } = {}) {
      window.clearTimeout(tourTimer);
      waypointQueue = [];
      const { found = [], lit = [], marks = {}, hot = [], cold = [], say = null, tour = [] } = state;
      const foundSet = new Set(found);
      const litSet = new Set(lit);
      const hotSet = new Set(hot);
      const coldSet = new Set(cold);

      let lastFocusId = null;

      const applyState = (activeStepIdx) => {
        // Determine which tour nodes/edges have been revealed so far
        const revealedTour = tour.slice(0, activeStepIdx + 1);
        const hiddenFuture = new Set(tour.slice(activeStepIdx + 1).map((t) => t.to));
        const hiddenEdges = new Set(tour.slice(activeStepIdx + 1).filter((t) => t.from).map((t) => `${t.from}-${t.to}`));

        nodeMeshes.forEach((n, id) => {
          const isHidden = hiddenFuture.has(id);
          if (id === 'a' && (foundSet.has('a') || litSet.has('a'))) n.role = 'start';
          else if (!isHidden && foundSet.has(id)) n.role = 'found';
          else if (!isHidden && litSet.has(id)) n.role = 'lit';
          else n.role = 'neutral';

          if (!animate) {
            const pal = PALETTES[n.role];
            n.bodyMat.color.copy(pal.body);
            n.capMat.color.copy(pal.cap);
          }

          const db = distBadges.get(id);
          if (db) {
            const d = !isHidden ? marks[id] : undefined;
            if (d !== undefined && distTex[d]) {
              db.sprite.visible = true;
              db.mat.map = distTex[d];
              db.mat.needsUpdate = true;
            } else {
              db.sprite.visible = false;
            }
          }
        });

        edgeMeshes.forEach((e, key) => {
          if (hotSet.has(key) && !hiddenEdges.has(key)) e.targetColor.setHex(0x7c3aed);
          else if (coldSet.has(key)) e.targetColor.setHex(0xcbd5e1);
          else e.targetColor.setHex(0x64748b);
          if (!animate) e.mat.color.copy(e.targetColor);
        });

        const currentTourItem = revealedTour.length ? revealedTour[revealedTour.length - 1] : null;
        const focusId = currentTourItem ? currentTourItem.to : say?.at || null;
        if (focusId && NODE_POS[focusId]) {
          showFocusBadge = true;
          const pts = [];
          if (currentTourItem?.from && lastFocusId && lastFocusId !== currentTourItem.from && NODE_POS[currentTourItem.from]) {
            const pFrom = NODE_POS[currentTourItem.from];
            pts.push(new THREE.Vector3(pFrom.x, pFrom.y + 0.56, pFrom.z));
          }
          const pTo = NODE_POS[focusId];
          pts.push(new THREE.Vector3(pTo.x, pTo.y + 0.56, pTo.z));
          targetBadgePos.copy(pts[0]);
          waypointQueue = pts.slice(1);
          lastFocusId = focusId;
        } else {
          showFocusBadge = false;
          waypointQueue = [];
          lastFocusId = null;
        }

        const visibleLit = lit.filter((id) => !hiddenFuture.has(id));
        const qLabels = visibleLit.map((id) => nodes[id]?.label || id.toUpperCase());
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
        const msg = say?.text || `Queue: ${qText}`;
        const distText = Object.keys(marks)
          .filter((k) => !hiddenFuture.has(k))
          .map((k) => `${k.toUpperCase()}:${marks[k]}`)
          .join(' ');
        studio.setReadout(
          `<span><strong style="color:#0284C7;">${msg}</strong></span>`,
          `<span>visited = <strong style="color:#059669;">${found.length}/6</strong></span><span style="color:#CBD5E1;">·</span><span>${distText || 'start at A'}</span>`
        );
        studio.requestRender();
      };

      if (tour.length > 1 && animate) {
        let idx = 0;
        const stepTour = () => {
          applyState(idx);
          if (idx < tour.length - 1) {
            idx++;
            tourTimer = window.setTimeout(stepTour, 1150);
          }
        };
        stepTour();
      } else {
        applyState(Math.max(0, tour.length - 1));
      }
    },
    destroy() {
      window.clearTimeout(tourTimer);
      studio.dispose();
    },
  };
}
