import * as THREE from 'three';
import { createPointerBadge3D, createStudio3D } from '../15-lab/_studio3d.js';
import { createAcrylicWindow3D, createDynamicBlockPool, createTrackWithIndices } from './_array3d.js';
import { createCompare16Scene } from './_compare16.js';
import { maximumSubarrayLesson } from '../02-arrays-and-strings/maximum-subarray.js';

const NUMS = [3, -4, 5, -2, 4, -6, 1];
const ITEMS = Object.fromEntries(NUMS.map((n, i) => [`c${i}`, n < 0 ? `−${-n}` : String(n)]));

function createMaxSubarray3DScene(container) {
  const redrawQueue = [];
  let pool;
  let runWindow;
  let hereBadge;
  let showHere = false;
  let hereX = 0;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#8B5CF6', label: 'Current run window' },
      { color: '#10B981', label: 'Best run' },
      { color: '#EA580C', label: 'Negative (loss)' },
      { color: '#475569', label: 'Dropped' },
    ],
    minVisibleW: 15.5,
    ariaLabel: 'Interactive 3D Kadane maximum subarray visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = pool ? pool.step(dt, reduced) : false;
      if (runWindow && runWindow.step(dt, reduced)) anim = true;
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

  runWindow = createAcrylicWindow3D(studio, { z: 0, baseY: 0.62, height: 1.95, depth: 1.58 });
  hereBadge = createPointerBadge3D(studio, redrawQueue, { label: 'here', color: 0x6d28d9, width: 1.1, mono: true, stemLen: 0.28 });
  hereBadge.position.set(0, 2.65, 0);
  hereBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { row = [], marks = {}, lit = [], out = [], found = [], bands = [], say = null } = state;
      const litSet = new Set(lit);
      const outSet = new Set(out);
      const foundSet = new Set(found);
      const layout = new Map();

      row.forEach((id, i) => {
        let role = NUMS[i] < 0 ? 'amber' : 'indigo';
        if (foundSet.has(id)) role = 'emerald';
        else if (litSet.has(id)) role = 'violet';
        else if (outSet.has(id)) role = 'dim';
        layout.set(id, {
          pos: new THREE.Vector3(track.slotX(i), track.deckY + (litSet.has(id) || foundSet.has(id) ? 0.14 : 0), 0),
          role,
          arcH: 0,
        });
      });

      const activeBand = bands.length ? bands[0] : null;
      if (activeBand) {
        runWindow.setSpan(track.slotX(activeBand[0]) - 0.78, track.slotX(activeBand[1]) + 0.78, { instant: intro || !animate });
      } else {
        runWindow.setSpan(null, null);
      }

      showHere = marks.here !== undefined;
      if (showHere) {
        hereX = track.slotX(marks.here);
        if (intro || !animate) hereBadge.position.x = hereX;
      }

      pool.applyLayout(layout, { instant: intro || !animate });

      const text = say?.text || (found.length ? 'Best stretch: [5, −2, 4] = 7' : 'Find best unbroken stretch');
      studio.setReadout(
        `<span style="color:#5E4496;">${text}</span>`,
        `<span>window = <strong>${activeBand ? `[${activeBand[0]}..${activeBand[1]}]` : 'reset'}</strong></span><span style="color:#CBD5E1;">·</span><span>array = <strong>7</strong></span>`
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
