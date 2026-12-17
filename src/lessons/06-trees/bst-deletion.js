import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ndelete(node):\n    if it has no children:\n        unhook it\n    else if it has one child:\n        put that child in its place\n    else:\n        next ← the smallest node in its right subtree\n        copy next's value into the node\n        delete next              // which has at most one child\n";

export const bstDeletionLesson = {
  id: "bst-deletion",
  title: "BST Deletion",
  createScene: (container) => createPlaceholderScene(container, "BST Deletion"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Removing a node")],
  steps: [
  {
    "label": "Three cases",
    "kind": "Problem",
    "body": [
      "Taking a value out of a binary search tree is harder than putting one in, because the hole has to be filled without breaking the order.",
      "What to do depends on how many children the node has: none, one or two."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 8
        },
        {
          "label": "This case",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "No children",
    "kind": "Case one",
    "body": [
      "20 is a leaf. Nothing hangs below it, so nothing can be disturbed: unhook it from its parent and it is gone."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 7
        },
        {
          "label": "This case",
          "value": "a leaf",
          "active": true
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "One child",
    "kind": "Case two",
    "body": [
      "60 has a single child, 65. Everything under 60 already belongs on that side of 70, so the child can simply move up into its place."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 6
        },
        {
          "label": "This case",
          "value": "one child",
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "Two children: find a stand-in",
    "kind": "Case three",
    "body": [
      "Now delete 50, the root. It has two subtrees and only one place for them to hang.",
      "So the node is kept and its <em>value</em> replaced, with the next value up in order: go right once, then left as far as possible. That is 65. It is bigger than everything on the left and smaller than everything else on the right."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 6
        },
        {
          "label": "This case",
          "value": "two children",
          "active": true
        }
      ]
    },
    "lines": [
      7
    ]
  },
  {
    "label": "Swap it in",
    "kind": "Case three",
    "body": [
      "65 takes the root’s place. The stand-in was itself easy to remove: being the leftmost of its subtree, it had no left child, so it was one of the first two cases."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 5
        },
        {
          "label": "This case",
          "value": "two children",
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
    "label": "Still in order",
    "kind": "Result",
    "body": [
      "Walk what is left in order: 30, 40, 65, 70, 80. Still sorted, so it is still a search tree.",
      "Each case walked at most one path down the tree."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(height), like search and insert."
    },
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 5
        },
        {
          "label": "This case",
          "value": "–",
          "active": true
        }
      ],
      "note": "Three removed, order intact."
    }
  }
],
};
