import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nbuild(a):\n    total[0] ← a[0]\n    for each i from 1 to the last:\n        total[i] ← total[i − 1] + a[i]\n\nsum(i, j):\n    if i = 0: return total[j]\n    return total[j] − total[i − 1]\n";

export const prefixSumsLesson = {
  id: "prefix-sums",
  title: "Prefix Sums",
  createScene: (container) => createPlaceholderScene(container, "Prefix Sums"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Check it")],
  steps: [
  {
    "label": "Adding up a stretch",
    "kind": "Problem",
    "body": [
      "What do cells 1 to 4 add up to? Add them one at a time: 1 + 4 + 1 + 5 = 11.",
      "That is fine once. But asked about a hundred different stretches, you would add the same numbers again and again."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) for every question: the longer the stretch, the more to add."
    },
    "facts": {
      "rows": [
        {
          "label": "Adding them up",
          "value": "1 + 4 + 1 + 5 = 11"
        },
        {
          "label": "With the totals",
          "value": "–",
          "active": false
        }
      ]
    }
  },
  {
    "label": "Keep a running total",
    "kind": "Build",
    "body": [
      "Do the adding once, up front. Walk along the row keeping a <strong>running total</strong>, and write it down behind each value.",
      "Each total is the one before it plus the value in front of it: 3, then 3 + 1 = 4, then 4 + 4 = 8, and so on."
    ],
    "note": {
      "title": "Read it as",
      "text": "“Everything from the start up to here.”"
    },
    "facts": {
      "rows": [
        {
          "label": "Adding them up",
          "value": "–"
        },
        {
          "label": "With the totals",
          "value": "–",
          "active": false
        }
      ],
      "note": "Six additions, done once."
    },
    "lines": [
      1,
      2,
      3,
      4
    ]
  },
  {
    "label": "One subtraction",
    "kind": "Query",
    "body": [
      "Now ask again: cells 1 to 4. Everything up to cell 4 is 14. Everything <em>before</em> cell 1 is 3.",
      "Take one from the other and what is left is exactly the stretch: 14 − 3 = 11."
    ],
    "note": {
      "title": "Notice",
      "text": "The values themselves were not touched. Two totals did it."
    },
    "facts": {
      "rows": [
        {
          "label": "Adding them up",
          "value": "1 + 4 + 1 + 5 = 11"
        },
        {
          "label": "With the totals",
          "value": "14 − 3 = 11",
          "active": true
        }
      ]
    },
    "lines": [
      6,
      8
    ]
  },
  {
    "label": "Any stretch",
    "kind": "Query",
    "body": [
      "Cells 3 to 5: the total up to cell 5 is 23, and before cell 3 it is 8.",
      "23 − 8 = 15, however long the stretch is."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) for every question."
    },
    "facts": {
      "rows": [
        {
          "label": "Adding them up",
          "value": "1 + 5 + 9 = 15"
        },
        {
          "label": "With the totals",
          "value": "23 − 8 = 15",
          "active": true
        }
      ]
    },
    "lines": [
      6,
      8
    ]
  },
  {
    "label": "From the start",
    "kind": "Query",
    "body": [
      "Cells 0 to 3 start at the very beginning, so there is nothing before them to take away.",
      "The answer is just the total up to cell 3: 9."
    ],
    "note": {
      "title": "Watch out",
      "icon": "alert",
      "text": "Without this case you would look for a total before the first one."
    },
    "facts": {
      "rows": [
        {
          "label": "Adding them up",
          "value": "3 + 1 + 4 + 1 = 9"
        },
        {
          "label": "With the totals",
          "value": "9",
          "active": true
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "What you trade",
    "kind": "Recap",
    "body": [
      "One pass to build the totals, then every question is a single subtraction.",
      "It costs a second row of memory. And if a value changes, every total after it is wrong and has to be rebuilt."
    ],
    "note": {
      "title": "Rule of thumb",
      "text": "Many questions about data that stays put: prefix sums. Data that keeps changing: something else."
    },
    "facts": {
      "rows": [
        {
          "label": "Adding them up",
          "value": "–"
        },
        {
          "label": "With the totals",
          "value": "–",
          "active": false
        }
      ],
      "note": "Build: O(n), once. Ask: O(1), every time."
    }
  }
],
};
