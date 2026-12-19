import * as THREE from 'three';
import { createCeramicMaps, createChamferedRectGeometry, createContactShadowTexture, createIndexStripTexture, createLabelTexture, createStudio3D, createStudioPedestal } from '../15-lab/_studio3d.js';
import { ARRAY3D_PALETTES } from './_array3d.js';
import { createCompare16Scene } from './_compare16.js';
import { mergeIntervalsLesson } from '../02-arrays-and-strings/merge-intervals.js';

const SLOTS = 8;
const PITCH = 1.45;

function createMergeIntervals3DScene(container) {
  const redrawQueue = [];
  const bars = new Map();

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Interval A/B/C' },
      { color: '#0EA5E9', label: 'Comparing' },
      { color: '#10B981', label: 'Merged output' },
    ],
    minVisibleW: 14.5,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    ariaLabel: 'Interactive 3D merge intervals timeline visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = false;
      const lambda = reduced ? 100 : 10.5;
      const alpha = reduced ? 1 : 1 - Math.exp(-lambda * dt);
      for (const b of bars.values()) {
        b.mesh.visible = b.visible;
        if (!b.visible) continue;
        const pal = ARRAY3D_PALETTES[b.role];
        const diff =
          Math.abs(b.mat.color.r - pal.body.r) +
          Math.abs(b.mat.color.g - pal.body.g) +
          Math.abs(b.mat.color.b - pal.body.b);
        if (diff > 0.004) {
          b.mat.color.lerp(pal.body, alpha);
          anim = true;
        } else {
          b.mat.color.copy(pal.body);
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

  const platformW = SLOTS * PITCH + 1.4;
  const platformD = 6.2;

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(platformW + 3.5, platformD + 3)),
    track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  createStudioPedestal(studio, { width: platformW, depth: platformD, deckColor: 0xc7d2fe, plinthColor: 0x334155 });

  const idxTex = createIndexStripTexture(
    Array.from({ length: SLOTS }, (_, i) => i),
    PITCH,
    SLOTS * PITCH + 0.2,
    maxAniso
  );
  track(idxTex.texture);
  redrawQueue.push(idxTex.redraw);
  const idxPlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(SLOTS * PITCH + 0.2, 0.016, 0.54)),
    track(new THREE.MeshStandardMaterial({ map: idxTex.texture, roughness: 0.42, metalness: 0.22 }))
  );
  idxPlate.position.set(0, 0.608, 2.75);
  scene.add(idxPlate);

  const slotX = (i) => (i - (SLOTS - 1) / 2) * PITCH;
  const rowZ = (r) => (r - 1.5) * 1.25;

  const makeIntervalBar = (id, row, start, end, label, defaultRole) => {
    const w = (end - start + 1) * PITCH - 0.22;
    const cx = (slotX(start) + slotX(end)) / 2;
    const mat = track(
      new THREE.MeshPhysicalMaterial({
        color: ARRAY3D_PALETTES[defaultRole].body.clone(),
        map: ceramic.albedo,
        roughnessMap: ceramic.roughness,
        metalness: 0.14,
        roughness: 0.38,
        clearcoat: 0.25,
      })
    );
    const mesh = new THREE.Mesh(track(createChamferedRectGeometry(w, 0.68, 0.92, 0.1, 0.025)), mat);
    mesh.position.set(cx, 0.62, rowZ(row));
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const lbl = createLabelTexture(label, '#FFFFFF', { fontSize: 108, maxAniso });
    track(lbl.texture);
    redrawQueue.push(lbl.redraw);
    const topDecal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(Math.min(w * 0.8, 1.4), 0.72)),
      track(new THREE.MeshBasicMaterial({ map: lbl.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    topDecal.rotation.x = -Math.PI / 2;
    topDecal.position.set(0, 0.69, 0);
    mesh.add(topDecal);

    scene.add(mesh);
    bars.set(id, { mesh, mat, role: defaultRole, visible: false });
  };

  makeIntervalBar('A', 0, 0, 2, '[0–2]', 'indigo');
  makeIntervalBar('B', 1, 1, 4, '[1–4]', 'violet');
  makeIntervalBar('C', 2, 6, 7, '[6–7]', 'indigo');
  makeIntervalBar('M1a', 3, 0, 2, '0–2', 'emerald');
  makeIntervalBar('M1b', 3, 0, 4, '0–4', 'emerald');
  makeIntervalBar('M2', 3, 6, 7, '6–7', 'emerald');

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { values = {}, lit = [], found = [], say = null } = state;
      const litSet = new Set(lit);

      const hasM1b = Boolean(values['3,4']);
      const hasM1a = !hasM1b && Boolean(values['3,0']);
      const hasM2 = Boolean(values['3,6']);

      bars.get('A').visible = true;
      bars.get('B').visible = true;
      bars.get('C').visible = true;
      bars.get('M1a').visible = hasM1a;
      bars.get('M1b').visible = hasM1b;
      bars.get('M2').visible = hasM2;

      bars.get('A').role = litSet.has('0,0') || litSet.has('0,1') ? 'sky' : 'indigo';
      bars.get('B').role = litSet.has('1,1') || litSet.has('1,2') ? 'sky' : 'violet';
      bars.get('C').role = litSet.has('2,6') ? 'sky' : 'indigo';
      bars.get('M1a').role = 'emerald';
      bars.get('M1b').role = found.length ? 'teal' : 'emerald';
      bars.get('M2').role = found.length ? 'teal' : 'emerald';

      if (intro || !animate) {
        for (const b of bars.values()) b.mat.color.copy(ARRAY3D_PALETTES[b.role].body);
      }

      const outStr = hasM2 ? '[0–4], [6–7]' : hasM1b ? '[0–4]' : hasM1a ? '[0–2]' : 'none yet';
      studio.setReadout(
        `<span style="color:#5E4496;">${say?.text || `Merged: ${outStr}`}</span>`,
        `<span>input = <strong>3 intervals</strong></span><span style="color:#CBD5E1;">·</span><span>output = <strong style="color:#059669;">${outStr}</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

export const lab16MergeIntervalsLesson = {
  ...mergeIntervalsLesson,
  id: 'lab16-merge-intervals',
  createScene: (container) => createCompare16Scene(container, createMergeIntervals3DScene, mergeIntervalsLesson.createScene),
};
