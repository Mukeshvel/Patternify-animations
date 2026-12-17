import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nprim(graph, start):\n    tree ← { start }\n    while some node is outside the tree:\n        pick the cheapest edge that joins\n            a node inside to a node outside\n        add that edge, and its outside node,\n            to the tree\n";

export const primsAlgorithmLesson = {
  id: "prims-algorithm",
  title: "Prim’s Algorithm",
  createScene: (container) => createPlaceholderScene(container, "Prim’s Algorithm"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The tree")],
  steps: [
  {
    "label": "Grow one tree",
    "kind": "Concept",
    "body": [
      "Kruskal built the spanning tree out of the cheapest edges wherever they were, and let the pieces join up. <strong>Prim’s algorithm</strong> reaches the same tree another way: start from one node and grow outward.",
      "At every step the tree is a single connected piece. The only question is which edge to grow along next."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the tree",
          "chips": [
            {
              "text": "A"
            }
          ],
          "active": true
        },
        {
          "label": "Edges kept",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Cost so far",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "The cheapest edge leaving the tree",
    "kind": "Step",
    "body": [
      "Two roads leave A: 4 to B, 1 to C. Take the cheaper, and C joins the tree.",
      "The number over each outside node is the cheapest road linking it to the tree so far. B has just improved: 2 through C beats 4 from A. D cannot be reached yet."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the tree",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            }
          ],
          "active": true
        },
        {
          "label": "Edges kept",
          "chips": [
            {
              "text": "A–C 1"
            }
          ]
        },
        {
          "label": "Cost so far",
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
    "label": "Again, from the whole tree",
    "kind": "Step",
    "body": [
      "The cheapest way out of the tree is now the 2 to B. Take it.",
      "A–B is left with both ends inside, so it can never be used: it would only close a loop. Through B, D comes within reach at 3."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the tree",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            },
            {
              "text": "B"
            }
          ],
          "active": true
        },
        {
          "label": "Edges kept",
          "chips": [
            {
              "text": "A–C 1"
            },
            {
              "text": "C–B 2"
            }
          ]
        },
        {
          "label": "Cost so far",
          "value": 3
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
    "label": "A better offer turns up",
    "kind": "Step",
    "body": [
      "D is nearer than E: 3 against 7. D joins.",
      "And D has a road to E that costs only 1. E’s number drops from 7 to 1."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the tree",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            },
            {
              "text": "B"
            },
            {
              "text": "D"
            }
          ],
          "active": true
        },
        {
          "label": "Edges kept",
          "chips": [
            {
              "text": "A–C 1"
            },
            {
              "text": "C–B 2"
            },
            {
              "text": "B–D 3"
            }
          ]
        },
        {
          "label": "Cost so far",
          "value": 6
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
    "label": "Everyone is in",
    "kind": "Step",
    "body": [
      "E joins by the 1. No node is left outside, so the tree is finished: four edges, total cost 7.",
      "It is exactly the tree Kruskal found. Both methods are guaranteed a cheapest tree. Where several trees tie they may pick different ones, but the total always comes out the same."
    ],
    "facts": {
      "rows": [
        {
          "label": "In the tree",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            },
            {
              "text": "B"
            },
            {
              "text": "D"
            },
            {
              "text": "E"
            }
          ],
          "active": true
        },
        {
          "label": "Edges kept",
          "chips": [
            {
              "text": "A–C 1"
            },
            {
              "text": "C–B 2"
            },
            {
              "text": "B–D 3"
            },
            {
              "text": "D–E 1"
            }
          ]
        },
        {
          "label": "Cost so far",
          "value": 7
        }
      ]
    }
  },
  {
    "label": "Dijkstra’s cousin",
    "kind": "Result",
    "body": [
      "Keep the outside nodes in a min-heap, ordered by their number, and each step is a pop followed by a few updates.",
      "That is Dijkstra’s algorithm with one change. Dijkstra’s number is the distance from the <em>start</em>. Prim’s is the distance from the <em>tree</em>."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(E log V) with a heap, the same as Kruskal. Prim needs no sorting and no union-find."
    },
    "facts": {
      "rows": [
        {
          "label": "In the tree",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            },
            {
              "text": "B"
            },
            {
              "text": "D"
            },
            {
              "text": "E"
            }
          ],
          "active": true
        },
        {
          "label": "Edges kept",
          "chips": [
            {
              "text": "A–C 1"
            },
            {
              "text": "C–B 2"
            },
            {
              "text": "B–D 3"
            },
            {
              "text": "D–E 1"
            }
          ]
        },
        {
          "label": "Cost so far",
          "value": 7
        }
      ]
    }
  }
],
};
