import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nfact(n):\n    if n = 1:\n        return 1              // base case\n    return n × fact(n − 1)    // smaller copy\n";

export const recursionLesson = {
  id: "recursion",
  title: "Recursion",
  createScene: (container) => createPlaceholderScene(container, "Recursion"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Who is waiting")],
  steps: [
  {
    "label": "A function that calls itself",
    "kind": "Concept",
    "body": [
      "The factorial of 4 is 4 × 3 × 2 × 1. But 3 × 2 × 1 is the factorial of 3, so <strong>fact(4) = 4 × fact(3)</strong>: the problem contains a smaller copy of itself.",
      "A function written that way is <strong>recursive</strong>. Calling it puts a <em>frame</em> on the call stack: its notes while it runs."
    ],
    "note": {
      "title": "Picture it",
      "text": "Asking a question whose answer needs the same question, about something smaller."
    },
    "facts": {
      "rows": [
        {
          "label": "Running",
          "value": "fact(4)",
          "active": true
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "nobody",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Frames on the stack",
          "value": 1
        }
      ]
    },
    "lines": [
      1,
      4
    ]
  },
  {
    "label": "Calls pile up",
    "kind": "Call",
    "body": [
      "fact(4) cannot finish until it knows fact(3), so it calls it and waits. fact(3) needs fact(2), which needs fact(1).",
      "Every call adds a frame on top. Nothing has been multiplied yet: the stack is only remembering who is waiting for whom."
    ],
    "facts": {
      "rows": [
        {
          "label": "Running",
          "value": "fact(2)",
          "active": true
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "fact(4)"
            },
            {
              "text": "fact(3)"
            }
          ]
        },
        {
          "label": "Frames on the stack",
          "value": 3
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "The base case",
    "kind": "Base case",
    "body": [
      "fact(1) is different. It does not need another call: the answer is simply 1.",
      "This is the <strong>base case</strong>, an input small enough to answer directly. It is where the pile stops growing."
    ],
    "note": {
      "title": "Remember",
      "icon": "bolt",
      "text": "Every recursion needs a base case, and every call must move towards it."
    },
    "facts": {
      "rows": [
        {
          "label": "Running",
          "value": "fact(1)",
          "active": true
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "fact(4)"
            },
            {
              "text": "fact(3)"
            },
            {
              "text": "fact(2)"
            }
          ]
        },
        {
          "label": "Frames on the stack",
          "value": 4
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Handing the answer back",
    "kind": "Return",
    "body": [
      "fact(1) returns 1 and its frame comes off the stack. That 1 is exactly what fact(2) was waiting for.",
      "Now fact(2) can do its own small job: 2 × 1 = 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "Running",
          "value": "fact(2)",
          "active": true
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "fact(4)"
            },
            {
              "text": "fact(3)"
            }
          ]
        },
        {
          "label": "Frames on the stack",
          "value": 3
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Unwinding",
    "kind": "Return",
    "body": [
      "The same thing happens one frame down. fact(2) returns 2, and fact(3) finishes: 3 × 2 = 6.",
      "The calls went up the stack; the answers come back down it, in the opposite order."
    ],
    "note": {
      "title": "Notice",
      "text": "Last called, first finished. The call stack is a stack."
    },
    "facts": {
      "rows": [
        {
          "label": "Running",
          "value": "fact(3)",
          "active": true
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "fact(4)"
            }
          ]
        },
        {
          "label": "Frames on the stack",
          "value": 2
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "The answer",
    "kind": "Result",
    "body": [
      "fact(3) returns 6 to the first call, which has been waiting all this time: 4 × 6 = <strong>24</strong>.",
      "Four calls, four frames. Recursion uses memory in proportion to how deep it goes."
    ],
    "facts": {
      "rows": [
        {
          "label": "Running",
          "value": "fact(4)",
          "active": true
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "nobody",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Frames on the stack",
          "value": 1
        }
      ],
      "note": "fact(4) = 24"
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Without a base case",
    "kind": "Watch out",
    "body": [
      "Take the base case away and fact(1) calls fact(0), which calls fact(−1), and on, and on. No call ever returns.",
      "Each one still needs a frame, and the stack has only so much room. When it runs out, the program stops: a <strong>stack overflow</strong>."
    ],
    "note": {
      "title": "Watch out",
      "icon": "alert",
      "text": "Deep recursion can overflow even with a base case. A loop uses one frame, however long it runs."
    },
    "facts": {
      "rows": [
        {
          "label": "Running",
          "value": "fact(−1)",
          "active": true
        },
        {
          "label": "Waiting",
          "chips": [
            {
              "text": "fact(4)"
            },
            {
              "text": "fact(3)"
            },
            {
              "text": "fact(2)"
            },
            {
              "text": "fact(1)"
            },
            {
              "text": "fact(0)"
            }
          ]
        },
        {
          "label": "Frames on the stack",
          "value": 6
        }
      ],
      "note": "More frames than the stack has room for."
    },
    "lines": [
      4
    ]
  }
],
};
