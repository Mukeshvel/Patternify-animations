import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nhuffman(letters):\n    put every letter in a min-heap, by count\n    while the heap holds more than one node:\n        a ← pop the smallest\n        b ← pop the smallest\n        push a new node worth a + b,\n            with a and b as its children\n    return the last node          // the root\n\ncode(letter):\n    walk from the root down to the letter:\n        going left adds a 0, going right a 1\n";

export const huffmanCodingLesson = {
  id: "huffman-coding",
  title: "Huffman Coding",
  createScene: (container) => createPlaceholderScene(container, "Huffman Coding"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The codes")],
  steps: [
  {
    "label": "Short codes for common letters",
    "kind": "Problem",
    "body": [
      "A message of 13 letters uses only four: A eight times, B three times, C and D once each. Giving every letter a 2-bit code takes 26 bits.",
      "It would be shorter if A, which is most of the message, had a 1-bit code. The price is longer codes for the rare letters. <strong>Huffman coding</strong> finds the best trade."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "appears 8×",
          "value": "00"
        },
        {
          "label": "B",
          "detail": "appears 3×",
          "value": "01"
        },
        {
          "label": "C",
          "detail": "appears 1×",
          "value": "10"
        },
        {
          "label": "D",
          "detail": "appears 1×",
          "value": "11"
        },
        {
          "label": "Bits for the message",
          "value": 26,
          "active": true
        }
      ],
      "note": "Two bits each."
    }
  },
  {
    "label": "Join the two rarest",
    "kind": "Step",
    "body": [
      "Find the two smallest counts: C and D, 1 each. Hang them from a new node worth their sum, 2.",
      "From now on that pair is treated as a single item that appears twice."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "appears 8×",
          "value": "–"
        },
        {
          "label": "B",
          "detail": "appears 3×",
          "value": "–"
        },
        {
          "label": "C",
          "detail": "appears 1×",
          "value": "–"
        },
        {
          "label": "D",
          "detail": "appears 1×",
          "value": "–"
        },
        {
          "label": "Bits for the message",
          "value": "–",
          "active": true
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
    "label": "And again",
    "kind": "Step",
    "body": [
      "Three items are left: A at 8, B at 3 and the pair at 2. The two smallest are B and the pair. Join them under a node worth 5.",
      "C and D have just sunk a level deeper. Every time something is joined, everything under it gets one bit longer."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "appears 8×",
          "value": "–"
        },
        {
          "label": "B",
          "detail": "appears 3×",
          "value": "–"
        },
        {
          "label": "C",
          "detail": "appears 1×",
          "value": "–"
        },
        {
          "label": "D",
          "detail": "appears 1×",
          "value": "–"
        },
        {
          "label": "Bits for the message",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      3,
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Until one tree is left",
    "kind": "Step",
    "body": [
      "Two items left, A at 8 and the node at 5. Join them: 13, the length of the whole message. That node is the root.",
      "A was never one of the two smallest, so it was joined last and sits right under the root."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "appears 8×",
          "value": "–"
        },
        {
          "label": "B",
          "detail": "appears 3×",
          "value": "–"
        },
        {
          "label": "C",
          "detail": "appears 1×",
          "value": "–"
        },
        {
          "label": "D",
          "detail": "appears 1×",
          "value": "–"
        },
        {
          "label": "Bits for the message",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      8
    ]
  },
  {
    "label": "Read the codes off the branches",
    "kind": "Result",
    "body": [
      "Going left is a 0 and going right is a 1. A letter’s code is the path to it from the root.",
      "A is 0. B is 10. C is 110 and D is 111. The message takes 8 × 1 + 3 × 2 + 1 × 3 + 1 × 3 = 20 bits, down from 26."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "appears 8×",
          "value": "0"
        },
        {
          "label": "B",
          "detail": "appears 3×",
          "value": "10"
        },
        {
          "label": "C",
          "detail": "appears 1×",
          "value": "110"
        },
        {
          "label": "D",
          "detail": "appears 1×",
          "value": "111"
        },
        {
          "label": "Bits for the message",
          "value": 20,
          "active": true
        }
      ],
      "note": "Six bits saved on thirteen letters."
    },
    "lines": [
      10,
      11,
      12
    ]
  },
  {
    "label": "No commas needed",
    "kind": "Decoding",
    "body": [
      "Letters only ever sit at the ends of branches, so no code is the beginning of another. To decode, start at the root and follow the bits until you land on a letter: 1, 1, 0 is C. Then start again at the root.",
      "Always joining the two rarest is a greedy rule, and here greedy is provably the best possible."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n log n) with a min-heap. It is the last stage of ZIP, JPEG and MP3."
    },
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "appears 8×",
          "value": "0"
        },
        {
          "label": "B",
          "detail": "appears 3×",
          "value": "10"
        },
        {
          "label": "C",
          "detail": "appears 1×",
          "value": "110"
        },
        {
          "label": "D",
          "detail": "appears 1×",
          "value": "111"
        },
        {
          "label": "Bits for the message",
          "value": 20,
          "active": true
        }
      ]
    }
  }
],
};
