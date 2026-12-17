import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nsmallest_that_works(lo, hi):\n    while lo < hi:\n        mid ← halfway between lo and hi\n        if works(mid):\n            hi ← mid          // mid may be the answer\n        else:\n            lo ← mid + 1      // mid is too small\n    return lo\n\nworks(size):\n    load the parcels in order, starting a new\n        trip when the next one will not fit\n    return trips used ≤ trips allowed\n";

export const binarySearchOnAnswerLesson = {
  id: "binary-search-on-answer",
  title: "Binary Search on the Answer",
  createScene: (container) => createPlaceholderScene(container, "Binary Search on the Answer"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "No array to search",
    "kind": "Problem",
    "body": [
      "Three parcels weighing 5, 3 and 4 must go out in order, in at most two trips. What is the <strong>smallest lorry</strong> that can do it?",
      "It must hold the biggest parcel, so at least 5. A lorry of 12 takes everything at once. The answer is somewhere in the row 5 to 12, and nothing in the problem is sorted."
    ],
    "facts": {
      "rows": [
        {
          "label": "Parcels",
          "detail": "in this order",
          "chips": [
            {
              "text": 5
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
          "label": "Trips allowed",
          "value": 2
        },
        {
          "label": "Could still be",
          "value": "5 to 12",
          "active": true
        },
        {
          "label": "Sizes tested",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Guess the middle and check",
    "kind": "Step",
    "body": [
      "Finding the best size directly is awkward. <em>Checking</em> one size is easy: load parcels until the next will not fit, then start a new trip.",
      "Try 8. First trip 5 + 3, second trip 4. Two trips: it works. So anything bigger works too, and hi comes down to 8."
    ],
    "facts": {
      "rows": [
        {
          "label": "Parcels",
          "detail": "in this order",
          "chips": [
            {
              "text": 5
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
          "label": "Trips allowed",
          "value": 2
        },
        {
          "label": "Could still be",
          "value": "5 to 8",
          "active": true
        },
        {
          "label": "Sizes tested",
          "chips": [
            {
              "text": 8,
              "tone": "best"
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
    "label": "Too small",
    "kind": "Step",
    "body": [
      "Middle of 5 to 8: try 6. Trip one takes 5, trip two takes 3, and 4 is left over. Three trips: it fails.",
      "So anything smaller fails too. lo moves past it, to 7."
    ],
    "facts": {
      "rows": [
        {
          "label": "Parcels",
          "detail": "in this order",
          "chips": [
            {
              "text": 5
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
          "label": "Trips allowed",
          "value": 2
        },
        {
          "label": "Could still be",
          "value": "7 to 8",
          "active": true
        },
        {
          "label": "Sizes tested",
          "chips": [
            {
              "text": 8,
              "tone": "best"
            },
            {
              "text": 6,
              "tone": "quiet"
            }
          ]
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "Closing in",
    "kind": "Step",
    "body": [
      "Try 7. Trip one takes 5, trip two takes 3 + 4. It works, so hi comes down to 7.",
      "lo and hi now meet. The smallest lorry is 7, found with three checks."
    ],
    "facts": {
      "rows": [
        {
          "label": "Parcels",
          "detail": "in this order",
          "chips": [
            {
              "text": 5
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
          "label": "Trips allowed",
          "value": 2
        },
        {
          "label": "Could still be",
          "value": "7",
          "active": true
        },
        {
          "label": "Sizes tested",
          "chips": [
            {
              "text": 8,
              "tone": "best"
            },
            {
              "text": 6,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "best"
            }
          ]
        }
      ]
    },
    "lines": [
      4,
      5,
      8
    ]
  },
  {
    "label": "The sorted row was hidden",
    "kind": "Why it works",
    "body": [
      "Write down the answer to “does this size work?” for every size, and the row reads no, no, yes, yes, yes… All the noes come first, then all the yeses.",
      "That is a sorted row. Binary search needs nothing more: it is looking for the place where no turns into yes."
    ],
    "facts": {
      "rows": [
        {
          "label": "Parcels",
          "detail": "in this order",
          "chips": [
            {
              "text": 5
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
          "label": "Trips allowed",
          "value": 2
        },
        {
          "label": "Could still be",
          "value": "7",
          "active": true
        },
        {
          "label": "Sizes tested",
          "chips": [
            {
              "text": 8,
              "tone": "best"
            },
            {
              "text": 6,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "best"
            }
          ]
        }
      ],
      "note": "Never worked out: 5, 9, 10, 11, 12."
    }
  },
  {
    "label": "Smallest that works",
    "kind": "Pattern",
    "body": [
      "Look for this shape: “the smallest X such that…” or “the largest X such that…”, where a check is easy and making X bigger can only help.",
      "The slowest speed that still arrives on time. The largest gap you can keep between items. The smallest page size that fits a book into k volumes."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) per check, and log(range) checks: O(n log range) in all."
    },
    "facts": {
      "rows": [
        {
          "label": "Parcels",
          "detail": "in this order",
          "chips": [
            {
              "text": 5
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
          "label": "Trips allowed",
          "value": 2
        },
        {
          "label": "Could still be",
          "value": "7",
          "active": true
        },
        {
          "label": "Sizes tested",
          "chips": [
            {
              "text": 8,
              "tone": "best"
            },
            {
              "text": 6,
              "tone": "quiet"
            },
            {
              "text": 7,
              "tone": "best"
            }
          ]
        }
      ]
    }
  }
],
};
