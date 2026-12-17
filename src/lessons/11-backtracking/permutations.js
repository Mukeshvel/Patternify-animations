import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\npermute(arrangement, unused):\n    if nothing is unused:\n        record the arrangement\n        return\n    for each item in unused:\n        move it onto the end of arrangement   // choose\n        permute(arrangement, the rest)        // explore\n        move it back                          // un-choose\n";

export const permutationsLesson = {
  id: "permutations",
  title: "Permutations",
  createScene: (container) => createPlaceholderScene(container, "Permutations"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Arrangements")],
  steps: [
  {
    "label": "Every possible order",
    "kind": "Problem",
    "body": [
      "Three letters wait in the row behind. In how many different orders can they be laid out in front? Each order is a <strong>permutation</strong>.",
      "There are 3 choices for the first place, 2 left for the second, 1 for the third: 3 × 2 × 1 = 6. The job is to produce all six without missing or repeating one."
    ],
    "facts": {
      "rows": [
        {
          "label": "Found so far",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "detail": "of 6",
          "value": 0,
          "meter": 0
        }
      ]
    }
  },
  {
    "label": "Choose, then choose again",
    "kind": "Step",
    "body": [
      "Fill the places from the left, always taking the first unused letter. A goes first. Of what is left, B goes second. Only C remains for the third.",
      "Nothing is unused, so this is a complete arrangement: A B C."
    ],
    "facts": {
      "rows": [
        {
          "label": "Found so far",
          "chips": [
            {
              "text": "ABC"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "detail": "of 6",
          "value": 1,
          "meter": 0.16666666666666666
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
    "label": "Undo the last choices",
    "kind": "Backtrack",
    "body": [
      "To get a different arrangement, take the last choice back. C comes off, but it was the only option for the third place. So B comes off too.",
      "A stays where it is. The second place still has one option that has not been tried: C."
    ],
    "facts": {
      "rows": [
        {
          "label": "Found so far",
          "chips": [
            {
              "text": "ABC"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "detail": "of 6",
          "value": 1,
          "meter": 0.16666666666666666
        }
      ]
    },
    "lines": [
      8
    ]
  },
  {
    "label": "Try the next option",
    "kind": "Step",
    "body": [
      "C goes second this time, and B is all that is left for the third. A C B.",
      "That is everything that starts with A."
    ],
    "facts": {
      "rows": [
        {
          "label": "Found so far",
          "chips": [
            {
              "text": "ABC"
            },
            {
              "text": "ACB"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "detail": "of 6",
          "value": 2,
          "meter": 0.3333333333333333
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
    "label": "Back all the way",
    "kind": "Backtrack",
    "body": [
      "Both options for the second place have been used, so the search backs up past it. Even A comes off.",
      "The first place has two options it has not tried yet."
    ],
    "facts": {
      "rows": [
        {
          "label": "Found so far",
          "chips": [
            {
              "text": "ABC"
            },
            {
              "text": "ACB"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "detail": "of 6",
          "value": 2,
          "meter": 0.3333333333333333
        }
      ]
    },
    "lines": [
      8
    ]
  },
  {
    "label": "A new first letter",
    "kind": "Step",
    "body": [
      "B goes first. The rest goes exactly as before, on the letters that are left: A then C gives B A C, and backing up one gives B C A."
    ],
    "facts": {
      "rows": [
        {
          "label": "Found so far",
          "chips": [
            {
              "text": "ABC"
            },
            {
              "text": "ACB"
            },
            {
              "text": "BAC"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "detail": "of 6",
          "value": 3,
          "meter": 0.5
        }
      ],
      "note": "B C A comes next."
    },
    "lines": [
      5,
      6,
      7
    ]
  },
  {
    "label": "Choose, explore, un-choose",
    "kind": "Result",
    "body": [
      "With C first come C A B and C B A, and the search is over: six arrangements, each found once.",
      "This is the whole shape of backtracking. Make a choice, follow it as far as it goes, then put things back exactly as they were and make the next choice."
    ],
    "note": {
      "title": "Cost",
      "icon": "alert",
      "text": "n! arrangements. 10 items make 3.6 million; 15 make over a trillion."
    },
    "facts": {
      "rows": [
        {
          "label": "Found so far",
          "chips": [
            {
              "text": "ABC"
            },
            {
              "text": "ACB"
            },
            {
              "text": "BAC"
            },
            {
              "text": "BCA"
            },
            {
              "text": "CAB"
            },
            {
              "text": "CBA"
            }
          ],
          "active": true
        },
        {
          "label": "How many",
          "detail": "of 6",
          "value": 6,
          "meter": 1
        }
      ]
    }
  }
],
};
