import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nspanning_tree(graph):\n    sort the edges, cheapest first\n    for each edge, in that order:\n        if its two ends are not yet connected:\n            keep the edge          // union\n        // otherwise it would close a loop: skip it\n    stop when every node is connected\n";

export const minimumSpanningTreesLesson = {
  id: "minimum-spanning-trees",
  title: "Minimum Spanning Trees",
  createScene: (container) => createPlaceholderScene(container, "Minimum Spanning Trees"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Kruskal’s algorithm")],
  steps: [
  {
    "label": "Connect everything, cheaply",
    "kind": "Problem",
    "body": [
      "Five towns need joining to one network. Cable can be laid along any road, at the cost shown. Which roads should be used so that every town is connected and the total is as small as possible?",
      "The answer never contains a loop, since a loop always has one cable too many. So it is a tree that reaches every node: a <strong>minimum spanning tree</strong>."
    ],
    "facts": {
      "rows": [
        {
          "label": "Edges, cheapest first",
          "chips": [
            {
              "text": "A–C 1",
              "tone": ""
            },
            {
              "text": "D–E 1",
              "tone": ""
            },
            {
              "text": "C–B 2",
              "tone": ""
            },
            {
              "text": "B–D 3",
              "tone": ""
            },
            {
              "text": "A–B 4",
              "tone": ""
            },
            {
              "text": "C–E 7",
              "tone": ""
            }
          ]
        },
        {
          "label": "Cable laid",
          "value": 0,
          "active": true
        }
      ]
    }
  },
  {
    "label": "Cheapest edge first",
    "kind": "Step",
    "body": [
      "Sort the roads by cost and take them in order. The two cheapest cost 1 each: A to C, and D to E. Neither closes a loop, so both are kept.",
      "There are now two separate groups, and B on its own."
    ],
    "facts": {
      "rows": [
        {
          "label": "Edges, cheapest first",
          "chips": [
            {
              "text": "A–C 1",
              "tone": "best"
            },
            {
              "text": "D–E 1",
              "tone": "best"
            },
            {
              "text": "C–B 2",
              "tone": ""
            },
            {
              "text": "B–D 3",
              "tone": ""
            },
            {
              "text": "A–B 4",
              "tone": ""
            },
            {
              "text": "C–E 7",
              "tone": ""
            }
          ]
        },
        {
          "label": "Cable laid",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      2,
      3,
      4,
      5
    ]
  },
  {
    "label": "Keep taking the cheapest",
    "kind": "Step",
    "body": [
      "Next is C to B, at 2. B was not connected to anything, so the edge is kept. Then B to D, at 3: its ends are in different groups, so it joins them.",
      "Every town can now reach every other."
    ],
    "facts": {
      "rows": [
        {
          "label": "Edges, cheapest first",
          "chips": [
            {
              "text": "A–C 1",
              "tone": "best"
            },
            {
              "text": "D–E 1",
              "tone": "best"
            },
            {
              "text": "C–B 2",
              "tone": "best"
            },
            {
              "text": "B–D 3",
              "tone": "best"
            },
            {
              "text": "A–B 4",
              "tone": ""
            },
            {
              "text": "C–E 7",
              "tone": ""
            }
          ]
        },
        {
          "label": "Cable laid",
          "value": 7,
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "Skip anything that closes a loop",
    "kind": "Step",
    "body": [
      "A to B costs 4, but A and B are already connected through C. Adding it would only make a loop. Skip it. The same goes for C to E.",
      "“Are these two already connected?” is exactly what union-find answers, which is why the two are used together."
    ],
    "facts": {
      "rows": [
        {
          "label": "Edges, cheapest first",
          "chips": [
            {
              "text": "A–C 1",
              "tone": "best"
            },
            {
              "text": "D–E 1",
              "tone": "best"
            },
            {
              "text": "C–B 2",
              "tone": "best"
            },
            {
              "text": "B–D 3",
              "tone": "best"
            },
            {
              "text": "A–B 4",
              "tone": "quiet"
            },
            {
              "text": "C–E 7",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Cable laid",
          "value": 7,
          "active": true
        }
      ]
    },
    "lines": [
      6
    ]
  },
  {
    "label": "The cheapest network",
    "kind": "Result",
    "body": [
      "Four edges join five towns, for a total of 7. No other choice of roads connects everything for less.",
      "Always taking the cheapest safe edge is a <strong>greedy</strong> method, and here greed is provably right."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(E log E), nearly all of it the sorting."
    },
    "facts": {
      "rows": [
        {
          "label": "Edges, cheapest first",
          "chips": [
            {
              "text": "A–C 1",
              "tone": "best"
            },
            {
              "text": "D–E 1",
              "tone": "best"
            },
            {
              "text": "C–B 2",
              "tone": "best"
            },
            {
              "text": "B–D 3",
              "tone": "best"
            },
            {
              "text": "A–B 4",
              "tone": "quiet"
            },
            {
              "text": "C–E 7",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Cable laid",
          "value": 7,
          "active": true
        }
      ],
      "note": "n towns always need n − 1 cables."
    },
    "lines": [
      7
    ]
  }
],
};
