import * as THREE from 'three';
import { createStudio3D } from '../15-lab/_studio3d.js';
import { createDynamicBlockPool, createTrackWithIndices } from './_array3d.js';
import { createCompare16Scene } from './_compare16.js';
import { prefixSumsLesson } from '../02-arrays-and-strings/prefix-sums.js';

const VALUES = [3, 1, 4, 1, 5, 9];
const TOTALS = VALUES.map((_, i) => VALUES.slice(0, i + 1).reduce((a, b) => a + b, 0));

const ITEMS = {
  ...Object.fromEntries(VALUES.map((v, i) => [`v${i}`, String(v)])),
  ...Object.fromEntries(TOTALS.map((t, i) => [`t${i}`, String(t)])),
};

function createPrefixSums3DScene(container) {
  const redrawQueue = [];
  let pool;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Values' },
      { color: '#8B5CF6', label: 'Query [i..j]' },
      { color: '#0D9488', label: 'total[j]' },
      { color: '#EA580C', label: 'total[i−1]' },
    ],
    minVisibleW: 15.0,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    ariaLabel: 'Interactive 3D prefix sums dual-row visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => (pool ? pool.step(dt, reduced) : false),
  });

  if (!studio) return { show() {}, destroy() {} };

  const backTrack = createTrackWithIndices(studio, redrawQueue, { count: VALUES.length, pitch: 1.6, z: -2.0, deckColor: 0xddd6fe });
  const frontTrack = createTrackWithIndices(studio, redrawQueue, { count: VALUES.length, pitch: 1.6, z: 2.0, deckColor: 0xc7d2fe });

  pool = createDynamicBlockPool(studio, redrawQueue, ITEMS, {
    heightFn: (lbl) => 0.56 + Math.min(Number(lbl), 23) * 0.055,
  });

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { totals = 0, query = null, say = null } = state;
      const layout = new Map();
      const [qStart, qEnd] = query ?? [-1, -1];

      VALUES.forEach((_, i) => {
        const inQ = i >= qStart && i <= qEnd;
        layout.set(`v${i}`, {
          pos: new THREE.Vector3(frontTrack.slotX(i), frontTrack.deckY + (inQ ? 0.14 : 0), 2.0),
          role: inQ ? 'violet' : 'indigo',
          arcH: 0,
        });
      });

      for (let i = 0; i < totals; i++) {
        let role = 'sky';
        if (query) {
          if (i === qEnd) role = 'teal';
          else if (qStart > 0 && i === qStart - 1) role = 'amber';
        }
        layout.set(`t${i}`, {
          pos: new THREE.Vector3(backTrack.slotX(i), backTrack.deckY + (role === 'teal' || role === 'amber' ? 0.14 : 0), -2.0),
          role,
          arcH: 0.9,
        });
      }

      pool.applyLayout(layout, { instant: intro || !animate });

      const formula = say || (totals ? 'Prefix totals built (6)' : `Values: [${VALUES.join(', ')}]`);
      studio.setReadout(
        `<span style="color:#5E4496;">${formula}</span>`,
        `<span>totals = <strong>${totals}/6</strong></span><span style="color:#CBD5E1;">·</span><span>query = <strong>${query ? `[${qStart}..${qEnd}]` : '–'}</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

export const lab16PrefixSumsLesson = {
  ...prefixSumsLesson,
  id: 'lab16-prefix-sums',
  createScene: (container) => createCompare16Scene(container, createPrefixSums3DScene, prefixSumsLesson.createScene),
};
