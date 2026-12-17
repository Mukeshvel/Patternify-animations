import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nshortest_paths(start):\n    best[start] ← 0, all the others ← ∞\n    while some node is not settled:\n        node ← the nearest unsettled node\n        settle it\n        for each neighbour, by an edge w:\n            if best[node] + w < best[neighbour]:\n                best[neighbour] ← best[node] + w\n";

export const shortestPathsLesson = {
  id: "shortest-paths",
  title: "Shortest Paths",
  createScene: (container) => createPlaceholderScene(container, "Shortest Paths"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Best known distance from A")],
  steps: [
  {
    "label": "Not all edges are equal",
    "kind": "Problem",
    "body": [
      "When edges have weights, the fewest edges is no longer the shortest way. A to B direct costs 4. A to C to B is two edges, and costs 3.",
      "<strong>Dijkstra’s algorithm</strong> finds the cheapest route from one node to every other. It is breadth-first search that pays attention to cost."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "",
          "value": "–",
          "active": false
        },
        {
          "label": "B",
          "detail": "",
          "value": "–",
          "active": false
        },
        {
          "label": "C",
          "detail": "",
          "value": "–",
          "active": false
        },
        {
          "label": "D",
          "detail": "",
          "value": "–",
          "active": false
        },
        {
          "label": "E",
          "detail": "",
          "value": "–",
          "active": false
        }
      ]
    }
  },
  {
    "label": "Best guesses",
    "kind": "Setup",
    "body": [
      "Give every node a best known distance from A. A itself is 0. Nothing else has been reached, so everything else starts at infinity.",
      "These are guesses that can only get better. The work is improving them until they are right."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "detail": "",
          "value": "∞",
          "active": false
        },
        {
          "label": "C",
          "detail": "",
          "value": "∞",
          "active": false
        },
        {
          "label": "D",
          "detail": "",
          "value": "∞",
          "active": false
        },
        {
          "label": "E",
          "detail": "",
          "value": "∞",
          "active": false
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Settle the nearest",
    "kind": "Step",
    "body": [
      "The unsettled node with the smallest distance is A, at 0. Nothing can be closer, so 0 is final: A is <strong>settled</strong>.",
      "Now try each edge out of A. B can be reached for 4 and C for 1, both better than infinity."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "settled",
          "value": 0,
          "active": true
        },
        {
          "label": "B",
          "detail": "",
          "value": 4,
          "active": false
        },
        {
          "label": "C",
          "detail": "",
          "value": 1,
          "active": false
        },
        {
          "label": "D",
          "detail": "",
          "value": "∞",
          "active": false
        },
        {
          "label": "E",
          "detail": "",
          "value": "∞",
          "active": false
        }
      ]
    },
    "lines": [
      4,
      5,
      6,
      7,
      8
    ]
  },
  {
    "label": "A better way round",
    "kind": "Step",
    "body": [
      "The nearest unsettled node is now C, at 1, so settle it. From C, B costs 1 + 2 = 3. That beats the 4 it had, so B’s guess improves and its route changes.",
      "E is reached for the first time: 1 + 7 = 8."
    ],
    "note": {
      "title": "Why settle the nearest",
      "text": "Every other route to it would go through something farther away first, so none can be shorter."
    },
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "settled",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "detail": "",
          "value": 3,
          "active": false
        },
        {
          "label": "C",
          "detail": "settled",
          "value": 1,
          "active": true
        },
        {
          "label": "D",
          "detail": "",
          "value": "∞",
          "active": false
        },
        {
          "label": "E",
          "detail": "",
          "value": 8,
          "active": false
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Outwards by cost",
    "kind": "Step",
    "body": [
      "B is next, at 3. Through B, D can be reached for 3 + 3 = 6.",
      "The settled nodes spread outwards from A in order of distance: 0, 1, 3. Next will be whichever of D and E is closer."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "settled",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "detail": "settled",
          "value": 3,
          "active": true
        },
        {
          "label": "C",
          "detail": "settled",
          "value": 1,
          "active": false
        },
        {
          "label": "D",
          "detail": "",
          "value": 6,
          "active": false
        },
        {
          "label": "E",
          "detail": "",
          "value": 8,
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
    "label": "Every distance final",
    "kind": "Result",
    "body": [
      "D settles at 6, and through it E improves once more: 6 + 1 = 7, beating the direct road from C. E settles last.",
      "The coloured edges are the cheapest route to every town. The best way to E uses four roads, and two of the six roads are not used at all."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O((V + E) log V) with a priority queue to find the nearest. Weights must not be negative."
    },
    "facts": {
      "rows": [
        {
          "label": "A",
          "detail": "settled",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "detail": "settled",
          "value": 3,
          "active": false
        },
        {
          "label": "C",
          "detail": "settled",
          "value": 1,
          "active": false
        },
        {
          "label": "D",
          "detail": "settled",
          "value": 6,
          "active": false
        },
        {
          "label": "E",
          "detail": "settled",
          "value": 7,
          "active": true
        }
      ],
      "note": "Settled nearest first."
    }
  }
],
};
