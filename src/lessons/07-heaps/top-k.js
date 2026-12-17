import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ntop_k(stream, k):\n    heap ← an empty min-heap\n    for each x in the stream:\n        if the heap holds fewer than k: insert x\n        else if x > the heap's smallest:\n            take the smallest out, insert x\n        // otherwise x is not in the top k: drop it\n    return what the heap holds\n";

export const topKLesson = {
  id: "top-k",
  title: "Top-K Problems",
  createScene: (container) => createPlaceholderScene(container, "Top-K Problems"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("So far")],
  steps: [
  {
    "label": "The three biggest",
    "kind": "Problem",
    "body": [
      "Numbers arrive one at a time: 5, 9, 2, 7, 1, 8… Keep track of the <strong>three biggest</strong> seen so far.",
      "Sorting everything works, but it does far too much, and a stream may never end. The trick is to remember only three numbers, in a heap."
    ],
    "facts": {
      "rows": [
        {
          "label": "Stream",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 2,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 1,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Top 3 so far",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Smallest of them",
          "value": "–",
          "active": false
        }
      ]
    }
  },
  {
    "label": "Fill the heap",
    "kind": "Setup",
    "body": [
      "The first three go straight in. It is a <strong>min</strong>-heap, so the smallest of the three, 2, sits on top.",
      "That seems backwards for finding the biggest. But the one on top is the one most at risk: the weakest of the current top three."
    ],
    "note": {
      "title": "The idea",
      "text": "To stay in the top three, a newcomer only has to beat the weakest member."
    },
    "facts": {
      "rows": [
        {
          "label": "Stream",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 9,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "best"
            },
            {
              "text": 1,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Top 3 so far",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 9
            },
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Smallest of them",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      2,
      4
    ]
  },
  {
    "label": "A newcomer",
    "kind": "Compare",
    "body": [
      "7 arrives. Compare it with the root, and only the root: 7 is bigger than 2.",
      "So 7 belongs in the top three, and 2 no longer does."
    ],
    "facts": {
      "rows": [
        {
          "label": "Stream",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 9,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "best"
            },
            {
              "text": 1,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Top 3 so far",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 9
            },
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Smallest of them",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      5
    ]
  },
  {
    "label": "Swap it in",
    "kind": "Replace",
    "body": [
      "2 is taken out and 7 inserted. The heap sorts itself out, and the new weakest member, 5, rises to the top.",
      "The heap never grows past three items, however long the stream is."
    ],
    "facts": {
      "rows": [
        {
          "label": "Stream",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 9,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "quiet"
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Top 3 so far",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 9
            },
            {
              "text": 7
            }
          ]
        },
        {
          "label": "Smallest of them",
          "value": 5,
          "active": true
        }
      ]
    },
    "lines": [
      6
    ]
  },
  {
    "label": "Not good enough",
    "kind": "Compare",
    "body": [
      "1 arrives. It is smaller than the root, 5, so it is smaller than all three of them.",
      "One comparison and it is gone. Most of a stream is dismissed this cheaply."
    ],
    "facts": {
      "rows": [
        {
          "label": "Stream",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 9,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "quiet"
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Top 3 so far",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 9
            },
            {
              "text": 7
            }
          ]
        },
        {
          "label": "Smallest of them",
          "value": 5,
          "active": true
        }
      ]
    },
    "lines": [
      7
    ]
  },
  {
    "label": "The answer so far",
    "kind": "Result",
    "body": [
      "8 beats 5, so 5 goes and 8 comes in. The heap now holds 9, 8 and 7: the three biggest of everything seen.",
      "Stop the stream at any moment and the answer is ready."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n log k) time and only O(k) memory, where sorting needs O(n log n) and all n items."
    },
    "facts": {
      "rows": [
        {
          "label": "Stream",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 9,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "quiet"
            },
            {
              "text": 1,
              "tone": "quiet"
            },
            {
              "text": 8,
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Top 3 so far",
          "chips": [
            {
              "text": 9
            },
            {
              "text": 8
            },
            {
              "text": 7
            }
          ]
        },
        {
          "label": "Smallest of them",
          "value": 7,
          "active": true
        }
      ],
      "note": "Six numbers seen, three remembered."
    },
    "lines": [
      8
    ]
  }
],
};
