import * as THREE from 'three';
import { createPointerBadge3D, createStudio3D } from '../../15-lab/_studio3d.js';
import { createAcrylicWindow3D, createDynamicBlockPool, createTrackWithIndices } from '../_array3d.js';

const TEXT = [...'ABABAC'];
const PATTERN = [...'ABAC'];
const ITEMS = {
  ...Object.fromEntries(TEXT.map((ch, i) => [`t${i}`, ch])),
  ...Object.fromEntries(PATTERN.map((ch, i) => [`p${i}`, ch])),
};

const DARK_SEARCH_PALETTES = {
  indigo: { body: new THREE.Color('#1E3A8A'), cap: new THREE.Color('#1D4ED8'), collar: new THREE.Color('#172554') },
  violet: { body: new THREE.Color('#5B21B6'), cap: new THREE.Color('#6D28D9'), collar: new THREE.Color('#4C1D95') },
  sky: { body: new THREE.Color('#1D4ED8'), cap: new THREE.Color('#2563EB'), collar: new THREE.Color('#1E3A8A') },
  emerald: { body: new THREE.Color('#065F46'), cap: new THREE.Color('#047857'), collar: new THREE.Color('#064E3B') },
  rose: { body: new THREE.Color('#B91C1C'), cap: new THREE.Color('#DC2626'), collar: new THREE.Color('#7F1D1D') },
};

export function createStringSearch3DScene(container, { title = 'String Search' } = {}) {
  const redrawQueue = [];
  let pool;
  let cmpBadge;
  let matchBand;
  let showCmp = false;
  let cmpX = 0;
  let scriptTimer = 0;
  let showToken = 0;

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
    onStepFrame: (dt, reduced) => {
      let anim = pool ? pool.step(dt, reduced) : false;
      if (matchBand && matchBand.step(dt, reduced)) anim = true;
      if (cmpBadge) {
        cmpBadge.visible = showCmp;
        if (showCmp) {
          if (reduced) cmpBadge.position.x = cmpX;
          else if (Math.abs(cmpX - cmpBadge.position.x) > 0.002) {
            cmpBadge.position.x = THREE.MathUtils.damp(cmpBadge.position.x, cmpX, 12, dt);
            anim = true;
          }
        }
      }
      return anim;
    },
  });

  if (!studio) return { show() {}, destroy() {} };

  const textTrack = createTrackWithIndices(studio, redrawQueue, { count: TEXT.length, pitch: 1.6, z: -2.0, deckColor: 0xc7d2fe });
  const patTrack = createTrackWithIndices(studio, redrawQueue, { count: TEXT.length, pitch: 1.6, z: 2.0, deckColor: 0xddd6fe });

  pool = createDynamicBlockPool(studio, redrawQueue, ITEMS, { heightFn: () => 0.96, palettes: DARK_SEARCH_PALETTES, textColor: '#FFFFFF' });
  matchBand = createAcrylicWindow3D(studio, { z: -2.0, baseY: 0.62, height: 1.45, depth: 1.56 });
  cmpBadge = createPointerBadge3D(studio, redrawQueue, { label: 'check', color: 0x6d28d9, width: 1.75, stemLen: 0.28 });
  cmpBadge.position.set(0, 2.0, 2.0);
  cmpBadge.visible = false;

  studio.compile();

  return {
    show(state = {}, { animate = true, intro = false } = {}) {
      showToken += 1;
      const myToken = showToken;
      window.clearTimeout(scriptTimer);

      const { row = [], lit = [], found = [], dim = [], miss = [], bands = [], script = [], say = null } = state;
      const litSet = new Set(lit);
      const foundSet = new Set(found);
      const missSet = new Set([...dim, ...miss]);
      const layout = new Map();

      const applyLayoutWith = (activeTextIdx = null, activePatIdx = null, isMismatch = false) => {
        layout.clear();
        TEXT.forEach((_, i) => {
          const id = `t${i}`;
          let role = 'indigo';
          if (activeTextIdx === i) role = isMismatch ? 'rose' : 'sky';
          else if (foundSet.has(id)) role = 'emerald';
          else if (missSet.has(id)) role = 'rose';
          else if (litSet.has(id)) role = 'sky';
          layout.set(id, {
            pos: new THREE.Vector3(
              textTrack.slotX(i),
              textTrack.deckY + (activeTextIdx === i || litSet.has(id) || foundSet.has(id) ? 0.12 : 0),
              -2.0
            ),
            role,
            arcH: 0,
          });
        });

        row.forEach((id, i) => {
          if (!id) return;
          let role = 'violet';
          if (activePatIdx === i) role = isMismatch ? 'rose' : 'sky';
          else if (foundSet.has(id)) role = 'emerald';
          else if (missSet.has(id)) role = 'rose';
          else if (litSet.has(id)) role = 'sky';
          layout.set(id, {
            pos: new THREE.Vector3(
              patTrack.slotX(i),
              patTrack.deckY + (activePatIdx === i || litSet.has(id) || foundSet.has(id) ? 0.14 : 0),
              2.0
            ),
            role,
            arcH: 0,
          });
        });

        pool.applyLayout(layout, { instant: intro || !animate });
      };

      if (bands.length > 0) {
        const [bStart, bEnd] = bands[0];
        matchBand.setSpan(textTrack.slotX(bStart) - 0.78, textTrack.slotX(bEnd) + 0.78, { instant: intro || !animate });
      } else {
        matchBand.setSpan(null, null);
      }

      const startAt = row.findIndex(Boolean);
      const lookSteps = script
        .map((s) => {
          const textId = Object.keys(s.targets || {}).find((k) => k.startsWith('t'));
          const patId = Object.keys(s.targets || {}).find((k) => k.startsWith('p'));
          const sayTarget = s.targets?.say;
          if (!sayTarget?.text) return null;
          const tIdx = textId ? Number(textId.slice(1)) : row.findIndex((id) => id === patId);
          return {
            tIdx: Number.isNaN(tIdx) ? startAt : tIdx,
            text: sayTarget.text,
            mismatch: sayTarget.text.includes('≠'),
          };
        })
        .filter(Boolean);

      if (lookSteps.length > 0 && animate && !intro) {
        let idx = 0;
        const stepScript = () => {
          if (myToken !== showToken) return;
          const cur = lookSteps[idx];
          showCmp = true;
          cmpX = patTrack.slotX(cur.tIdx);
          cmpBadge.setLabel(cur.text);
          applyLayoutWith(cur.tIdx, cur.tIdx, cur.mismatch);
          if (idx < lookSteps.length - 1) {
            idx++;
            scriptTimer = window.setTimeout(stepScript, 460);
          } else {
            scriptTimer = window.setTimeout(() => {
              if (myToken !== showToken) return;
              applyLayoutWith(null, null, false);
              showCmp = typeof say?.over === 'number';
              if (showCmp) {
                cmpX = patTrack.slotX(say.over);
                if (say?.text) cmpBadge.setLabel(say.text);
              }
              studio.requestRender();
            }, 520);
          }
        };
        stepScript();
      } else {
        applyLayoutWith(null, null, false);
        showCmp = typeof say?.over === 'number';
        if (showCmp) {
          cmpX = patTrack.slotX(say.over);
          cmpBadge.setLabel(say?.text || 'check');
          if (intro || !animate) cmpBadge.position.x = cmpX;
        }
      }

      const formula = say?.text || (found.length >= 4 ? `Match at index ${startAt}` : `Align pattern at ${startAt}`);
      studio.setReadout(
        `<span style="color:#5E4496;">${formula}</span>`,
        `<span>text = <strong>ABABAC</strong></span><span style="color:#CBD5E1;">·</span><span>pattern = <strong>ABAC</strong></span>`
      );
      studio.requestRender();
    },
    destroy() {
      showToken += 1;
      window.clearTimeout(scriptTimer);
      studio.dispose();
    },
  };
}

