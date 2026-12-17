import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nnext_greater(a):\n    for each x in a:\n        while the stack has a top smaller than x:\n            pop it: its answer is x\n        push x\n    whatever is left has no answer\n";

export const monotonicStackLesson = {
  id: "monotonic-stack",
  title: "Monotonic Stack",
  createScene: (container) => createPlaceholderScene(container, "Monotonic Stack"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Where it has got to")],
  steps: [
  {
    "label": "Next greater",
    "kind": "Problem",
    "body": [
      "For every number in 5, 3, 2, 6, 4, 8, find the <strong>next greater</strong> one: the first bigger number that comes after it. For 5 that is 6. For 4 it is 8.",
      "Checking each number against everything after it works, but that is O(n²). A stack does it in one pass."
    ],
    "note": {
      "title": "The idea",
      "text": "Keep the numbers still waiting for an answer. A block here is as wide as its value is big."
    },
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 2,
              "tone": ""
            },
            {
              "text": 6,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "nothing",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Wait on the stack",
    "kind": "Push",
    "body": [
      "5 has seen nothing bigger yet, because it has seen nothing at all. It goes on the stack to wait.",
      "The stack holds exactly the numbers that have no answer so far."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 2,
              "tone": ""
            },
            {
              "text": 6,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        }
      ]
    },
    "lines": [
      2,
      5
    ]
  },
  {
    "label": "Smaller ones wait",
    "kind": "Push",
    "body": [
      "3 arrives. Is it the answer for 5? No, it is smaller. So 5 keeps waiting, and 3 starts waiting too, on top of it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 3,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "best"
            },
            {
              "text": 6,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 3
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        }
      ]
    },
    "lines": [
      3,
      5
    ]
  },
  {
    "label": "Always in order",
    "kind": "Invariant",
    "body": [
      "2 is smaller again, so it waits as well. Look at the shape: every block is smaller than the one beneath it.",
      "That is what <strong>monotonic</strong> means, and it is no accident. Anything that would break the order is dealt with before the new value goes on."
    ],
    "note": {
      "title": "Notice",
      "text": "The smallest waiting value is always on top, so it is the first one a new value should be compared with."
    },
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 3,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 6,
              "tone": "best"
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 3
            },
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        }
      ]
    },
    "lines": [
      3,
      5
    ]
  },
  {
    "label": "A bigger one arrives",
    "kind": "Pop",
    "body": [
      "6 is bigger than the top, 2. So 6 is what 2 was waiting for: pop it, with its answer. The same goes for 3, and then for 5.",
      "Three answers from one arrival. Then 6 itself goes on the stack to wait."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 3,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 6,
              "tone": "quiet"
            },
            {
              "text": 4,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": 6
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "2 → 6"
            },
            {
              "text": "3 → 6"
            },
            {
              "text": "5 → 6"
            }
          ]
        }
      ]
    },
    "lines": [
      3,
      4,
      5
    ]
  },
  {
    "label": "And a smaller one",
    "kind": "Push",
    "body": [
      "4 is smaller than 6, so nothing is answered. It waits on top, and the stack is in order again."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 3,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 6,
              "tone": "quiet"
            },
            {
              "text": 4,
              "tone": "quiet"
            },
            {
              "text": 8,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": 6
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "2 → 6"
            },
            {
              "text": "3 → 6"
            },
            {
              "text": "5 → 6"
            }
          ]
        }
      ]
    },
    "lines": [
      3,
      5
    ]
  },
  {
    "label": "Clear it again",
    "kind": "Pop",
    "body": [
      "8 is bigger than 4 and bigger than 6: both come off, both with the answer 8.",
      "Then 8 waits. It is the last value, so nothing is coming to answer it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 3,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 6,
              "tone": "quiet"
            },
            {
              "text": 4,
              "tone": "quiet"
            },
            {
              "text": 8,
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": 8
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "2 → 6"
            },
            {
              "text": "3 → 6"
            },
            {
              "text": "5 → 6"
            },
            {
              "text": "4 → 8"
            },
            {
              "text": "6 → 8"
            }
          ]
        }
      ]
    },
    "lines": [
      3,
      4,
      5
    ]
  },
  {
    "label": "One pass",
    "kind": "Result",
    "body": [
      "Whatever is still on the stack at the end never met anything bigger. 8 has no next greater value.",
      "Every number was pushed once and popped once, however the pops were bunched together. That is 2n steps: <strong>O(n)</strong>."
    ],
    "note": {
      "title": "Where you meet it",
      "text": "Days until a warmer day, the span of a stock price, the largest rectangle in a histogram."
    },
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": 5,
              "tone": "quiet"
            },
            {
              "text": 3,
              "tone": "quiet"
            },
            {
              "text": 2,
              "tone": "quiet"
            },
            {
              "text": 6,
              "tone": "quiet"
            },
            {
              "text": 4,
              "tone": "quiet"
            },
            {
              "text": 8,
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "nothing",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Answered",
          "chips": [
            {
              "text": "2 → 6"
            },
            {
              "text": "3 → 6"
            },
            {
              "text": "5 → 6"
            },
            {
              "text": "4 → 8"
            },
            {
              "text": "6 → 8"
            },
            {
              "text": "8 → none"
            }
          ]
        }
      ],
      "note": "Six values, six pushes, six pops."
    },
    "lines": [
      6
    ]
  }
],
};
