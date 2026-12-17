import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ncount_paths(rows, cols):\n    ways[0][any c] ← 1,  ways[any r][0] ← 1\n    for r from 1 to rows − 1:\n        for c from 1 to cols − 1:\n            ways[r][c] ← ways[r − 1][c] + ways[r][c − 1]\n    return ways[last r][last c]\n";

export const gridPathsLesson = {
  id: "grid-paths",
  title: "Grid Paths",
  createScene: (container) => createPlaceholderScene(container, "Grid Paths"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Progress")],
  steps: [
  {
    "label": "Only right, only down",
    "kind": "Problem",
    "body": [
      "A robot stands on the back-left square of a 3 × 4 grid. It can step one square right or one square forward, never back. How many different routes take it to the opposite corner?",
      "Start with what is certain: there is exactly one way to be where it already is."
    ],
    "facts": {
      "rows": [
        {
          "label": "Grid",
          "value": "3 × 4"
        },
        {
          "label": "Squares filled",
          "detail": "of 12",
          "value": 1,
          "meter": 0.08333333333333333
        },
        {
          "label": "Routes to the far corner",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "The edges are easy",
    "kind": "Base case",
    "body": [
      "Along the back row the robot can only have kept going right. Along the left column it can only have kept coming forward.",
      "One route to each of those squares."
    ],
    "facts": {
      "rows": [
        {
          "label": "Grid",
          "value": "3 × 4"
        },
        {
          "label": "Squares filled",
          "detail": "of 12",
          "value": 6,
          "meter": 0.5
        },
        {
          "label": "Routes to the far corner",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Arrive from behind or from the left",
    "kind": "Rule",
    "body": [
      "Any other square can be entered in only two ways: from the square behind it, or from the square to its left.",
      "So the routes to it are the routes to those two, added together. For this square, 1 + 1 = 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "Grid",
          "value": "3 × 4"
        },
        {
          "label": "Squares filled",
          "detail": "of 12",
          "value": 7,
          "meter": 0.5833333333333334
        },
        {
          "label": "Routes to the far corner",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      5
    ]
  },
  {
    "label": "Fill the row",
    "kind": "Step",
    "body": [
      "Carry on along the row. Each square adds the one behind it and the one to its left, both already filled in.",
      "2 + 1 = 3, then 3 + 1 = 4."
    ],
    "facts": {
      "rows": [
        {
          "label": "Grid",
          "value": "3 × 4"
        },
        {
          "label": "Squares filled",
          "detail": "of 12",
          "value": 9,
          "meter": 0.75
        },
        {
          "label": "Routes to the far corner",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      3,
      4,
      5
    ]
  },
  {
    "label": "The far corner",
    "kind": "Step",
    "body": [
      "The front row goes the same way: 3, then 6, then the corner: 4 from behind plus 6 from the left.",
      "Ten routes."
    ],
    "facts": {
      "rows": [
        {
          "label": "Grid",
          "value": "3 × 4"
        },
        {
          "label": "Squares filled",
          "detail": "of 12",
          "value": 12,
          "meter": 1
        },
        {
          "label": "Routes to the far corner",
          "value": 10,
          "active": true
        }
      ]
    },
    "lines": [
      5,
      6
    ]
  },
  {
    "label": "One table, many questions",
    "kind": "Result",
    "body": [
      "Each square was filled once, from two neighbours. The same table handles the usual twists.",
      "A blocked square simply gets 0. If squares have costs and you want the cheapest route, take the <em>smaller</em> of the two neighbours instead of adding them."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(rows × columns) time. Only the previous row is ever read, so one row of memory is enough."
    },
    "facts": {
      "rows": [
        {
          "label": "Grid",
          "value": "3 × 4"
        },
        {
          "label": "Squares filled",
          "detail": "of 12",
          "value": 12,
          "meter": 1
        },
        {
          "label": "Routes to the far corner",
          "value": 10,
          "active": true
        }
      ]
    }
  }
],
};
