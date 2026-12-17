import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nlca(node, p, q):\n    if node is nothing, or is p, or is q:\n        return node\n    left ← lca(node.left, p, q)\n    right ← lca(node.right, p, q)\n    if both found something:\n        return node            // p and q are on different sides\n    return whichever one did\n";

export const lowestCommonAncestorLesson = {
  id: "lowest-common-ancestor",
  title: "Lowest Common Ancestor",
  createScene: (container) => createPlaceholderScene(container, "Lowest Common Ancestor"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The question")],
  steps: [
  {
    "label": "Where two paths join",
    "kind": "Problem",
    "body": [
      "In a family tree, who is the closest ancestor two people share? In a folder tree, what is the smallest folder that contains two files?",
      "Both are the same question: the <strong>lowest common ancestor</strong> of two nodes."
    ],
    "facts": {
      "rows": [
        {
          "label": "The two nodes",
          "value": "–"
        },
        {
          "label": "Lowest common ancestor",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Ancestors",
    "kind": "Concept",
    "body": [
      "A node’s ancestors are everything on the way from it up to the root. For D that is B, then A.",
      "Every node counts as an ancestor of itself."
    ],
    "facts": {
      "rows": [
        {
          "label": "The two nodes",
          "value": "–"
        },
        {
          "label": "Lowest common ancestor",
          "value": "–",
          "active": true
        }
      ],
      "note": "D’s ancestors: D, B, A."
    }
  },
  {
    "label": "The first one they share",
    "kind": "Answer",
    "body": [
      "Take D and G. D’s ancestors are D, B, A. G’s are G, C, A. Going up from each, the first node on both lists is A.",
      "D is in A’s left subtree and G in its right. That is the test: the lowest common ancestor is where the two nodes fall on <em>different sides</em>."
    ],
    "facts": {
      "rows": [
        {
          "label": "The two nodes",
          "value": "D and G"
        },
        {
          "label": "Lowest common ancestor",
          "value": "A",
          "active": true
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "Lower down",
    "kind": "Answer",
    "body": [
      "Now D and E. Both are under B, one on each side of it. So B is their lowest common ancestor. A is also a common ancestor, but it is not the lowest."
    ],
    "facts": {
      "rows": [
        {
          "label": "The two nodes",
          "value": "D and E"
        },
        {
          "label": "Lowest common ancestor",
          "value": "B",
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
    "label": "One above the other",
    "kind": "Edge case",
    "body": [
      "What about B and E? E is underneath B, so B is an ancestor of both, itself included. The answer is B.",
      "The search stops as soon as it reaches either node: whatever is below it cannot change the answer."
    ],
    "facts": {
      "rows": [
        {
          "label": "The two nodes",
          "value": "B and E"
        },
        {
          "label": "Lowest common ancestor",
          "value": "B",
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
    "label": "One walk of the tree",
    "kind": "Result",
    "body": [
      "A single depth-first walk answers it: each node reports upward whether one of the two was found beneath it, and the first node to hear from both sides is the answer.",
      "In a binary search tree it is easier still: walk down from the root until the two values fall on opposite sides."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) in any tree, O(height) in a search tree."
    },
    "facts": {
      "rows": [
        {
          "label": "The two nodes",
          "value": "D and G"
        },
        {
          "label": "Lowest common ancestor",
          "value": "A",
          "active": true
        }
      ]
    }
  }
],
};
