import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nmerge(a, b):\n    tail ← a dummy node before the result\n    while both lists have nodes:\n        take whichever front node is smaller\n        tail.next ← that node\n        tail ← that node\n    tail.next ← whatever list is left\n    return the node after the dummy\n";

export const mergeSortedListsLesson = {
  id: "merge-sorted-lists",
  title: "Merging Sorted Lists",
  createScene: (container) => createPlaceholderScene(container, "Merging Sorted Lists"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The merge")],
  steps: [
  {
    "label": "Two lists into one",
    "kind": "Problem",
    "body": [
      "Two linked lists, each already in order: 1, 4, 6 in front and 2, 3, 5 behind. Combine them into one sorted list.",
      "With arrays this needs a third array to copy into. With linked lists, no node is copied or moved in memory. Only pointers change."
    ],
    "facts": {
      "rows": [
        {
          "label": "Merged so far",
          "chips": [
            {
              "text": "nothing yet",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Front of list A",
          "value": 1
        },
        {
          "label": "Front of list B",
          "value": 2
        }
      ]
    }
  },
  {
    "label": "Compare the fronts",
    "kind": "Step",
    "body": [
      "Both lists are sorted, so the smallest node overall is at the front of one of them. 1 is smaller than 2: it becomes the head of the result."
    ],
    "facts": {
      "rows": [
        {
          "label": "Merged so far",
          "chips": [
            {
              "text": 1,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Front of list A",
          "value": 4
        },
        {
          "label": "Front of list B",
          "value": 2
        }
      ]
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "Splice the smaller one in",
    "kind": "Step",
    "body": [
      "Now the fronts are 4 and 2. 2 is smaller, so it comes next: point 1 at 2, and 2 on to whatever follows.",
      "Two pointers were rewritten. The node itself is the same node it always was."
    ],
    "facts": {
      "rows": [
        {
          "label": "Merged so far",
          "chips": [
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 2,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Front of list A",
          "value": 4
        },
        {
          "label": "Front of list B",
          "value": 3
        }
      ]
    },
    "lines": [
      5,
      6
    ]
  },
  {
    "label": "Again",
    "kind": "Step",
    "body": [
      "4 against 3: 3 is next. It goes in after 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "Merged so far",
          "chips": [
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 2,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Front of list A",
          "value": 4
        },
        {
          "label": "Front of list B",
          "value": 5
        }
      ]
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "Whichever is smaller",
    "kind": "Step",
    "body": [
      "4 against 5: this time the node already in line wins, and nothing needs rewiring. Then 6 against 5: 5 goes in before 6."
    ],
    "facts": {
      "rows": [
        {
          "label": "Merged so far",
          "chips": [
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 2,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 4,
              "tone": "best"
            },
            {
              "text": 5,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Front of list A",
          "value": 6
        },
        {
          "label": "Front of list B",
          "value": "–"
        }
      ]
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "One list",
    "kind": "Result",
    "body": [
      "When one list runs out, the rest of the other is already in order and already linked: attach it and stop.",
      "Six nodes, one pass, and not one of them was copied. This is the merge step of merge sort, done on a linked list."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n + m) time and O(1) extra space."
    },
    "facts": {
      "rows": [
        {
          "label": "Merged so far",
          "chips": [
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 2,
              "tone": "best"
            },
            {
              "text": 3,
              "tone": "best"
            },
            {
              "text": 4,
              "tone": "best"
            },
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 6,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Front of list A",
          "value": "–"
        },
        {
          "label": "Front of list B",
          "value": "–"
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  }
],
};
