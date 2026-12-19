import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { createVersionedScene } from './_versioned.js';
import { createTwoPointers3DScene } from './two-pointers-3d.js';
import { createTwoPointers3DScene as createTpV2 } from './versions/v2/two-pointers-3d.js';
import { createTwoPointers3DScene as createTpV3 } from './versions/v3/two-pointers-3d.js';
import { labTwoPointersLesson as tpV4 } from './versions/v4/two-pointers.js';
import { labTwoPointersLesson as tpV5 } from './versions/v5/two-pointers.js';
import { labTwoPointersLesson as tpV6 } from './versions/v6/two-pointers.js';
import { labTwoPointersLesson as tpV7 } from './versions/v7/two-pointers.js';
import { labTwoPointersLesson as tpV8 } from './versions/v8/two-pointers.js';

const STAGE_VIEW = [0, 0, 680, 420];
const STAGE_ORIGIN = [105, 232];

function pointerTagMarkup(label, fillUrl, strokeColor) {
  return `
    <g class="lab-ptr">
      <line x1="0" y1="-28" x2="0" y2="-4" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-5,-9 L0,-2 L5,-9" fill="none" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect class="lab-ptr__box" x="-16" y="-56" width="32" height="28" rx="8" fill="${fillUrl}" stroke="rgba(255,255,255,0.85)" stroke-width="1.3"/>
      <text class="lab-ptr__text" x="0" y="-42" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-weight="700" font-size="13">${label}</text>
    </g>`;
}

function createTwoPointersScene(container, { values, target }) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: LAB_FRONT_DEFS,
    label: `Isometric diagram of the two-pointer technique: a sorted row of ${values.length} values with a marker at each end`,
  });
  applyLabTheme(container);

  stage.add('strip', {
    depth: 0,
    markup: frontTrayMarkup(values.length),
  });

  values.forEach((val, idx) => {
    stage.add(`b${idx}`, {
      className: 'block',
      depth: 20 + idx,
      markup: frontCubeMarkup(val),
    });
  });

  stage.add('target', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: [`target ${target}`], dx: -40, dy: -46, w: 80, lead: false }),
  });

  stage.add('left', {
    className: 'tag tag--sky',
    depth: 910,
    markup: pointerTagMarkup('L', 'url(#lab-badge-sky)', '#0284c7'),
  });

  stage.add('right', {
    className: 'tag tag--pink',
    depth: 910,
    markup: pointerTagMarkup('R', 'url(#lab-badge-pink)', '#db2777'),
  });

  stage.add('say', {
    className: 'tag',
    depth: 920,
    markup: tagMarkup({ lines: [''], dx: -78, dy: -14, w: 156, lead: false }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const blockCoords = (idx, lift = 0) =>
    toStageCoords(FRONT_TRAY_PAD_X + idx * FRONT_CELL_STEP, FRONT_TRAY_PAD_Y, 14 + lift);
  const pointerCoords = (idx, lift = 10) =>
    toStageCoords(
      FRONT_TRAY_PAD_X + idx * FRONT_CELL_STEP + FRONT_CUBE.w / 2,
      FRONT_TRAY_PAD_Y + FRONT_CUBE.d / 2,
      14 + FRONT_CUBE.h + lift + 4
    );

  function buildTargets({ left = null, right = null, out = [], say = '', found = false, recap = false }, isIntro) {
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

    values.forEach((_, idx) => {
      const id = `b${idx}`;
      const isActive = idx === left || idx === right;
      const toneCls = idx === left ? 'tone-sky' : idx === right ? 'tone-pink' : '';
      const dest = {
        ...blockCoords(idx, isActive ? 10 : 0),
        depth: 20 + idx,
        cls: isActive
          ? `is-lifted ${toneCls} ${found ? 'is-found' : 'is-active'}`.trim()
          : out.includes(idx)
            ? 'is-out'
            : '',
      };

      if (isVisible(id)) {
        targets[id] = { ...dest, ease: isActive ? 'back' : 'inOut', dur: 420, delay: isActive ? 160 : 0 };
      } else {
        const dropIn = {
          ...blockCoords(idx, 0),
          depth: 20 + idx,
          cls: out.includes(idx) ? 'is-out' : '',
          enter: { z: 120 },
          ...DROP_PRESET,
          delay: baseDelay + idx * 65,
        };
        targets[id] = isActive
          ? [
              dropIn,
              {
                ...dest,
                ease: 'back',
                dur: 420,
                delay: blocksDone - (baseDelay + idx * 65 + DROP_PRESET.dur) + 200,
              },
            ]
          : dropIn;
      }
    });

    targets.target = {
      ...toStageCoords(FRONT_TRAY_PAD_X + 28, FRONT_TRAY_PAD_Y, 14 + FRONT_CUBE.h + 46),
      ...POP_PRESET,
      delay: blocksDone,
    };

    if (left !== null) {
      targets.left = {
        ...pointerCoords(left),
        ...(isVisible('left') ? { ease: 'inOut', dur: 520 } : { ...POP_PRESET, delay: blocksDone + 60 }),
      };
    }

    if (right !== null) {
      targets.right = {
        ...pointerCoords(right),
        ...(isVisible('right') ? { ease: 'inOut', dur: 520 } : { ...POP_PRESET, delay: blocksDone + 160 }),
      };
    }

    if (say && left !== null && right !== null) {
      const midX = FRONT_TRAY_PAD_X + ((left + right) / 2) * FRONT_CELL_STEP + FRONT_CUBE.w / 2;
      const midPos = toStageCoords(midX, FRONT_TRAY_PAD_Y + FRONT_CUBE.d / 2, 14 + FRONT_CUBE.h + 88);
      const wasVisible = isVisible('say');
      targets.say = {
        ...midPos,
        text: say,
        cls: found ? 'tag--coral' : '',
        ...(wasVisible ? { ease: 'inOut', dur: 520, delay: 120 } : { ...POP_PRESET, delay: blocksDone + 420 }),
        fx: wasVisible ? [{ type: 'squash', at: 560, amp: -0.14 }] : [],
      };
    }

    if (recap) {
      out.forEach((cellIdx, i) => {
        targets[`b${cellIdx}`] = {
          ...targets[`b${cellIdx}`],
          fx: [{ type: 'hop', at: 260 + i * 200, amp: 10, dur: 320 }],
        };
      });
    }

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const VALUES = [1, 4, 5, 7, 10, 12, 15];
const TARGET = 14;
const TOTAL_PAIRS = (VALUES.length * (VALUES.length - 1)) / 2;

const PSEUDOCODE = `
find_pair(a, target):
    left ← 0, right ← last index
    while left < right:
        sum ← a[left] + a[right]
        if sum = target: return left, right
        if sum < target: left ← left + 1
        else: right ← right − 1
    return not found
`;

const makeFacts = (looks, note) => ({
  rows: [
    { label: 'Looks so far', value: looks, active: looks > 0 },
    { label: 'Pairs there are', value: TOTAL_PAIRS },
  ],
  note,
});

export const labTwoPointersLesson = {
  id: 'lab-two-pointers',
  title: 'Two Pointers',
  createScene: (container) =>
    createVersionedScene(container, {
      1: (c) => createTwoPointers3DScene(c, { values: VALUES, target: TARGET }),
      2: (c) => createTpV2(c, { values: VALUES, target: TARGET }),
      3: (c) => createTpV3(c, { values: VALUES, target: TARGET }),
      4: tpV4.createScene,
      5: tpV5.createScene,
      6: tpV6.createScene,
      7: tpV7.createScene,
      8: tpV8.createScene,
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('How many looks')],
  steps: [
    {
      label: 'A sorted row',
      kind: 'Problem',
      body: [
        'Seven numbers, in order. Which two of them add up to <strong>14</strong>?',
        'You could try every pair, but there are 21 of them. Because the row is sorted, two markers can do it in a handful of looks.',
      ],
      note: {
        title: 'Needs',
        icon: 'alert',
        text: 'Like binary search, this only works on sorted data.',
      },
      state: {},
      facts: makeFacts(0, 'Trying every pair is O(n²).'),
    },
    {
      label: 'Start at both ends',
      kind: 'Compare',
      body: [
        'Put <strong>left</strong> on the smallest value and <strong>right</strong> on the largest, and add them.',
        '1 + 15 = 16. That is more than 14.',
      ],
      note: {
        title: 'So',
        text: '15 is too big to pair with anything: even with the smallest value it overshoots.',
      },
      state: { left: 0, right: 6, say: '1 + 15 = 16 · too big' },
      facts: makeFacts(1),
      lines: [2, 4],
    },
    {
      label: 'Too big: step right in',
      kind: 'Narrow',
      body: [
        'So 15 is out for good. Move <strong>right</strong> one place in, and add again.',
        '1 + 12 = 13. Now it is less than 14.',
      ],
      note: {
        title: 'So',
        text: '1 is too small to pair with anything that is left.',
      },
      state: { left: 0, right: 5, out: [6], say: '1 + 12 = 13 · too small' },
      facts: makeFacts(2),
      lines: [7],
    },
    {
      label: 'Too small: step left in',
      kind: 'Narrow',
      body: [
        '1 is out. Move <strong>left</strong> one place in.',
        '4 + 12 = 16. Too big again, so it is right’s turn to move.',
      ],
      state: { left: 1, right: 5, out: [6, 0], say: '4 + 12 = 16 · too big' },
      facts: makeFacts(3),
      lines: [6],
    },
    {
      label: 'Found',
      kind: 'Result',
      body: [
        '12 is out, and <strong>right</strong> steps in to 10.',
        '4 + 10 = 14. That is the pair, at indexes 1 and 4.',
        'Had the two markers met without a match, there would be no such pair.',
      ],
      state: {
        left: 1,
        right: 4,
        out: [6, 0, 5],
        say: '4 + 10 = 14',
        found: true,
      },
      facts: makeFacts(4, 'Four looks, instead of up to 21.'),
      lines: [5],
    },
    {
      label: 'Why it is fast',
      kind: 'Cost',
      body: [
        'Every look ruled one value out for good, and a marker never moves back.',
        'So there can be at most n looks before the markers meet: <strong>O(n)</strong>, against O(n²) for trying every pair.',
      ],
      note: {
        title: 'Elsewhere',
        text: 'The same two-ended squeeze reverses a list in place and checks for a palindrome.',
      },
      state: {
        left: 1,
        right: 4,
        out: [6, 0, 5],
        say: '4 + 10 = 14',
        found: true,
        recap: true,
      },
      facts: makeFacts(4, 'Four looks, instead of up to 21.'),
    },
  ],
};
