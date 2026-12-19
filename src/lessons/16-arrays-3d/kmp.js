import { kmpLesson } from '../02-arrays-and-strings/kmp.js';
import { createStringSearch3DScene } from './pattern-matching.js';

export const lab16KmpLesson = {
  ...kmpLesson,
  id: 'lab16-kmp',
  createScene: (container) => createStringSearch3DScene(container, { title: 'KMP Search' }),
};
