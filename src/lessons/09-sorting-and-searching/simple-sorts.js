import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nselection_sort(a):\n    for i from the first cell to the last:\n        find the smallest item from i onwards\n        swap it into cell i\n\ninsertion_sort(a):\n    for each item, from the second onwards:\n        lift it out\n        shift every bigger item before it one cell right\n        put it down in the gap\n";

export const simpleSortsLesson = {
  id: "simple-sorts",
  title: "Simple Sorts",
  createScene: (container) => createPlaceholderScene(container, "Simple Sorts"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Progress")],
  steps: [
  {
    "label": "Put them in order",
    "kind": "Problem",
    "body": [
      "Six numbers, in no order. Sorting is one of the oldest problems in computing, and a sorted array is what makes binary search possible.",
      "The simple sorts all work the same way: grow a sorted part at one end, one item at a time. They are easy to write and easy to trust."
    ],
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "–",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 0,
          "meter": 0
        }
      ]
    }
  },
  {
    "label": "Selection: find the smallest",
    "kind": "Selection sort",
    "body": [
      "Look at every item and remember the smallest seen so far: 5, then 2, then 1. Swap it into the first cell.",
      "Cell 0 now holds the right value for good. It is never looked at again."
    ],
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "selection",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 1,
          "meter": 0.16666666666666666
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Then the next smallest",
    "kind": "Selection sort",
    "body": [
      "Do the same with what is left. The smallest of the rest is 2, already in place. After it comes 3, which swaps with 8.",
      "Each pass scans everything that is not yet sorted, and fixes exactly one more cell."
    ],
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "selection",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 3,
          "meter": 0.5
        }
      ]
    },
    "lines": [
      2,
      3,
      4
    ]
  },
  {
    "label": "Until nothing is left",
    "kind": "Selection sort",
    "body": [
      "Two more swaps and the row is sorted.",
      "Six items took six passes, and each pass looked at everything unsorted: 5 + 4 + 3 + 2 + 1 comparisons. Double the items and that is four times the work."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n²) comparisons, always. At most n swaps, which is the one thing it is good at."
    },
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "selection",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 6,
          "meter": 1
        }
      ],
      "note": "15 comparisons for 6 items."
    }
  },
  {
    "label": "Insertion: a sorted part",
    "kind": "Insertion sort",
    "body": [
      "Start again with the same six, and a different idea. Treat the first item as a sorted list of one.",
      "Then take the items one at a time and slot each into its place in that list. It is how most people sort a hand of cards."
    ],
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "insertion",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 1,
          "meter": 0.16666666666666666
        }
      ]
    }
  },
  {
    "label": "Lift, shift, drop",
    "kind": "Insertion sort",
    "body": [
      "Take 2. It is smaller than 5, so lift it out, slide 5 one cell to the right, and put 2 down in the gap.",
      "The sorted part is now two long."
    ],
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "insertion",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 2,
          "meter": 0.3333333333333333
        }
      ]
    },
    "lines": [
      8,
      9,
      10
    ]
  },
  {
    "label": "Only as far as needed",
    "kind": "Insertion sort",
    "body": [
      "8 is already bigger than everything before it: one comparison, no moves. 3 has to go back past 8 and 5, and stops when it meets 2.",
      "An item only travels as far as it is out of place."
    ],
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "insertion",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 4,
          "meter": 0.6666666666666666
        }
      ]
    },
    "lines": [
      9
    ]
  },
  {
    "label": "Simple, and sometimes right",
    "kind": "Compare",
    "body": [
      "1 travels all the way to the front; 6 moves back one place. Sorted.",
      "In the worst case insertion sort is O(n²) too. But on data that is already nearly sorted it does almost nothing, close to O(n), which is why real sorting libraries use it for small or nearly sorted pieces."
    ],
    "note": {
      "title": "Also",
      "text": "Bubble sort, which swaps neighbours that are out of order, is the third simple sort. It is O(n²) and rarely the best choice."
    },
    "facts": {
      "rows": [
        {
          "label": "Method",
          "value": "insertion",
          "active": true
        },
        {
          "label": "In order so far",
          "detail": "of 6",
          "value": 6,
          "meter": 1
        }
      ]
    }
  }
],
};
