import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nsolve(problem):\n    if problem is small enough:\n        return its answer directly       // base case\n    split problem into smaller pieces    // divide\n    solve each piece the same way        // conquer\n    return their answers, put together   // combine\n";

export const divideAndConquerLesson = {
  id: "divide-and-conquer",
  title: "Divide & Conquer",
  createScene: (container) => createPlaceholderScene(container, "Divide & Conquer"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The shape of the work")],
  steps: [
  {
    "label": "Too big to do at once",
    "kind": "Concept",
    "body": [
      "Some problems are hard at full size and easy when they are tiny. Sorting eight cards takes thought. Sorting one card takes none.",
      "<strong>Divide and conquer</strong> is a recipe for getting from the first to the second: split the problem, solve the pieces, and join their answers."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pieces at the bottom",
          "value": 1
        },
        {
          "label": "Size of each",
          "value": 8
        },
        {
          "label": "Levels",
          "value": 1,
          "active": true
        }
      ]
    }
  },
  {
    "label": "Divide",
    "kind": "Step",
    "body": [
      "Cut the problem into smaller problems of the same kind. Most often that means in half: two problems of size 4.",
      "Nothing has been solved yet. But each half can now be handled by the very same method, which is where recursion comes in."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pieces at the bottom",
          "value": 2
        },
        {
          "label": "Size of each",
          "value": 4
        },
        {
          "label": "Levels",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Until it is trivial",
    "kind": "Step",
    "body": [
      "Each half is halved again, and again, until the pieces cannot get smaller. A piece of size 1 needs no work: that is the <strong>base case</strong>.",
      "Halving 8 reaches 1 in three cuts. Halving n takes log n."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pieces at the bottom",
          "value": 8
        },
        {
          "label": "Size of each",
          "value": 1
        },
        {
          "label": "Levels",
          "value": 4,
          "active": true
        }
      ]
    },
    "lines": [
      2,
      3,
      4,
      5
    ]
  },
  {
    "label": "Combine on the way back",
    "kind": "Step",
    "body": [
      "Now the answers travel upward. Two solved pieces are joined into the answer for the piece above them, and so on to the top.",
      "The numbers show the order pieces are finished in. Both halves are always done before the whole they belong to."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pieces at the bottom",
          "value": 8
        },
        {
          "label": "Size of each",
          "value": 1
        },
        {
          "label": "Levels",
          "value": 4,
          "active": true
        }
      ],
      "note": "In merge sort, this joining is the merge."
    },
    "lines": [
      5,
      6
    ]
  },
  {
    "label": "Add it up level by level",
    "kind": "Cost",
    "body": [
      "How much work is that? Look across each level. However the 8 is cut up, the sizes on one level still add up to 8.",
      "If joining takes time in proportion to the size of the piece, as merging does, every level costs n. There are log n + 1 levels, so the total is about n log n."
    ],
    "facts": {
      "rows": [
        {
          "label": "Depth 0",
          "value": "1 × 8 = 8"
        },
        {
          "label": "Depth 1",
          "value": "2 × 4 = 8"
        },
        {
          "label": "Depth 2",
          "value": "4 × 2 = 8"
        },
        {
          "label": "Depth 3",
          "value": "8 × 1 = 8"
        },
        {
          "label": "Total",
          "value": "4 levels × 8 = 32",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Or follow only one branch",
    "kind": "Variation",
    "body": [
      "Some methods split the problem and then need only <em>one</em> of the pieces. Binary search looks at the middle and throws the other half away.",
      "Then the work is one piece per level: log n in all. Counting pieces per level and work per piece is how every cost of this kind is found."
    ],
    "facts": {
      "rows": [
        {
          "label": "Merge sort",
          "value": "both halves, n to join: n log n"
        },
        {
          "label": "Binary search",
          "value": "one half, 1 to choose: log n",
          "active": true
        },
        {
          "label": "Quickselect",
          "value": "one part, n to split: about n"
        }
      ]
    }
  },
  {
    "label": "When it fits",
    "kind": "Result",
    "body": [
      "It works when the pieces are <strong>independent</strong>: solving one tells you nothing about another. Merge sort, quick sort, binary search and quickselect are all this recipe.",
      "When the same small piece keeps turning up inside different big ones, solving it afresh each time is wasteful. That is the sign to switch to dynamic programming."
    ],
    "note": {
      "title": "The four strategies",
      "text": "Divide and conquer, greedy, backtracking and dynamic programming. Most algorithms in this course are one of them."
    },
    "facts": {
      "rows": [
        {
          "label": "Merge sort",
          "value": "both halves, n to join: n log n"
        },
        {
          "label": "Binary search",
          "value": "one half, 1 to choose: log n"
        },
        {
          "label": "Quickselect",
          "value": "one part, n to split: about n"
        }
      ]
    }
  }
],
};
