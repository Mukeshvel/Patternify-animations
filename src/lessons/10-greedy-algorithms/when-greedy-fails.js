import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ngreedy_walk(node):\n    total ← node.value\n    while node has children:\n        node ← the child with the bigger value\n        total ← total + node.value\n    return total\n\nbest_walk(node):\n    if node is nothing: return 0\n    return node.value + the larger of\n        best_walk(node.left) and best_walk(node.right)\n";

export const whenGreedyFailsLesson = {
  id: "when-greedy-fails",
  title: "When Greedy Fails",
  createScene: (container) => createPlaceholderScene(container, "When Greedy Fails"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Two walks")],
  steps: [
  {
    "label": "Take the best on offer",
    "kind": "Concept",
    "body": [
      "Every greedy algorithm has the same shape: at each step take whatever looks best right now, and never go back on it. That is what makes them fast, and simple to write.",
      "Here is a test for the idea. Walk from the top node to the bottom, adding up the numbers you pass. The biggest total wins."
    ],
    "facts": {
      "rows": [
        {
          "label": "Greedy path",
          "chips": [
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Greedy total",
          "value": 5,
          "active": true
        },
        {
          "label": "Best path",
          "chips": [
            {
              "text": "not looked for",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Best total",
          "value": "–",
          "active": false
        }
      ]
    }
  },
  {
    "label": "The bigger number",
    "kind": "Step",
    "body": [
      "Below the top are 7 and 3. Greedy does not hesitate: 7 is bigger. The total is 12.",
      "The whole right-hand side of the tree has just been given up, without a look at what is in it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Greedy path",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 7
            }
          ]
        },
        {
          "label": "Greedy total",
          "value": 12,
          "active": true
        },
        {
          "label": "Best path",
          "chips": [
            {
              "text": "not looked for",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Best total",
          "value": "–",
          "active": false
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
    "label": "Stuck with what is left",
    "kind": "Step",
    "body": [
      "Under 7 the choice is between 1 and 2. Greedy takes 2 and finishes with 14.",
      "Every single choice was the best one available at the time."
    ],
    "facts": {
      "rows": [
        {
          "label": "Greedy path",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 7
            },
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Greedy total",
          "value": 14,
          "active": true
        },
        {
          "label": "Best path",
          "chips": [
            {
              "text": "not looked for",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Best total",
          "value": "–",
          "active": false
        }
      ]
    },
    "lines": [
      3,
      4,
      5,
      6
    ]
  },
  {
    "label": "What it never saw",
    "kind": "Counterexample",
    "body": [
      "Go right at the top instead. 3 looks like the worse choice, but it leads to 9: a total of 17.",
      "Greedy missed it because the 9 was hidden behind a small number. One good-looking choice at the start closed off the best answer for good."
    ],
    "facts": {
      "rows": [
        {
          "label": "Greedy path",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 7
            },
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Greedy total",
          "value": 14,
          "active": false
        },
        {
          "label": "Best path",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Best total",
          "value": 17,
          "active": true
        }
      ]
    }
  },
  {
    "label": "Looking at everything",
    "kind": "Fix",
    "body": [
      "To be sure of the best, every path has to be accounted for. Work upwards: the best total from each node is its own number plus the better of its two children’s totals.",
      "From 7 the best is 9. From 3 it is 12. So from the top it is 5 + 12 = 17. That is dynamic programming, and it looks at every node once."
    ],
    "facts": {
      "rows": [
        {
          "label": "Greedy path",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 7
            },
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Greedy total",
          "value": 14,
          "active": false
        },
        {
          "label": "Best path",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Best total",
          "value": 17,
          "active": true
        }
      ]
    },
    "lines": [
      8,
      9,
      10,
      11
    ]
  },
  {
    "label": "When greedy is right",
    "kind": "Rule of thumb",
    "body": [
      "Greedy is only safe when you can argue that the best-looking choice is always part of <em>some</em> best answer. Earliest finish in interval scheduling passes that test. So do Huffman’s two rarest, and Kruskal’s cheapest edge.",
      "Giving change with the largest coin first works for 1, 5, 10, 25 and fails for 1, 3, 4. Before trusting a greedy rule, hunt for a small case that breaks it."
    ],
    "note": {
      "title": "If one turns up",
      "icon": "alert",
      "text": "Fall back on dynamic programming or backtracking: slower, but they consider every option."
    },
    "facts": {
      "rows": [
        {
          "label": "Greedy path",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 7
            },
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Greedy total",
          "value": 14,
          "active": false
        },
        {
          "label": "Best path",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Best total",
          "value": 17,
          "active": true
        }
      ]
    }
  }
],
};
