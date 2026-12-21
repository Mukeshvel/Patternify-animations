import { createStepCard } from '../../ui/cards.js';
import { createShapesCompareScene } from './_scenes/shapes.js';

export const lab17ShapesLesson = {
  id: 'lab17-shapes',
  title: 'Stacked & Shape Panels (3D)',
  createScene: createShapesCompareScene,
  cards: [createStepCard],
  steps: [
    {
      label: 'Stacked Boxes (v1 Dark)',
      kind: 'Stacked',
      body: [
        'All 26 v1 Dark colors displayed as vertical stacked slabs (4 high per stack), matching the Stack and Recursion frame geometry in both 3D and 2D.',
        'Switch between v1 Dark and Original, or switch shapes (Stacked, Tall Bars, Wide Slabs, Nodes, Tiles) in the bar above.',
      ],
      state: { group: 'all', count: null, version: 'v1', shape: 'stacked' },
    },
    {
      label: 'Tall Array Bars',
      kind: 'Bars',
      body: [
        'Tall rectangular blocks used across Array, Prefix Sum, and Subarray visualizations.',
      ],
      state: { group: 'all', count: null, version: 'v1', shape: 'bars' },
    },
    {
      label: 'Wide Interval Slabs',
      kind: 'Slabs',
      body: [
        'Elongated horizontal slabs used for Merge Intervals and segment ranges.',
      ],
      state: { group: 'all', count: null, version: 'v1', shape: 'slabs' },
    },
    {
      label: 'Spherical Graph & Tree Nodes',
      kind: 'Nodes',
      body: [
        'Spherical nodes used across Binary Search Trees, Heaps, and Graph traversal scenes.',
      ],
      state: { group: 'all', count: null, version: 'v1', shape: 'nodes' },
    },
    {
      label: 'Flat Pattern Tiles',
      kind: 'Tiles',
      body: [
        'Low-profile square tiles used in Pattern Matching, KMP, and 2D Matrix grids.',
      ],
      state: { group: 'all', count: null, version: 'v1', shape: 'tiles' },
    },
    {
      label: 'Stacked Boxes (Original)',
      kind: 'Original',
      body: [
        'The same stacked box panel using the Original project palette for side-by-side tone comparison.',
      ],
      state: { group: 'all', count: null, version: 'orig', shape: 'stacked' },
    },
  ],
};
