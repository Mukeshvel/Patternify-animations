import * as THREE from 'three';
import { createCeramicMaps, createChamferedRectGeometry, createContactShadowTexture, createLabelTexture, createPointerBadge3D, createStudio3D, createStudioPedestal } from '../../15-lab/_studio3d.js';
import { ARRAY3D_PALETTES, createStandingIndexMarkers } from '../_array3d.js';

const ROWS = 3;
const COLS = 4;
const PITCH = 1.65;

export function createMatrices3DScene(container) {
  const redrawQueue = [];
  const cells = new Map();
  let focusBadge;
  const targetBadgePos = new THREE.Vector3(0, 1.85, 0);
  let showBadge = false;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Cell' },
      { color: '#0EA5E9', label: 'Selected / Row' },
      { color: '#10B981', label: 'Neighbours' },
    ],
    minVisibleW: 13.5,
    minVisibleH: 9.0,
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    ariaLabel: 'Interactive 3D 2D matrix grid visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const c of cells.values()) {
        const pal = ARRAY3D_PALETTES[c.role];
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
        const ty = c.lifted ? 0.8 : 0.65;
        if (reduced) c.grp.position.y = ty;
        else if (Math.abs(ty - c.grp.position.y) > 0.002) {
          c.grp.position.y = THREE.MathUtils.damp(c.grp.position.y, ty, 12, dt);
          anim = true;
        }
      }
      if (focusBadge) {
        focusBadge.visible = showBadge;
        if (showBadge) {
          if (reduced) focusBadge.position.copy(targetBadgePos);
          else if (focusBadge.position.distanceTo(targetBadgePos) > 0.004) {
            focusBadge.position.lerp(targetBadgePos, 1 - Math.exp(-12 * dt));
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
  const platformD = ROWS * PITCH + 1.4;
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 3.5, platformD + 3)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: platformW, depth: platformD, deckColor: 0xc7d2fe, plinthColor: 0x334155 });

  // Standing column indices (0..3) outside front edge & row labels (r0..r2) outside left edge
  createStandingIndexMarkers(
    studio,
    redrawQueue,
    Array.from({ length: COLS }, (_, c) => c),
    { getPos: (c) => new THREE.Vector3((c - (COLS - 1) / 2) * PITCH, 0.02, platformD / 2 + 0.48) }
  );
  createStandingIndexMarkers(
    studio,
    redrawQueue,
    Array.from({ length: ROWS }, (_, r) => `r${r}`),
    {
      getPos: (r) => new THREE.Vector3(-(platformW / 2 + 0.56), 0.02, (r - (ROWS - 1) / 2) * PITCH),
      rotY: -Math.PI / 2,
      plaqueW: 0.78,
    }
  );

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const id = `${r},${c}`;
      const val = r * COLS + c;
      const x = (c - (COLS - 1) / 2) * PITCH;
      const z = (r - (ROWS - 1) / 2) * PITCH;

      const grp = new THREE.Group();
      grp.position.set(x, 0.65, z);
      scene.add(grp);

      const pal = ARRAY3D_PALETTES.indigo;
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

      const body = new THREE.Mesh(track(createChamferedRectGeometry(1.24, 0.78, 1.24, 0.1, 0.025)), bodyMat);
      body.castShadow = true;
      body.receiveShadow = true;
      grp.add(body);

      const cap = new THREE.Mesh(track(createChamferedRectGeometry(1.1, 0.045, 1.1, 0.08, 0.01)), capMat);
      cap.position.y = 0.77;
      grp.add(cap);

      const lbl = createLabelTexture(String(val), '#FFFFFF', { fontSize: 136, borderTick: true, maxAniso });
      track(lbl.texture);
      redrawQueue.push(lbl.redraw);
      const topDecal = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.84, 0.84)),
        track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
      );
      topDecal.rotation.x = -Math.PI / 2;
      topDecal.position.set(0, 0.82, 0);
      grp.add(topDecal);

      cells.set(id, { id, grp, bodyMat, capMat, role: 'indigo', lifted: false });
    }
  }

  focusBadge = createPointerBadge3D(studio, redrawQueue, { label: 'target', color: 0x6d28d9, width: 1.28, stemLen: 0.28 });
  focusBadge.position.copy(targetBadgePos);
  focusBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { lit = [], found = [], say = null } = state;
      const litSet = new Set(lit);
      const foundSet = new Set(found);

      cells.forEach((cell, id) => {
        if (foundSet.has(id)) {
          cell.role = 'emerald';
          cell.lifted = true;
        } else if (litSet.has(id)) {
          cell.role = 'amber';
          cell.lifted = true;
        } else {
          cell.role = 'indigo';
          cell.lifted = false;
        }

        if (intro || !animate) {
          const pal = ARRAY3D_PALETTES[cell.role];
          cell.bodyMat.color.copy(pal.body);
          cell.capMat.color.copy(pal.cap);
          cell.grp.position.y = cell.lifted ? 0.8 : 0.65;
        }
      });

      showBadge = Boolean(say?.at && cells.has(say.at));
      if (showBadge) {
        if (say.text) focusBadge.setLabel(say.text);
        const c = cells.get(say.at);
        targetBadgePos.set(c.grp.position.x, 1.85, c.grp.position.z);
        if (intro || !animate) focusBadge.position.copy(targetBadgePos);
      }

      const msg = say?.text || '3 rows × 4 columns (12 cells)';
      studio.setReadout(
        `<span style="color:#5E4496;">${msg}</span>`,
        `<span>rows = <strong>3</strong></span><span style="color:#CBD5E1;">·</span><span>cols = <strong>4</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

