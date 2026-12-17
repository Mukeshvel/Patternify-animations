import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ntopological_order(graph):\n    count the arrows coming in to each node\n    ready ← every node with none\n    while ready is not empty:\n        take a node from ready, add it to the order\n        for each node it points at:\n            one fewer arrow comes in to that node\n            if none are left: add it to ready\n    if any node was never taken: there is a loop\n";

export const topologicalSortLesson = {
  id: "topological-sort",
  title: "Topological Sort",
  createScene: (container) => createPlaceholderScene(container, "Topological Sort"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The order")],
  steps: [
  {
    "label": "What must come first",
    "kind": "Problem",
    "body": [
      "Six jobs, and some depend on others: an arrow from A to C means A has to be finished before C can start. Courses with prerequisites, steps in a build, getting dressed.",
      "A <strong>topological order</strong> is a way to line the jobs up so that every arrow points forwards. No job comes before something it depends on."
    ],
    "facts": {
      "rows": [
        {
          "label": "Order so far",
          "chips": [
            {
              "text": "nothing yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Ready now",
          "chips": [
            {
              "text": "nothing",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Count what each waits for",
    "kind": "Setup",
    "body": [
      "For every job, count the arrows coming <em>in</em>: how many things it is still waiting for.",
      "A and B are waiting for nothing. They can be done right away."
    ],
    "facts": {
      "rows": [
        {
          "label": "Order so far",
          "chips": [
            {
              "text": "nothing yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Ready now",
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
      2,
      3
    ]
  },
  {
    "label": "Do one that is ready",
    "kind": "Step",
    "body": [
      "Do A. Everything A pointed at now has one thing fewer to wait for: C drops from 2 to 1.",
      "C is still waiting for B, so it is not ready yet."
    ],
    "facts": {
      "rows": [
        {
          "label": "Order so far",
          "chips": [
            {
              "text": "A",
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Ready now",
          "chips": [
            {
              "text": "B"
            }
          ]
        }
      ]
    },
    "lines": [
      5,
      6,
      7
    ]
  },
  {
    "label": "Finishing frees others",
    "kind": "Step",
    "body": [
      "Do B. Its arrows go to C and D, and both drop to zero.",
      "Two more jobs have just become ready. Nothing was searched for: finishing B is what revealed them."
    ],
    "facts": {
      "rows": [
        {
          "label": "Order so far",
          "chips": [
            {
              "text": "A",
              "tone": "best"
            },
            {
              "text": "B",
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Ready now",
          "chips": [
            {
              "text": "C"
            },
            {
              "text": "D"
            }
          ]
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Keep going",
    "kind": "Step",
    "body": [
      "Do C, which frees E. Do D, which leaves F waiting for one thing. Do E, and F is free.",
      "Whenever more than one job is ready, either may go first. There is usually more than one valid order."
    ],
    "facts": {
      "rows": [
        {
          "label": "Order so far",
          "chips": [
            {
              "text": "A",
              "tone": "best"
            },
            {
              "text": "B",
              "tone": "best"
            },
            {
              "text": "C",
              "tone": "best"
            },
            {
              "text": "D",
              "tone": "best"
            },
            {
              "text": "E",
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Ready now",
          "chips": [
            {
              "text": "F"
            }
          ]
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "Every arrow points forwards",
    "kind": "Result",
    "body": [
      "F is last. The order is A, B, C, D, E, F, and every dependency is respected.",
      "If jobs were left over with nothing ready, they would be waiting on each other in a circle: a loop, and no order exists. So this is also how dependency loops are detected."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V + E): every job is taken once and every arrow is counted off once."
    },
    "facts": {
      "rows": [
        {
          "label": "Order so far",
          "chips": [
            {
              "text": "A",
              "tone": "best"
            },
            {
              "text": "B",
              "tone": "best"
            },
            {
              "text": "C",
              "tone": "best"
            },
            {
              "text": "D",
              "tone": "best"
            },
            {
              "text": "E",
              "tone": "best"
            },
            {
              "text": "F",
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Ready now",
          "chips": [
            {
              "text": "nothing",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Only works on a graph with no loops."
    },
    "lines": [
      9
    ]
  }
],
};
