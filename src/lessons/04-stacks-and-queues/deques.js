import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\npush_front(x):\n    put x at the front\n\npush_back(x):\n    put x at the back\n\npop_front():\n    take the front item off, return it\n\npop_back():\n    take the back item off, return it\n\nis_palindrome(word):\n    put every letter in a deque\n    while more than one is left:\n        if pop_front() ≠ pop_back(): return no\n    return yes\n";

export const dequesLesson = {
  id: "deques",
  title: "Deques",
  createScene: (container) => createPlaceholderScene(container, "Deques"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("At a glance")],
  steps: [
  {
    "label": "Open at both ends",
    "kind": "Concept",
    "body": [
      "A stack lets you in and out at one end. A queue lets you in at one end and out at the other. A <strong>deque</strong> (say “deck”) is a double-ended queue: you can add or remove at <em>either</em> end.",
      "It has a front and a back, and a way in and out at each."
    ],
    "note": {
      "title": "Picture it",
      "text": "A train: carriages can be coupled or uncoupled at either end, never in the middle."
    },
    "facts": {
      "rows": [
        {
          "label": "push_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "push_back()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_back()",
          "value": "O(1)",
          "active": false
        }
      ],
      "note": "Nothing in the middle is ever touched."
    }
  },
  {
    "label": "push_back",
    "kind": "Operation",
    "body": [
      "<strong>push_back(10)</strong> adds at the back. 10 becomes the new back; nothing else moves.",
      "So far this is just a queue’s enqueue."
    ],
    "facts": {
      "rows": [
        {
          "label": "push_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "push_back()",
          "value": "O(1)",
          "active": true
        },
        {
          "label": "pop_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_back()",
          "value": "O(1)",
          "active": false
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "push_front",
    "kind": "Operation",
    "body": [
      "<strong>push_front(50)</strong> adds at the other end, in front of everything.",
      "A queue cannot do this: nobody is allowed to join at the front of a line."
    ],
    "facts": {
      "rows": [
        {
          "label": "push_front()",
          "value": "O(1)",
          "active": true
        },
        {
          "label": "push_back()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_back()",
          "value": "O(1)",
          "active": false
        }
      ]
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "pop_front",
    "kind": "Operation",
    "body": [
      "<strong>pop_front()</strong> takes the front item off and hands it back.",
      "50 went in at the front and came straight back out of it. Use only this end and a deque behaves as a <strong>stack</strong>."
    ],
    "facts": {
      "rows": [
        {
          "label": "push_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "push_back()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_front()",
          "value": "O(1)",
          "active": true
        },
        {
          "label": "pop_back()",
          "value": "O(1)",
          "active": false
        }
      ],
      "note": "In and out at one end: last in, first out."
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "pop_back",
    "kind": "Operation",
    "body": [
      "<strong>pop_back()</strong> takes from the back instead.",
      "Push at one end and pop at the other and it is a <strong>queue</strong>. A deque is both, and every one of its four operations is O(1)."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "Only the ends change, so the length of the deque never matters."
    },
    "facts": {
      "rows": [
        {
          "label": "push_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "push_back()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_front()",
          "value": "O(1)",
          "active": false
        },
        {
          "label": "pop_back()",
          "value": "O(1)",
          "active": true
        }
      ],
      "note": "In at one end, out at the other: first in, first out."
    },
    "lines": [
      10,
      11
    ]
  },
  {
    "label": "Using both ends",
    "kind": "Example",
    "body": [
      "Some jobs need both ends at once. Is LEVEL a <strong>palindrome</strong>, a word that reads the same backwards?",
      "Put its letters in a deque. If it is one, the letter at the front must always match the letter at the back."
    ],
    "facts": {
      "rows": [
        {
          "label": "From the front",
          "value": "–"
        },
        {
          "label": "From the back",
          "value": "–"
        },
        {
          "label": "Letters left",
          "value": 5
        }
      ]
    },
    "lines": [
      13,
      14
    ]
  },
  {
    "label": "Compare the ends",
    "kind": "Example",
    "body": [
      "Pop one letter from each end and compare them. L and L: they match, so carry on with what is left.",
      "Neither pop had to search for anything. Each took one step."
    ],
    "facts": {
      "rows": [
        {
          "label": "From the front",
          "value": "L"
        },
        {
          "label": "From the back",
          "value": "L"
        },
        {
          "label": "Letters left",
          "value": 3
        }
      ],
      "note": "They match."
    },
    "lines": [
      15,
      16
    ]
  },
  {
    "label": "Until one is left",
    "kind": "Result",
    "body": [
      "Again: E and E. They match too. One letter is left, and a single letter has nothing to disagree with.",
      "LEVEL is a palindrome, found by working inwards from both ends."
    ],
    "note": {
      "title": "Where you meet them",
      "text": "Undo histories with a size limit, sliding-window maximums, schedulers that take work from either end."
    },
    "facts": {
      "rows": [
        {
          "label": "From the front",
          "value": "E"
        },
        {
          "label": "From the back",
          "value": "E"
        },
        {
          "label": "Letters left",
          "value": 1
        }
      ],
      "note": "LEVEL is a palindrome."
    },
    "lines": [
      15,
      16,
      17
    ]
  }
],
};
