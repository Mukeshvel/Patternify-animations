import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nget(key):\n    node ← map[key]          // straight to it\n    unhook node, put it at the front\n    return node.value\n\nput(key, value):\n    if the cache is full:\n        remove the node at the back, and its key from the map\n    put a new node at the front\n    map[key] ← that node\n";

export const lruCacheLesson = {
  id: "lru-cache",
  title: "LRU Cache",
  createScene: (container) => createPlaceholderScene(container, "LRU Cache"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The cache")],
  steps: [
  {
    "label": "A cache with a limit",
    "kind": "Problem",
    "body": [
      "A cache keeps recent answers to hand so they need not be worked out again. It has limited room, so when it is full something must go. A good rule: throw out whatever was used <strong>least recently</strong>.",
      "This list holds three entries in order of use. The head is the newest, the tail the one that has gone longest untouched."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the map",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "Recently used",
          "detail": "newest first",
          "chips": [
            {
              "text": "C",
              "tone": "best"
            },
            {
              "text": "B",
              "tone": ""
            },
            {
              "text": "A",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Room",
          "value": "3 of 3"
        }
      ]
    }
  },
  {
    "label": "Find it at once",
    "kind": "Get",
    "body": [
      "Ask for A. Walking the list to find it would be O(n). So beside the list there is a <strong>hash map</strong> from each key to its node, and the map goes straight there."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the map",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "Recently used",
          "detail": "newest first",
          "chips": [
            {
              "text": "C",
              "tone": "best"
            },
            {
              "text": "B",
              "tone": ""
            },
            {
              "text": "A",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Room",
          "value": "3 of 3"
        }
      ],
      "note": "The map points at A’s node."
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Unhook it",
    "kind": "Get",
    "body": [
      "A has just been used, so it is no longer the oldest. Take it out of its place: because the list is doubly linked, that is two pointer changes, with no searching."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the map",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "Recently used",
          "detail": "newest first",
          "chips": [
            {
              "text": "C",
              "tone": "best"
            },
            {
              "text": "B",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Room",
          "value": "3 of 3"
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "To the front",
    "kind": "Get",
    "body": [
      "Put it back at the head. The list is in order of use again, and B is now the one at risk."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the map",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "Recently used",
          "detail": "newest first",
          "chips": [
            {
              "text": "A",
              "tone": "best"
            },
            {
              "text": "C",
              "tone": ""
            },
            {
              "text": "B",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Room",
          "value": "3 of 3"
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Full: evict the oldest",
    "kind": "Put",
    "body": [
      "Now store D. There is no room, so the least recently used entry goes: whatever is at the tail. That is B. Its key is removed from the map too."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the map",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "Recently used",
          "detail": "newest first",
          "chips": [
            {
              "text": "A",
              "tone": "best"
            },
            {
              "text": "C",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Room",
          "value": "2 of 3"
        }
      ],
      "note": "B has been evicted."
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Two structures, one job",
    "kind": "Result",
    "body": [
      "D goes in at the head. Neither structure could do this alone: the map finds an entry instantly but has no order, and the list keeps the order but cannot find anything quickly.",
      "Together, every operation is a lookup and a few pointer changes."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) for get and for put, however big the cache is."
    },
    "facts": {
      "rows": [
        {
          "label": "In the map",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            },
            {
              "text": "D"
            }
          ]
        },
        {
          "label": "Recently used",
          "detail": "newest first",
          "chips": [
            {
              "text": "D",
              "tone": "best"
            },
            {
              "text": "A",
              "tone": ""
            },
            {
              "text": "C",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Room",
          "value": "3 of 3"
        }
      ]
    },
    "lines": [
      9,
      10
    ]
  }
],
};
