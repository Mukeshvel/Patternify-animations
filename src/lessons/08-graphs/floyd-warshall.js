import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nall_pairs(graph):\n    dist[i][j] ← the road from i to j, or ∞\n    dist[i][i] ← 0\n    for each node k:              // one more stopover allowed\n        for each node i:\n            for each node j:\n                if dist[i][k] + dist[k][j] < dist[i][j]:\n                    dist[i][j] ← dist[i][k] + dist[k][j]\n";

export const floydWarshallLesson = {
  id: "floyd-warshall",
  title: "Floyd–Warshall",
  createScene: (container) => createPlaceholderScene(container, "Floyd–Warshall"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "Every pair at once",
    "kind": "Problem",
    "body": [
      "Dijkstra and Bellman–Ford give the distances from <em>one</em> start. A route planner wants the whole table: from every town to every other.",
      "Start with what is certain: the direct roads. Each row is where a journey starts and each column where it ends. No road means infinity."
    ],
    "facts": {
      "rows": [
        {
          "label": "Roads",
          "chips": [
            {
              "text": "A→B 3"
            },
            {
              "text": "A→C 7"
            },
            {
              "text": "B→C 1"
            },
            {
              "text": "C→D 2"
            },
            {
              "text": "D→A 2"
            }
          ]
        },
        {
          "label": "Stopovers allowed",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Pairs with a route",
          "detail": "of 12",
          "value": 5,
          "meter": 0.4166666666666667
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Allow one stopover",
    "kind": "Step",
    "body": [
      "Now let journeys pass through A. For each pair, compare what is in the table with going to A and on from there.",
      "Only D has a road into A. D to A is 2 and A to B is 3, so D to B is 5. The same way, D to C is 2 + 7 = 9."
    ],
    "facts": {
      "rows": [
        {
          "label": "Roads",
          "chips": [
            {
              "text": "A→B 3"
            },
            {
              "text": "A→C 7"
            },
            {
              "text": "B→C 1"
            },
            {
              "text": "C→D 2"
            },
            {
              "text": "D→A 2"
            }
          ]
        },
        {
          "label": "Stopovers allowed",
          "chips": [
            {
              "text": "A"
            }
          ],
          "active": true
        },
        {
          "label": "Pairs with a route",
          "detail": "of 12",
          "value": 7,
          "meter": 0.5833333333333334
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
    "label": "Then a second",
    "kind": "Step",
    "body": [
      "Allow B as well. A to C was 7 by the direct road. Through B it is 3 + 1 = 4, so the 7 is replaced.",
      "D to C improves too, from 9 to 6. That route goes D, A, B, C: it uses the stopover at A found a moment ago."
    ],
    "facts": {
      "rows": [
        {
          "label": "Roads",
          "chips": [
            {
              "text": "A→B 3"
            },
            {
              "text": "A→C 7"
            },
            {
              "text": "B→C 1"
            },
            {
              "text": "C→D 2"
            },
            {
              "text": "D→A 2"
            }
          ]
        },
        {
          "label": "Stopovers allowed",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            }
          ],
          "active": true
        },
        {
          "label": "Pairs with a route",
          "detail": "of 12",
          "value": 7,
          "meter": 0.5833333333333334
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "And a third",
    "kind": "Step",
    "body": [
      "Allow C. A to C is 4 and C to D is 2, so A can reach D at last, for 6. B reaches D for 1 + 2 = 3.",
      "Each round only ever asks one question of each pair: is it better to go through the new town?"
    ],
    "facts": {
      "rows": [
        {
          "label": "Roads",
          "chips": [
            {
              "text": "A→B 3"
            },
            {
              "text": "A→C 7"
            },
            {
              "text": "B→C 1"
            },
            {
              "text": "C→D 2"
            },
            {
              "text": "D→A 2"
            }
          ]
        },
        {
          "label": "Stopovers allowed",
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
          ],
          "active": true
        },
        {
          "label": "Pairs with a route",
          "detail": "of 12",
          "value": 9,
          "meter": 0.75
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "The last town fills the table",
    "kind": "Step",
    "body": [
      "Allow D, the town with the road back to A. B to D is 3 and D to A is 2: B to A is 5. C gets to A for 4, and to B for 7.",
      "Every town may now be a stopover, so every entry is a true shortest distance."
    ],
    "facts": {
      "rows": [
        {
          "label": "Roads",
          "chips": [
            {
              "text": "A→B 3"
            },
            {
              "text": "A→C 7"
            },
            {
              "text": "B→C 1"
            },
            {
              "text": "C→D 2"
            },
            {
              "text": "D→A 2"
            }
          ]
        },
        {
          "label": "Stopovers allowed",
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
            }
          ],
          "active": true
        },
        {
          "label": "Pairs with a route",
          "detail": "of 12",
          "value": 12,
          "meter": 1
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Three loops",
    "kind": "Result",
    "body": [
      "That is the whole algorithm: for each stopover, for each start, for each end, one comparison. It is dynamic programming, and the table after round k holds the best routes that use only the first k towns in between.",
      "Negative roads are fine, as long as no loop has a negative total."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V³) time, O(V²) memory. Good up to a few hundred nodes; beyond that, run Dijkstra from each one."
    },
    "facts": {
      "rows": [
        {
          "label": "Roads",
          "chips": [
            {
              "text": "A→B 3"
            },
            {
              "text": "A→C 7"
            },
            {
              "text": "B→C 1"
            },
            {
              "text": "C→D 2"
            },
            {
              "text": "D→A 2"
            }
          ]
        },
        {
          "label": "Stopovers allowed",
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
            }
          ],
          "active": true
        },
        {
          "label": "Pairs with a route",
          "detail": "of 12",
          "value": 12,
          "meter": 1
        }
      ]
    }
  }
],
};
