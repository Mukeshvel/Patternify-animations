import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nbalanced(text):\n    for each character c:\n        if c opens a bracket: push it\n        if c closes one:\n            if the stack is empty: return no\n            if the top does not match c: return no\n            pop\n    return whether the stack is empty\n";

export const balancedBracketsLesson = {
  id: "balanced-brackets",
  title: "Balanced Brackets",
  createScene: (container) => createPlaceholderScene(container, "Balanced Brackets"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Reading along")],
  steps: [
  {
    "label": "Does every bracket close?",
    "kind": "Problem",
    "body": [
      "Is ( [ ] ) balanced? Every opener needs a closer of the same kind, and they must close in the reverse of the order they opened.",
      "“Most recent first” is exactly what a stack does. Read the text left to right; the first character is waiting."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": "(",
              "tone": "best"
            },
            {
              "text": "[",
              "tone": ""
            },
            {
              "text": "]",
              "tone": ""
            },
            {
              "text": ")",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Characters read",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Openers go on the stack",
    "kind": "Push",
    "body": [
      "( opens a bracket. Nothing can be checked yet, so push it and move on. It will wait there until its closer turns up."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": "(",
              "tone": "quiet"
            },
            {
              "text": "[",
              "tone": "best"
            },
            {
              "text": "]",
              "tone": ""
            },
            {
              "text": ")",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Characters read",
          "value": 1
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "The newest waits on top",
    "kind": "Push",
    "body": [
      "[ opens another. Push it. The stack now holds the brackets still open, with the most recent on top."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": "(",
              "tone": "quiet"
            },
            {
              "text": "[",
              "tone": "quiet"
            },
            {
              "text": "]",
              "tone": "best"
            },
            {
              "text": ")",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Characters read",
          "value": 2
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "A closer checks the top",
    "kind": "Pop",
    "body": [
      "] closes a bracket. The one it must close is whichever opened last: the top of the stack. That is [, the same kind. Pop it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": "(",
              "tone": "quiet"
            },
            {
              "text": "[",
              "tone": "quiet"
            },
            {
              "text": "]",
              "tone": "quiet"
            },
            {
              "text": ")",
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Characters read",
          "value": 3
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
    "label": "Empty at the end",
    "kind": "Result",
    "body": [
      ") closes (, which is now on top. Pop it. The text is finished and the stack is empty: every bracket found its partner.",
      "One pass, one stack."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) time. The stack is never bigger than the deepest nesting."
    },
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": "(",
              "tone": "quiet"
            },
            {
              "text": "[",
              "tone": "quiet"
            },
            {
              "text": "]",
              "tone": "quiet"
            },
            {
              "text": ")",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Characters read",
          "value": 4
        }
      ],
      "note": "Balanced."
    },
    "lines": [
      8
    ]
  },
  {
    "label": "Three ways to fail",
    "kind": "Watch out",
    "body": [
      "Take ( ] instead. The closer ] looks at the top and finds (, the wrong kind: not balanced.",
      "The other two failures: a closer arrives when the stack is empty, or the text ends with something still on the stack."
    ],
    "note": {
      "title": "Where you meet it",
      "text": "Compilers, code editors, and anything that reads nested text such as HTML or JSON."
    },
    "facts": {
      "rows": [
        {
          "label": "Input",
          "chips": [
            {
              "text": "(",
              "tone": "quiet"
            },
            {
              "text": "[",
              "tone": "best"
            },
            {
              "text": "]",
              "tone": ""
            },
            {
              "text": ")",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Characters read",
          "value": 1
        }
      ],
      "note": "Not balanced."
    },
    "lines": [
      6
    ]
  }
],
};
