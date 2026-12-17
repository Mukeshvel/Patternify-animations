import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ninsert(x):\n    put x in the next free place\n    while x is smaller than its parent:\n        swap them                // sift up\n\ntake_smallest():\n    keep the root to hand back\n    move the last item to the root\n    while it is bigger than a child:\n        swap it with its smaller child   // sift down\n    return what was kept\n";

export const binaryHeapsLesson = {
  id: "binary-heaps",
  title: "Binary Heaps",
  createScene: (container) => createPlaceholderScene(container, "Binary Heaps"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The heap")],
  steps: [
  {
    "label": "Smallest on top",
    "kind": "Concept",
    "body": [
      "A <strong>heap</strong> is a binary tree with one rule: every node is smaller than its children. So the smallest value of all is always at the root.",
      "That is the only promise. 9 is on the left and 8 on the right; a heap is not sorted, and it is not a search tree. It is just enough order to find the minimum instantly."
    ],
    "note": {
      "title": "Two kinds",
      "text": "This is a min-heap. Turn the rule round, parents bigger than children, and it is a max-heap."
    },
    "facts": {
      "rows": [
        {
          "label": "As an array",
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
              "text": 8,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            }
          ]
        },
        {
          "label": "Smallest",
          "value": 3,
          "active": true
        },
        {
          "label": "Items",
          "value": 6
        }
      ]
    }
  },
  {
    "label": "Really an array",
    "kind": "Storage",
    "body": [
      "A heap is always filled level by level, left to right, with no gaps. Number the nodes in that order and the tree fits in a plain array: no pointers at all.",
      "The node at index i has its children at 2i + 1 and 2i + 2, and its parent at (i − 1) ÷ 2, rounded down. Index 1 holds 5; its children are at 3 and 4: 9 and 7."
    ],
    "facts": {
      "rows": [
        {
          "label": "As an array",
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
              "text": 8,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            }
          ]
        },
        {
          "label": "Smallest",
          "value": 3,
          "active": true
        },
        {
          "label": "Items",
          "value": 6
        }
      ],
      "note": "Read the tree level by level."
    }
  },
  {
    "label": "Insert at the end",
    "kind": "Insert",
    "body": [
      "To add 4, put it in the next free place: the end of the array, the next gap in the bottom row.",
      "The shape is right, but the rule is broken. 4 is smaller than its parent, 8."
    ],
    "facts": {
      "rows": [
        {
          "label": "As an array",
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
              "text": 8,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            }
          ]
        },
        {
          "label": "Smallest",
          "value": 3,
          "active": true
        },
        {
          "label": "Items",
          "value": 7
        }
      ]
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Sift up",
    "kind": "Insert",
    "body": [
      "Swap 4 with its parent. Now compare again, one level up: 4 is bigger than 3, so it stops there.",
      "A new item only ever climbs its own path towards the root. The rest of the heap is never touched."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "At most one swap per level: O(log n)."
    },
    "facts": {
      "rows": [
        {
          "label": "As an array",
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
              "text": 9,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Smallest",
          "value": 3,
          "active": true
        },
        {
          "label": "Items",
          "value": 7
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Take the smallest",
    "kind": "Remove",
    "body": [
      "The smallest is the root, so taking it is easy. But that leaves a hole at the top.",
      "Fill it with the last item, 8. That keeps the shape complete, and breaks the rule again: 8 is bigger than both its children."
    ],
    "facts": {
      "rows": [
        {
          "label": "As an array",
          "chips": [
            {
              "text": 8,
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
              "text": 9,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            }
          ]
        },
        {
          "label": "Smallest",
          "value": 8,
          "active": true
        },
        {
          "label": "Items",
          "value": 6
        }
      ],
      "note": "Handed back: 3."
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Sift down",
    "kind": "Remove",
    "body": [
      "Swap 8 with its <em>smaller</em> child, 4, so that the new parent is smaller than both. Then look again: 8 is smaller than 12, so it stops.",
      "The next smallest value is now on top, ready to be taken."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(log n) to insert or remove, O(1) to look at the smallest."
    },
    "facts": {
      "rows": [
        {
          "label": "As an array",
          "chips": [
            {
              "text": 4,
              "tone": "best"
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            }
          ]
        },
        {
          "label": "Smallest",
          "value": 4,
          "active": true
        },
        {
          "label": "Items",
          "value": 6
        }
      ]
    },
    "lines": [
      9,
      10
    ]
  }
],
};
