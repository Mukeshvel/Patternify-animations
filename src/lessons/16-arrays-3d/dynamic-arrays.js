import * as THREE from 'three';
import { createPointerBadge3D, createStudio3D } from '../15-lab/_studio3d.js';
import { createDynamicBlockPool, createTrackWithIndices } from './_array3d.js';
import { createCompare16Scene } from './_compare16.js';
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

  waitBadge = createPointerBadge3D(studio, redrawQueue, { label: 'no room!', color: 0xea580c, width: 1.38, stemLen: 0.24 });
  waitBadge.position.set(4.4, 2.75, -2.0);
  waitBadge.visible = false;

  studio.compile();

  let prevGrownLen = 0;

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
        let newDropIdx = 0;
        grown.forEach((val, i) => {
          const isCopying = i < 3 && prevGrownLen === 0;
          const isFreshAppend = i >= prevGrownLen && i >= 3;
          layout.set(KEY_FOR[val], {
            pos: new THREE.Vector3(bigTrack.slotX(i), bigTrack.deckY, 2.0),
            role: full ? 'amber' : i >= 3 ? 'emerald' : 'violet',
            arcH: isCopying ? 2.0 : 0,
            dropFromY: isFreshAppend ? bigTrack.deckY + 2.2 : undefined,
            delay: isCopying ? i * 0.28 : isFreshAppend ? newDropIdx++ * 0.45 : 0,
            dur: isCopying ? 0.56 : 0.4,
          });
        });
      }

      if (waiting !== null) {
        layout.set(KEY_FOR[waiting], {
          pos: new THREE.Vector3(4.4, smallTrack.deckY + 0.85, -2.0),
          role: 'emerald',
          bob: true,
          dropFromY: smallTrack.deckY + 2.4,
          dur: 0.45,
        });
        waitBadge.visible = true;
      } else {
        waitBadge.visible = false;
      }

      pool.applyLayout(layout, { instant: intro || !animate });
      prevGrownLen = grown ? grown.length : 0;

      const activeSize = grown ? grown.length : old.length;
      const cap = grown ? 6 : 3;
      studio.setReadout(
        `<span style="color:#5E4496;">${grown ? 'Doubled capacity: 3 → 6' : waiting ? 'No room — 21 floating' : full ? 'Array full (3/3)' : 'Fixed capacity: 3'}</span>`,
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
  createScene: (container) => createCompare16Scene(container, createDynamicArrays3DScene, dynamicArraysLesson.createScene),
};
