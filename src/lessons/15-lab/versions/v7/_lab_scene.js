import { SCENE_DEFS, round2 } from '../../../../engine/iso.js';
import { BLOCK_SIZE, CELL_STEP, STRIP_PAD_X, STRIP_PAD_Y } from '../../../../engine/shapes.js';

function triGrad(id, top0, top1, left0, left1, right0, right1) {
  return `
  <linearGradient id="${id}-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${top0}"/>
    <stop offset="100%" stop-color="${top1}"/>
  </linearGradient>
  <linearGradient id="${id}-left" x1="0%" y1="0%" x2="10%" y2="100%">
    <stop offset="0%" stop-color="${left0}"/>
    <stop offset="100%" stop-color="${left1}"/>
  </linearGradient>
  <linearGradient id="${id}-right" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${right0}"/>
    <stop offset="100%" stop-color="${right1}"/>
  </linearGradient>`;
}

export const SCENE_LAB_DEFS = `
  ${SCENE_DEFS}
  ${triGrad('lab-block', '#ffffff', '#eef2ff', '#f8faff', '#e0e7ff', '#dde6fb', '#c7d2fe')}
  ${triGrad('lab-violet', '#f5f3ff', '#ddd6fe', '#ede9fe', '#c4b5fd', '#c4b5fd', '#a78bfa')}
  ${triGrad('lab-sky', '#f0f9ff', '#bae6fd', '#e0f2fe', '#7dd3fc', '#7dd3fc', '#38bdf8')}
  ${triGrad('lab-pink', '#fdf2f8', '#fbcfe8', '#fce7f3', '#f9a8d4', '#f472b6', '#ec4899')}
  <linearGradient id="lab-badge-sky" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#38bdf8"/>
    <stop offset="100%" stop-color="#0284c7"/>
  </linearGradient>
  <linearGradient id="lab-badge-pink" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#f472b6"/>
    <stop offset="100%" stop-color="#db2777"/>
  </linearGradient>
  <linearGradient id="lab-arc-violet" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#7c3aed"/>
    <stop offset="50%" stop-color="#a855f7"/>
    <stop offset="100%" stop-color="#d8b4fe" stop-opacity="0.35"/>
  </linearGradient>
`;

export function applyLabTheme(container) {
  const svg = container?.querySelector('.scene');
  if (svg) svg.classList.add('scene--lab');
}

export const LAB_WINDOW_BAND = {
  markup: `
    <path class="window__ghost window__ghost--far" pointer-events="none"/>
    <path class="window__ghost window__ghost--near" pointer-events="none"/>
    <path class="window__side" pointer-events="none"/>
    <path class="window__face" pointer-events="none"/>
    <path class="window__top" pointer-events="none"/>
    <path class="window__gloss" fill="url(#glass-gloss-top)" pointer-events="none"/>
    <path class="window__rim" pointer-events="none"/>
    <path class="window__spec" pointer-events="none"/>
    <path class="window__chevrons" pointer-events="none"/>`,
  draw({ x0, x1, y0 = 0, firstX0 = null, stepX = CELL_STEP, showMotion = false }, el, { iso }) {
    const width = x1 - x0;
    const [ghostFarEl, ghostNearEl, sideEl, faceEl, topEl, glossEl, rimEl, specEl, chevEl] =
      el.children;
    if (!(width > 1)) {
      for (const child of el.children) child.setAttribute('d', '');
      return;
    }

    const padY = y0 + STRIP_PAD_Y + 1;
    const hoodX = x0 - 3;
    const hoodW = width + 6;
    const hoodD = CELL_STEP - 2;
    const hoodH = BLOCK_SIZE.h + 15;
    const p = iso.prism({ x: hoodX, y: padY, z: -1, w: hoodW, d: hoodD, h: hoodH, r: 9 });
    const glossD =
      width > 8
        ? iso.plate({ x: hoodX + 3, y: padY + 3, z: hoodH - 1, w: hoodW - 6, d: hoodD - 6, r: 6 }).d
        : '';

    sideEl.setAttribute('d', p.right.d);
    faceEl.setAttribute('d', p.left.d);
    topEl.setAttribute('d', p.top.d);
    glossEl.setAttribute('d', glossD);
    rimEl.setAttribute('d', `${p.crown}${p.rim}${p.base}${p.edges.left}${p.edges.right}`);
    specEl.setAttribute('d', `${p.crown}${p.rim}`);

    // Crisp double chevron (>>) centered on top of the glass hood
    const midX = x0 + width / 2;
    const topY = padY + hoodD * 0.5;
    const chev = (cx) => {
      const a = iso.project(cx - 5, topY - 4, hoodH);
      const tip = iso.project(cx + 2, topY, hoodH);
      const b = iso.project(cx - 5, topY + 4, hoodH);
      return `M${round2(a[0])} ${round2(a[1])}L${round2(tip[0])} ${round2(tip[1])}L${round2(b[0])} ${round2(b[1])}`;
    };
    chevEl.setAttribute('d', `${chev(midX - 6)}${chev(midX + 6)}`);

    const slideDist = showMotion && firstX0 !== null ? x0 - firstX0 : 0;
    if (slideDist > 3) {
      const gxNear = Math.max(firstX0, x0 - stepX * 0.55);
      const pNear = iso.prism({
        x: gxNear - 3,
        y: padY,
        z: -1,
        w: hoodW,
        d: hoodD,
        h: hoodH,
        r: 9,
      });
      ghostNearEl.setAttribute('d', `${pNear.top.d}${pNear.left.d}`);
      ghostNearEl.style.opacity = round2(Math.min(1, slideDist / stepX) * 0.22);

      if (slideDist > stepX * 0.65) {
        const gxFar = Math.max(firstX0, x0 - stepX * 1.1);
        const pFar = iso.prism({
          x: gxFar - 3,
          y: padY,
          z: -1,
          w: hoodW,
          d: hoodD,
          h: hoodH,
          r: 9,
        });
        ghostFarEl.setAttribute('d', `${pFar.top.d}${pFar.left.d}`);
        ghostFarEl.style.opacity = round2(Math.min(1, (slideDist - stepX * 0.65) / stepX) * 0.12);
      } else {
        ghostFarEl.setAttribute('d', '');
      }
    } else {
      ghostNearEl.setAttribute('d', '');
      ghostFarEl.setAttribute('d', '');
    }
  },
  span: (start, end, xOffset = 0) => ({
    x0: xOffset + STRIP_PAD_X + start * CELL_STEP + 3,
    x1: xOffset + STRIP_PAD_X + (end + 1) * CELL_STEP - 3,
  }),
};
