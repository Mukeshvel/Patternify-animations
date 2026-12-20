import * as THREE from 'three';
import { createPointerBadge3D, createStudio3D } from '../../15-lab/_studio3d.js';
import { createAcrylicWindow3D, createDynamicBlockPool, createTrackWithIndices } from '../_array3d.js';

const VALUES = [3, 1, 4, 1, 5, 9];
const TOTALS = VALUES.map((_, i) => VALUES.slice(0, i + 1).reduce((a, b) => a + b, 0));

const ITEMS = {
  ...Object.fromEntries(VALUES.map((v, i) => [`v${i}`, String(v)])),
  ...Object.fromEntries(TOTALS.map((t, i) => [`t${i}`, String(t)])),
};

export function createPrefixSums3DScene(container) {
  const redrawQueue = [];
  let pool;
  let queryWindow;
  let endBadge;
  let beforeBadge;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Values' },
      { color: '#8B5CF6', label: 'Query [i..j]' },
      { color: '#0D9488', label: 'total[j]' },
      { color: '#EA580C', label: 'total[i−1]' },
    ],
    minVisibleW: 15.0,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 1.1, 0),
    ariaLabel: 'Interactive 3D prefix sums dual-row visualization',
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => {
      let anim = pool ? pool.step(dt, reduced) : false;
      if (queryWindow && queryWindow.step(dt, reduced)) anim = true;
      return anim;
    },
  });

  if (!studio) return { show() {}, destroy() {} };

  const backTrack = createTrackWithIndices(studio, redrawQueue, { count: VALUES.length, pitch: 1.6, z: -2.0, deckColor: 0xddd6fe });
  const frontTrack = createTrackWithIndices(studio, redrawQueue, { count: VALUES.length, pitch: 1.6, z: 2.0, deckColor: 0xc7d2fe });

  pool = createDynamicBlockPool(studio, redrawQueue, ITEMS, {
    heightFn: (lbl) => 0.56 + Math.min(Number(lbl), 23) * 0.055,
  });

  queryWindow = createAcrylicWindow3D(studio, { z: 2.0, baseY: 0.62, height: 1.65, depth: 1.56 });
  endBadge = createPointerBadge3D(studio, redrawQueue, { label: 'total[j]', color: 0x0d9488, width: 1.38, mono: true, stemLen: 0.28 });
  beforeBadge = createPointerBadge3D(studio, redrawQueue, { label: 'total[i−1]', color: 0xea580c, width: 1.52, mono: true, stemLen: 0.28 });
  endBadge.visible = false;
  beforeBadge.visible = false;

  studio.compile();

  let prevTotals = 0;
  let slowTimer = 0;
  let showToken = 0;

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      showToken += 1;
      const myToken = showToken;
      window.clearTimeout(slowTimer);

      const { totals = 0, query = null, say = null, slow = false, recap = false } = state;
      const layout = new Map();
      const [qStart, qEnd] = query ?? [-1, -1];

      const applyState = (activeMaxIdx = qEnd) => {
        layout.clear();
        VALUES.forEach((_, i) => {
          const inQ = i >= qStart && i <= activeMaxIdx;
          layout.set(`v${i}`, {
            pos: new THREE.Vector3(frontTrack.slotX(i), frontTrack.deckY + (inQ ? 0.14 : 0), 2.0),
            role: inQ ? 'violet' : 'indigo',
            arcH: 0,
          });
        });

        if (query) {
          queryWindow.setSpan(frontTrack.slotX(qStart) - 0.78, frontTrack.slotX(qEnd) + 0.78, { instant: intro || !animate });
        } else {
          queryWindow.setSpan(null, null);
        }

        for (let i = 0; i < totals; i++) {
          let role = recap ? 'emerald' : 'sky';
          if (query) {
            if (i === qEnd) role = 'emerald';
            else if (qStart > 0 && i === qStart - 1) role = 'amber';
          }
          const isFresh = i >= prevTotals;
          layout.set(`t${i}`, {
            pos: new THREE.Vector3(backTrack.slotX(i), backTrack.deckY + (role === 'emerald' || role === 'amber' ? 0.14 : 0), -2.0),
            role,
            dropFromY: isFresh ? backTrack.deckY + 1.8 : undefined,
            delay: isFresh ? i * 0.14 : 0,
            dur: 0.38,
          });
        }
        pool.applyLayout(layout, { instant: intro || !animate });
      };

      if (slow && query && animate) {
        let curEnd = qStart;
        const stepSlow = () => {
          if (myToken !== showToken) return;
          applyState(curEnd);
          if (curEnd < qEnd) {
            curEnd++;
            slowTimer = window.setTimeout(stepSlow, 360);
          }
        };
        stepSlow();
      } else {
        applyState(qEnd);
      }

      if (totals > 0 && query) {
        endBadge.visible = true;
        endBadge.position.set(backTrack.slotX(qEnd), backTrack.deckY + 0.7 + TOTALS[qEnd] * 0.055 + 0.25, -2.0);
        if (qStart > 0) {
          beforeBadge.visible = true;
          beforeBadge.position.set(backTrack.slotX(qStart - 1), backTrack.deckY + 0.7 + TOTALS[qStart - 1] * 0.055 + 0.25, -2.0);
        } else {
          beforeBadge.visible = false;
        }
      } else {
        endBadge.visible = false;
        beforeBadge.visible = false;
      }

      prevTotals = totals;

      const formula = recap
        ? 'Build once O(n) · Query O(1)'
        : say || (totals ? 'Prefix totals built (6)' : `Values: [${VALUES.join(', ')}]`);
      studio.setReadout(
        `<span style="color:#5E4496;">${formula}</span>`,
        `<span>totals = <strong>${totals}/6</strong></span><span style="color:#CBD5E1;">·</span><span>query = <strong>${query ? `[${qStart}..${qEnd}]` : '–'}</strong></span>`
      );
      studio.requestRender();
    },
    destroy() {
      showToken += 1;
      window.clearTimeout(slowTimer);
      studio.dispose();
    },
  };
}

