import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nquick_sort(a):\n    if a has fewer than two items: return\n    p ← partition(a)\n    quick_sort(everything before p)\n    quick_sort(everything after p)\n\npartition(a):\n    pivot ← the last item\n    i ← the first cell\n    for each item before the pivot, at j:\n        if it is smaller than the pivot:\n            swap it into cell i, and move i along\n    swap the pivot into cell i\n    return i\n";

export const quickSortLesson = {
  id: "quick-sort",
  title: "Quick Sort",
  createScene: (container) => createPlaceholderScene(container, "Quick Sort"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Around the pivot")],
  steps: [
  {
    "label": "Pick a pivot",
    "kind": "Idea",
    "body": [
      "Merge sort splits blindly and does its work when combining. <strong>Quick sort</strong> does the work first: it splits <em>by value</em>, so that no combining is needed.",
      "Choose one item as the <strong>pivot</strong>, here the last, 4. The aim is to get everything smaller to its left and everything bigger to its right."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pivot",
          "value": 4,
          "active": true
        },
        {
          "label": "Smaller, on its left",
          "chips": [
            {
              "text": "none yet",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Bigger, on its right",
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
      8
    ]
  },
  {
    "label": "Smaller ones go left",
    "kind": "Partition",
    "body": [
      "Scan along with j. Cell i marks where the next small item should go. 5 is bigger than the pivot: leave it. 2 is smaller: swap it into cell i, and move i along."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pivot",
          "value": 4,
          "active": true
        },
        {
          "label": "Smaller, on its left",
          "chips": [
            {
              "text": 2
            }
          ]
        },
        {
          "label": "Bigger, on its right",
          "chips": [
            {
              "text": 5
            }
          ]
        }
      ]
    },
    "lines": [
      9,
      10,
      11,
      12
    ]
  },
  {
    "label": "Keep scanning",
    "kind": "Partition",
    "body": [
      "8 stays. 3 is small: swap it into cell i. 7 stays. 1 is small: swap. 6 stays.",
      "Everything before i is now smaller than the pivot, and everything from i up to the pivot is bigger. Neither side is sorted, and that is fine."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pivot",
          "value": 4,
          "active": true
        },
        {
          "label": "Smaller, on its left",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 3
            },
            {
              "text": 1
            }
          ]
        },
        {
          "label": "Bigger, on its right",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 7
            },
            {
              "text": 8
            },
            {
              "text": 6
            }
          ]
        }
      ]
    },
    "lines": [
      10,
      11,
      12
    ]
  },
  {
    "label": "The pivot drops into place",
    "kind": "Partition",
    "body": [
      "Finally swap the pivot into cell i, between the two groups.",
      "4 is now exactly where it will be in the sorted row: three smaller items before it, four bigger after. It never moves again."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pivot",
          "value": 4,
          "active": true
        },
        {
          "label": "Smaller, on its left",
          "chips": [
            {
              "text": 2
            },
            {
              "text": 3
            },
            {
              "text": 1
            }
          ]
        },
        {
          "label": "Bigger, on its right",
          "chips": [
            {
              "text": 7
            },
            {
              "text": 8
            },
            {
              "text": 6
            },
            {
              "text": 5
            }
          ]
        }
      ]
    },
    "lines": [
      13,
      14
    ]
  },
  {
    "label": "The same again, each side",
    "kind": "Recurse",
    "body": [
      "Now sort the left group and the right group in the same way: pick a pivot, partition, repeat. Each partition puts one more item in its final place and leaves two smaller problems.",
      "When the pieces are down to one item, the whole row is sorted. Nothing has to be merged."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pivot",
          "value": 4,
          "active": true
        },
        {
          "label": "Smaller, on its left",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 2
            },
            {
              "text": 3
            }
          ]
        },
        {
          "label": "Bigger, on its right",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 6
            },
            {
              "text": 7
            },
            {
              "text": 8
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
    "label": "Fast, usually",
    "kind": "Cost",
    "body": [
      "When the pivot lands near the middle, the row halves each time: log n levels of n work, like merge sort, but in place and with less copying. In practice it is often the fastest sort there is.",
      "When the pivot is always the smallest or biggest, one side is empty and nothing halves. On a row that is already sorted, “pick the last item” does exactly that."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n log n) on average, O(n²) at worst. Picking the pivot at random makes the worst case vanishingly unlikely."
    },
    "facts": {
      "rows": [
        {
          "label": "Pivot",
          "value": 4,
          "active": true
        },
        {
          "label": "Smaller, on its left",
          "chips": [
            {
              "text": 1
            },
            {
              "text": 2
            },
            {
              "text": 3
            }
          ]
        },
        {
          "label": "Bigger, on its right",
          "chips": [
            {
              "text": 5
            },
            {
              "text": 6
            },
            {
              "text": 7
            },
            {
              "text": 8
            }
          ]
        }
      ],
      "note": "No second row was needed."
    }
  }
],
};
