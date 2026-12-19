import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { createVersionedScene } from './_versioned.js';
import { createSlidingWindow3DScene } from './sliding-window-3d/viewport.js';
import { createSlidingWindow3DScene as createSwV2 } from './versions/v2/sliding-window-3d/viewport.js';
import { createSlidingWindow3DScene as createSwV3 } from './versions/v3/sliding-window-3d/viewport.js';
import { createSlidingWindow3DScene as createSwV4 } from './versions/v4/sliding-window-3d/viewport.js';
import { labSlidingWindowLesson as swV5 } from './versions/v5/sliding-window.js';
import { labSlidingWindowLesson as swV6 } from './versions/v6/sliding-window.js';
import { labSlidingWindowLesson as swV7 } from './versions/v7/sliding-window.js';
import { labSlidingWindowLesson as swV8 } from './versions/v8/sliding-window.js';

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
  createScene: (container) =>
    createVersionedScene(container, {
      1: createSlidingWindow3DScene,
      2: createSwV2,
      3: createSwV3,
      4: createSwV4,
      5: swV5.createScene,
      6: swV6.createScene,
      7: swV7.createScene,
      8: swV8.createScene,
    }),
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
