import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nbfs(start):\n    mark start as seen, put it in a queue\n    while the queue is not empty:\n        node ← take the front of the queue\n        for each neighbour of node:\n            if it has not been seen:\n                mark it as seen\n                put it at the back of the queue\n";

export const breadthFirstSearchLesson = {
  id: "breadth-first-search",
  title: "Breadth-First Search",
  createScene: (container) => createPlaceholderScene(container, "Breadth-First Search"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Waiting their turn")],
  steps: [
  {
    "label": "Nearest first",
    "kind": "Problem",
    "body": [
      "Starting from A, visit every node that can be reached. A graph has no order of its own, so the search has to choose one.",
      "<strong>Breadth-first search</strong> goes outwards in rings: everything one edge away, then everything two away, and so on. It is how a ripple spreads."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queue",
          "detail": "front first",
          "chips": [
            {
              "text": "empty",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "The first ring",
    "kind": "Step",
    "body": [
      "A is at distance 0. Look at each of its neighbours: B and C have not been seen, so mark them and put them in a <strong>queue</strong>.",
      "The number on a node is how many edges it is from A."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queue",
          "detail": "front first",
          "chips": [
            {
              "text": "B",
              "tone": "best"
            },
            {
              "text": "C",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "A"
            }
          ]
        }
      ]
    },
    "lines": [
      2,
      5,
      6,
      7,
      8
    ]
  },
  {
    "label": "The queue keeps the order",
    "kind": "Step",
    "body": [
      "B is at the front, so B goes next. Its unseen neighbours, D and E, are two edges from A. They join the <em>back</em> of the queue, behind C.",
      "Because it is a queue, everything at distance 1 is dealt with before anything at distance 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queue",
          "detail": "front first",
          "chips": [
            {
              "text": "C",
              "tone": "best"
            },
            {
              "text": "D",
              "tone": ""
            },
            {
              "text": "E",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            }
          ]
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
    "label": "Seen means skip",
    "kind": "Step",
    "body": [
      "C’s turn. One neighbour, A, is already seen, so it is skipped. The other, F, is new.",
      "Marking nodes as seen is what stops the search going round in circles, and what makes sure each node is handled once."
    ],
    "facts": {
      "rows": [
        {
          "label": "Queue",
          "detail": "front first",
          "chips": [
            {
              "text": "D",
              "tone": "best"
            },
            {
              "text": "E",
              "tone": ""
            },
            {
              "text": "F",
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        }
      ]
    },
    "lines": [
      6
    ]
  },
  {
    "label": "Fewest edges",
    "kind": "Result",
    "body": [
      "D, E and F have no unseen neighbours, so the queue empties and the search is over. The edge between E and F was never needed.",
      "Every node now carries its distance from A, and the coloured edges are the shortest routes. In a graph without weights, breadth-first search <em>is</em> the shortest-path algorithm."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V + E): each node enters the queue once, and each edge is looked at twice."
    },
    "facts": {
      "rows": [
        {
          "label": "Queue",
          "detail": "front first",
          "chips": [
            {
              "text": "empty",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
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
          ]
        }
      ],
      "note": "Visited in order of distance."
    }
  }
],
};
