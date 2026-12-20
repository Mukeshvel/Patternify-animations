import { createStepCard } from '../../ui/cards.js';
import { createColorsCompareScene } from './_scenes/colors.js';

export const lab16ColorsLesson = {
  id: 'lab16-colors',
  title: 'Color Palette (3D)',
  createScene: createColorsCompareScene,
  cards: [createStepCard],
  steps: [
    {
      label: 'All project colors',
      kind: 'Palette',
      body: [
        'Every color used across all labs and 2D/3D diagrams, laid out in a continuous row-by-column array of square boxes.',
        'Use the switcher bar above to filter by color family or expand/shrink the box count—only active colors are rendered, with zero empty placeholder boxes.',
      ],
      note: {
        title: 'Full spectrum',
        text: '26 distinct project colors across Blues, Violets, Greens, Yellows/Reds, and Neutrals/Darks.',
      },
      state: { group: 'all', count: null },
    },
    {
      label: 'Blues & Cyans',
      kind: 'Blues',
      body: [
        'Seven cool blue and cyan tones used for arrays, pointers, reads, and active cells: Blue, Royal, Navy, Sky, Ice Sky, Deep Sky, and Cyan.',
      ],
      state: { group: 'blue', count: null },
    },
    {
      label: 'Violets, Indigo & Pinks',
      kind: 'Purples',
      body: [
        'Six purple, indigo, and pink/rose tones used for windows, active frames, new nodes, and fast pointers.',
      ],
      state: { group: 'purple', count: null },
    },
    {
      label: 'Greens & Teals',
      kind: 'Greens',
      body: [
        'Four teal and emerald tones used for inserted elements, found targets, base cases, and merged intervals.',
      ],
      state: { group: 'green', count: null },
    },
    {
      label: 'Yellows, Oranges & Reds',
      kind: 'Warm',
      body: [
        'Five warm amber, yellow, ochre, orange, and red tones used for shifts, comparisons, warnings, and overflow/error states.',
      ],
      state: { group: 'warm', count: null },
    },
    {
      label: 'Neutrals & Darks',
      kind: 'Dark',
      body: [
        'Four slate, charcoal, deep navy, and midnight tones used for pedestals, recessed pads, and high-contrast Foundations scenes.',
      ],
      state: { group: 'neutral', count: null },
    },
  ],
};
