import * as THREE from 'three';
import { createStudio3D } from '../15-lab/_studio3d.js';
import { createDynamicBlockPool, createTrackWithIndices } from './_array3d.js';
import { createCompare16Scene } from './_compare16.js';
import { patternMatchingLesson } from '../02-arrays-and-strings/pattern-matching.js';

const TEXT = [...'ABABAC'];
const PATTERN = [...'ABAC'];
const ITEMS = {
  ...Object.fromEntries(TEXT.map((ch, i) => [`t${i}`, ch])),
  ...Object.fromEntries(PATTERN.map((ch, i) => [`p${i}`, ch])),
};

export function createStringSearch3DScene(container, { title = 'String Search' } = {}) {
  const redrawQueue = [];
  let pool;

  const studio = createStudio3D(container, {
    legend: [
      { color: '#6366F1', label: 'Text' },
      { color: '#8B5CF6', label: 'Pattern' },
      { color: '#0EA5E9', label: 'Matched' },
      { color: '#10B981', label: 'Found' },
      { color: '#F43F5E', label: 'Mismatch' },
    ],
    minVisibleW: 14.5,
    minVisibleH: 9.2,
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    ariaLabel: `Interactive 3D ${title} visualization`,
    onFontsReady: () => redrawQueue.forEach((fn) => fn()),
    onStepFrame: (dt, reduced) => (pool ? pool.step(dt, reduced) : false),
  });

  if (!studio) return { show() {}, destroy() {} };

  const textTrack = createTrackWithIndices(studio, redrawQueue, { count: TEXT.length, pitch: 1.6, z: -2.0, deckColor: 0xc7d2fe });
  const patTrack = createTrackWithIndices(studio, redrawQueue, { count: TEXT.length, pitch: 1.6, z: 2.0, deckColor: 0xddd6fe });

  pool = createDynamicBlockPool(studio, redrawQueue, ITEMS, { heightFn: () => 0.96 });

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      const { row = [], lit = [], found = [], dim = [], miss = [], say = null } = state;
      const litSet = new Set(lit);
      const foundSet = new Set(found);
      const missSet = new Set([...dim, ...miss]);
      const layout = new Map();

      TEXT.forEach((_, i) => {
        const id = `t${i}`;
        let role = 'indigo';
        if (foundSet.has(id)) role = 'emerald';
        else if (missSet.has(id)) role = 'rose';
        else if (litSet.has(id)) role = 'sky';
        layout.set(id, {
          pos: new THREE.Vector3(textTrack.slotX(i), textTrack.deckY + (litSet.has(id) || foundSet.has(id) ? 0.1 : 0), -2.0),
          role,
          arcH: 0,
        });
      });

      row.forEach((id, i) => {
        if (!id) return;
        let role = 'violet';
        if (foundSet.has(id)) role = 'emerald';
        else if (missSet.has(id)) role = 'rose';
        else if (litSet.has(id)) role = 'sky';
        layout.set(id, {
          pos: new THREE.Vector3(patTrack.slotX(i), patTrack.deckY + (litSet.has(id) || foundSet.has(id) ? 0.12 : 0), 2.0),
          role,
          arcH: 0,
        });
      });

      pool.applyLayout(layout, { instant: intro || !animate });

      const startAt = row.findIndex(Boolean);
      const formula = say?.text || (found.length >= 4 ? `Match at index ${startAt}` : `Align pattern at ${startAt}`);
      studio.setReadout(
        `<span style="color:#5E4496;">${formula}</span>`,
        `<span>text = <strong>ABABAC</strong></span><span style="color:#CBD5E1;">·</span><span>pattern = <strong>ABAC</strong></span>`
      );
      studio.requestRender();
    },
    destroy: studio.dispose,
  };
}

export const lab16PatternMatchingLesson = {
  ...patternMatchingLesson,
  id: 'lab16-pattern-matching',
  createScene: (container) =>
    createCompare16Scene(
      container,
      (c) => createStringSearch3DScene(c, { title: 'Pattern Matching' }),
      patternMatchingLesson.createScene
    ),
};
