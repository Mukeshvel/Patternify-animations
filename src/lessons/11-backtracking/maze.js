import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nsolve(square):\n    if square is the exit: return yes\n    put square on the trail\n    for each neighbour: right, forward, left, back:\n        if it is open and not on the trail:\n            if solve(neighbour): return yes\n    take square off the trail      // dead end\n    return no\n";

export const mazeLesson = {
  id: "maze",
  title: "Solving a Maze",
  createScene: (container) => createPlaceholderScene(container, "Solving a Maze"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The walk")],
  steps: [
  {
    "label": "A way through",
    "kind": "Problem",
    "body": [
      "The plain blocks are walls. A walker stands on square 1 at the back-left and has to reach the exit at the front-right, moving one square at a time.",
      "It cannot see the maze from above. All it can do is try a direction and find out."
    ],
    "facts": {
      "rows": [
        {
          "label": "Trail",
          "detail": "squares",
          "value": 1,
          "active": true
        },
        {
          "label": "Squares stepped on",
          "value": 1
        },
        {
          "label": "Backed out of",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Pick an order and keep to it",
    "kind": "Step",
    "body": [
      "The rule: at every square try <strong>right</strong> first, then forward, then left, then back. Take the first way that is open, and leave a numbered marker on each square.",
      "Right is open three times running. Then there is a wall ahead and nothing new on any side."
    ],
    "facts": {
      "rows": [
        {
          "label": "Trail",
          "detail": "squares",
          "value": 4,
          "active": true
        },
        {
          "label": "Squares stepped on",
          "value": 4
        },
        {
          "label": "Backed out of",
          "value": 0
        }
      ]
    },
    "lines": [
      3,
      4,
      5,
      6
    ]
  },
  {
    "label": "Back up to the last choice",
    "kind": "Backtrack",
    "body": [
      "Pick up marker 4 and step back. Square 3 has no other way out either, so pick that up too.",
      "Square 2 is different. Right has been tried, but <strong>forward</strong> has not, and it is open."
    ],
    "facts": {
      "rows": [
        {
          "label": "Trail",
          "detail": "squares",
          "value": 2,
          "active": true
        },
        {
          "label": "Squares stepped on",
          "value": 4
        },
        {
          "label": "Backed out of",
          "value": 2
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Carry on from there",
    "kind": "Step",
    "body": [
      "Forward, and forward again. Now right is open once more, and right is always tried first.",
      "The markers are numbered 3, 4, 5: the old 3 and 4 were picked up, so the trail only ever shows the way that is still alive."
    ],
    "facts": {
      "rows": [
        {
          "label": "Trail",
          "detail": "squares",
          "value": 5,
          "active": true
        },
        {
          "label": "Squares stepped on",
          "value": 7
        },
        {
          "label": "Backed out of",
          "value": 2
        }
      ]
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "Out",
    "kind": "Found",
    "body": [
      "A wall to the right, so forward. Then right, onto the exit.",
      "The trail left on the floor is the route: seven squares, start to finish. The dead end is not part of it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Trail",
          "detail": "squares",
          "value": 7,
          "active": true
        },
        {
          "label": "Squares stepped on",
          "value": 9
        },
        {
          "label": "Backed out of",
          "value": 2
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "The same search everywhere",
    "kind": "Result",
    "body": [
      "The trail is the recursion stack: each marker is one call still waiting for an answer. Picking a marker up is that call returning “no”.",
      "Sudoku is the same search with digits in place of directions: write one in, carry on, and if a square has no digit left to try, rub out the last one and try the next."
    ],
    "note": {
      "title": "Good to know",
      "text": "This finds a way out, not the shortest. For the shortest, use breadth-first search."
    },
    "facts": {
      "rows": [
        {
          "label": "Trail",
          "detail": "squares",
          "value": 7,
          "active": true
        },
        {
          "label": "Squares stepped on",
          "value": 9
        },
        {
          "label": "Backed out of",
          "value": 2
        }
      ],
      "note": "One square, row 2 column 0, was never visited."
    }
  }
],
};
