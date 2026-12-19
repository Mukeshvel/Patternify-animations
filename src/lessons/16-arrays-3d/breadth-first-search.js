import { breadthFirstSearchLesson } from '../08-graphs/breadth-first-search.js';
import { createBFS3DScene } from '../15-lab/breadth-first-search-3d.js';
import { createCompare16Scene } from './_compare16.js';

const NODES = {
  a: { label: 'A', at: [0, 8] },
  b: { label: 'B', at: [9, 2] },
  c: { label: 'C', at: [9, 14] },
  d: { label: 'D', at: [18, -2] },
  e: { label: 'E', at: [18, 6] },
  f: { label: 'F', at: [18, 14] },
};

const EDGES = [
  ['a', 'b'],
  ['a', 'c'],
  ['b', 'd'],
  ['b', 'e'],
  ['c', 'f'],
  ['e', 'f'],
];

export const lab16BreadthFirstSearchLesson = {
  ...breadthFirstSearchLesson,
  id: 'lab16-breadth-first-search',
  createScene: (container) =>
    createCompare16Scene(
      container,
      (c) => createBFS3DScene(c, { nodes: NODES, edges: EDGES }),
      breadthFirstSearchLesson.createScene,
      'breadth-first-search'
    ),
};
