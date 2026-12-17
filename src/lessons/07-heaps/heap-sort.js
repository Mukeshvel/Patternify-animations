import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nheap_sort(a):\n    arrange a as a max-heap\n    for end from the last cell down to the second:\n        swap a[0] with a[end]      // the biggest goes to the end\n        sift a[0] down, ignoring cells from end onwards\n";

export const heapSortLesson = {
  id: "heap-sort",
  title: "Heap Sort",
  createScene: (container) => createPlaceholderScene(container, "Heap Sort"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("In the array")],
  steps: [
  {
    "label": "A heap knows its biggest",
    "kind": "Idea",
    "body": [
      "This is a <strong>max-heap</strong>: every parent is bigger than its children, so the biggest value is at the root.",
      "Sorting with it is simple to state. Take the biggest, then the biggest of what is left, and so on. The clever part is where the taken values are kept."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 9,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            }
          ],
          "active": true
        },
        {
          "label": "Still a heap",
          "value": 6
        },
        {
          "label": "Sorted",
          "value": 0
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Swap it to the end",
    "kind": "Step",
    "body": [
      "Swap the root with the last item of the heap. 9 is now in the last cell of the array, which is exactly where the biggest value belongs.",
      "Fence that cell off. The heap is one smaller, and its root is wrong."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 8,
              "tone": ""
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 9,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Still a heap",
          "value": 5
        },
        {
          "label": "Sorted",
          "value": 1
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Repair the heap",
    "kind": "Step",
    "body": [
      "Sift the new root down, as when taking from any heap: 4 swaps with its bigger child, 8. The fenced cell is not looked at.",
      "The biggest of what remains is on top again."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 8,
              "tone": ""
            },
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 9,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Still a heap",
          "value": 5
        },
        {
          "label": "Sorted",
          "value": 1
        }
      ]
    },
    "lines": [
      5
    ]
  },
  {
    "label": "Again",
    "kind": "Step",
    "body": [
      "Swap 8 to the end of the heap, beside 9, and fence it off. Sift 5 down past 7.",
      "The sorted part grows from the back of the array as the heap shrinks from the front."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 7,
              "tone": ""
            },
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 8,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Still a heap",
          "value": 4
        },
        {
          "label": "Sorted",
          "value": 2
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
    "label": "And again",
    "kind": "Step",
    "body": [
      "7 goes to the end of the heap and is fenced off. 3, now on top, sifts down past 5.",
      "Half the array is sorted, and the heap is down to three."
    ],
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
            {
              "text": 5,
              "tone": ""
            },
            {
              "text": 3,
              "tone": ""
            },
            {
              "text": 4,
              "tone": ""
            },
            {
              "text": 7,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Still a heap",
          "value": 3
        },
        {
          "label": "Sorted",
          "value": 3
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
    "label": "Until the heap is gone",
    "kind": "Result",
    "body": [
      "Two more rounds and nothing is left in the heap. Read the tree level by level, which is the order of the array: 3, 4, 5, 7, 8, 9.",
      "No second array was needed. The heap and the sorted part shared the one array throughout."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n log n) always, with O(1) extra memory. It does not keep equal items in their original order."
    },
    "facts": {
      "rows": [
        {
          "label": "The array",
          "chips": [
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
              "text": 7,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": "best"
            },
            {
              "text": 9,
              "tone": "best"
            }
          ],
          "active": true
        },
        {
          "label": "Still a heap",
          "value": 0
        },
        {
          "label": "Sorted",
          "value": 6
        }
      ]
    }
  }
],
};
