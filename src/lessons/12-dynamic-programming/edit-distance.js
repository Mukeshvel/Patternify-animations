import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nedit_distance(a, b):\n    edits[i][0] ← i,  edits[0][j] ← j\n    for each i, and each j:\n        if a[i] = b[j]:\n            edits[i][j] ← edits[i − 1][j − 1]\n        else:\n            edits[i][j] ← 1 + the smallest of\n                edits[i − 1][j]         // delete\n                edits[i][j − 1]         // insert\n                edits[i − 1][j − 1]     // replace\n    return edits[last i][last j]\n";

export const editDistanceLesson = {
  id: "edit-distance",
  title: "Edit Distance",
  createScene: (container) => createPlaceholderScene(container, "Edit Distance"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Two words")],
  steps: [
  {
    "label": "How far apart are two words?",
    "kind": "Problem",
    "body": [
      "Turn SEA into EAT using three kinds of change: delete a letter, insert a letter, or replace one with another. The fewest changes needed is the <strong>edit distance</strong>.",
      "The table has a cell for every pair of beginnings. The edges are easy: turning nothing into EAT takes three inserts, and turning SEA into nothing takes three deletes."
    ],
    "note": {
      "title": "Where you meet it",
      "text": "Spell checkers, “did you mean…”, comparing files, matching DNA."
    },
    "facts": {
      "rows": [
        {
          "label": "From",
          "value": "SEA"
        },
        {
          "label": "To",
          "value": "EAT"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 1,
          "meter": 0.25
        },
        {
          "label": "Edits needed",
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
    "label": "When the letters differ",
    "kind": "Rule one",
    "body": [
      "S into E. The letters differ, so one change is needed, on top of the cheapest of three smaller problems: the cell above (delete), the cell to the left (insert), or the cell diagonally back (replace).",
      "The cheapest of those is 0, so the answer is 1: replace S with E."
    ],
    "facts": {
      "rows": [
        {
          "label": "From",
          "value": "SEA"
        },
        {
          "label": "To",
          "value": "EAT"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 2,
          "meter": 0.5
        },
        {
          "label": "Edits needed",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      6,
      7,
      8,
      9,
      10
    ]
  },
  {
    "label": "When they match",
    "kind": "Rule two",
    "body": [
      "SE into E. The last letters are the same, so that letter costs nothing. The answer is whatever it took before it: the cell diagonally back, 1.",
      "That 1 was “delete the S”, and it still is."
    ],
    "facts": {
      "rows": [
        {
          "label": "From",
          "value": "SEA"
        },
        {
          "label": "To",
          "value": "EAT"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 3,
          "meter": 0.75
        },
        {
          "label": "Edits needed",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "The whole table",
    "kind": "Fill",
    "body": [
      "The last cell covers both whole words. A and T differ, so it is 1 plus the smallest of its three neighbours, which is the 1 to its left.",
      "SEA becomes EAT in two changes."
    ],
    "facts": {
      "rows": [
        {
          "label": "From",
          "value": "SEA"
        },
        {
          "label": "To",
          "value": "EAT"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 4,
          "meter": 1
        },
        {
          "label": "Edits needed",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      11
    ]
  },
  {
    "label": "Which two changes",
    "kind": "Trace back",
    "body": [
      "Walk back from the corner, each time to the cell the answer came from. A step left is an insert, a step up a delete, a diagonal step a match or a replace.",
      "Left: insert T. Then two matches, A and E. Then up: delete S. Two changes, and the table has said which."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n × m) for words of length n and m."
    },
    "facts": {
      "rows": [
        {
          "label": "From",
          "value": "SEA"
        },
        {
          "label": "To",
          "value": "EAT"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 4,
          "meter": 1
        },
        {
          "label": "Edits needed",
          "value": 2,
          "active": true
        }
      ],
      "note": "SEA → EA → EAT"
    }
  }
],
};
