import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createFactsCard } from '../../ui/cards.js';

export const matricesLesson = {
  id: "matrices",
  title: "2D Arrays",
  createScene: (container) => createPlaceholderScene(container, "2D Arrays"),
  cards: [createStepCard, createFactsCard("Finding a cell")],
  steps: [
  {
    "label": "Rows and columns",
    "kind": "Concept",
    "body": [
      "An array has one index. A <strong>matrix</strong>, or 2D array, has two: a row and a column. Images, game boards, spreadsheets and maps are all stored this way.",
      "This one has 3 rows and 4 columns: twelve cells."
    ],
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "–"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Two numbers find a cell",
    "kind": "Access",
    "body": [
      "Give a row and a column and you have the cell: row 1, column 2. As with a plain array, nothing is searched. It is still O(1)."
    ],
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "1, 2"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": 6,
          "active": true
        }
      ]
    }
  },
  {
    "label": "Really one long row",
    "kind": "Storage",
    "body": [
      "Memory has no second dimension. The rows are simply laid end to end: row 0, then row 1, then row 2.",
      "So a cell’s real position is <strong>row × width + column</strong>. Row 1, column 2 is at 1 × 4 + 2 = 6, which is the number written on it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "1, 2"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": 6,
          "active": true
        }
      ],
      "note": "The number in each cell is its place in memory."
    }
  },
  {
    "label": "Which way you walk matters",
    "kind": "Traverse",
    "body": [
      "Walking along a row visits cells that sit side by side in memory. Walking down a column jumps four places each time.",
      "Both visit every cell, but on a large matrix the row-by-row walk can be several times faster, because computers read memory in neighbouring chunks."
    ],
    "note": {
      "title": "Rule of thumb",
      "text": "Loop over rows on the outside, columns on the inside."
    },
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "column 2"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": "2, 6, 10",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Neighbours",
    "kind": "Pattern",
    "body": [
      "A cell’s neighbours are one step away in each direction: up, down, left, right. Add or subtract 1 from the row or the column.",
      "That turns a grid into a graph without storing a single edge, which is how mazes, flood fills and many dynamic-programming tables are handled."
    ],
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "1, 1"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": 5,
          "active": true
        }
      ],
      "note": "Check the edges: corner cells have only two."
    }
  }
],
};
