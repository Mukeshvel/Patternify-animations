import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nplace(row):\n    if row is past the last: a solution\n    for each column in this row:\n        if no queen attacks that square:\n            put a queen there\n            place(row + 1)\n            take it off again        // backtrack\n";

export const nQueensLesson = {
  id: "n-queens",
  title: "N-Queens",
  createScene: (container) => createPlaceholderScene(container, "N-Queens"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "Four queens, no attacks",
    "kind": "Problem",
    "body": [
      "Put four queens on a 4 × 4 board so that no two share a row, a column or a diagonal.",
      "There are 1,820 ways to put four queens on sixteen squares. Backtracking finds a good one by trying almost none of them: one queen per row, and give up on a board the moment it cannot be finished."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queens placed",
          "detail": "of 4",
          "value": 0,
          "meter": 0,
          "active": true
        },
        {
          "label": "Times backed up",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Place one, cross out what it attacks",
    "kind": "Place",
    "body": [
      "Put the first queen in the first square of row 1. Cross out every square below that it attacks: its column and its diagonal.",
      "Those squares are ruled out for good, as long as this queen stays."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queens placed",
          "detail": "of 4",
          "value": 1,
          "meter": 0.25,
          "active": true
        },
        {
          "label": "Times backed up",
          "value": 0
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
    "label": "The next row",
    "kind": "Place",
    "body": [
      "Row 2 has two safe squares left. Take the first, c, and cross out what the new queen attacks."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queens placed",
          "detail": "of 4",
          "value": 2,
          "meter": 0.5,
          "active": true
        },
        {
          "label": "Times backed up",
          "value": 0
        }
      ]
    },
    "lines": [
      6
    ]
  },
  {
    "label": "A dead end",
    "kind": "Dead end",
    "body": [
      "Row 3 has no safe square at all. This board can never be finished, whatever is done in row 4.",
      "So nothing more is tried on it. Everything that would have followed is skipped at a stroke: that is the power of backtracking."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queens placed",
          "detail": "of 4",
          "value": 2,
          "meter": 0.5,
          "active": true
        },
        {
          "label": "Times backed up",
          "value": 0
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Step back and try the next",
    "kind": "Backtrack",
    "body": [
      "Take the last queen off and try the next square in its row, d. Now row 3 has a safe square, b. But then row 4 has none.",
      "Both squares in row 2 have failed. The fault lies further back: with the very first queen."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queens placed",
          "detail": "of 4",
          "value": 3,
          "meter": 0.75,
          "active": true
        },
        {
          "label": "Times backed up",
          "value": 1
        }
      ]
    },
    "lines": [
      7
    ]
  },
  {
    "label": "A solution",
    "kind": "Result",
    "body": [
      "Move the first queen to b and go again: d in row 2, a in row 3, c in row 4. Four queens, none attacking another.",
      "It took a handful of placements, because every dead end was dropped as soon as it showed itself."
    ],
    "note": {
      "title": "The pattern",
      "text": "Choose, check, go deeper; when stuck, undo the last choice and try the next. Sudoku, mazes and timetables are solved the same way."
    },
    "facts": {
      "rows": [
        {
          "label": "Queens placed",
          "detail": "of 4",
          "value": 4,
          "meter": 1,
          "active": true
        },
        {
          "label": "Times backed up",
          "value": 3
        }
      ],
      "note": "b, d, a, c."
    },
    "lines": [
      2
    ]
  }
],
};
