import { binarySearchTreesLesson } from '../06-trees/binary-search-trees.js';
import { createBST3DScene } from '../15-lab/binary-search-trees-3d.js';
import { createCompare16Scene } from './_compare16.js';

const LABELS = {
  n50: '50',
  n30: '30',
  n70: '70',
  n20: '20',
  n40: '40',
  n60: '60',
  n80: '80',
  n45: '45',
  k10: '10',
  k20: '20',
  k30: '30',
  k40: '40',
};

export const lab16BinarySearchTreesLesson = {
  ...binarySearchTreesLesson,
  id: 'lab16-binary-search-trees',
  createScene: (container) =>
    createCompare16Scene(
      container,
      (c) => createBST3DScene(c, { labels: LABELS }),
      binarySearchTreesLesson.createScene,
      'binary-search-trees'
    ),
};
