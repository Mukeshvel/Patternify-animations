import { slidingWindowLesson } from '../02-arrays-and-strings/sliding-window.js';
import { createSlidingWindow3DScene } from '../15-lab/sliding-window-3d/viewport.js';

export const lab16SlidingWindowLesson = {
  ...slidingWindowLesson,
  id: 'lab16-sliding-window',
  createScene: createSlidingWindow3DScene,
};
