import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nknapsack(items, capacity):\n    best[0][any c] ← 0\n    for each item i, of weight w and value v:\n        for c from 0 to capacity:\n            leave ← best[i − 1][c]\n            if w ≤ c: take ← v + best[i − 1][c − w]\n            best[i][c] ← the larger of leave and take\n    return best[last item][capacity]\n";

export const knapsackLesson = {
  id: "knapsack",
  title: "Knapsack",
  createScene: (container) => createPlaceholderScene(container, "Knapsack"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The items")],
  steps: [
  {
    "label": "What to pack",
    "kind": "Problem",
    "body": [
      "A bag holds 5 kg. There are three items, each with a weight and a value, and each can be taken once or left behind. Which choice is worth the most?",
      "Trying every combination doubles with each item. Instead, ask a smaller question many times: <em>the best from the first few items, in a bag of a given size</em>. The table has a cell for each. With no items, the answer is 0 for every size."
    ],
    "facts": {
      "rows": [
        {
          "label": "Item A",
          "active": false,
          "chips": [
            {
              "text": "2 kg"
            },
            {
              "text": "worth 3",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item B",
          "active": false,
          "chips": [
            {
              "text": "3 kg"
            },
            {
              "text": "worth 4",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item C",
          "active": false,
          "chips": [
            {
              "text": "4 kg"
            },
            {
              "text": "worth 5",
              "tone": ""
            }
          ]
        },
        {
          "label": "The bag holds",
          "value": "5 kg"
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "One item",
    "kind": "Fill",
    "body": [
      "Now allow item A: 2 kg, worth 3. In a bag of 0 or 1 kg it does not fit, so the best is still 0.",
      "From 2 kg upwards it fits, and taking it is better than nothing: 3 all the way along."
    ],
    "facts": {
      "rows": [
        {
          "label": "Item A",
          "active": true,
          "chips": [
            {
              "text": "2 kg"
            },
            {
              "text": "worth 3",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item B",
          "active": false,
          "chips": [
            {
              "text": "3 kg"
            },
            {
              "text": "worth 4",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item C",
          "active": false,
          "chips": [
            {
              "text": "4 kg"
            },
            {
              "text": "worth 5",
              "tone": ""
            }
          ]
        },
        {
          "label": "The bag holds",
          "value": "5 kg"
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Take it or leave it",
    "kind": "Decision",
    "body": [
      "Add item B (3 kg, worth 4), and look at the 5 kg bag. Two choices. <strong>Leave</strong> B: the answer is the cell above, 3. <strong>Take</strong> B: that is 4, plus the best that fits in the 2 kg left over, which the row above already knows: 3.",
      "4 + 3 = 7 beats 3. Every cell in the table is filled by this same comparison."
    ],
    "facts": {
      "rows": [
        {
          "label": "Item A",
          "active": false,
          "chips": [
            {
              "text": "2 kg"
            },
            {
              "text": "worth 3",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item B",
          "active": true,
          "chips": [
            {
              "text": "3 kg"
            },
            {
              "text": "worth 4",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item C",
          "active": false,
          "chips": [
            {
              "text": "4 kg"
            },
            {
              "text": "worth 5",
              "tone": ""
            }
          ]
        },
        {
          "label": "The bag holds",
          "value": "5 kg"
        }
      ]
    },
    "lines": [
      5,
      6,
      7
    ]
  },
  {
    "label": "The last row",
    "kind": "Fill",
    "body": [
      "Item C is 4 kg, worth 5. In the 5 kg bag, taking it leaves 1 kg, and the best for 1 kg is 0: so 5 in total. Leaving it keeps the 7 above.",
      "7 wins. The bottom-right cell is the answer to the whole problem."
    ],
    "note": {
      "title": "Notice",
      "text": "Each row only ever reads the row above it."
    },
    "facts": {
      "rows": [
        {
          "label": "Item A",
          "active": false,
          "chips": [
            {
              "text": "2 kg"
            },
            {
              "text": "worth 3",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item B",
          "active": false,
          "chips": [
            {
              "text": "3 kg"
            },
            {
              "text": "worth 4",
              "tone": ""
            }
          ]
        },
        {
          "label": "Item C",
          "active": true,
          "chips": [
            {
              "text": "4 kg"
            },
            {
              "text": "worth 5",
              "tone": ""
            }
          ]
        },
        {
          "label": "The bag holds",
          "value": "5 kg"
        }
      ]
    },
    "lines": [
      8
    ]
  },
  {
    "label": "Which items, though?",
    "kind": "Trace back",
    "body": [
      "The table gives the value. To find the items, walk back from the answer. If a cell equals the one above it, that item was left. If not, it was taken: move up a row and left by its weight.",
      "7 equals the 7 above: C was left. That 7 differs from the 3 above it: B was taken, leaving 2 kg. And 3 differs from 0: A was taken."
    ],
    "facts": {
      "rows": [
        {
          "label": "Item A",
          "active": false,
          "chips": [
            {
              "text": "2 kg"
            },
            {
              "text": "worth 3",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Item B",
          "active": false,
          "chips": [
            {
              "text": "3 kg"
            },
            {
              "text": "worth 4",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Item C",
          "active": false,
          "chips": [
            {
              "text": "4 kg"
            },
            {
              "text": "worth 5",
              "tone": ""
            }
          ]
        },
        {
          "label": "The bag holds",
          "value": "5 kg"
        }
      ],
      "note": "A and B: 5 kg, worth 7."
    }
  },
  {
    "label": "What it cost",
    "kind": "Result",
    "body": [
      "Three items and six bag sizes: 24 cells, each one comparison. With 100 items and a 1,000 kg bag it is 100,000 cells, where trying every combination would never finish.",
      "This shape, a table over “how much of the input” and “how much room”, turns up in budgeting, cutting stock, and scheduling."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(items × capacity) in time and space; one row of space if only the value is wanted."
    },
    "facts": {
      "rows": [
        {
          "label": "Item A",
          "active": false,
          "chips": [
            {
              "text": "2 kg"
            },
            {
              "text": "worth 3",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Item B",
          "active": false,
          "chips": [
            {
              "text": "3 kg"
            },
            {
              "text": "worth 4",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Item C",
          "active": false,
          "chips": [
            {
              "text": "4 kg"
            },
            {
              "text": "worth 5",
              "tone": ""
            }
          ]
        },
        {
          "label": "The bag holds",
          "value": "5 kg"
        }
      ],
      "note": "A and B: 5 kg, worth 7."
    }
  }
],
};
