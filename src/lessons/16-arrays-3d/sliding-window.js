import { slidingWindowLesson } from '../02-arrays-and-strings/sliding-window.js';
import { createSlidingWindow3DScene } from '../15-lab/sliding-window-3d/viewport.js';
import { createCompare16Scene } from './_compare16.js';

export const lab16SlidingWindowLesson = {
  ...slidingWindowLesson,
  id: 'lab16-sliding-window',
  createScene: (container) =>
    createCompare16Scene(container, createSlidingWindow3DScene, slidingWindowLesson.createScene),
};
