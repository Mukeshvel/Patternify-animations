import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nwalk(node):\n    if node is nothing: return\n    visit node             // here: pre-order\n    walk(node.left)\n    visit node             // here: in-order\n    walk(node.right)\n    visit node             // here: post-order\n\nlevel_order(root):\n    put root in a queue\n    while the queue is not empty:\n        take a node from the front, visit it\n        put its children at the back\n";

export const treeTraversalsLesson = {
  id: "tree-traversals",
  title: "Tree Traversals",
  createScene: (container) => createPlaceholderScene(container, "Tree Traversals"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Orders of visiting")],
  steps: [
  {
    "label": "Visit every node",
    "kind": "Problem",
    "body": [
      "A list has one obvious order to read it in. A tree does not: at every node there are two ways to go.",
      "A <strong>traversal</strong> is a rule for visiting every node exactly once. There are four standard ones, and they differ only in <em>when</em> each node gets its turn."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pre-order",
          "value": "–",
          "active": false
        },
        {
          "label": "In-order",
          "value": "–",
          "active": false
        },
        {
          "label": "Post-order",
          "value": "–",
          "active": false
        },
        {
          "label": "Level-order",
          "value": "–",
          "active": false
        }
      ],
      "note": "Seven nodes, many possible orders."
    }
  },
  {
    "label": "Pre-order",
    "kind": "Depth first",
    "body": [
      "Walk the tree depth first: down the left as far as possible, back up, then down the right.",
      "<strong>Pre-order</strong> counts a node the moment the walk first reaches it, before either subtree. Parents always come before their children."
    ],
    "note": {
      "title": "Good for",
      "text": "Copying a tree, or writing it out: you meet each parent before you need to attach its children."
    },
    "facts": {
      "rows": [
        {
          "label": "Pre-order",
          "value": "A B D E C F G",
          "active": true
        },
        {
          "label": "In-order",
          "value": "–",
          "active": false
        },
        {
          "label": "Post-order",
          "value": "–",
          "active": false
        },
        {
          "label": "Level-order",
          "value": "–",
          "active": false
        }
      ]
    },
    "lines": [
      3,
      4,
      6
    ]
  },
  {
    "label": "In-order",
    "kind": "Depth first",
    "body": [
      "The walk is exactly the same. Watch the cursor: it takes the same path round the tree.",
      "<strong>In-order</strong> counts a node on the way back up from its left subtree, before going down the right: left, node, right."
    ],
    "note": {
      "title": "Good for",
      "text": "A binary search tree: in-order visits its values from smallest to largest."
    },
    "facts": {
      "rows": [
        {
          "label": "Pre-order",
          "value": "A B D E C F G",
          "active": false
        },
        {
          "label": "In-order",
          "value": "D B E A F C G",
          "active": true
        },
        {
          "label": "Post-order",
          "value": "–",
          "active": false
        },
        {
          "label": "Level-order",
          "value": "–",
          "active": false
        }
      ]
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "Post-order",
    "kind": "Depth first",
    "body": [
      "Same walk a third time. <strong>Post-order</strong> counts a node only when the walk is leaving it for good, after both subtrees are done.",
      "Children always come before their parent, and the root comes last."
    ],
    "note": {
      "title": "Good for",
      "text": "Deleting a tree, or adding up sizes: a node is handled once everything under it is finished."
    },
    "facts": {
      "rows": [
        {
          "label": "Pre-order",
          "value": "A B D E C F G",
          "active": false
        },
        {
          "label": "In-order",
          "value": "D B E A F C G",
          "active": false
        },
        {
          "label": "Post-order",
          "value": "D E B F G C A",
          "active": true
        },
        {
          "label": "Level-order",
          "value": "–",
          "active": false
        }
      ]
    },
    "lines": [
      4,
      6,
      7
    ]
  },
  {
    "label": "Level-order",
    "kind": "Breadth first",
    "body": [
      "The fourth order does not follow the branches at all. It reads the tree like a page: top level first, each level left to right.",
      "It needs a <strong>queue</strong> to remember whose children are next, where the depth-first walks use the call stack."
    ],
    "note": {
      "title": "Good for",
      "text": "Finding the nearest thing to the root: it reaches closer nodes before farther ones."
    },
    "facts": {
      "rows": [
        {
          "label": "Pre-order",
          "value": "A B D E C F G",
          "active": false
        },
        {
          "label": "In-order",
          "value": "D B E A F C G",
          "active": false
        },
        {
          "label": "Post-order",
          "value": "D E B F G C A",
          "active": false
        },
        {
          "label": "Level-order",
          "value": "A B C D E F G",
          "active": true
        }
      ]
    },
    "lines": [
      9,
      10,
      11,
      12,
      13
    ]
  }
],
};
