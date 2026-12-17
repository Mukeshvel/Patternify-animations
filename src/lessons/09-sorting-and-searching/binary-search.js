import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard } from '../../ui/cards.js';

export const binarySearchLesson = {
  id: "binary-search",
  title: "Binary Search",
  createScene: (container) => createPlaceholderScene(container, "Binary Search"),
  cards: [createStepCard],
  steps: [
  {
    "label": "A sorted shelf",
    "kind": "Concept",
    "body": [
      "Nine numbers, in order from smallest to largest. We want to know where <strong>34</strong> is.",
      "Checking every block from the left would get there in the end. Because the shelf is sorted, we can do far better."
    ],
    "note": {
      "title": "Needs",
      "icon": "alert",
      "text": "Binary search only works when the data is sorted."
    }
  },
  {
    "label": "Look in the middle",
    "kind": "Compare",
    "body": [
      "Mark the whole shelf as the search window, from <strong>low</strong> to <strong>high</strong>, and hold 34 up against the block in the middle.",
      "It is 28. That is less than 34."
    ],
    "note": {
      "title": "So",
      "text": "On a sorted shelf, everything to the left of 28 is smaller still. 34 cannot be there."
    }
  },
  {
    "label": "Throw away half",
    "kind": "Narrow",
    "body": [
      "28 and everything to its left is ruled out in one go. Move <strong>low</strong> to just past the middle.",
      "The window is now four blocks wide."
    ],
    "note": {
      "title": "Notice",
      "text": "One look removed five candidates. Checking one by one, it would have removed one."
    }
  },
  {
    "label": "Middle again",
    "kind": "Compare",
    "body": [
      "Do exactly the same thing on what is left. The middle of the window is now 42.",
      "That is more than 34, so 42 and everything to its right is too big."
    ],
    "note": {
      "title": "Notice",
      "text": "That hop was half as long as the first. The next will be half as long again."
    }
  },
  {
    "label": "And the other side",
    "kind": "Narrow",
    "body": [
      "Move <strong>high</strong> to just before the middle. Low and high now point at the same block.",
      "One candidate is left."
    ]
  },
  {
    "label": "Found",
    "kind": "Result",
    "body": [
      "Hold it up one last time: <strong>34 = 34</strong>. Found at index 5, after three looks.",
      "Had it been some other number, the window would have closed with nothing in it, and we would know 34 is not on the shelf."
    ],
    "note": {
      "title": "Compare",
      "text": "Going one by one from the left would have taken six looks."
    }
  },
  {
    "label": "Why it is fast",
    "kind": "Cost",
    "body": [
      "Every look halves the window. So the number of looks depends on how many times you can halve n before one block is left: <strong>O(log n)</strong>.",
      "Double the length of the shelf and the search needs just one more look."
    ],
    "note": {
      "title": "Scale",
      "icon": "bolt",
      "text": "A million sorted items never take more than 20 looks."
    }
  }
],
};
