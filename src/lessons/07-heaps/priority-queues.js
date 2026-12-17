import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\npush(item, priority):\n    insert it into the heap\n\npop():\n    take the smallest from the heap\n    return it\n\npeek():\n    return the root, leaving it there\n";

export const priorityQueuesLesson = {
  id: "priority-queues",
  title: "Priority Queues",
  createScene: (container) => createPlaceholderScene(container, "Priority Queues"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Who goes next")],
  steps: [
  {
    "label": "Most urgent first",
    "kind": "Concept",
    "body": [
      "An ordinary queue serves whoever has waited longest. A hospital does not work like that: the most urgent case is seen first, whenever it arrived.",
      "A <strong>priority queue</strong> does the same. Every item has a priority, and the one that comes out is always the most urgent: here, the smallest number."
    ],
    "note": {
      "title": "How it is built",
      "text": "A priority queue says what it does. A heap is the usual way of doing it."
    },
    "facts": {
      "rows": [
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
              "text": 4
            }
          ]
        },
        {
          "label": "Served",
          "chips": [
            {
              "text": "nobody yet",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Waiting is listed in the order they arrived."
    }
  },
  {
    "label": "Push: a routine case",
    "kind": "Push",
    "body": [
      "A patient with priority 6 arrives. Less urgent than everyone already waiting, so after one comparison with its parent it stays at the bottom.",
      "Nothing else moved."
    ],
    "facts": {
      "rows": [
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
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "Served",
          "chips": [
            {
              "text": "nobody yet",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Waiting is listed in the order they arrived."
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Push: an emergency",
    "kind": "Push",
    "body": [
      "Now a priority 1 arrives, last of all. It starts at the bottom like anyone else, but it is more urgent than its parent, 5, so they swap."
    ],
    "facts": {
      "rows": [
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
              "text": 4
            },
            {
              "text": 6
            },
            {
              "text": 1
            }
          ]
        },
        {
          "label": "Served",
          "chips": [
            {
              "text": "nobody yet",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Waiting is listed in the order they arrived."
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Straight to the front",
    "kind": "Push",
    "body": [
      "And it is more urgent than 3, so they swap too. Two swaps, and the last to arrive is the next to be served.",
      "It did not push past everyone. It only compared itself with the two nodes on its own path to the root."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(log n): one comparison per level, however many are waiting."
    },
    "facts": {
      "rows": [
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
              "text": 4
            },
            {
              "text": 6
            },
            {
              "text": 1
            }
          ]
        },
        {
          "label": "Served",
          "chips": [
            {
              "text": "nobody yet",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Waiting is listed in the order they arrived."
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Pop",
    "kind": "Pop",
    "body": [
      "<strong>pop()</strong> takes the root: priority 1 is served. The last item, 5, fills the gap and sifts down past 3.",
      "The heap has put the next most urgent case on top by itself. That is 3, which arrived before nearly everyone."
    ],
    "facts": {
      "rows": [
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
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "Served",
          "chips": [
            {
              "text": 1,
              "tone": "best"
            }
          ]
        }
      ],
      "note": "Waiting is listed in the order they arrived."
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "Why a heap",
    "kind": "Trade-off",
    "body": [
      "You could keep the waiting list unsorted: adding is instant, but finding the most urgent means checking everyone. Or keep it sorted: the most urgent is at the front, but every arrival has to be slotted in.",
      "A heap is quick at both, because it keeps only as much order as the job needs."
    ],
    "note": {
      "title": "Where you meet them",
      "text": "Operating-system schedulers, event simulations, and the shortest-path search later in this course."
    },
    "facts": {
      "rows": [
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
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "Served",
          "chips": [
            {
              "text": 1,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Unsorted list",
          "active": false,
          "chips": [
            {
              "text": "push O(1)",
              "tone": "quiet"
            },
            {
              "text": "pop O(n)",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Sorted list",
          "active": false,
          "chips": [
            {
              "text": "push O(n)",
              "tone": "quiet"
            },
            {
              "text": "pop O(1)",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Heap",
          "active": true,
          "chips": [
            {
              "text": "push O(log n)",
              "tone": "best"
            },
            {
              "text": "pop O(log n)",
              "tone": "best"
            }
          ]
        }
      ],
      "note": "Both jobs matter, so the heap wins."
    }
  }
],
};
