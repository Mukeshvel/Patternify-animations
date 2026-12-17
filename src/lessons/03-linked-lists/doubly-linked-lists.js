import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nwalk_back():\n    cur ← tail\n    while cur is not nothing:\n        visit cur\n        cur ← cur.prev\n\nremove(node):\n    node.prev.next ← node.next\n    node.next.prev ← node.prev\n\npush_back(x):\n    make a node n holding x\n    n.prev ← tail\n    tail.next ← n\n    tail ← n\n";

export const doublyLinkedListsLesson = {
  id: "doubly-linked-lists",
  title: "Doubly Linked Lists",
  createScene: (container) => createPlaceholderScene(container, "Doubly Linked Lists"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Singly or doubly")],
  steps: [
  {
    "label": "A pointer each way",
    "kind": "Concept",
    "body": [
      "A singly linked node knows only what comes after it. A <strong>doubly linked</strong> node keeps a second pointer, <em>prev</em>, to the node before.",
      "The list also remembers both ends: <em>head</em> and <em>tail</em>. Now it can be read in either direction."
    ],
    "note": {
      "title": "Picture it",
      "text": "A train where every carriage is coupled to the one in front and the one behind."
    },
    "facts": {
      "rows": [
        {
          "label": "Walk backwards",
          "active": false,
          "chips": [
            {
              "text": "cannot",
              "tone": "quiet"
            },
            {
              "text": "can",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Remove a node you hold",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Add or remove at the tail",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Pointers in every node",
          "active": false,
          "chips": [
            {
              "text": "1",
              "tone": "quiet"
            },
            {
              "text": "2",
              "tone": ""
            }
          ]
        }
      ],
      "note": "Left: singly linked. Right: doubly linked."
    }
  },
  {
    "label": "Walk it backwards",
    "kind": "Traverse",
    "body": [
      "Start at the tail and follow the prev pointers: 27, then 20, then 12.",
      "A singly linked list cannot do this at all. Its pointers only lead one way."
    ],
    "facts": {
      "rows": [
        {
          "label": "Walk backwards",
          "active": true,
          "chips": [
            {
              "text": "cannot",
              "tone": "quiet"
            },
            {
              "text": "can",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Remove a node you hold",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Add or remove at the tail",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Pointers in every node",
          "active": false,
          "chips": [
            {
              "text": "1",
              "tone": "quiet"
            },
            {
              "text": "2",
              "tone": ""
            }
          ]
        }
      ],
      "note": "Left: singly linked. Right: doubly linked."
    },
    "lines": [
      2,
      3,
      4,
      5
    ]
  },
  {
    "label": "Holding a node",
    "kind": "Problem",
    "body": [
      "Suppose you already have hold of 20, and want it out of the list.",
      "With one pointer per node you would be stuck: removing it means changing the node <em>before</em> it, and the only way to find that is to walk from the head."
    ],
    "facts": {
      "rows": [
        {
          "label": "Walk backwards",
          "active": false,
          "chips": [
            {
              "text": "cannot",
              "tone": "quiet"
            },
            {
              "text": "can",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Remove a node you hold",
          "active": true,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Add or remove at the tail",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Pointers in every node",
          "active": false,
          "chips": [
            {
              "text": "1",
              "tone": "quiet"
            },
            {
              "text": "2",
              "tone": ""
            }
          ]
        }
      ],
      "note": "Left: singly linked. Right: doubly linked."
    }
  },
  {
    "label": "Unhook it both sides",
    "kind": "Remove",
    "body": [
      "Here 20 knows both its neighbours. Tell the one before to skip ahead, and the one after to skip back: two pointers rewritten, no walking.",
      "Nothing points at 20 any more, so it is out of the list, and the list closes up."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1), wherever the node is. At either end, head or tail moves instead."
    },
    "facts": {
      "rows": [
        {
          "label": "Walk backwards",
          "active": false,
          "chips": [
            {
              "text": "cannot",
              "tone": "quiet"
            },
            {
              "text": "can",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Remove a node you hold",
          "active": true,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Add or remove at the tail",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Pointers in every node",
          "active": false,
          "chips": [
            {
              "text": "1",
              "tone": "quiet"
            },
            {
              "text": "2",
              "tone": ""
            }
          ]
        }
      ],
      "note": "Left: singly linked. Right: doubly linked."
    },
    "lines": [
      7,
      8,
      9
    ]
  },
  {
    "label": "Add at the tail",
    "kind": "Insert",
    "body": [
      "The tail pointer makes the far end as easy to reach as the near one. To add 33, hook it to the old tail both ways and move tail along.",
      "Removing the last node is just as quick, because the tail knows what is before it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Walk backwards",
          "active": false,
          "chips": [
            {
              "text": "cannot",
              "tone": "quiet"
            },
            {
              "text": "can",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Remove a node you hold",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Add or remove at the tail",
          "active": true,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Pointers in every node",
          "active": false,
          "chips": [
            {
              "text": "1",
              "tone": "quiet"
            },
            {
              "text": "2",
              "tone": ""
            }
          ]
        }
      ],
      "note": "Left: singly linked. Right: doubly linked."
    },
    "lines": [
      11,
      12,
      13,
      14,
      15
    ]
  },
  {
    "label": "What it costs",
    "kind": "Trade-off",
    "body": [
      "None of this is free. Every node carries a second pointer, and every change has more pointers to keep right: miss one and the list reads differently forwards and backwards.",
      "Use one when you need to move both ways or remove from the middle: browser history, undo and redo, caches that drop the oldest entry."
    ],
    "note": {
      "title": "Rule of thumb",
      "text": "Singly linked when you only ever go forwards. Doubly linked when you do not."
    },
    "facts": {
      "rows": [
        {
          "label": "Walk backwards",
          "active": false,
          "chips": [
            {
              "text": "cannot",
              "tone": "quiet"
            },
            {
              "text": "can",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Remove a node you hold",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Add or remove at the tail",
          "active": false,
          "chips": [
            {
              "text": "O(n)",
              "tone": "quiet"
            },
            {
              "text": "O(1)",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Pointers in every node",
          "active": true,
          "chips": [
            {
              "text": "1",
              "tone": "quiet"
            },
            {
              "text": "2",
              "tone": ""
            }
          ]
        }
      ],
      "note": "Left: singly linked. Right: doubly linked."
    }
  }
],
};
