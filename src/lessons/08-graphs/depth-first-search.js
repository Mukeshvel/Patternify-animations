import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ndfs(node):\n    mark node as seen\n    for each neighbour of node:\n        if it has not been seen:\n            dfs(neighbour)        // go deeper\n    // nothing left here: go back\n";

export const depthFirstSearchLesson = {
  id: "depth-first-search",
  title: "Depth-First Search",
  createScene: (container) => createPlaceholderScene(container, "Depth-First Search"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Where it has been")],
  steps: [
  {
    "label": "As far as it goes",
    "kind": "Concept",
    "body": [
      "Breadth-first search spreads out evenly. <strong>Depth-first search</strong> does the opposite: pick a way and follow it as far as it goes, and only come back when there is nowhere new to go.",
      "It is how you would explore a maze with a ball of string."
    ],
    "facts": {
      "rows": [
        {
          "label": "Path from the start",
          "detail": "the stack",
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
    "label": "Go deep",
    "kind": "Step",
    "body": [
      "From A take the first unseen neighbour, B. Do not look at A’s other neighbour yet. From B take its first unseen neighbour, D.",
      "The numbers are the order nodes were first reached in."
    ],
    "facts": {
      "rows": [
        {
          "label": "Path from the start",
          "detail": "the stack",
          "chips": [
            {
              "text": "A",
              "tone": ""
            },
            {
              "text": "B",
              "tone": ""
            },
            {
              "text": "D",
              "tone": "best"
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
    },
    "lines": [
      2,
      3,
      4,
      5
    ]
  },
  {
    "label": "Dead end: back up",
    "kind": "Step",
    "body": [
      "D has no unseen neighbours, so it is finished. Go <strong>back</strong> the way you came, to B, and try B’s next neighbour: E.",
      "Going back is the string being wound in. In code it is a function returning, or a stack being popped."
    ],
    "facts": {
      "rows": [
        {
          "label": "Path from the start",
          "detail": "the stack",
          "chips": [
            {
              "text": "A",
              "tone": ""
            },
            {
              "text": "B",
              "tone": ""
            },
            {
              "text": "E",
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "D"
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
    "label": "Deep again",
    "kind": "Step",
    "body": [
      "From E on to F, and from F on to C. Each time the search just takes the next step it can.",
      "Notice C: it is right next to A, and it is the last node reached."
    ],
    "facts": {
      "rows": [
        {
          "label": "Path from the start",
          "detail": "the stack",
          "chips": [
            {
              "text": "A",
              "tone": ""
            },
            {
              "text": "B",
              "tone": ""
            },
            {
              "text": "E",
              "tone": ""
            },
            {
              "text": "F",
              "tone": ""
            },
            {
              "text": "C",
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "D"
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
    "label": "Unwind",
    "kind": "Step",
    "body": [
      "C’s only other neighbour is A, already seen. So back to F, to E, to B, to A, each with nothing new to offer.",
      "Back at the start with nothing left: every node has been visited once."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V + E), the same as breadth-first. Only the order differs."
    },
    "facts": {
      "rows": [
        {
          "label": "Path from the start",
          "detail": "the stack",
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
              "text": "D"
            },
            {
              "text": "C"
            },
            {
              "text": "F"
            },
            {
              "text": "E"
            },
            {
              "text": "B"
            },
            {
              "text": "A"
            }
          ]
        }
      ],
      "note": "Finished deepest first."
    },
    "lines": [
      6
    ]
  },
  {
    "label": "A way, not the best way",
    "kind": "Compare",
    "body": [
      "Depth-first search reached C through B, E and F: four edges, when C is one edge from A. It finds <em>a</em> route, not the shortest one.",
      "What it is good at is questions about structure: is there any way through, is there a loop, what has to come before what. And it needs only a stack, which recursion gives for free."
    ],
    "note": {
      "title": "Rule of thumb",
      "text": "Nearest or fewest steps: breadth-first. Everything, in some order, or anything about loops: depth-first."
    },
    "facts": {
      "rows": [
        {
          "label": "Path from the start",
          "detail": "the stack",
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
              "text": "D"
            },
            {
              "text": "C"
            },
            {
              "text": "F"
            },
            {
              "text": "E"
            },
            {
              "text": "B"
            },
            {
              "text": "A"
            }
          ]
        }
      ]
    }
  }
],
};
