import * as THREE from 'three';
import { createPointerBadge3D, createStudio3D } from '../15-lab/_studio3d.js';
import { createDynamicBlockPool, createTrackWithIndices } from './_array3d.js';
import { arraysLesson } from '../02-arrays-and-strings/arrays.js';

const ITEMS = { v7: '7', v12: '12', v15: '15', v19: '19', v25: '25', v31: '31', v40: '40', v52: '52' };
const CAPACITY = 7;

function createArrays3DScene(container) {
  const redrawQueue = [];
  let pool;
  let readBadge;
  let showRead = false;
  let readX = 0;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Stored' },
      { color: '#0EA5E9', label: 'Read a[i]' },
      { color: '#10B981', label: 'Inserted / Appended' },
      { color: '#EA580C', label: 'Full' },
    ],
    minVisibleW: 15.5,
    ariaLabel: 'Interactive 3D array memory cells visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = pool ? pool.step(dt, reduced) : false;
      if (readBadge) {
        readBadge.visible = showRead;
        if (showRead) {
          if (reduced) readBadge.position.x = readX;
          else if (Math.abs(readX - readBadge.position.x) > 0.002) {
            readBadge.position.x = THREE.MathUtils.damp(readBadge.position.x, readX, 12, dt);
            anim = true;
          }
        }
      }
      return anim;
    },
  });

  if (!studio) return { show() {}, destroy() {} };

  const track = createTrackWithIndices(studio, redrawQueue, { count: CAPACITY, pitch: 1.6, deckColor: 0xc7d2fe });
  pool = createDynamicBlockPool(studio, redrawQueue, ITEMS, {
    heightFn: (lbl) => 0.62 + (Number(lbl) / 55) * 1.05,
  });
  readBadge = createPointerBadge3D(studio, redrawQueue, { label: 'a[3]', color: 0x0284c7, width: 1.1, mono: true, stemLen: 0.28 });
  readBadge.position.set(0, 2.3, 0);
  readBadge.visible = false;

  studio.compile();

  let prevCells = [];

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { cells = [], read = null, full = false, say = null } = state;
      const layout = new Map();
      const prevSet = new Set(prevCells);

      cells.forEach((id, i) => {
        let role = 'indigo';
        if (full) role = 'amber';
        else if (read === i) role = 'sky';
        else if (!prevSet.has(id) && prevCells.length > 0) role = 'emerald';
        layout.set(id, {
          pos: new THREE.Vector3(track.slotX(i), track.deckY, 0),
          role,
          arcH: !prevSet.has(id) && prevCells.length > 0 ? 1.2 : 0,
        });
      });

      showRead = read !== null;
      if (showRead) {
        readX = track.slotX(read);
        if (intro || !animate) readBadge.position.x = readX;
      }

      pool.applyLayout(layout, { instant: intro || !animate });
      prevCells = [...cells];

      const formula = say || (full ? 'Capacity full (7/7)' : `size = ${cells.length} / ${CAPACITY}`);
      studio.setReadout(
        `<span style="color:#5E4496;">${formula}</span>`,
        `<span>cells = <strong>${cells.length}</strong></span><span style="color:#CBD5E1;">·</span><span>free = <strong>${CAPACITY - cells.length}</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

export const lab16ArraysLesson = {
  ...arraysLesson,
  id: 'lab16-arrays',
  createScene: createArrays3DScene,
};
