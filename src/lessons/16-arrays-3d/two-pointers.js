import { twoPointersLesson } from '../02-arrays-and-strings/two-pointers.js';
import { createTwoPointers3DScene } from '../15-lab/two-pointers-3d.js';
import { createCompare16Scene } from './_compare16.js';

const VALUES = [1, 4, 5, 7, 10, 12, 15];
const TARGET = 14;

export const lab16TwoPointersLesson = {
  ...twoPointersLesson,
  id: 'lab16-two-pointers',
  createScene: (container) =>
    createCompare16Scene(
      container,
      (c) => createTwoPointers3DScene(c, { values: VALUES, target: TARGET }),
      twoPointersLesson.createScene
    ),
};
