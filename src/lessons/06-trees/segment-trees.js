import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nbuild(node, range):\n    if range is one cell: node ← that value\n    else: node ← build(left half) + build(right half)\n\nquery(node, range):\n    if the node's range is inside range: return node\n    if it is outside: return 0\n    return query(left child) + query(right child)\n\nupdate(cell, value):\n    change that leaf\n    recompute every node on the way up to the root\n";

export const segmentTreesLesson = {
  id: "segment-trees",
  title: "Segment Trees",
  createScene: (container) => createPlaceholderScene(container, "Segment Trees"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Work done")],
  steps: [
  {
    "label": "Range sums that keep changing",
    "kind": "Problem",
    "body": [
      "Prefix sums answer “what do cells i to j add up to?” instantly. But change one value and every total after it is wrong: an update costs O(n).",
      "When the data keeps changing, something else is needed. Start with the array itself: 2, 5, 1, 4."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 5
            },
            {
              "text": 1
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Nodes touched",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Sums of pairs, then pairs of pairs",
    "kind": "Build",
    "body": [
      "Above each pair of cells put their sum: 7 and 5. Above those, their sum: 12.",
      "Every node holds the total of the stretch of the array beneath it. This is a <strong>segment tree</strong>."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 5
            },
            {
              "text": 1
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Nodes touched",
          "value": 7,
          "active": true
        }
      ],
      "note": "Built once, in O(n)."
    },
    "lines": [
      1,
      2,
      3
    ]
  },
  {
    "label": "A query takes whole nodes",
    "kind": "Query",
    "body": [
      "What do cells 0 to 2 add up to? Cells 0 and 1 are covered exactly by the node 7, so take it whole. Cell 2 is the leaf 1.",
      "7 + 1 = 8, from two nodes instead of three cells. On a big array a query never needs more than about two nodes per level."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 5
            },
            {
              "text": 1
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Nodes touched",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      5,
      6,
      7,
      8
    ]
  },
  {
    "label": "An update starts at a leaf",
    "kind": "Update",
    "body": [
      "Change cell 1 from 5 to 6. Only one leaf holds that value."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 6
            },
            {
              "text": 1
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Nodes touched",
          "value": 1,
          "active": true
        }
      ]
    },
    "lines": [
      10,
      11
    ]
  },
  {
    "label": "Then fixes the path above it",
    "kind": "Update",
    "body": [
      "The nodes that include cell 1 are the ones on the way up to the root: 7 becomes 8, and 12 becomes 13.",
      "Nothing else in the tree covers that cell, so nothing else changes."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 6
            },
            {
              "text": 1
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Nodes touched",
          "value": 3,
          "active": true
        }
      ]
    },
    "lines": [
      12
    ]
  },
  {
    "label": "Quick both ways",
    "kind": "Result",
    "body": [
      "A query and an update each touch a handful of nodes per level, and there are about log n levels.",
      "Swap the + for “smaller of” or “bigger of” and the same tree answers range minimum or range maximum."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(log n) to query and to update. Prefix sums are O(1) and O(n)."
    },
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 6
            },
            {
              "text": 1
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Nodes touched",
          "value": "–",
          "active": true
        }
      ]
    }
  }
],
};
