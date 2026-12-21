import * as THREE from 'three';
import { createCeramicMaps, createChamferedRectGeometry, createContactShadowTexture, createIndexStripTexture, createLabelTexture, createPointerBadge3D, createStudio3D, createStudioPedestal } from '../../15-lab/_studio3d.js';
import { ARRAY3D_PALETTES, createStandingIndexMarkers } from '../_array3d.js';

const ROWS = 4;
const COLS = 8;
const PITCH = 1.48;
const CELL_SIZE = 1.16;

const DARK_INTERVAL_PALETTES = {
  ...ARRAY3D_PALETTES,
  indigo: { body: new THREE.Color('#1E40AF'), cap: new THREE.Color('#2563EB'), collar: new THREE.Color('#1E3A8A') },
  violet: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  sky: { body: new THREE.Color('#0369A1'), cap: new THREE.Color('#0284C7'), collar: new THREE.Color('#075985') },
  emerald: { body: new THREE.Color('#047857'), cap: new THREE.Color('#059669'), collar: new THREE.Color('#065F46') },
  teal: { body: new THREE.Color('#0F766E'), cap: new THREE.Color('#0D9488'), collar: new THREE.Color('#115E59') },
  amber: { body: new THREE.Color('#B45309'), cap: new THREE.Color('#D97706'), collar: new THREE.Color('#78350F') },
};

export function createMergeIntervals3DScene(container) {
  const redrawQueue = [];
  const cells = new Map();
  let checkBadge;
  let showCheck = false;
  const checkPos = new THREE.Vector3(0, 1.65, 0);

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Interval A/C' },
      { color: '#8B5CF6', label: 'Interval B' },
      { color: '#0EA5E9', label: 'Comparing' },
      { color: '#10B981', label: 'Merged output' },
    ],
    minVisibleW: 14.8,
    minVisibleH: 9.6,
    cameraTarget: new THREE.Vector3(0, 0.9, 0.2),
    ariaLabel: 'Interactive 3D merge intervals 4x8 cell grid visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const c of cells.values()) {
        c.grp.visible = c.visible;
        if (!c.visible) continue;
        const pal = DARK_INTERVAL_PALETTES[c.role] || DARK_INTERVAL_PALETTES.indigo;
        const diff =
          Math.abs(c.bodyMat.color.r - pal.body.r) +
          Math.abs(c.bodyMat.color.g - pal.body.g) +
          Math.abs(c.bodyMat.color.b - pal.body.b);
        if (diff > 0.004) {
          c.bodyMat.color.lerp(pal.body, alpha);
          c.capMat.color.lerp(pal.cap, alpha);
          anim = true;
        } else {
          c.bodyMat.color.copy(pal.body);
          c.capMat.color.copy(pal.cap);
        }
        const ty = c.lifted ? 0.8 : 0.62;
        if (reduced) c.grp.position.y = ty;
        else if (Math.abs(ty - c.grp.position.y) > 0.002) {
          c.grp.position.y = THREE.MathUtils.damp(c.grp.position.y, ty, 12, dt);
          anim = true;
        }
      }
      if (checkBadge) {
        checkBadge.visible = showCheck;
        if (showCheck) {
          if (reduced) checkBadge.position.copy(checkPos);
          else if (checkBadge.position.distanceTo(checkPos) > 0.004) {
            checkBadge.position.lerp(checkPos, 1 - Math.exp(-12 * dt));
            anim = true;
          }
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

  const platformW = COLS * PITCH + 1.4;
  const platformD = ROWS * PITCH + 1.8;

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 3.5, platformD + 3)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: platformW, depth: platformD, deckColor: 0xc7d2fe, plinthColor: 0x334155 });

  const slotX = (c) => (c - (COLS - 1) / 2) * PITCH;
  const slotZ = (r) => (r - (ROWS - 1) / 2) * PITCH;

  // Standing timeline numbers (0..7) outside front edge & row labels (A, B, C, out) outside left edge
  createStandingIndexMarkers(
    studio,
    redrawQueue,
    Array.from({ length: COLS }, (_, i) => i),
    { getPos: (i) => new THREE.Vector3(slotX(i), 0.02, platformD / 2 + 0.62) }
  );
  createStandingIndexMarkers(studio, redrawQueue, ['A', 'B', 'C', 'out'], {
    getPos: (r) => new THREE.Vector3(-(platformW / 2 + 0.66), 0.02, slotZ(r)),
    plaqueW: 0.78,
  });

  // Visible recessed cell slots for every (r, c) so empty slots (like column 5) are clearly visible!
  const slotGeo = track(new THREE.PlaneGeometry(CELL_SIZE + 0.08, CELL_SIZE + 0.08));
  const slotMat = track(new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.32, depthWrite: false }));
  const slotEdgeGeo = track(new THREE.EdgesGeometry(track(new THREE.BoxGeometry(CELL_SIZE + 0.08, 0.01, CELL_SIZE + 0.08))));
  const slotEdgeMat = track(new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.5 }));

  const labelsToCreate = ['A', 'B', 'C', '1', '2'];
  const texByLabel = {};
  labelsToCreate.forEach((ch) => {
    const l = createLabelTexture(ch, '#000000', { fontSize: 138, borderTick: true, maxAniso });
    track(l.texture);
    redrawQueue.push(l.redraw);
    texByLabel[ch] = l.texture;
  });

  const bodyGeo = track(createChamferedRectGeometry(CELL_SIZE, 0.56, CELL_SIZE, 0.1, 0.02));
  const capGeo = track(createChamferedRectGeometry(CELL_SIZE - 0.12, 0.04, CELL_SIZE - 0.12, 0.08, 0.01));

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const id = `${r},${c}`;
      const x = slotX(c);
      const z = slotZ(r);

      const pad = new THREE.Mesh(slotGeo, slotMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(x, 0.605, z);
      scene.add(pad);

      const edge = new THREE.LineSegments(slotEdgeGeo, slotEdgeMat);
      edge.position.set(x, 0.608, z);
      scene.add(edge);

      const grp = new THREE.Group();
      grp.position.set(x, 0.62, z);
      grp.visible = false;
      scene.add(grp);

      const bodyMat = track(
        new THREE.MeshPhysicalMaterial({
          color: ARRAY3D_PALETTES.indigo.body.clone(),
          map: ceramic.albedo,
          roughnessMap: ceramic.roughness,
          metalness: 0.14,
          roughness: 0.38,
          clearcoat: 0.22,
        })
      );
      const capMat = track(new THREE.MeshStandardMaterial({ color: ARRAY3D_PALETTES.indigo.cap.clone(), metalness: 0.22, roughness: 0.34 }));

      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.castShadow = true;
      body.receiveShadow = true;
      grp.add(body);

      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.55;
      grp.add(cap);

      const decalMat = track(new THREE.MeshBasicMaterial({ map: texByLabel.A, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      const topDecal = new THREE.Mesh(track(new THREE.PlaneGeometry(0.8, 0.8)), decalMat);
      topDecal.rotation.x = -Math.PI / 2;
      topDecal.position.set(0, 0.6, 0);
      grp.add(topDecal);

      cells.set(id, { id, r, c, grp, bodyMat, capMat, decalMat, role: 'indigo', visible: false, lifted: false });
    }
  }

  checkBadge = createPointerBadge3D(studio, redrawQueue, { label: 'start', color: 0x0284c7, width: 1.2, stemLen: 0.26 });
  checkBadge.position.copy(checkPos);
  checkBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { values = {}, lit = [], found = [], say = null } = state;
      const litSet = new Set(lit);
      const foundSet = new Set(found);

      cells.forEach((cell, id) => {
        const lbl = values[id];
        if (!lbl) {
          cell.visible = false;
          return;
        }
        cell.visible = true;
        if (texByLabel[lbl]) {
          cell.decalMat.map = texByLabel[lbl];
          cell.decalMat.needsUpdate = true;
        }

        if (foundSet.has(id)) {
          cell.role = 'emerald';
          cell.lifted = true;
        } else if (litSet.has(id)) {
          cell.role = 'amber';
          cell.lifted = true;
        } else if (cell.r === 3) {
          cell.role = 'teal';
          cell.lifted = false;
        } else if (cell.r === 2) {
          cell.role = 'pink';
          cell.lifted = false;
        } else if (cell.r === 1) {
          cell.role = 'violet';
          cell.lifted = false;
        } else {
          cell.role = 'indigo';
          cell.lifted = false;
        }

        if (intro || !animate) {
          const pal = ARRAY3D_PALETTES[cell.role];
          cell.bodyMat.color.copy(pal.body);
          cell.capMat.color.copy(pal.cap);
          cell.grp.position.y = cell.lifted ? 0.8 : 0.62;
        }
      });

      showCheck = Boolean(say?.at && cells.has(say.at));
      if (showCheck) {
        const c = cells.get(say.at);
        checkPos.set(c.grp.position.x, 1.65, c.grp.position.z);
        if (intro || !animate) checkBadge.position.copy(checkPos);
      }

      const hasM2 = Boolean(values['3,6']);
      const hasM1b = Boolean(values['3,4']);
      const hasM1a = !hasM1b && Boolean(values['3,0']);
      const outStr = hasM2 ? '0–4, 6–7' : hasM1b ? '0–4' : hasM1a ? '0–2' : 'none yet';

      studio.setReadout(
        `<span style="color:#5E4496;">${say?.text || `Merged: ${outStr}`}</span>`,
        `<span>grid = <strong>4×8</strong></span><span style="color:#CBD5E1;">·</span><span>output = <strong style="color:#059669;">${outStr}</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

