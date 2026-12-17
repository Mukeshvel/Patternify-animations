import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nfib(n):\n    table[0] ← 0\n    table[1] ← 1\n    for i from 2 to n:\n        table[i] ← table[i − 1] + table[i − 2]\n    return table[n]\n";

export const tabulationLesson = {
  id: "tabulation",
  title: "Tabulation",
  createScene: (container) => createPlaceholderScene(container, "Tabulation"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The table")],
  steps: [
  {
    "label": "Start from the bottom",
    "kind": "Concept",
    "body": [
      "Memoization starts with the big question and works down, saving answers as it goes. <strong>Tabulation</strong> turns that round: answer the smallest questions first, and build up.",
      "There is no recursion. There is just a table, with one cell for each subproblem, filled in an order that makes sure everything a cell needs is already there."
    ],
    "facts": {
      "rows": [
        {
          "label": "Cells filled",
          "detail": "of 8",
          "value": 0,
          "meter": 0,
          "active": true
        },
        {
          "label": "Calls made",
          "value": 1
        },
        {
          "label": "Additions",
          "value": 0
        }
      ],
      "note": "One cell for each of fib(0) to fib(7)."
    }
  },
  {
    "label": "The base cases",
    "kind": "Setup",
    "body": [
      "Two answers need no working out: fib(0) is 0 and fib(1) is 1. Write them in.",
      "These are the same base cases the recursion had. Here they are simply where the table starts."
    ],
    "facts": {
      "rows": [
        {
          "label": "Cells filled",
          "detail": "of 8",
          "value": 2,
          "meter": 0.25,
          "active": true
        },
        {
          "label": "Calls made",
          "value": 1
        },
        {
          "label": "Additions",
          "value": 0
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Each from the two before",
    "kind": "Fill",
    "body": [
      "fib(2) is fib(1) + fib(0). Both are already in the table, so it is one addition: 1.",
      "Nothing was called and nothing was looked for. The two cells to its left were simply read."
    ],
    "facts": {
      "rows": [
        {
          "label": "Cells filled",
          "detail": "of 8",
          "value": 3,
          "meter": 0.375,
          "active": true
        },
        {
          "label": "Calls made",
          "value": 1
        },
        {
          "label": "Additions",
          "value": 1
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "Left to right",
    "kind": "Fill",
    "body": [
      "Carry on along the row. Each new cell reads its two neighbours on the left and adds them: 2, then 3, then 5.",
      "The order matters. Going left to right means a cell is never read before it has been written."
    ],
    "facts": {
      "rows": [
        {
          "label": "Cells filled",
          "detail": "of 8",
          "value": 6,
          "meter": 0.75,
          "active": true
        },
        {
          "label": "Calls made",
          "value": 1
        },
        {
          "label": "Additions",
          "value": 4
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "The answer is the last cell",
    "kind": "Result",
    "body": [
      "Two more and the table is full: fib(7) is 13.",
      "Eight cells, six additions. The recursive version, with nothing saved, makes 41 calls to get the same number."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) time: one pass along the table, constant work per cell."
    },
    "facts": {
      "rows": [
        {
          "label": "Cells filled",
          "detail": "of 8",
          "value": 8,
          "meter": 1,
          "active": true
        },
        {
          "label": "Calls made",
          "value": 1
        },
        {
          "label": "Additions",
          "value": 6
        }
      ]
    },
    "lines": [
      6
    ]
  },
  {
    "label": "Keep only what you need",
    "kind": "Refine",
    "body": [
      "Look at what each cell actually read: only the two before it. Everything further left is never used again.",
      "So the whole table can be replaced by two variables. Seeing which cells are still needed is something a table makes easy, and recursion hides."
    ],
    "note": {
      "title": "Memo or table?",
      "text": "Same idea, same speed. The table avoids deep recursion; the memo only solves the subproblems it meets."
    },
    "facts": {
      "rows": [
        {
          "label": "Cells filled",
          "detail": "of 8",
          "value": 8,
          "meter": 1,
          "active": true
        },
        {
          "label": "Calls made",
          "value": 1
        },
        {
          "label": "Additions",
          "value": 6
        }
      ],
      "note": "Memory: O(1) instead of O(n)."
    }
  }
],
};
