import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nnode:\n    value\n    left       // another node, or nothing\n    right      // another node, or nothing\n\ntree:\n    root       // the one node with no parent\n";

export const binaryTreesLesson = {
  id: "binary-trees",
  title: "Binary Trees",
  createScene: (container) => createPlaceholderScene(container, "Binary Trees"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("This tree")],
  steps: [
  {
    "label": "One node, two children",
    "kind": "Concept",
    "body": [
      "A linked-list node points at one other node. Give a node <strong>two</strong> pointers, <em>left</em> and <em>right</em>, and the list becomes a tree.",
      "A is the <strong>root</strong>: the one node nothing points at. B and C are its <strong>children</strong>, and A is their <strong>parent</strong>."
    ],
    "note": {
      "title": "Picture it",
      "text": "A family tree drawn with the oldest ancestor at the top."
    },
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 3
        },
        {
          "label": "Leaves",
          "detail": "no children",
          "value": 2
        },
        {
          "label": "Height",
          "detail": "longest way down",
          "value": 1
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
    "label": "It keeps branching",
    "kind": "Concept",
    "body": [
      "Each child can have two children of its own, and so on down.",
      "A node with no children is a <strong>leaf</strong>. D, E, F and G are the leaves here: every way down from the root ends at one."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 7
        },
        {
          "label": "Leaves",
          "detail": "no children",
          "value": 4
        },
        {
          "label": "Height",
          "detail": "longest way down",
          "value": 2
        }
      ]
    }
  },
  {
    "label": "Depth and height",
    "kind": "Measure",
    "body": [
      "A node’s <strong>depth</strong> is how many branches lie between it and the root. The root is at depth 0, its children at depth 1.",
      "The tree’s <strong>height</strong> is the depth of its deepest leaf: here, 2. Most of what a tree costs to use depends on its height."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 7
        },
        {
          "label": "Leaves",
          "detail": "no children",
          "value": 4
        },
        {
          "label": "Height",
          "detail": "longest way down",
          "value": 2
        }
      ]
    }
  },
  {
    "label": "Trees inside trees",
    "kind": "Concept",
    "body": [
      "Look only at B and everything below it. That is a tree too, with B as its root: a <strong>subtree</strong>.",
      "Every node is the root of its own subtree. This is why so much tree code is recursive: do the job for a node, then for its left subtree, then its right."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 3
        },
        {
          "label": "Leaves",
          "detail": "no children",
          "value": 2
        },
        {
          "label": "Height",
          "detail": "longest way down",
          "value": 1
        }
      ],
      "note": "Counting only the subtree under B."
    }
  },
  {
    "label": "How much fits",
    "kind": "Growth",
    "body": [
      "Every level can hold twice as many nodes as the one above: 1, 2, 4, 8. One more level roughly doubles the whole tree.",
      "So a full tree of height 3 holds 15 nodes, and one of height 20 holds over two million. A lot of data is only a few steps from the root."
    ],
    "note": {
      "title": "Remember",
      "icon": "bolt",
      "text": "n nodes can fit in a height of about log₂ n. That is where tree speed comes from."
    },
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 15
        },
        {
          "label": "Leaves",
          "detail": "no children",
          "value": 8
        },
        {
          "label": "Height",
          "detail": "longest way down",
          "value": 3
        }
      ]
    }
  },
  {
    "label": "Not always tidy",
    "kind": "Watch out",
    "body": [
      "Nothing says a binary tree must be full. “Binary” only promises <em>at most</em> two children.",
      "This one has five nodes and is as tall as the fifteen-node tree was. Taken to the extreme, with one child everywhere, a tree is just a linked list."
    ],
    "facts": {
      "rows": [
        {
          "label": "Nodes",
          "value": 5
        },
        {
          "label": "Leaves",
          "detail": "no children",
          "value": 2
        },
        {
          "label": "Height",
          "detail": "longest way down",
          "value": 3
        }
      ],
      "note": "Same height, a third of the nodes."
    }
  }
],
};
