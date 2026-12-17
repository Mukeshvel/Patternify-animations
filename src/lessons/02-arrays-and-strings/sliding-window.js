import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nbest_run(a, k):\n    sum ← total of the first k items\n    best ← sum\n    for each step to the right:\n        sum ← sum − the item leaving\n        sum ← sum + the item entering\n        if sum > best: best ← sum\n    return best\n";

export const slidingWindowLesson = {
  id: "sliding-window",
  title: "Sliding Window",
  createScene: (container) => createPlaceholderScene(container, "Sliding Window"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Window sums")],
  steps: [
  {
    "label": "Best run of three",
    "kind": "Problem",
    "body": [
      "Seven numbers in a row. Which three <em>next to each other</em> add up to the most?",
      "You could add up every run of three from scratch. But each run shares two of its numbers with the one before, so most of that adding is repeated."
    ],
    "note": {
      "title": "Picture it",
      "text": "A window three cells wide, sliding along the row."
    },
    "facts": {
      "rows": [
        {
          "label": "Sums so far",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Best",
          "value": "–",
          "active": false
        }
      ]
    }
  },
  {
    "label": "The first window",
    "kind": "Start",
    "body": [
      "Put the window over the first three values and add them up, the ordinary way.",
      "4 + 2 + 7 = 13. That is the best so far, because it is the only one so far."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sums so far",
          "chips": [
            {
              "text": 13,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Best",
          "value": 13,
          "active": true
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Slide, don’t start over",
    "kind": "Slide",
    "body": [
      "Move the window one cell right. One value leaves on the left and one enters on the right; the two in the middle were already counted.",
      "So take the old sum, subtract what left and add what came in: 13 − 4 + 1 = 10."
    ],
    "note": {
      "title": "Notice",
      "text": "Two operations, however wide the window is."
    },
    "facts": {
      "rows": [
        {
          "label": "Sums so far",
          "chips": [
            {
              "text": 13,
              "tone": "best"
            },
            {
              "text": 10,
              "tone": ""
            }
          ]
        },
        {
          "label": "Best",
          "value": 13,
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
    "label": "Keep the best",
    "kind": "Slide",
    "body": [
      "Slide again: 10 − 2 + 8 = 16.",
      "That beats 13, so it becomes the best so far."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sums so far",
          "chips": [
            {
              "text": 13,
              "tone": ""
            },
            {
              "text": 10,
              "tone": ""
            },
            {
              "text": 16,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Best",
          "value": 16,
          "active": true
        }
      ]
    },
    "lines": [
      7
    ]
  },
  {
    "label": "To the end",
    "kind": "Slide",
    "body": [
      "Two more slides reach the end of the row: 12, then 17.",
      "The best run of three is 8, 3, 6."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sums so far",
          "chips": [
            {
              "text": 13,
              "tone": ""
            },
            {
              "text": 10,
              "tone": ""
            },
            {
              "text": 16,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            },
            {
              "text": 17,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Best",
          "value": 17,
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Why it is fast",
    "kind": "Cost",
    "body": [
      "Each value entered the window once and left it once. That is all the work there was: <strong>O(n)</strong>.",
      "Adding every run from scratch would be O(n × k), and it gets worse the wider the window."
    ],
    "note": {
      "title": "Elsewhere",
      "text": "The same idea finds the longest stretch of text without a repeated letter. There the window grows and shrinks."
    },
    "facts": {
      "rows": [
        {
          "label": "Sums so far",
          "chips": [
            {
              "text": 13,
              "tone": ""
            },
            {
              "text": 10,
              "tone": ""
            },
            {
              "text": 16,
              "tone": ""
            },
            {
              "text": 12,
              "tone": ""
            },
            {
              "text": 17,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Best",
          "value": 17,
          "active": true
        }
      ],
      "note": "Seven values, five windows, four slides."
    }
  }
],
};
