import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ntest(x, k):\n    mask ← only bit k switched on\n    return (x AND mask) is not 0\n\nset(x, k):\n    return x OR mask\n\nclear(x, k):\n    return x AND (NOT mask)\n\ntoggle(x, k):\n    return x XOR mask\n";

export const bitsAndMasksLesson = {
  id: "bits-and-masks",
  title: "Bits & Masks",
  createScene: (container) => createPlaceholderScene(container, "Bits & Masks"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The byte")],
  steps: [
  {
    "label": "A number is a row of switches",
    "kind": "Concept",
    "body": [
      "Inside the machine every number is a row of <strong>bits</strong>: switches that are on or off. Each is worth twice the one to its right: 1, 2, 4, 8 and so on.",
      "A block means the bit is on. Here that is 32, 8, 4 and 1, so this byte holds 45. The empty row behind is for a second number."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 45",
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
          "label": "mask",
          "detail": "",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Operation",
          "value": "–"
        },
        {
          "label": "Result",
          "value": 45,
          "active": true
        }
      ]
    }
  },
  {
    "label": "A mask points at one bit",
    "kind": "Test",
    "body": [
      "To ask about a single bit, make a second number with only that bit on: a <strong>mask</strong>.",
      "<strong>AND</strong> keeps a bit only where both rows have one. The 8 bit is on in both, so something survives: the bit is set."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 45",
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
          "label": "mask",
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
          "label": "Operation",
          "value": "x AND mask"
        },
        {
          "label": "Result",
          "value": "not 0: the bit is on",
          "active": true
        }
      ]
    },
    "lines": [
      1,
      2,
      3
    ]
  },
  {
    "label": "OR switches a bit on",
    "kind": "Set",
    "body": [
      "Now a mask with only the 64 bit. <strong>OR</strong> gives a 1 wherever either row has one.",
      "The 64 bit comes on and nothing else is touched. 45 becomes 109."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 45",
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
          "label": "mask",
          "detail": "= 64",
          "chips": [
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
          "label": "Operation",
          "value": "x OR mask"
        },
        {
          "label": "Result",
          "value": 109,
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
    "label": "AND with the opposite switches it off",
    "kind": "Clear",
    "body": [
      "To switch the 4 bit off, the mask is turned inside out: every bit on <em>except</em> the 4. Then AND.",
      "Every block in front has one behind it apart from the 4, so that is the only one to go. 109 becomes 105."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 109",
          "chips": [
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
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "mask",
          "detail": "= NOT 4",
          "chips": [
            {
              "text": "1",
              "tone": "best"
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
              "text": "1",
              "tone": "best"
            },
            {
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Operation",
          "value": "x AND mask"
        },
        {
          "label": "Result",
          "value": 105,
          "active": true
        }
      ]
    },
    "lines": [
      8,
      9
    ]
  },
  {
    "label": "XOR flips",
    "kind": "Toggle",
    "body": [
      "<strong>XOR</strong> gives a 1 where the two rows differ. Wherever the mask has a 1, the bit in front turns over.",
      "This mask has the 2 and the 1. The 2 bit comes on, the 1 bit goes off. 105 becomes 106."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 105",
          "chips": [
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
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "mask",
          "detail": "= 3",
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
            }
          ]
        },
        {
          "label": "Operation",
          "value": "x XOR mask"
        },
        {
          "label": "Result",
          "value": 106,
          "active": true
        }
      ]
    },
    "lines": [
      11,
      12
    ]
  },
  {
    "label": "Eight answers in a byte",
    "kind": "Result",
    "body": [
      "Each of these is a single machine instruction, and takes the same time whatever the number.",
      "That makes bits ideal for flags: file permissions, feature switches, which keys are held down. One 64-bit number holds sixty-four yes-or-no answers."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) for every operation here."
    },
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "= 106",
          "chips": [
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
          "label": "mask",
          "detail": "",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Operation",
          "value": "–"
        },
        {
          "label": "Result",
          "value": 106,
          "active": true
        }
      ]
    }
  }
],
};
