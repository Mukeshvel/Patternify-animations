import { createStepCard } from '../../ui/cards.js';
import { createColorsCompareScene } from './_scenes/colors.js';

export const lab17ColorsLesson = {
  id: 'lab17-colors',
  title: 'Color Boxes (3D)',
  createScene: createColorsCompareScene,
  cards: [createStepCard],
  steps: [
    {
      label: 'v1 Dark Vibrant (All 26)',
      kind: 'v1 Dark',
      body: [
        'Version 1 replaces every light/pastel swatch with a deep, richly saturated dark color—no washed-out ice-sky or pale teal—while keeping crisp white labels.',
        'Use the top bar to switch between v1 Dark and Original, filter by color family, or adjust the box count with − / +.',
      ],
      note: {
        title: 'High contrast',
        text: 'All 26 colors are rendered as continuous square boxes with zero empty placeholder cells.',
      },
      state: { group: 'all', count: null, version: 'v1' },
    },
    {
      label: 'Original Project Palette',
      kind: 'Original',
      body: [
        'The original 26 colors extracted from across Labs 1–16, laid out in the exact same row-by-column square-box grid for direct comparison.',
      ],
      state: { group: 'all', count: null, version: 'orig' },
    },
    {
      label: 'Dark Blues & Cyans',
      kind: 'Blues',
      body: [
        'Seven deep blue and cyan tones: Deep Blue, Cobalt, Navy, Dark Azure, Steel Blue, Abyss Blue, and Deep Cyan.',
      ],
      state: { group: 'blue', count: null, version: 'v1' },
    },
    {
      label: 'Dark Violets & Magentas',
      kind: 'Purples',
      body: [
        'Six deep purple, indigo, plum, magenta, and dark rose tones with strong visual separation.',
      ],
      state: { group: 'purple', count: null, version: 'v1' },
    },
    {
      label: 'Dark Greens & Teals',
      kind: 'Greens',
      body: [
        'Four deep teal, pine, jade, and forest tones—dark and saturated without losing green/teal distinction.',
      ],
      state: { group: 'green', count: null, version: 'v1' },
    },
    {
      label: 'Dark Golds, Rust & Crimson',
      kind: 'Warm',
      body: [
        'Five deep warm tones: Dark Gold, Burnt Amber, Bronze, Rust, and Crimson, paired with Gunmetal, Obsidian, Deep Navy, and Midnight.',
      ],
      state: { group: 'warm', count: null, version: 'v1' },
    },
  ],
};
