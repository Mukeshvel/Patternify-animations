import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nfewest_coins(coins, amount):\n    fewest[0] ← 0\n    for a from 1 to amount:\n        fewest[a] ← 1 + the smallest of fewest[a − c],\n            over every coin c that is not bigger than a\n    return fewest[amount]\n";

export const coinChangeLesson = {
  id: "coin-change",
  title: "Coin Change",
  createScene: (container) => createPlaceholderScene(container, "Coin Change"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Making change")],
  steps: [
  {
    "label": "When greedy goes wrong",
    "kind": "Problem",
    "body": [
      "With coins worth 1, 3 and 4, what is the fewest needed to make 6? The obvious method, biggest coin first, gives 4 + 1 + 1: three coins. But 3 + 3 does it in two.",
      "Being greedy does not always work. Dynamic programming does: work out the answer for every smaller amount first. Making 0 takes no coins."
    ],
    "facts": {
      "rows": [
        {
          "label": "Coins",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Amount",
          "value": 0
        },
        {
          "label": "Fewest coins",
          "value": 0,
          "active": true
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Build up from below",
    "kind": "Fill",
    "body": [
      "For 1 and 2, only the 1-coin fits. So the answer is one coin plus the answer for one less."
    ],
    "facts": {
      "rows": [
        {
          "label": "Coins",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Amount",
          "value": 2
        },
        {
          "label": "Fewest coins",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Try every last coin",
    "kind": "Decision",
    "body": [
      "For 3 there is a choice. If the last coin is a 1, the rest is 2, which needs two coins: three in all. If the last coin is a 3, the rest is 0: one coin.",
      "Whatever the best way is, it ends with <em>some</em> coin. Try each, and keep the best."
    ],
    "facts": {
      "rows": [
        {
          "label": "Coins",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Amount",
          "value": 3
        },
        {
          "label": "Fewest coins",
          "value": 1,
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
    "label": "Each cell reads back",
    "kind": "Fill",
    "body": [
      "4 is a single coin. 5 looks back by 1, by 3 and by 4, at the cells for 4, 2 and 1, and takes the smallest: 4 and then 1.",
      "Every cell is filled the same way, from cells already known."
    ],
    "facts": {
      "rows": [
        {
          "label": "Coins",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Amount",
          "value": 5
        },
        {
          "label": "Fewest coins",
          "value": 2,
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
    "label": "The case greedy missed",
    "kind": "Fill",
    "body": [
      "6 looks back at 5, 3 and 2, which need 2, 1 and 2 coins. The best is through 3: one more coin makes two. That is 3 + 3.",
      "Nothing was assumed about which coin is best. Every option was simply checked."
    ],
    "facts": {
      "rows": [
        {
          "label": "Coins",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Amount",
          "value": 6
        },
        {
          "label": "Fewest coins",
          "value": 2,
          "active": true
        }
      ],
      "note": "Greedy would have used three."
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "Any amount",
    "kind": "Result",
    "body": [
      "7 is two coins as well, 3 + 4. The table can go on as far as is needed.",
      "A greedy choice is quick and sometimes wrong. A table of subproblems is a little slower and always right."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(amount × number of coins)."
    },
    "facts": {
      "rows": [
        {
          "label": "Coins",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Amount",
          "value": 7
        },
        {
          "label": "Fewest coins",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      6
    ]
  }
],
};
