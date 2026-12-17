import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nenqueue(x):\n    if size = capacity: error\n    buffer[tail] ← x\n    tail ← (tail + 1) mod capacity\n    size ← size + 1\n\ndequeue():\n    if size = 0: error\n    x ← buffer[head]\n    head ← (head + 1) mod capacity\n    size ← size − 1\n    return x\n";

export const circularBufferLesson = {
  id: "circular-buffer",
  title: "Circular Buffer",
  createScene: (container) => createPlaceholderScene(container, "Circular Buffer"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The buffer")],
  steps: [
  {
    "label": "A queue in an array",
    "kind": "Problem",
    "body": [
      "A queue adds at one end and removes at the other. In a plain array, removing from the front means shuffling everything else down: O(n) each time.",
      "A <strong>circular buffer</strong> never shuffles. It keeps two indexes instead: <em>head</em>, where the next item leaves, and <em>tail</em>, where the next one goes in."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the queue",
          "detail": "front first",
          "chips": [
            {
              "text": "empty",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "head",
          "value": 0
        },
        {
          "label": "tail",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Enqueue: write at tail",
    "kind": "Enqueue",
    "body": [
      "Each new item is written at tail, and tail moves one cell along. Four items in: tail is at 4."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the queue",
          "detail": "front first",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            },
            {
              "text": "C"
            },
            {
              "text": "D"
            }
          ],
          "active": true
        },
        {
          "label": "head",
          "value": 0
        },
        {
          "label": "tail",
          "value": 4
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Dequeue: read at head",
    "kind": "Dequeue",
    "body": [
      "To remove, read the item at head and move head along. A and B leave. Nothing else moved: the queue just starts further in now.",
      "Cells 0 and 1 are free again."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the queue",
          "detail": "front first",
          "chips": [
            {
              "text": "C"
            },
            {
              "text": "D"
            }
          ],
          "active": true
        },
        {
          "label": "head",
          "value": 2
        },
        {
          "label": "tail",
          "value": 4
        }
      ]
    },
    "lines": [
      9,
      10
    ]
  },
  {
    "label": "Off the end, back to the start",
    "kind": "Wrap",
    "body": [
      "Two more go in, at cells 4 and 5. Tail would now be 6, but there is no cell 6. It <strong>wraps round</strong> to 0.",
      "That is the “mod capacity” in the code, and it is the whole idea: the end of the array is joined to its beginning."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the queue",
          "detail": "front first",
          "chips": [
            {
              "text": "C"
            },
            {
              "text": "D"
            },
            {
              "text": "E"
            },
            {
              "text": "F"
            }
          ],
          "active": true
        },
        {
          "label": "head",
          "value": 2
        },
        {
          "label": "tail",
          "value": 0
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Reusing the space",
    "kind": "Wrap",
    "body": [
      "G goes into cell 0, the space A left behind. In the array it looks out of order. Read from head, wrapping at the end, it is exactly right: C, D, E, F, G."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the queue",
          "detail": "front first",
          "chips": [
            {
              "text": "C"
            },
            {
              "text": "D"
            },
            {
              "text": "E"
            },
            {
              "text": "F"
            },
            {
              "text": "G"
            }
          ],
          "active": true
        },
        {
          "label": "head",
          "value": 2
        },
        {
          "label": "tail",
          "value": 1
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Round and round",
    "kind": "Result",
    "body": [
      "C and D leave, and head moves on to 4. The live part of the queue now runs off the end of the array and back in at the start.",
      "Nothing was ever shifted, and no memory was asked for after the start."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) for both operations, in a fixed block of memory. Used for audio, network packets and keyboard input."
    },
    "facts": {
      "rows": [
        {
          "label": "In the queue",
          "detail": "front first",
          "chips": [
            {
              "text": "E"
            },
            {
              "text": "F"
            },
            {
              "text": "G"
            }
          ],
          "active": true
        },
        {
          "label": "head",
          "value": 4
        },
        {
          "label": "tail",
          "value": 1
        }
      ]
    }
  }
],
};
