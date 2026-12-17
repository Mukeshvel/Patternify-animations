import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ndouble(x):\n    return x << 1\n\nhalve(x):\n    return x >> 1\n\ncount_ones(x):\n    count ← 0\n    while x is not 0:\n        x ← x AND (x − 1)     // drops the lowest 1\n        count ← count + 1\n    return count\n\nis_power_of_two(x):\n    return x is not 0 and (x AND (x − 1)) = 0\n";

export const bitTricksLesson = {
  id: "bit-tricks",
  title: "Bit Tricks",
  createScene: (container) => createPlaceholderScene(container, "Bit Tricks"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The byte")],
  steps: [
  {
    "label": "Every place is worth double",
    "kind": "Recap",
    "body": [
      "This is 5: the 4 bit and the 1 bit. Each place in the row is worth twice the place to its right.",
      "So moving the bits along the row does arithmetic. The row behind is spare for now."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 5",
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Trick",
          "value": "–"
        },
        {
          "label": "Gives",
          "value": 5,
          "active": true
        }
      ]
    }
  },
  {
    "label": "Shift left to double",
    "kind": "Shift",
    "body": [
      "<strong>x &lt;&lt; 1</strong> slides every bit one place to the left. Each lands on a place worth twice as much, so the whole number doubles: 10.",
      "Shifting k places multiplies by 2<sup>k</sup>."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 5",
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Trick",
          "value": "x << 1"
        },
        {
          "label": "Gives",
          "value": 10,
          "active": true
        }
      ]
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Shift right to halve",
    "kind": "Shift",
    "body": [
      "<strong>x &gt;&gt; 1</strong> slides everything back to the right. Every bit is worth half what it was: 10 becomes 5."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 10",
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Trick",
          "value": "x >> 1"
        },
        {
          "label": "Gives",
          "value": 5,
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
    "label": "What falls off the end",
    "kind": "Shift",
    "body": [
      "Shift right once more. The 1 bit has nowhere to go, and is dropped. 5 becomes 2: halved, with the remainder thrown away.",
      "That last bit says whether a number is odd. <strong>x AND 1</strong> reads it, and is the quickest odd-or-even test there is."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 5",
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Trick",
          "value": "x >> 1"
        },
        {
          "label": "Gives",
          "value": 2,
          "active": true
        }
      ],
      "note": "The remainder, 1, is lost."
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "One less than a number",
    "kind": "Trick",
    "body": [
      "A new number: 12, which is 8 + 4. Behind it stands 12 − 1 = 11.",
      "Subtracting 1 always does the same thing to the bits. The lowest 1 goes off, and every 0 below it comes on. Everything above stays as it was."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 12",
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Trick",
          "value": "x − 1"
        },
        {
          "label": "Gives",
          "value": 11,
          "active": true
        }
      ]
    }
  },
  {
    "label": "AND them, and the lowest 1 is gone",
    "kind": "Trick",
    "body": [
      "Now <strong>x AND (x − 1)</strong>. Above the lowest 1 the two rows match, so those bits survive. From the lowest 1 down they never both have a block.",
      "Exactly one bit disappears: 12 becomes 8."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 12",
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Trick",
          "value": "x AND (x − 1)"
        },
        {
          "label": "Gives",
          "value": 8,
          "active": true
        }
      ]
    },
    "lines": [
      10
    ]
  },
  {
    "label": "Two things that buys",
    "kind": "Result",
    "body": [
      "To count the 1s in a number, keep knocking off the lowest until nothing is left. The loop runs once per 1, not once per bit.",
      "A power of two has exactly one bit on. So x is a power of two when knocking that bit off leaves 0, as it would here."
    ],
    "note": {
      "title": "Good to know",
      "text": "Compilers already turn × 2 and ÷ 2 into shifts. Write the arithmetic you mean, and keep these for when bits are the point."
    },
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 8",
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Trick",
          "value": "x AND (x − 1)"
        },
        {
          "label": "Gives",
          "value": 0,
          "active": true
        }
      ],
      "note": "So 8 is a power of two."
    },
    "lines": [
      7,
      8,
      9,
      10,
      11,
      12,
      14,
      15
    ]
  }
],
};
