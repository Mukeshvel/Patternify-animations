import { round2 } from '../../../../engine/iso.js';
import { createStage } from '../../../../engine/stage.js';
import { DROP_PRESET, POP_PRESET, setTagText, tagMarkup } from '../../../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../../../ui/cards.js';
import {
  FRONT_CELL_STEP,
  FRONT_CUBE,
  FRONT_TRAY_PAD_X,
  FRONT_TRAY_PAD_Y,
  LAB_FRONT_DEFS,
  applyLabTheme,
  frontCubeMarkup,
  frontPlate,
  frontPrism,
  frontTrayMarkup,
  projectFront,
  toStageCoords,
} from './_lab_scene.js';

const STAGE_VIEW = [0, 0, 680, 420];
const STAGE_ORIGIN = [105, 232];
const FRAME_STEP_MS = 1600;
const SLIDE_ANIM = { ease: 'inOut', dur: 520 };

const FRONT_WINDOW_BAND = {
  markup: `
    <path class="window__ghost window__ghost--far" pointer-events="none"/>
    <path class="window__ghost window__ghost--near" pointer-events="none"/>
    <path fill="url(#lab-hood-left)" pointer-events="none"/>
    <path fill="url(#lab-hood-front)" pointer-events="none"/>
    <path fill="url(#lab-hood-top)" pointer-events="none"/>
    <path class="window__gloss" fill="url(#glass-gloss-top)" pointer-events="none"/>
    <path fill="none" stroke="#8b5cf6" stroke-width="2" filter="url(#lab-hood-glow)" pointer-events="none"/>
    <path fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="1.15" pointer-events="none"/>
    <path class="window__chevrons" pointer-events="none"/>`,
  draw({ x0, x1, firstX0 = null, showMotion = false }, el, { iso }) {
    const [ox, oy] = iso.project(0, 0, 0);
    el.setAttribute('transform', `translate(${round2(ox)} ${round2(oy)})`);

    const width = x1 - x0;
    const [ghostFarEl, ghostNearEl, sideEl, faceEl, topEl, glossEl, rimEl, specEl, chevEl] =
      el.children;
    if (!(width > 1)) {
      for (const child of el.children) child.setAttribute('d', '');
      return;
    }

    const hoodY = FRONT_TRAY_PAD_Y - 5;
    const hoodD = FRONT_CUBE.d + 10;
    const hoodH = FRONT_CUBE.h + 18;
    const hoodZ = 14;
    const p = frontPrism({ x: x0, y: hoodY, z: hoodZ, w: width, d: hoodD, h: hoodH, r: 12 });
    const glossD = frontPlate(x0 + 4, hoodY + 4, hoodZ + hoodH, width - 8, hoodD - 8, 8);

    sideEl.setAttribute('d', p.leftD);
    faceEl.setAttribute('d', p.frontD);
    topEl.setAttribute('d', p.topD);
    glossEl.setAttribute('d', glossD);
    rimEl.setAttribute('d', `${p.rimD}${p.baseD}`);
    specEl.setAttribute('d', p.crownD);

    const midX = x0 + width / 2;
    const topY = hoodY + hoodD * 0.5;
    const topZ = hoodZ + hoodH;
    const chevTop = (cx) => {
      const a = projectFront(cx - 5, topY - 4, topZ);
      const tip = projectFront(cx + 2, topY, topZ);
      const b = projectFront(cx - 5, topY + 4, topZ);
      return `M${round2(a[0])} ${round2(a[1])}L${round2(tip[0])} ${round2(tip[1])}L${round2(b[0])} ${round2(b[1])}`;
    };
    const fY = hoodY + hoodD;
    const fZ = hoodZ + 11;
    const chevFront = (cx) => {
      const a = projectFront(cx - 4, fY, fZ + 4);
      const tip = projectFront(cx + 2, fY, fZ);
      const b = projectFront(cx - 4, fY, fZ - 4);
      return `M${round2(a[0])} ${round2(a[1])}L${round2(tip[0])} ${round2(tip[1])}L${round2(b[0])} ${round2(b[1])}`;
    };
    const lineStart = projectFront(midX - 24, fY, fZ);
    const lineEnd = projectFront(midX - 8, fY, fZ);
    const frontDash = `M${round2(lineStart[0])} ${round2(lineStart[1])}L${round2(lineEnd[0])} ${round2(lineEnd[1])}`;
    chevEl.setAttribute(
      'd',
      `${chevTop(midX - 6)}${chevTop(midX + 6)}${frontDash}${chevFront(midX + 2)}${chevFront(midX + 12)}`
    );

    const slideDist = showMotion && firstX0 !== null ? x0 - firstX0 : 0;
    if (slideDist > 3) {
      const gxNear = Math.max(firstX0, x0 - FRONT_CELL_STEP * 0.55);
      const pNear = frontPrism({ x: gxNear, y: hoodY, z: hoodZ, w: width, d: hoodD, h: hoodH, r: 12 });
      ghostNearEl.setAttribute('d', `${pNear.topD}${pNear.leftD}`);
      ghostNearEl.style.opacity = round2(Math.min(1, slideDist / FRONT_CELL_STEP) * 0.22);

      if (slideDist > FRONT_CELL_STEP * 0.65) {
        const gxFar = Math.max(firstX0, x0 - FRONT_CELL_STEP * 1.1);
        const pFar = frontPrism({ x: gxFar, y: hoodY, z: hoodZ, w: width, d: hoodD, h: hoodH, r: 12 });
        ghostFarEl.setAttribute('d', `${pFar.topD}${pFar.leftD}`);
        ghostFarEl.style.opacity = round2(Math.min(1, (slideDist - FRONT_CELL_STEP * 0.65) / FRONT_CELL_STEP) * 0.12);
      } else {
        ghostFarEl.setAttribute('d', '');
      }
    } else {
      ghostNearEl.setAttribute('d', '');
      ghostFarEl.setAttribute('d', '');
    }
  },
  span: (start, end) => ({
    x0: FRONT_TRAY_PAD_X + start * FRONT_CELL_STEP - 6,
    x1: FRONT_TRAY_PAD_X + end * FRONT_CELL_STEP + FRONT_CUBE.w + 6,
  }),
};

function createSlidingWindowScene(container, { values, size }) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: LAB_FRONT_DEFS,
    label: `Isometric diagram of a sliding window: a row of ${values.length} values with a window ${size} wide`,
  });
  applyLabTheme(container);

  stage.add('strip', {
    depth: 0,
    markup: frontTrayMarkup(values.length),
  });

  stage.add('window', {
    className: 'window',
    depth: 80,
    props: { x0: 0, x1: 0, firstX0: null, showMotion: false },
    draw: FRONT_WINDOW_BAND.draw,
    markup: FRONT_WINDOW_BAND.markup,
  });

  values.forEach((val, idx) => {
    stage.add(`b${idx}`, {
      className: 'block',
      depth: 20 + idx,
      markup: frontCubeMarkup(val),
    });
  });

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -62, dy: -54, w: 124 }),
    setText: setTagText,
  });

  stage.add('best', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: [''], dx: -34, dy: 18, w: 68 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const inFrame = (frame, idx) => idx >= frame.start && idx < frame.start + size;
  const frameMid = (frame) => frame.start + Math.floor(size / 2);
  const blockCoords = (idx, lift = 0) =>
    toStageCoords(FRONT_TRAY_PAD_X + idx * FRONT_CELL_STEP, FRONT_TRAY_PAD_Y, 14 + lift);
  const topTagCoords = (idx, lift = 0) =>
    toStageCoords(
      FRONT_TRAY_PAD_X + idx * FRONT_CELL_STEP + FRONT_CUBE.w / 2,
      FRONT_TRAY_PAD_Y + FRONT_CUBE.d / 2,
      14 + FRONT_CUBE.h + lift
    );
  const bottomTagCoords = (idx) =>
    toStageCoords(
      FRONT_TRAY_PAD_X + idx * FRONT_CELL_STEP + FRONT_CUBE.w / 2,
      FRONT_TRAY_PAD_Y + FRONT_CUBE.d + FRONT_TRAY_PAD_Y,
      0
    );

  function buildTargets({ frames = [], best = null, recap = false }, isIntro) {
    const baseDelay = isIntro ? 560 : 0;
    const blocksDone = isIntro ? baseDelay + (values.length - 1) * 65 + DROP_PRESET.dur : 0;
    const targets = {
      strip: {
        x: 0,
        y: 0,
        z: 0,
        enter: { z: 120 },
        ease: 'drop',
        dur: 560,
        land: 0.04,
      },
    };

    const frameAt = (i) => blocksDone + (isIntro ? 220 : 0) + i * FRAME_STEP_MS;

    values.forEach((_, idx) => {
      const id = `b${idx}`;
      const seq = [];
      let cursor = 0;

      if (!isVisible(id)) {
        seq.push({
          ...blockCoords(idx, 0),
          depth: 20 + idx,
          enter: { z: 120 },
          ...DROP_PRESET,
          delay: baseDelay + idx * 65,
        });
        cursor = baseDelay + idx * 65 + DROP_PRESET.dur;
      }

      if (!frames.length) {
        seq.push({ ...blockCoords(idx, 0), depth: 20 + idx, dur: 380 });
      }

      frames.forEach((f, fIdx) => {
        const active = inFrame(f, idx);
        // Tone down immediately as the window starts moving; pop into purple as soon as the slide completes
        const start = active ? frameAt(fIdx) + SLIDE_ANIM.dur - 40 : frameAt(fIdx);
        seq.push({
          ...blockCoords(idx, active ? 10 : 0),
          depth: 20 + idx,
          cls: active ? 'is-lifted is-active' : '',
          ease: active ? 'back' : 'inOut',
          dur: active ? 340 : 320,
          delay: Math.max(0, start - cursor),
        });
        cursor = Math.max(cursor, start) + (active ? 340 : 320);
      });

      targets[id] = seq;
    });

    if (frames.length) {
      const winEntering = !isVisible('window');
      let winCursor = 0;
      const firstX0 = FRONT_WINDOW_BAND.span(0, size - 1).x0;
      targets.window = frames.map((f, fIdx) => {
        const span = FRONT_WINDOW_BAND.span(f.start, f.start + size - 1);
        const kf = {
          ...span,
          firstX0,
          showMotion: f.start > 0,
          ...SLIDE_ANIM,
          delay: Math.max(0, frameAt(fIdx) - winCursor),
          ...(fIdx === 0 && winEntering ? { from: { x1: span.x0 + 10 }, ease: 'out' } : {}),
        };
        winCursor = Math.max(winCursor, frameAt(fIdx)) + SLIDE_ANIM.dur;
        return kf;
      });

      let sayCursor = 0;
      const sayWasVisible = isVisible('say');
      targets.say = frames.map((f, fIdx) => {
        const popAt = frameAt(fIdx) + SLIDE_ANIM.dur;
        const anim =
          fIdx === 0 && !sayWasVisible
            ? { ...POP_PRESET, delay: popAt }
            : { ...SLIDE_ANIM, delay: Math.max(0, frameAt(fIdx) - sayCursor) };
        sayCursor =
          fIdx === 0 && !sayWasVisible
            ? popAt + POP_PRESET.dur
            : Math.max(sayCursor, frameAt(fIdx)) + SLIDE_ANIM.dur;
        return { ...topTagCoords(frameMid(f), 14), text: f.say, ...anim };
      });
    }

    if (best) {
      const readyAt = frames.length ? frameAt(frames.length - 1) + SLIDE_ANIM.dur : 0;
      const bestProps = {
        ...bottomTagCoords(best.start + Math.floor(size / 2)),
        text: `best ${best.sum}`,
      };
      targets.best = isVisible('best')
        ? { ...bestProps, ...SLIDE_ANIM, delay: readyAt }
        : { ...bestProps, ...POP_PRESET, delay: readyAt + 200 };
    }

    if (recap) {
      values.forEach((_, idx) => {
        const seq = targets[`b${idx}`];
        seq[0] = {
          ...seq[0],
          fx: [{ type: 'hop', at: 260 + idx * 110, amp: 9, dur: 300 }],
        };
      });
    }

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) =>
      stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const VALUES = [4, 2, 7, 1, 8, 3, 6];
const WINDOW_SIZE = 3;

const PSEUDOCODE = `
best_run(a, k):
    sum ← total of the first k items
    best ← sum
    for each step to the right:
        sum ← sum − the item leaving
        sum ← sum + the item entering
        if sum > best: best ← sum
    return best
`;

const makeFacts = (sums, note) => {
  const best = Math.max(...sums);
  return {
    rows: [
      {
        label: 'Sums so far',
        chips: sums.length
          ? sums.map((s) => ({ text: s, tone: s === best ? 'best' : '' }))
          : [{ text: 'none yet', tone: 'quiet' }],
      },
      { label: 'Best', value: sums.length ? best : '–', active: sums.length > 0 },
    ],
    note,
  };
};

export const labSlidingWindowLesson = {
  id: 'lab-sliding-window',
  title: 'Sliding Window',
  createScene: (container) => createSlidingWindowScene(container, { values: VALUES, size: WINDOW_SIZE }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Window sums')],
  steps: [
    {
      label: 'Best run of three',
      kind: 'Problem',
      body: [
        'Seven numbers in a row. Which three <em>next to each other</em> add up to the most?',
        'You could add up every run of three from scratch. But each run shares two of its numbers with the one before, so most of that adding is repeated.',
      ],
      note: {
        title: 'Picture it',
        text: 'A window three cells wide, sliding along the row.',
      },
      state: {},
      facts: makeFacts([]),
    },
    {
      label: 'The first window',
      kind: 'Start',
      body: [
        'Put the window over the first three values and add them up, the ordinary way.',
        '4 + 2 + 7 = 13. That is the best so far, because it is the only one so far.',
      ],
      state: {
        frames: [{ start: 0, say: '4 + 2 + 7 = 13' }],
        best: { start: 0, sum: 13 },
      },
      facts: makeFacts([13]),
      lines: [2, 3],
    },
    {
      label: 'Slide, don’t start over',
      kind: 'Slide',
      body: [
        'Move the window one cell right. One value leaves on the left and one enters on the right; the two in the middle were already counted.',
        'So take the old sum, subtract what left and add what came in: 13 − 4 + 1 = 10.',
      ],
      note: {
        title: 'Notice',
        text: 'Two operations, however wide the window is.',
      },
      state: {
        frames: [{ start: 1, say: '13 − 4 + 1 = 10' }],
        best: { start: 0, sum: 13 },
      },
      facts: makeFacts([13, 10]),
      lines: [5, 6],
    },
    {
      label: 'Keep the best',
      kind: 'Slide',
      body: [
        'Slide again: 10 − 2 + 8 = 16.',
        'That beats 13, so it becomes the best so far.',
      ],
      state: {
        frames: [{ start: 2, say: '10 − 2 + 8 = 16' }],
        best: { start: 2, sum: 16 },
      },
      facts: makeFacts([13, 10, 16]),
      lines: [7],
    },
    {
      label: 'To the end',
      kind: 'Slide',
      body: [
        'Two more slides reach the end of the row: 12, then 17.',
        'The best run of three is 8, 3, 6.',
      ],
      state: {
        frames: [
          { start: 3, say: '16 − 7 + 3 = 12' },
          { start: 4, say: '12 − 1 + 6 = 17' },
        ],
        best: { start: 4, sum: 17 },
      },
      facts: makeFacts([13, 10, 16, 12, 17]),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Why it is fast',
      kind: 'Cost',
      body: [
        'Each value entered the window once and left it once. That is all the work there was: <strong>O(n)</strong>.',
        'Adding every run from scratch would be O(n × k), and it gets worse the wider the window.',
      ],
      note: {
        title: 'Elsewhere',
        text: 'The same idea finds the longest stretch of text without a repeated letter. There the window grows and shrinks.',
      },
      state: {
        frames: [{ start: 4, say: '12 − 1 + 6 = 17' }],
        best: { start: 4, sum: 17 },
        recap: true,
      },
      facts: makeFacts([13, 10, 16, 12, 17], 'Seven values, five windows, four slides.'),
    },
  ],
};
