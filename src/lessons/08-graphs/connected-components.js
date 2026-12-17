import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ncomponents(graph):\n    count ← 0\n    for each node:\n        if it has no label yet:\n            count ← count + 1\n            spread out from it, labelling\n                everything reached with count\n    return count\n";

export const connectedComponentsLesson = {
  id: "connected-components",
  title: "Connected Components",
  createScene: (container) => createPlaceholderScene(container, "Connected Components"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The pieces")],
  steps: [
  {
    "label": "How many pieces?",
    "kind": "Problem",
    "body": [
      "A graph need not be all in one piece. This one clearly is not, but a program cannot see that at a glance: it has only a list of edges.",
      "Each piece, in which every node can reach every other, is a <strong>connected component</strong>."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups found",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Spread from any node",
    "kind": "Step",
    "body": [
      "Pick a node that has no label, A, and search outwards from it: breadth-first or depth-first, either will do. Everything reached gets the label 1.",
      "The search stops by itself when the piece runs out."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups found",
          "chips": [
            {
              "text": "A B C"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": 1
        }
      ]
    },
    "lines": [
      3,
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Find the next unlabelled one",
    "kind": "Step",
    "body": [
      "Carry on down the list of nodes. B and C are already labelled, so skip them. D is not: it starts piece 2, and the search from it finds E."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups found",
          "chips": [
            {
              "text": "A B C"
            },
            {
              "text": "D E"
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
      3,
      4,
      5
    ]
  },
  {
    "label": "A piece of one",
    "kind": "Step",
    "body": [
      "F has no label and no edges. It is a component all by itself: piece 3."
    ],
    "facts": {
      "rows": [
        {
          "label": "Groups found",
          "chips": [
            {
              "text": "A B C"
            },
            {
              "text": "D E"
            },
            {
              "text": "F"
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
      5
    ]
  },
  {
    "label": "The paint bucket",
    "kind": "Result",
    "body": [
      "Three pieces. Every node was labelled once and every edge looked at twice.",
      "On a grid, where a cell’s neighbours are the cells beside it, this is <strong>flood fill</strong>: the paint-bucket tool, counting islands on a map, finding the rooms in a floor plan."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V + E). Union-find answers the same question when edges arrive one at a time."
    },
    "facts": {
      "rows": [
        {
          "label": "Groups found",
          "chips": [
            {
              "text": "A B C"
            },
            {
              "text": "D E"
            },
            {
              "text": "F"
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
      8
    ]
  }
],
};
