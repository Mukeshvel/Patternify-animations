import * as THREE from 'three';
import { createPointerBadge3D, createStudio3D } from '../15-lab/_studio3d.js';
import { createDynamicBlockPool, createTrackWithIndices } from './_array3d.js';
import { createCompare16Scene } from './_compare16.js';
import { maximumSubarrayLesson } from '../02-arrays-and-strings/maximum-subarray.js';

const NUMS = [3, -4, 5, -2, 4, -6, 1];
const ITEMS = Object.fromEntries(NUMS.map((n, i) => [`c${i}`, n < 0 ? `−${-n}` : String(n)]));

function createMaxSubarray3DScene(container) {
  const redrawQueue = [];
  let pool;
  let hereBadge;
  let showHere = false;
  let hereX = 0;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#8B5CF6', label: 'Current run' },
      { color: '#10B981', label: 'Best run' },
      { color: '#EA580C', label: 'Negative (loss)' },
      { color: '#6366F1', label: 'Positive (gain)' },
    ],
    minVisibleW: 15.5,
    ariaLabel: 'Interactive 3D Kadane maximum subarray visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = pool ? pool.step(dt, reduced) : false;
      if (hereBadge) {
        hereBadge.visible = showHere;
        if (showHere) {
          if (reduced) hereBadge.position.x = hereX;
          else if (Math.abs(hereX - hereBadge.position.x) > 0.002) {
            hereBadge.position.x = THREE.MathUtils.damp(hereBadge.position.x, hereX, 12, dt);
            anim = true;
          }
        }
      }
      return anim;
    },
  });

  if (!studio) return { show() {}, destroy() {} };

  const track = createTrackWithIndices(studio, redrawQueue, { count: NUMS.length, pitch: 1.6, deckColor: 0xc7d2fe });
  pool = createDynamicBlockPool(studio, redrawQueue, ITEMS, {
    heightFn: (_, id) => {
      const idx = Number(id.slice(1));
      return 0.62 + (Math.abs(NUMS[idx]) / 6) * 1.05;
    },
  });
  hereBadge = createPointerBadge3D(studio, redrawQueue, { label: 'here', color: 0x6d28d9, width: 1.1, mono: true, stemLen: 0.28 });
  hereBadge.position.set(0, 2.35, 0);
  hereBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { row = [], marks = {}, lit = [], found = [], say = null } = state;
      const litSet = new Set(lit);
      const foundSet = new Set(found);
      const layout = new Map();

      row.forEach((id, i) => {
        let role = NUMS[i] < 0 ? 'amber' : 'indigo';
        if (foundSet.has(id)) role = 'emerald';
        else if (litSet.has(id)) role = 'violet';
        layout.set(id, {
          pos: new THREE.Vector3(track.slotX(i), track.deckY + (litSet.has(id) || foundSet.has(id) ? 0.14 : 0), 0),
          role,
          arcH: 0,
        });
      });

      showHere = marks.here !== undefined;
      if (showHere) {
        hereX = track.slotX(marks.here);
        if (intro || !animate) hereBadge.position.x = hereX;
      }

      pool.applyLayout(layout, { instant: intro || !animate });

      const text = say?.text || (found.length ? 'Best stretch: [5, −2, 4] = 7' : 'Find best unbroken stretch');
      studio.setReadout(
        `<span style="color:#5E4496;">${text}</span>`,
        `<span>active = <strong>${lit.length || found.length}</strong></span><span style="color:#CBD5E1;">·</span><span>array size = <strong>7</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

export const lab16MaximumSubarrayLesson = {
  ...maximumSubarrayLesson,
  id: 'lab16-maximum-subarray',
  createScene: (container) => createCompare16Scene(container, createMaxSubarray3DScene, maximumSubarrayLesson.createScene),
};
