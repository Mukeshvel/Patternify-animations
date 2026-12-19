import { SCENE_DEFS, defaultIso, pointsToPath, round2 } from '../../../../engine/iso.js';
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
  ${triGrad('lab-sky', '#f0f9ff', '#7dd3fc', '#bae6fd', '#38bdf8', '#38bdf8', '#0284c7')}
  ${triGrad('lab-pink', '#fdf2f8', '#f9a8d4', '#fbcfe8', '#f472b6', '#ec4899', '#be185d')}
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

export const LAB_FRONT_DEFS = `
  ${SCENE_LAB_DEFS}
  <filter id="lab-cube-ao" x="-35%" y="-35%" width="170%" height="180%">
    <feGaussianBlur stdDeviation="4.5"/>
  </filter>
  <filter id="lab-tray-ao" x="-25%" y="-35%" width="150%" height="180%">
    <feGaussianBlur stdDeviation="6.5"/>
  </filter>
  <filter id="lab-hood-glow" x="-18%" y="-18%" width="136%" height="136%">
    <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#8b5cf6" flood-opacity="0.42"/>
  </filter>
  <linearGradient id="lab-ceramic-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="100%" stop-color="#dde4f7"/>
  </linearGradient>
  <linearGradient id="lab-ceramic-front" x1="15%" y1="0%" x2="85%" y2="100%">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="52%" stop-color="#edf1fb"/>
    <stop offset="100%" stop-color="#c9d4ee"/>
  </linearGradient>
  <linearGradient id="lab-ceramic-left" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#dde4f6"/>
    <stop offset="100%" stop-color="#9fb0dc"/>
  </linearGradient>
  <linearGradient id="lab-active-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#fdfaff"/>
    <stop offset="100%" stop-color="#dfc4ff"/>
  </linearGradient>
  <linearGradient id="lab-active-front" x1="15%" y1="0%" x2="85%" y2="100%">
    <stop offset="0%" stop-color="#faf5ff"/>
    <stop offset="46%" stop-color="#d8b4fe"/>
    <stop offset="100%" stop-color="#9333ea"/>
  </linearGradient>
  <linearGradient id="lab-active-left" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#d8b4fe"/>
    <stop offset="100%" stop-color="#6d28d9"/>
  </linearGradient>
  <linearGradient id="lab-cube-shine" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.82"/>
    <stop offset="45%" stop-color="#ffffff" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="lab-hood-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#a855f7" stop-opacity="0.46"/>
    <stop offset="55%" stop-color="#c084fc" stop-opacity="0.28"/>
    <stop offset="100%" stop-color="#e9d5ff" stop-opacity="0.34"/>
  </linearGradient>
  <linearGradient id="lab-hood-front" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#a855f7" stop-opacity="0.32"/>
    <stop offset="22%" stop-color="#e9d5ff" stop-opacity="0.06"/>
    <stop offset="78%" stop-color="#e9d5ff" stop-opacity="0.05"/>
    <stop offset="100%" stop-color="#a855f7" stop-opacity="0.32"/>
  </linearGradient>
  <linearGradient id="lab-hood-left" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#9333ea" stop-opacity="0.34"/>
    <stop offset="100%" stop-color="#c4b5fd" stop-opacity="0.16"/>
  </linearGradient>
  <linearGradient id="lab-tray-lip" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#a5b4fc"/>
    <stop offset="50%" stop-color="#c4b5fd"/>
    <stop offset="100%" stop-color="#8b5cf6"/>
  </linearGradient>
`;

export function applyLabTheme(container) {
  const svg = container?.querySelector('.scene');
  if (svg) svg.classList.add('scene--lab');
}

// Front-left -> back-right projection matching the reference board
const UX = 0.96;
const UY = -0.17;
const VX = 0.36;
const VY = 0.31;

export const FRONT_CELL_STEP = 68;
export const FRONT_CUBE = { w: 56, d: 52, h: 48, r: 10 };
export const FRONT_TRAY_PAD_X = 24;
export const FRONT_TRAY_PAD_Y = 22;

export function projectFront(x, y, z = 0) {
  return [x * UX + y * VX, x * UY + y * VY - z];
}

export function toStageCoords(x, y, z = 0) {
  const [px, py] = projectFront(x, y, z);
  return {
    x: px / defaultIso.cx,
    y: 0,
    z: (px / defaultIso.cx) * defaultIso.sy - py,
  };
}

function roundedRectPts(x, y, w, d, r) {
  const rad = Math.max(0, Math.min(r, w / 2 - 0.5, d / 2 - 0.5));
  const arc = (cx, cy, a0, a1, steps = 5) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
      pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
    }
    return pts;
  };
  return [
    ...arc(x + rad, y + rad, 180, 270),
    ...arc(x + w - rad, y + rad, 270, 360),
    ...arc(x + w - rad, y + d - rad, 0, 90),
    ...arc(x + rad, y + d - rad, 90, 180),
  ];
}

export function frontPlate(x, y, z, w, d, r = 0) {
  const pts = roundedRectPts(x, y, w, d, r).map(([px, py]) => projectFront(px, py, z));
  return pointsToPath(pts);
}

export function frontPrism({ x = 0, y = 0, z = 0, w, d, h, r = 9 }) {
  const topZ = z + h;
  const rad = Math.max(0, Math.min(r, w / 2 - 0.5, d / 2 - 0.5));
  const arc = (cx, cy, a0, a1, steps = 4) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
      pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
    }
    return pts;
  };

  const cTL = arc(x + rad, y + rad, 180, 270);
  const cTR = arc(x + w - rad, y + rad, 270, 360);
  const cBR = arc(x + w - rad, y + d - rad, 0, 90);
  const cBL = arc(x + rad, y + d - rad, 90, 180);

  const lift = (pts, zz) => pts.map(([px, py]) => projectFront(px, py, zz));

  const topPts = lift([...cTL, ...cTR, ...cBR, ...cBL], topZ);
  const leftProfile = [cTL[0], ...cBL.slice().reverse()];
  const leftFace = [...lift(leftProfile, topZ), ...lift(leftProfile, z).reverse()];
  const frontProfile = [cBL[0], ...cBR.slice().reverse()];
  const frontFace = [...lift(frontProfile, topZ), ...lift(frontProfile, z).reverse()];
  const rimPts = lift([...cTL, ...cTR, ...cBR, ...cBL], topZ);
  const crownPts = lift(frontProfile, topZ);
  const centerFront = projectFront(x + w / 2, y + d, z + h / 2 + 2);

  return {
    topD: pointsToPath(topPts),
    leftD: pointsToPath(leftFace),
    frontD: pointsToPath(frontFace),
    rimD: pointsToPath(rimPts),
    crownD: pointsToPath(crownPts, false),
    baseD: pointsToPath(lift([...leftProfile, ...frontProfile], z), false),
    centerFront,
    frontTextTransform: `matrix(${round2(UX)} ${round2(UY)} 0 1 ${round2(centerFront[0])} ${round2(centerFront[1])})`,
  };
}

export function frontCubeMarkup(label) {
  const p = frontPrism({ ...FRONT_CUBE });
  const ao = frontPlate(-4, 6, -3, FRONT_CUBE.w + 2, FRONT_CUBE.d + 2, FRONT_CUBE.r);
  const innerBevel = frontPlate(
    3,
    3,
    FRONT_CUBE.h,
    FRONT_CUBE.w - 6,
    FRONT_CUBE.d - 6,
    Math.max(2, FRONT_CUBE.r - 3)
  );
  return `
    <path fill="rgba(49, 46, 129, 0.26)" filter="url(#lab-cube-ao)" d="${ao}"/>
    <path class="lab-cube__left" d="${p.leftD}"/>
    <path class="lab-cube__front" d="${p.frontD}"/>
    <path class="lab-cube__top" d="${p.topD}"/>
    <path fill="url(#lab-cube-shine)" pointer-events="none" d="${innerBevel}"/>
    <path fill="none" stroke="rgba(255,255,255,0.96)" stroke-width="1.5" d="${p.rimD}"/>
    <path fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.2" d="${p.crownD}"/>
    <path fill="none" stroke="rgba(79, 70, 229, 0.16)" stroke-width="1.1" d="${p.baseD}"/>
    <text class="t-face t-value" transform="${p.frontTextTransform}">${label}</text>`;
}

export function frontTrayMarkup(cellCount) {
  const w = cellCount * FRONT_CELL_STEP + FRONT_TRAY_PAD_X * 2 - (FRONT_CELL_STEP - FRONT_CUBE.w);
  const d = FRONT_CUBE.d + FRONT_TRAY_PAD_Y * 2;
  const lip = frontPrism({ z: -14, w, d, h: 14, r: 14 });
  const top = frontPrism({ z: 0, w, d, h: 14, r: 14 });
  const track = frontPlate(
    FRONT_TRAY_PAD_X - 6,
    FRONT_TRAY_PAD_Y - 5,
    14,
    w - FRONT_TRAY_PAD_X * 2 + 12,
    FRONT_CUBE.d + 10,
    8
  );
  const shadow = frontPlate(-2, 9, -17, w + 4, d + 4, 15);
  return `
    <path fill="rgba(49, 46, 129, 0.24)" filter="url(#lab-tray-ao)" d="${shadow}"/>
    <path fill="url(#lab-tray-lip)" d="${lip.leftD}"/>
    <path fill="url(#lab-tray-lip)" d="${lip.frontD}"/>
    <path fill="#d7dff4" d="${top.leftD}"/>
    <path fill="#edf1fb" d="${top.frontD}"/>
    <path fill="#ffffff" d="${top.topD}"/>
    <path fill="none" stroke="rgba(79, 70, 229, 0.34)" stroke-width="1.5" d="${track}"/>
    <path fill="none" stroke="rgba(255,255,255,0.96)" stroke-width="1.5" d="${top.rimD}"/>`;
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
