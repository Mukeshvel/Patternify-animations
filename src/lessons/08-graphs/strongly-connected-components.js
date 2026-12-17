import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nstrong_groups(graph):\n    order ← the nodes, as a depth-first search\n        finishes with them\n    group ← 0\n    for each node, last finished first:\n        if it has no group yet:\n            group ← group + 1\n            walk the arrows backwards from it,\n                labelling every unlabelled node reached\n";

export const stronglyConnectedComponentsLesson = {
  id: "strongly-connected-components",
  title: "Strongly Connected Components",
  createScene: (container) => createPlaceholderScene(container, "Strongly Connected Components"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "There, but not back",
    "kind": "Problem",
    "body": [
      "With arrows, getting somewhere and getting back are different questions. From A you can reach F. From F you cannot reach anything.",
      "Two nodes are <strong>strongly connected</strong> when each can reach the other. The question is how the graph falls apart into groups like that."
    ],
    "facts": {
      "rows": [
        {
          "label": "Finished in this order",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Groups",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": "–"
        }
      ]
    }
  },
  {
    "label": "A loop holds a group together",
    "kind": "Concept",
    "body": [
      "A points to B, B to C, and C back to A. Start at any of the three and you can get to the other two, and home again.",
      "These three form one <strong>strongly connected component</strong>."
    ],
    "facts": {
      "rows": [
        {
          "label": "Finished in this order",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Groups",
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
    }
  },
  {
    "label": "A one-way road divides",
    "kind": "Concept",
    "body": [
      "C has a road to D, but nothing comes back from D’s side. So D is not in the first group.",
      "D and E point at each other: a group of two. F can be reached but leads nowhere: a group of one. Three components, joined by one-way roads."
    ],
    "facts": {
      "rows": [
        {
          "label": "Finished in this order",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Groups",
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
    }
  },
  {
    "label": "Pass one: go as deep as you can",
    "kind": "Step",
    "body": [
      "That was by eye. A program does it with two depth-first searches. The first is an ordinary one: from A, follow arrows as far as they go.",
      "A, B, C, D, E, F. At F there is nowhere left to go."
    ],
    "facts": {
      "rows": [
        {
          "label": "Finished in this order",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Groups",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": "–"
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Number them on the way out",
    "kind": "Step",
    "body": [
      "The search backs out the way it came. Number each node as it is <em>finished</em>: F first, then E, D, C, B, and A last.",
      "The node finished last is always in a group that no other group leads into. That is the fact the second pass relies on."
    ],
    "facts": {
      "rows": [
        {
          "label": "Finished in this order",
          "chips": [
            {
              "text": "F"
            },
            {
              "text": "E"
            },
            {
              "text": "D"
            },
            {
              "text": "C"
            },
            {
              "text": "B"
            },
            {
              "text": "A"
            }
          ]
        },
        {
          "label": "Groups",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "value": "–"
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Pass two: walk the arrows backwards",
    "kind": "Step",
    "body": [
      "Take the highest number, A, and walk <em>against</em> the arrows. That reaches C, then B. Nothing outside leads into this group, so the walk cannot leak out of it: group 1.",
      "The highest number left is D. Backwards from D reaches E, and C is already taken: group 2. Then F by itself: group 3."
    ],
    "facts": {
      "rows": [
        {
          "label": "Finished in this order",
          "chips": [
            {
              "text": "F"
            },
            {
              "text": "E"
            },
            {
              "text": "D"
            },
            {
              "text": "C"
            },
            {
              "text": "B"
            },
            {
              "text": "A"
            }
          ]
        },
        {
          "label": "Groups",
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
      5,
      6,
      7,
      8,
      9
    ]
  },
  {
    "label": "A map of the groups",
    "kind": "Result",
    "body": [
      "Shrink each group to a single dot and what is left has no loops at all: group 1 leads to group 2, which leads to group 3. That can be put in topological order.",
      "This is how a build tool finds modules that depend on each other in a circle, and how a compiler finds functions that call each other."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V + E): two depth-first searches. This two-pass method is Kosaraju’s algorithm."
    },
    "facts": {
      "rows": [
        {
          "label": "Finished in this order",
          "chips": [
            {
              "text": "F"
            },
            {
              "text": "E"
            },
            {
              "text": "D"
            },
            {
              "text": "C"
            },
            {
              "text": "B"
            },
            {
              "text": "A"
            }
          ]
        },
        {
          "label": "Groups",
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
    }
  }
],
};
