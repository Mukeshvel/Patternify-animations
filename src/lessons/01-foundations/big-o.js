import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nfirst(a):\n    return a[0]\n\nsearch(a, x):\n    repeat: look at the middle, keep one half\n\ntotal(a):\n    for each item in a:\n        add it on\n\nany_pair(a):\n    for each item in a:\n        for each other item in a:\n            compare the two\n";

export const bigOLesson = {
  id: "big-o",
  title: "Big-O Notation",
  createScene: (container) => createPlaceholderScene(container, "Big-O Notation"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Steps taken")],
  steps: [
  {
    "label": "Count steps, not seconds",
    "kind": "Concept",
    "body": [
      "How fast is an algorithm? Seconds depend on the machine. So instead we count <strong>steps</strong>, and ask how that count depends on the size of the input, <em>n</em>.",
      "Here are four kinds of algorithm working on 2 items. Each block is one step of work. They look much the same."
    ],
    "note": {
      "title": "Notice",
      "text": "On small inputs almost anything is fast. The differences show when n grows."
    },
    "facts": {
      "rows": [
        {
          "label": "O(1)",
          "detail": "constant",
          "value": 1,
          "active": false
        },
        {
          "label": "O(log n)",
          "detail": "logarithmic",
          "value": 1,
          "active": false
        },
        {
          "label": "O(n)",
          "detail": "linear",
          "value": 2,
          "active": false
        },
        {
          "label": "O(n²)",
          "detail": "quadratic",
          "value": 4,
          "active": false
        }
      ],
      "note": "Steps for n = 2 items."
    }
  },
  {
    "label": "Double the input",
    "kind": "Grow",
    "body": [
      "Give them 4 items instead of 2. One platform has not changed. One gained a single block. One doubled. One is four times the size.",
      "That reaction to growth is what Big-O describes."
    ],
    "facts": {
      "rows": [
        {
          "label": "O(1)",
          "detail": "constant",
          "value": 1,
          "active": false
        },
        {
          "label": "O(log n)",
          "detail": "logarithmic",
          "value": 2,
          "active": false
        },
        {
          "label": "O(n)",
          "detail": "linear",
          "value": 4,
          "active": false
        },
        {
          "label": "O(n²)",
          "detail": "quadratic",
          "value": 16,
          "active": false
        }
      ],
      "note": "Steps for n = 4 items."
    }
  },
  {
    "label": "Double it again",
    "kind": "Grow",
    "body": [
      "8 items. The same thing happens again, each growing in its own way: not at all, by one, by double, by four times.",
      "Big-O names the <strong>shape of the growth</strong>, and ignores the details. 2n steps and n + 5 steps are both just O(n)."
    ],
    "note": {
      "title": "Read it as",
      "text": "“O(n)” is “the work grows in step with n.”"
    },
    "facts": {
      "rows": [
        {
          "label": "O(1)",
          "detail": "constant",
          "value": 1,
          "active": false
        },
        {
          "label": "O(log n)",
          "detail": "logarithmic",
          "value": 3,
          "active": false
        },
        {
          "label": "O(n)",
          "detail": "linear",
          "value": 8,
          "active": false
        },
        {
          "label": "O(n²)",
          "detail": "quadratic",
          "value": 64,
          "active": false
        }
      ],
      "note": "Steps for n = 8 items."
    }
  },
  {
    "label": "O(1): constant",
    "kind": "Constant",
    "body": [
      "The work does not depend on n at all. Reading an array cell by its index, pushing onto a stack: one step, for 8 items or 8 million.",
      "This is as good as it gets."
    ],
    "facts": {
      "rows": [
        {
          "label": "O(1)",
          "detail": "constant",
          "value": 1,
          "active": true
        },
        {
          "label": "O(log n)",
          "detail": "logarithmic",
          "value": 3,
          "active": false
        },
        {
          "label": "O(n)",
          "detail": "linear",
          "value": 8,
          "active": false
        },
        {
          "label": "O(n²)",
          "detail": "quadratic",
          "value": 64,
          "active": false
        }
      ],
      "note": "Steps for n = 8 items."
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "O(log n): logarithmic",
    "kind": "Logarithmic",
    "body": [
      "Each step throws away half of what is left, as binary search does. Doubling the input adds just <strong>one</strong> more step.",
      "A million items take about 20 steps. A billion take about 30."
    ],
    "facts": {
      "rows": [
        {
          "label": "O(1)",
          "detail": "constant",
          "value": 1,
          "active": false
        },
        {
          "label": "O(log n)",
          "detail": "logarithmic",
          "value": 3,
          "active": true
        },
        {
          "label": "O(n)",
          "detail": "linear",
          "value": 8,
          "active": false
        },
        {
          "label": "O(n²)",
          "detail": "quadratic",
          "value": 64,
          "active": false
        }
      ],
      "note": "Steps for n = 8 items."
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "O(n): linear",
    "kind": "Linear",
    "body": [
      "Every item is looked at once: adding up a list, or searching one that is not sorted. Twice the input, twice the work.",
      "Often this is the best possible, because you cannot skip items you have never seen."
    ],
    "facts": {
      "rows": [
        {
          "label": "O(1)",
          "detail": "constant",
          "value": 1,
          "active": false
        },
        {
          "label": "O(log n)",
          "detail": "logarithmic",
          "value": 3,
          "active": false
        },
        {
          "label": "O(n)",
          "detail": "linear",
          "value": 8,
          "active": true
        },
        {
          "label": "O(n²)",
          "detail": "quadratic",
          "value": 64,
          "active": false
        }
      ],
      "note": "Steps for n = 8 items."
    },
    "lines": [
      7,
      8,
      9
    ]
  },
  {
    "label": "O(n²): quadratic",
    "kind": "Quadratic",
    "body": [
      "Every item is compared with every other: a loop inside a loop. Twice the input, <strong>four times</strong> the work.",
      "Fine for 8 items. For a million it is a trillion steps, and it is usually the first thing worth fixing."
    ],
    "note": {
      "title": "Rule of thumb",
      "icon": "bolt",
      "text": "Much of this course is turning an O(n²) idea into O(n) or O(n log n)."
    },
    "facts": {
      "rows": [
        {
          "label": "O(1)",
          "detail": "constant",
          "value": 1,
          "active": false
        },
        {
          "label": "O(log n)",
          "detail": "logarithmic",
          "value": 3,
          "active": false
        },
        {
          "label": "O(n)",
          "detail": "linear",
          "value": 8,
          "active": false
        },
        {
          "label": "O(n²)",
          "detail": "quadratic",
          "value": 64,
          "active": true
        }
      ],
      "note": "Steps for n = 8 items."
    },
    "lines": [
      11,
      12,
      13,
      14
    ]
  }
],
};
