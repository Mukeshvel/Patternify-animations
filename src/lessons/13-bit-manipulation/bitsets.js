import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ncontains(set, k):\n    return bit k of set is on\n\nadd(set, k):\n    switch bit k on\n\nintersection(a, b):\n    return a AND b\n\nunion(a, b):\n    return a OR b\n\ndifference(a, b):\n    return a AND (NOT b)\n";

export const bitsetsLesson = {
  id: "bitsets",
  title: "Bitsets",
  createScene: (container) => createPlaceholderScene(container, "Bitsets"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The sets")],
  steps: [
  {
    "label": "A set in a single number",
    "kind": "Concept",
    "body": [
      "To store a set of small numbers, give every possible member one bit: on if it is in the set, off if it is not. The cells are numbered 7 down to 0.",
      "This row is the set {1, 3, 4}. Is 3 in it? Look at bit 3. No hashing, and no searching."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Operation",
          "value": "contains 3?"
        },
        {
          "label": "Result",
          "chips": [
            {
              "text": "yes"
            }
          ],
          "active": true
        }
      ]
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Add, remove, look up",
    "kind": "Step",
    "body": [
      "These are the mask operations again. Adding 6 means switching bit 6 on. Removing a member switches its bit off. Asking is testing a bit.",
      "Each is O(1), and all eight possible members fit in one byte."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": "not yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Operation",
          "value": "add 6"
        },
        {
          "label": "Result",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 6
            }
          ],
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
    "label": "A second set",
    "kind": "Setup",
    "body": [
      "Behind is another set, B = {3, 4, 5}. Combining two sets usually means walking through the members of both.",
      "Here each set is just a number, and the two rows line up bit for bit."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Operation",
          "value": "–"
        },
        {
          "label": "Result",
          "chips": [
            {
              "text": "empty",
              "tone": "quiet"
            }
          ],
          "active": true
        }
      ]
    }
  },
  {
    "label": "Intersection is AND",
    "kind": "Combine",
    "body": [
      "Which members are in <em>both</em>? AND the two numbers. A bit survives only where both rows have a block.",
      "1 and 6 drop out, leaving {3, 4}. Every member was handled at once, by one instruction."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Operation",
          "value": "A AND B"
        },
        {
          "label": "Result",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 4
            }
          ],
          "active": true
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Union is OR",
    "kind": "Combine",
    "body": [
      "Put A back as it was. Which members are in <em>either</em> set? OR the two numbers: a bit is on if it is on in A or in B.",
      "5 arrives from B, giving {1, 3, 4, 5, 6}. Taking B’s members <em>out</em> of A is A AND (NOT B)."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Operation",
          "value": "A OR B"
        },
        {
          "label": "Result",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 5
            },
            {
              "text": 6
            }
          ],
          "active": true
        }
      ]
    },
    "lines": [
      10,
      11
    ]
  },
  {
    "label": "When the members are small numbers",
    "kind": "Result",
    "body": [
      "A real bitset is an array of 64-bit words. A set over a million possible members is about 16,000 words, and a union is 16,000 ORs.",
      "It only works when members are small whole numbers, or can be numbered. A Bloom filter is built on one; so are the “visited” marks of a graph search and the sieve for finding primes."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) per member. O(n ÷ 64) to combine two whole sets of n possible members."
    },
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 6
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 5
            }
          ]
        },
        {
          "label": "Operation",
          "value": "A OR B"
        },
        {
          "label": "Result",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 3
            },
            {
              "text": 4
            },
            {
              "text": 5
            },
            {
              "text": 6
            }
          ],
          "active": true
        }
      ]
    }
  }
],
};
