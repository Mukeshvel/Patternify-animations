import { pointsToPath } from '../../engine/iso.js';
import { CELL_STEP, STRIP_PAD_X, STRIP_PAD_Y } from '../../engine/shapes.js';

export const WINDOW_BAND = {
  markup: '<path class="f-blush"/><path fill="url(#sc-hatch-band-bold)"/><path class="window__rim"/>',
  draw({ x0, x1, y0 = 0 }, el, { iso }) {
    const y = y0 + STRIP_PAD_Y + CELL_STEP + 8;
    const d = pointsToPath([
      iso.project(x0, y, 0),
      iso.project(x1, y, 0),
      iso.project(x1, y + 16, 0),
      iso.project(x0, y + 16, 0),
    ]);
    for (const child of el.children) child.setAttribute('d', d);
  },
  span: (start, end, xOffset = 0) => ({
    x0: xOffset + STRIP_PAD_X + start * CELL_STEP + 3,
    x1: xOffset + STRIP_PAD_X + (end + 1) * CELL_STEP - 3,
  }),
};
