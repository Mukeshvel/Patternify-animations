import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nsearch(node, x):\n    if node is nothing: return not found\n    if x = node.value: return node\n    if x < node.value: return search(node.left, x)\n    return search(node.right, x)\n\ninsert(node, x):\n    if node is nothing: return a new node holding x\n    if x < node.value: node.left ← insert(node.left, x)\n    else: node.right ← insert(node.right, x)\n    return node\n";

export const binarySearchTreesLesson = {
  id: "binary-search-trees",
  title: "Binary Search Trees",
  createScene: (container) => createPlaceholderScene(container, "Binary Search Trees"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Work done")],
  steps: [
  {
    "label": "Smaller left, bigger right",
    "kind": "Concept",
    "body": [
      "A <strong>binary search tree</strong> is a binary tree with one rule. At every node, everything in its left subtree is smaller and everything in its right subtree is bigger.",
      "Check it: left of 50 are 20, 30, 40. Right of it are 60, 70, 80. The same holds at 30 and at 70."
    ],
    "note": {
      "title": "Notice",
      "text": "The rule covers whole subtrees, not just the two children."
    },
    "facts": {
      "rows": [
        {
          "label": "Nodes in the tree",
          "value": 7
        },
        {
          "label": "Nodes looked at",
          "value": "–",
          "active": false
        }
      ]
    }
  },
  {
    "label": "Search",
    "kind": "Operation",
    "body": [
      "To find 60, start at the root and compare. 60 is bigger than 50, so it can only be on the right: the entire left half is ruled out at once.",
      "60 is smaller than 70, so go left. There it is. Three nodes looked at, out of seven."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "One comparison per level: O(height). In a well-shaped tree that is O(log n)."
    },
    "facts": {
      "rows": [
        {
          "label": "Nodes in the tree",
          "value": 7
        },
        {
          "label": "Nodes looked at",
          "value": 3,
          "active": true
        }
      ],
      "note": "It is binary search, with the halving built into the shape."
    },
    "lines": [
      3,
      4,
      5
    ]
  },
  {
    "label": "A miss",
    "kind": "Operation",
    "body": [
      "Look for 45. Left at 50, right at 30, right at 40, and there is no node there.",
      "That empty place is the only one 45 could have been in, so it is not in the tree. No need to look anywhere else."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes in the tree",
          "value": 7
        },
        {
          "label": "Nodes looked at",
          "value": 3,
          "active": true
        }
      ]
    },
    "lines": [
      2,
      4,
      5
    ]
  },
  {
    "label": "Insert",
    "kind": "Operation",
    "body": [
      "Inserting is searching, then filling the gap. The search for 45 ended at an empty place below 40: that is exactly where 45 belongs.",
      "A new node always goes in as a leaf. Nothing else has to move."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes in the tree",
          "value": 8
        },
        {
          "label": "Nodes looked at",
          "value": 3,
          "active": true
        }
      ]
    },
    "lines": [
      8,
      9,
      10
    ]
  },
  {
    "label": "In order means sorted",
    "kind": "Property",
    "body": [
      "Walk the tree in-order: left subtree, node, right subtree. Because smaller is always left, the values come out from smallest to largest.",
      "So a binary search tree is a sorted collection that is also quick to search and to add to."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes in the tree",
          "value": 8
        },
        {
          "label": "Nodes looked at",
          "value": "–",
          "active": false
        }
      ],
      "note": "20 30 40 45 50 60 70 80"
    }
  },
  {
    "label": "It depends on the shape",
    "kind": "Watch out",
    "body": [
      "Now build a tree by inserting 10, 20, 30, 40 in that order. Each is bigger than everything before it, so each goes to the right of the last.",
      "It obeys the rule, and it is useless: a linked list with extra pointers. Searching it is O(n)."
    ],
    "note": {
      "title": "Next",
      "text": "Keeping a tree short however the values arrive is what balanced trees are for."
    },
    "facts": {
      "rows": [
        {
          "label": "Nodes in the tree",
          "value": 4
        },
        {
          "label": "Nodes looked at",
          "value": 4,
          "active": true
        }
      ],
      "note": "Finding 40 looks at every node."
    }
  }
],
};
