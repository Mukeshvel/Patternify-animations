import { kmpLesson } from '../02-arrays-and-strings/kmp.js';
import { createStringSearch3DScene } from './pattern-matching.js';
import { createCompare16Scene } from './_compare16.js';

export const lab16KmpLesson = {
  ...kmpLesson,
  id: 'lab16-kmp',
  createScene: (container) =>
    createCompare16Scene(container, (c) => createStringSearch3DScene(c, { title: 'KMP Search' }), kmpLesson.createScene),
};
