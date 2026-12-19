import * as THREE from 'three';
import { createPointerBadge3D, createStudio3D } from '../15-lab/_studio3d.js';
import { createDynamicBlockPool, createTrackWithIndices } from './_array3d.js';
import { dynamicArraysLesson } from '../02-arrays-and-strings/dynamic-arrays.js';

const ITEMS = { n5: '5', n8: '8', n13: '13', n21: '21', n34: '34', n55: '55' };
const KEY_FOR = { 5: 'n5', 8: 'n8', 13: 'n13', 21: 'n21', 34: 'n34', 55: 'n55' };

function createDynamicArrays3DScene(container) {
  const redrawQueue = [];
  let pool;
  let waitBadge;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Old array (cap 3)' },
      { color: '#8B5CF6', label: 'New array (cap 6)' },
      { color: '#10B981', label: 'Waiting / Appended' },
      { color: '#EA580C', label: 'Full' },
    ],
    minVisibleW: 15.5,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    ariaLabel: 'Interactive 3D dynamic array doubling visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => (pool ? pool.step(dt, reduced) : false),
  });

  if (!studio) return { show() {}, destroy() {} };

  const smallTrack = createTrackWithIndices(studio, redrawQueue, { count: 3, pitch: 1.6, z: -2.0, deckColor: 0xbae6fd });
  const bigTrack = createTrackWithIndices(studio, redrawQueue, { count: 6, pitch: 1.6, z: 2.0, deckColor: 0xddd6fe });

  pool = createDynamicBlockPool(studio, redrawQueue, ITEMS, {
    heightFn: (lbl) => 0.62 + (Number(lbl) / 55) * 1.05,
  });

  waitBadge = createPointerBadge3D(studio, redrawQueue, { label: 'waiting', color: 0x10b981, width: 1.32, stemLen: 0.24 });
  waitBadge.position.set(4.6, 2.05, -2.0);
  waitBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { old = [], grown = null, waiting = null, full = false } = state;
      const layout = new Map();

      old.forEach((val, i) => {
        layout.set(KEY_FOR[val], {
          pos: new THREE.Vector3(smallTrack.slotX(i), smallTrack.deckY, -2.0),
          role: full ? 'amber' : 'indigo',
          arcH: 0,
        });
      });

      if (grown) {
        grown.forEach((val, i) => {
          layout.set(KEY_FOR[val], {
            pos: new THREE.Vector3(bigTrack.slotX(i), bigTrack.deckY, 2.0),
            role: full ? 'amber' : i >= 3 ? 'emerald' : 'violet',
            arcH: 1.8,
          });
        });
      }

      if (waiting !== null) {
        layout.set(KEY_FOR[waiting], {
          pos: new THREE.Vector3(4.6, 0.6, -2.0),
          role: 'emerald',
          arcH: 1.2,
        });
        waitBadge.visible = true;
      } else {
        waitBadge.visible = false;
      }

      pool.applyLayout(layout, { instant: intro || !animate });

      const activeSize = grown ? grown.length : old.length;
      const cap = grown ? 6 : 3;
      studio.setReadout(
        `<span style="color:#5E4496;">${grown ? 'Doubled capacity: 3 → 6' : full ? 'Array full (3/3)' : 'Fixed capacity: 3'}</span>`,
        `<span>size = <strong>${activeSize}</strong></span><span style="color:#CBD5E1;">·</span><span>capacity = <strong>${cap}</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

export const lab16DynamicArraysLesson = {
  ...dynamicArraysLesson,
  id: 'lab16-dynamic-arrays',
  createScene: createDynamicArrays3DScene,
};
