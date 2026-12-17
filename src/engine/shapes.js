import { defaultIso } from './iso.js';

export const CELL_STEP = 68.75;
export const STRIP_PAD_X = 20.625;
export const STRIP_PAD_Y = 34.375;
export const STRIP_DEPTH = 137.5;
export const BLOCK_SIZE = { w: 55, d: 55, h: 44 };
export const BLOCK_INSET = (CELL_STEP - BLOCK_SIZE.w) / 2;

export const DROP_PRESET = { ease: 'drop', dur: 480, land: 0.11 };
export const POP_PRESET = { from: { s: 0.3 }, ease: 'back', dur: 400 };

export const centerPivot = ({ w, d }) => defaultIso.project(w / 2, d / 2, 0);
export const BLOCK_PIVOT = centerPivot(BLOCK_SIZE);

export function stripWidth(cellCount) {
  return cellCount * CELL_STEP + STRIP_PAD_X * 2;
}

export function cellPos(index, originX = 0, originY = 0) {
  return {
    x: originX + STRIP_PAD_X + index * CELL_STEP + BLOCK_INSET,
    y: originY + STRIP_PAD_Y + BLOCK_INSET,
    z: 0,
    g: 0,
  };
}

export function cellTopCenter(pos, extraZ = 0) {
  return {
    x: pos.x + BLOCK_SIZE.w / 2,
    y: pos.y + BLOCK_SIZE.d / 2,
    z: BLOCK_SIZE.h + extraZ,
  };
}

export function hatchFill(plateObj, patternId, baseClass = 'f-blush') {
  return `
    ${baseClass ? `<path class="${baseClass}" d="${plateObj.d}"/>` : ''}
    <path d="${plateObj.d}" fill="url(#sc-hatch-${patternId})"/>`;
}

export function blockMarkup({ w, d, h, label = '', text = 't-value' }) {
  const p = defaultIso.prism({ x: 0, y: 0, z: 0, w, d, h });
  const shadow = `<path class="shadow" filter="url(#sc-soft)" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w, d }).d}"/>`;
  const rightSide = `
    <path class="block__side" d="${p.right.d}"/>
    <path class="block__hatch" d="${p.right.d}" fill="url(#sc-hatch-dense)"/>`;

  return `
    ${shadow}
    <path class="block__shadow" d="${p.base}"/>
    <path class="block__face" d="${p.left.d}"/>
    ${rightSide}
    <path class="block__top" d="${p.top.d}"/>
    <path class="block__rim" d="${p.top.d}"/>
    <path class="s-ink" d="${p.base}"/>
    <path class="s-ink" d="${p.edges.left}"/>
    <path class="s-ink" d="${p.edges.front}"/>
    <path class="s-ink" d="${p.edges.right}"/>
    <text class="t-face ${text}" transform="${defaultIso.onFace.left(p.center.left)}">${label}</text>`;
}

export function valueBlockMarkup(label, textClass = 't-value t-value--m') {
  return blockMarkup({ ...BLOCK_SIZE, label, text: textClass });
}

export function slabMarkup({ w, d, h, r = 0, label = '', text = 't-plate', top = '', face = '' }) {
  const p = defaultIso.prism({ x: 0, y: 0, z: 0, w, d, h, r });
  return `
    <path class="shadow" filter="url(#sc-soft)" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w, d, r }).d}"/>
    ${hatchFill(p.right, 'wide')}
    <path class="f-ink" d="${p.left.d}"/>
    <path class="f-top" d="${p.top.d}"/>
    ${top}
    <path class="s-ink" d="${p.crown}"/>
    <path class="s-ink s-stitch" d="${p.rim}"/>
    <path class="s-ink" d="${p.base}"/>
    <path class="s-ink" d="${p.edges.left}"/>
    <path class="s-ink" d="${p.edges.right}"/>
    ${face || `<text class="t-face ${text}" transform="${defaultIso.onFace.left(p.center.left)}">${label}</text>`}`;
}

export function slabShellMarkup({ label = '', text = 't-plate' } = {}) {
  return `
    <path class="shadow" filter="url(#sc-soft)" data-part="ground"/>
    <path class="f-blush" data-part="right"/>
    <path fill="url(#sc-hatch-wide)" data-part="right"/>
    <path class="f-ink" data-part="left"/>
    <path class="f-top" data-part="top"/>
    <path class="s-ink" data-part="crown"/>
    <path class="s-ink s-stitch" data-part="rim"/>
    <path class="s-ink" data-part="base"/>
    <path class="s-ink" data-part="edge-left"/>
    <path class="s-ink" data-part="edge-right"/>
    ${label ? `<text class="t-face ${text}" data-part="label">${label}</text>` : ''}`;
}

export function updateSlabShell(el, { x = 0, y = 0, w, d, h, r = 0 }) {
  const parts = (el.slabParts ??= [...el.querySelectorAll('[data-part]')]);
  const radius = Math.min(r, w / 2, d / 2);
  const p = defaultIso.prism({ x, y, z: 0, w, d, h, r: radius });
  const paths = {
    ground: defaultIso.plate({ x, y, z: 0, w, d, r: radius }).d,
    right: p.right.d,
    left: p.left.d,
    top: p.top.d,
    crown: p.crown,
    rim: p.rim,
    base: p.base,
    'edge-left': p.edges.left,
    'edge-right': p.edges.right,
  };
  for (const node of parts) {
    const part = node.dataset.part;
    if (part === 'label') {
      node.setAttribute('transform', defaultIso.onFace.left(p.center.left));
    } else {
      node.setAttribute('d', paths[part]);
    }
  }
}

export function arrayStrip({ cells, face = (i) => i }) {
  const w = stripWidth(cells);
  const topPlates = Array.from(
    { length: cells },
    (_, i) =>
      `<path class="cell" d="${defaultIso.plate({ x: STRIP_PAD_X + i * CELL_STEP + 3, y: 37.375, z: 30, w: 62.75, d: 62.75, r: 6 }).d}"/>`
  ).join('');

  const faceLabels = Array.from({ length: cells }, (_, i) => {
    const pt = defaultIso.project(STRIP_PAD_X + (i + 0.5) * CELL_STEP, STRIP_DEPTH, 15);
    return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${face(i)}</text>`;
  }).join('');

  return {
    w,
    markup: slabMarkup({
      w,
      d: STRIP_DEPTH,
      h: 30,
      r: 14,
      top: topPlates,
      face: faceLabels,
    }),
    pivot: centerPivot({ w, d: STRIP_DEPTH }),
  };
}

let measureCtx = null;
let measureLang = null;

function measureTextWidth(text) {
  if (typeof document === 'undefined' || !text) return 0;
  measureCtx ??= document.createElement('canvas').getContext('2d');
  const docEl = document.documentElement;
  if (measureLang !== docEl.lang) {
    measureLang = docEl.lang;
    measureCtx.font = '500 12.5px "Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif';
    const customFont = getComputedStyle(docEl).getPropertyValue('--font-sans').trim();
    if (customFont) measureCtx.font = `500 12.5px ${customFont}`;
  }
  return measureCtx.measureText(text).width;
}

export function tagMarkup({ lines, dx, dy, w, lead = true }) {
  const h = lines.length > 1 ? 44 : 27;
  const maxText = Math.ceil(Math.max(0, ...lines.map(measureTextWidth)) + 22);
  const finalW = maxText <= w ? w : maxText;
  const finalDx = maxText <= w ? dx : Math.round((maxText / w) * dx * 10) / 10;

  const anchorX = Math.min(Math.max(0, finalDx + 10), finalDx + finalW - 10);
  const anchorY = dy + h <= 0 ? dy + h : dy >= 0 ? dy : 0;

  const textEls = lines
    .map(
      (line, i) =>
        `<text class="t-tag" x="${finalDx + finalW / 2}" y="${dy + (lines.length > 1 ? 15 + i * 15.5 : h / 2 + 0.5)}">${line}</text>`
    )
    .join('');

  return `
    ${lead ? `<path class="tag__lead" d="M0 0L${anchorX} ${anchorY}"/><circle class="tag__dot" cx="0" cy="0" r="2.600"/>` : ''}
    <rect class="tag__box" x="${finalDx}" y="${dy}" width="${finalW}" height="${h}" rx="7"/>
    ${textEls}`;
}

export function setTagText(text, el) {
  const parts = text.split('|');
  el.querySelectorAll('text').forEach((node, i) => {
    node.textContent = parts[i] ?? '';
  });
  const rect = el.querySelector('.tag__box');
  if (rect && parts.length === 1 && parts[0]) {
    const needed = Math.ceil(measureTextWidth(parts[0]) + 22);
    const curW = Number(rect.getAttribute('width'));
    if (needed > curW) {
      const curX = Number(rect.getAttribute('x'));
      const newX = curX - (needed - curW) / 2;
      rect.setAttribute('x', newX);
      rect.setAttribute('width', needed);
      const t = el.querySelector('text');
      if (t) t.setAttribute('x', newX + needed / 2);
    }
  }
}
