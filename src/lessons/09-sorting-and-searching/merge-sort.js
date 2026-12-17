import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nmerge_sort(a):\n    if a has fewer than two items: return a\n    left ← merge_sort(the first half)\n    right ← merge_sort(the second half)\n    return merge(left, right)\n\nmerge(left, right):\n    while both have items:\n        move the smaller of their front items to the output\n    move whatever is left over to the output\n";

export const mergeSortLesson = {
  id: "merge-sort",
  title: "Merge Sort",
  createScene: (container) => createPlaceholderScene(container, "Merge Sort"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The work")],
  steps: [
  {
    "label": "Divide and conquer",
    "kind": "Idea",
    "body": [
      "The simple sorts take about n² steps. <strong>Merge sort</strong> does much better, with an idea borrowed from recursion: a big sorting problem is two smaller sorting problems.",
      "Sort the left half. Sort the right half. Then combine two sorted halves into one, which turns out to be easy."
    ],
    "facts": {
      "rows": [
        {
          "label": "Moved to the output",
          "detail": "of 8",
          "value": 0,
          "meter": 0,
          "active": true
        },
        {
          "label": "Levels of halving",
          "detail": "8 → 4 → 2 → 1",
          "value": 3
        },
        {
          "label": "Moves per level",
          "value": 8
        }
      ]
    }
  },
  {
    "label": "Split in half",
    "kind": "Divide",
    "body": [
      "Cut the row down the middle. Nothing is compared and nothing moves: the split is just two index ranges.",
      "Each half is a smaller copy of the original problem."
    ],
    "facts": {
      "rows": [
        {
          "label": "Moved to the output",
          "detail": "of 8",
          "value": 0,
          "meter": 0,
          "active": true
        },
        {
          "label": "Levels of halving",
          "detail": "8 → 4 → 2 → 1",
          "value": 3
        },
        {
          "label": "Moves per level",
          "value": 8
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Sort each half the same way",
    "kind": "Recurse",
    "body": [
      "Each half is sorted by merge sort itself: split again, and again, until the pieces are one item long. A single item is already sorted. That is the base case.",
      "Trust the recursion for now. What comes back is two sorted halves: 2 3 5 8 and 1 4 6 7."
    ],
    "facts": {
      "rows": [
        {
          "label": "Moved to the output",
          "detail": "of 8",
          "value": 0,
          "meter": 0,
          "active": true
        },
        {
          "label": "Levels of halving",
          "detail": "8 → 4 → 2 → 1",
          "value": 3
        },
        {
          "label": "Moves per level",
          "value": 8
        }
      ],
      "note": "Each half is in order. The whole row is not."
    },
    "lines": [
      2,
      3,
      4
    ]
  },
  {
    "label": "Merge: compare the fronts",
    "kind": "Merge",
    "body": [
      "Now the real work. The smallest item overall must be at the front of one half or the other, so compare just those two: 1 beats 2. Move it to the output.",
      "Again: 2 against 4. Each move takes one comparison."
    ],
    "facts": {
      "rows": [
        {
          "label": "Moved to the output",
          "detail": "of 8",
          "value": 2,
          "meter": 0.25,
          "active": true
        },
        {
          "label": "Levels of halving",
          "detail": "8 → 4 → 2 → 1",
          "value": 3
        },
        {
          "label": "Moves per level",
          "value": 8
        }
      ]
    },
    "lines": [
      8,
      9
    ]
  },
  {
    "label": "Keep taking the smaller",
    "kind": "Merge",
    "body": [
      "3, then 4, then 5, 6 and 7. Every time, only the two front items are looked at, because each half is already in order.",
      "The second half has run out."
    ],
    "facts": {
      "rows": [
        {
          "label": "Moved to the output",
          "detail": "of 8",
          "value": 7,
          "meter": 0.875,
          "active": true
        },
        {
          "label": "Levels of halving",
          "detail": "8 → 4 → 2 → 1",
          "value": 3
        },
        {
          "label": "Moves per level",
          "value": 8
        }
      ]
    },
    "lines": [
      8,
      9
    ]
  },
  {
    "label": "n log n",
    "kind": "Result",
    "body": [
      "With one half empty, whatever is left in the other goes straight across. Eight items merged with eight moves.",
      "Every level of splitting needs one such pass over all n items, and halving 8 down to 1 takes 3 levels: log₂ n of them. So the whole sort is n × log n, on any input."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n log n) always. The price is the second row: O(n) extra space."
    },
    "facts": {
      "rows": [
        {
          "label": "Moved to the output",
          "detail": "of 8",
          "value": 8,
          "meter": 1,
          "active": true
        },
        {
          "label": "Levels of halving",
          "detail": "8 → 4 → 2 → 1",
          "value": 3
        },
        {
          "label": "Moves per level",
          "value": 8
        }
      ],
      "note": "For a million items: 20 levels, not a million passes."
    },
    "lines": [
      10
    ]
  }
],
};
