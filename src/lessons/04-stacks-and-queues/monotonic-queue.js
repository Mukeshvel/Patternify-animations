import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nwindow_maximums(a, k):\n    for each x in a, at index i:\n        while the back of the deque is smaller than x:\n            pop it from the back      // it can never win now\n        push x at the back\n        if the front has left the window: pop it from the front\n        once the window is full: the front is its maximum\n";

export const monotonicQueueLesson = {
  id: "monotonic-queue",
  title: "Monotonic Queue",
  createScene: (container) => createPlaceholderScene(container, "Monotonic Queue"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Candidates")],
  steps: [
  {
    "label": "The biggest in every window",
    "kind": "Problem",
    "body": [
      "Slide a window of three along this row and report the largest value in it each time.",
      "Scanning each window afresh costs three looks per window. A deque that keeps only the values that could still win does it in one pass."
    ],
    "facts": {
      "rows": [
        {
          "label": "Deque",
          "detail": "front first",
          "chips": [],
          "active": true
        },
        {
          "label": "Maximums",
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
    "label": "Keep the candidates",
    "kind": "Step",
    "body": [
      "4 arrives: a candidate. 2 arrives. It is smaller than 4, but it is also newer, so it will outlast 4 in the window. It might be the maximum later. Keep both."
    ],
    "facts": {
      "rows": [
        {
          "label": "Deque",
          "detail": "front first",
          "chips": [
            {
              "text": 4,
              "tone": "best"
            },
            {
              "text": 2,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Maximums",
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
      5
    ]
  },
  {
    "label": "Bigger and newer beats both",
    "kind": "Step",
    "body": [
      "5 arrives. It is bigger than 2 and bigger than 4, and it will be in the window longer than either. Neither can ever be the maximum again: throw them out.",
      "The window is full, and the front of the deque is its maximum: 5."
    ],
    "note": {
      "title": "Why “monotonic”",
      "text": "What is left in the deque always runs from biggest to smallest."
    },
    "facts": {
      "rows": [
        {
          "label": "Deque",
          "detail": "front first",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Maximums",
          "chips": [
            {
              "text": 5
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
    "label": "Slide",
    "kind": "Step",
    "body": [
      "The window moves on and 1 arrives. It beats nothing, so it queues up behind 5. The maximum is still the front: 5."
    ],
    "facts": {
      "rows": [
        {
          "label": "Deque",
          "detail": "front first",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 1,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Maximums",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 5
            }
          ]
        }
      ]
    },
    "lines": [
      7
    ]
  },
  {
    "label": "Out of the back",
    "kind": "Step",
    "body": [
      "3 arrives and knocks out 1, which is smaller and older. 5 is still inside the window, and still the maximum."
    ],
    "facts": {
      "rows": [
        {
          "label": "Deque",
          "detail": "front first",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Maximums",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 5
            },
            {
              "text": 5
            }
          ]
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "One pass",
    "kind": "Result",
    "body": [
      "6 arrives and clears the deque. 5 would have left anyway: the window has moved past it, and values that fall out of the window are dropped from the front.",
      "Every value entered the deque once and left it once."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) in total, whatever the window size."
    },
    "facts": {
      "rows": [
        {
          "label": "Deque",
          "detail": "front first",
          "chips": [
            {
              "text": 6,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Maximums",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 5
            },
            {
              "text": 5
            },
            {
              "text": 6
            }
          ]
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  }
],
};
