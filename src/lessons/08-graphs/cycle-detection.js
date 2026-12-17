import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nhas_cycle(node):\n    put node on the path\n    for each arrow node → next:\n        if next is on the path: return yes\n        if next is new and has_cycle(next): return yes\n    take node off the path, mark it finished\n    return no\n";

export const cycleDetectionLesson = {
  id: "cycle-detection",
  title: "Cycle Detection",
  createScene: (container) => createPlaceholderScene(container, "Cycle Detection"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "Going round in circles",
    "kind": "Problem",
    "body": [
      "If job B waits for D, D waits for C, and C waits for B, none of them can ever start. A loop like that is a <strong>cycle</strong>.",
      "A build system has to refuse it, a spreadsheet has to report a circular reference, and a topological sort has no answer. So: does this graph have one?"
    ],
    "facts": {
      "rows": [
        {
          "label": "On the path",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Cycle",
          "value": "–"
        }
      ]
    }
  },
  {
    "label": "Remember the way you came",
    "kind": "Step",
    "body": [
      "Search depth-first from A, and keep a note of the <strong>path</strong>: the nodes between the start and where you are standing now.",
      "A, then B, then C. All three are on the path."
    ],
    "facts": {
      "rows": [
        {
          "label": "On the path",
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
          "label": "Finished",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Cycle",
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
    "label": "A dead end is fine",
    "kind": "Step",
    "body": [
      "From C, try E. It has no arrows out, so there is nothing more to find beyond it. Mark it finished and step back to C.",
      "E comes off the path. A finished node can never be part of a loop through where you are now."
    ],
    "facts": {
      "rows": [
        {
          "label": "On the path",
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
          "label": "Finished",
          "chips": [
            {
              "text": "E"
            }
          ]
        },
        {
          "label": "Cycle",
          "value": "–"
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "An arrow back onto the path",
    "kind": "Found",
    "body": [
      "C’s other arrow goes to D, and D’s arrow goes to B. But B is <em>on the path</em>: it is one of the nodes that led here.",
      "So there is a way from B to D, and now an arrow from D back to B. That is a cycle: B, C, D, and round again."
    ],
    "facts": {
      "rows": [
        {
          "label": "On the path",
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
          "label": "Finished",
          "chips": [
            {
              "text": "E"
            }
          ]
        },
        {
          "label": "Cycle",
          "value": "B → C → D → B"
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Visited is not enough",
    "kind": "Result",
    "body": [
      "The rule needs three kinds of node: new, on the path, and finished. Meeting a finished node again is harmless: two routes to the same place, like a diamond. Only an arrow to a node still on the path closes a loop.",
      "With no arrows, just plain edges, it is simpler: any visited node other than the one you just came from means a cycle."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V + E): one depth-first search."
    },
    "facts": {
      "rows": [
        {
          "label": "On the path",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Finished",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Cycle",
          "value": "B → C → D → B"
        }
      ]
    }
  }
],
};
