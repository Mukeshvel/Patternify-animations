import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nfind(x):\n    while x has a parent:\n        x ← its parent\n    return x                 // the root names the group\n\nunion(x, y):\n    a ← find(x)\n    b ← find(y)\n    if a ≠ b: make a the parent of b\n\nfind, with path compression(x):\n    root ← find(x)\n    point everything on the way straight at root\n    return root\n";

export const unionFindLesson = {
  id: "union-find",
  title: "Union-Find",
  createScene: (container) => createPlaceholderScene(container, "Union-Find"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Who is with whom")],
  steps: [
  {
    "label": "Are these two connected?",
    "kind": "Problem",
    "body": [
      "Connections arrive one at a time: A with B, C with D… At any moment you may be asked whether two items are connected, directly or through others.",
      "Searching the graph for every question is too slow. <strong>Union-find</strong> keeps track of the groups themselves. To begin with, every item is a group of one."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups",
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
          "label": "How many",
          "value": 6
        }
      ],
      "note": "Each item is its own group."
    }
  },
  {
    "label": "Union",
    "kind": "Union",
    "body": [
      "To join two groups, point one item at the other. B now points at A; D at C; F at E.",
      "An item that points at nothing is a <strong>root</strong>, and the root is the name of its group. Three roots, so three groups."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups",
          "chips": [
            {
              "text": "A B"
            },
            {
              "text": "C D"
            },
            {
              "text": "E F"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": 3
        }
      ]
    },
    "lines": [
      6,
      7,
      8,
      9
    ]
  },
  {
    "label": "Find",
    "kind": "Find",
    "body": [
      "Which group is D in? Follow its arrow until there are no more: D leads to C, and C is a root. D’s group is C.",
      "B’s arrow leads to A. Different roots, so B and D are <strong>not</strong> connected. That is the whole test."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups",
          "chips": [
            {
              "text": "A B"
            },
            {
              "text": "C D"
            },
            {
              "text": "E F"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": 3
        }
      ]
    },
    "lines": [
      1,
      2,
      3,
      4
    ]
  },
  {
    "label": "Join two groups",
    "kind": "Union",
    "body": [
      "Now connect B and D. Find both roots, A and C, and point one at the other.",
      "One arrow moved four items into the same group. Nobody was relabelled: B and D never pointed at each other, and they are connected all the same."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups",
          "chips": [
            {
              "text": "A B C D"
            },
            {
              "text": "E F"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": 2
        }
      ]
    },
    "lines": [
      6,
      7,
      8,
      9
    ]
  },
  {
    "label": "The chains grow",
    "kind": "Find",
    "body": [
      "Ask about D again. Its path to the root is now two arrows long: D, C, A.",
      "Every union can make some paths longer. Left alone, a group can become one long chain, and find slows to a walk."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups",
          "chips": [
            {
              "text": "A B C D"
            },
            {
              "text": "E F"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": 2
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
    "label": "Path compression",
    "kind": "Speed-up",
    "body": [
      "The fix costs almost nothing. Having walked from D to the root, point D <em>straight at it</em>. Next time, D is one step from the answer.",
      "Each find flattens the path it used, so the trees stay shallow by themselves."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "With this and one more small trick, find and union are as good as O(1) each."
    },
    "facts": {
      "rows": [
        {
          "label": "Groups",
          "chips": [
            {
              "text": "A B C D"
            },
            {
              "text": "E F"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": 2
        }
      ],
      "note": "Used for networks, clustering, and building spanning trees."
    },
    "lines": [
      11,
      12,
      13,
      14
    ]
  }
],
};
