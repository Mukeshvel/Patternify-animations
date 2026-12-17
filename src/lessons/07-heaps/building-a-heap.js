import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nbuild_heap(a):\n    for i from the last parent back to the root:\n        sift a[i] down\n\nsift_down(i):\n    while a[i] is bigger than a child:\n        swap it with its smaller child\n";

export const buildingAHeapLesson = {
  id: "building-a-heap",
  title: "Building a Heap",
  createScene: (container) => createPlaceholderScene(container, "Building a Heap"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The array")],
  steps: [
  {
    "label": "Any array is a tree",
    "kind": "Problem",
    "body": [
      "Read level by level, any array is a complete binary tree. This one, 9 7 8 3 5 4, is just not a heap yet: parents are bigger than their children all over the place.",
      "It could be fixed by inserting the items one at a time, at O(n log n). There is a faster way."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 9,
              "tone": "best"
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Swaps so far",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Start at the last parent",
    "kind": "Step",
    "body": [
      "The leaves need no work: a node with no children cannot break the rule. So begin with the last node that <em>has</em> a child, 8, and sift it down.",
      "8 is bigger than its child 4. Swap them."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 9,
              "tone": "best"
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Swaps so far",
          "value": 1
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Work backwards",
    "kind": "Step",
    "body": [
      "The parent before that is 7. Its children are 3 and 5; swap with the smaller, 3.",
      "Each small subtree is made into a heap before the node above it is looked at."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 9,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Swaps so far",
          "value": 2
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "The root sinks",
    "kind": "Step",
    "body": [
      "Last, the root. 9 is bigger than both children, 3 and 4. It swaps with the smaller, 3.",
      "Both subtrees were already heaps, so this is an ordinary sift-down."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Swaps so far",
          "value": 3
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "As far as it needs to",
    "kind": "Step",
    "body": [
      "9 is still bigger than its new children, 7 and 5. Swap with 5, and it reaches the bottom.",
      "Every parent is now smaller than its children. It is a heap."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Swaps so far",
          "value": 4
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "Cheaper than it looks",
    "kind": "Result",
    "body": [
      "Four swaps for six items. The reason it is fast: half the nodes are leaves and do nothing, a quarter can sink at most one level, an eighth at most two.",
      "Only the root can travel the whole height. Added up, the work is proportional to n, not n log n."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) to build a heap from an array. Heap sort begins with exactly this."
    },
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Swaps so far",
          "value": 4
        }
      ]
    }
  }
],
};
