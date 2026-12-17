import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nlongest_rising(a):\n    for i from the first cell to the last:\n        longest[i] ← 1\n        for each j before i:\n            if a[j] < a[i]:\n                longest[i] ← the larger of\n                    longest[i] and longest[j] + 1\n    return the largest value in longest\n";

export const longestIncreasingSubsequenceLesson = {
  id: "longest-increasing-subsequence",
  title: "Longest Increasing Subsequence",
  createScene: (container) => createPlaceholderScene(container, "Longest Increasing Subsequence"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Progress")],
  steps: [
  {
    "label": "Rising, with gaps allowed",
    "kind": "Problem",
    "body": [
      "Pick numbers from this row, left to right, so that each is bigger than the one before. You may skip as many as you like. How long can the run be?",
      "3, 4, 5 is one such run. Trying every possible selection means 2ⁿ of them."
    ],
    "facts": {
      "rows": [
        {
          "label": "The numbers",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 1
            },
            {
              "text": 4
            },
            {
              "text": 2
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Cells filled",
          "detail": "of 5",
          "value": 0,
          "meter": 0
        },
        {
          "label": "Longest so far",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "The best run ending here",
    "kind": "Idea",
    "body": [
      "Ask a smaller question of each cell: what is the longest rising run that <strong>ends at this number</strong>?",
      "For 3 it is just itself: 1. For 1 there is nothing smaller before it to follow, so also 1."
    ],
    "facts": {
      "rows": [
        {
          "label": "The numbers",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 1
            },
            {
              "text": 4
            },
            {
              "text": 2
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Cells filled",
          "detail": "of 5",
          "value": 2,
          "meter": 0.4
        },
        {
          "label": "Longest so far",
          "value": 1,
          "active": true
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Follow something smaller",
    "kind": "Step",
    "body": [
      "4 can come after any smaller number to its left. Both 3 and 1 are smaller, and each ends a run of length 1.",
      "Follow either one and the run is 1 + 1 = 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "The numbers",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 1
            },
            {
              "text": 4
            },
            {
              "text": 2
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Cells filled",
          "detail": "of 5",
          "value": 3,
          "meter": 0.6
        },
        {
          "label": "Longest so far",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Only the smaller ones count",
    "kind": "Step",
    "body": [
      "2 cannot follow 3 or 4: they are bigger. It can follow 1, which gives 1 + 1 = 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "The numbers",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 1
            },
            {
              "text": 4
            },
            {
              "text": 2
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Cells filled",
          "detail": "of 5",
          "value": 4,
          "meter": 0.8
        },
        {
          "label": "Longest so far",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      5
    ]
  },
  {
    "label": "Take the best of them",
    "kind": "Step",
    "body": [
      "5 is bigger than everything before it, so it can follow any of them. The best runs to follow are the two of length 2.",
      "2 + 1 = 3."
    ],
    "facts": {
      "rows": [
        {
          "label": "The numbers",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 1
            },
            {
              "text": 4
            },
            {
              "text": 2
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Cells filled",
          "detail": "of 5",
          "value": 5,
          "meter": 1
        },
        {
          "label": "Longest so far",
          "value": 3,
          "active": true
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "The biggest number in the row",
    "kind": "Result",
    "body": [
      "The answer is the largest value in the back row: 3. It need not be in the last cell.",
      "One such run is 3, 4, 5. Each cell looked back at every cell before it: two loops, one inside the other."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n²) like this. A cleverer version with binary search gets it down to O(n log n)."
    },
    "facts": {
      "rows": [
        {
          "label": "The numbers",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 1
            },
            {
              "text": 4
            },
            {
              "text": 2
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Cells filled",
          "detail": "of 5",
          "value": 5,
          "meter": 1
        },
        {
          "label": "Longest so far",
          "value": 3,
          "active": true
        }
      ],
      "note": "One longest run: 3, 4, 5."
    },
    "lines": [
      8
    ]
  }
],
};
