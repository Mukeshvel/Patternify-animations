import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ncounting_sort(a):\n    for each item x in a:\n        put x in bucket x\n    read the buckets back in order\n\nradix_sort(a):\n    for each digit, from the last to the first:\n        put each item in the bucket for that digit,\n            keeping the order they arrive in\n        read the buckets back in order\n";

export const countingRadixSortLesson = {
  id: "counting-radix-sort",
  title: "Counting & Radix Sort",
  createScene: (container) => createPlaceholderScene(container, "Counting & Radix Sort"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The work")],
  steps: [
  {
    "label": "Sorting without comparing",
    "kind": "Idea",
    "body": [
      "Every sort so far works by comparing two items, and no such sort can beat n log n. But comparing is not the only way.",
      "If the items are small whole numbers, a number can be used as an <em>address</em>. Behind the row is a bucket for each possible value, 0 to 5."
    ],
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Each to its own bucket",
    "kind": "Counting sort",
    "body": [
      "Take the items in order and drop each into the bucket with its number. 3 goes to bucket 3, 1 to bucket 1.",
      "No item is ever compared with another. Each one knows where it belongs."
    ],
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 6
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Read the buckets back",
    "kind": "Counting sort",
    "body": [
      "Now empty the buckets from left to right. The values come out in order, because the buckets <em>are</em> in order.",
      "Two passes, and the work depends on the number of items plus the number of buckets, not on n log n."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n + k) for n items and k possible values. Only sensible when k is small."
    },
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 12
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Bigger numbers",
    "kind": "Radix sort",
    "body": [
      "These numbers go up to 51. One bucket per possible value would mean dozens of buckets, mostly empty, and for bigger numbers, millions.",
      "<strong>Radix sort</strong> keeps the six buckets and sorts by one digit at a time instead."
    ],
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "By the last digit",
    "kind": "Radix sort",
    "body": [
      "First pass: ignore the tens and bucket each number by its <em>last</em> digit. 32 goes to bucket 2, 15 to bucket 5.",
      "Where two share a bucket, the one that arrived first stays in front: 32 ahead of 12."
    ],
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 6
        }
      ]
    },
    "lines": [
      7,
      8,
      9
    ]
  },
  {
    "label": "Read them back",
    "kind": "Radix sort",
    "body": [
      "Empty the buckets in order, front of each bucket first. The row is now sorted by last digit: 1, 2, 2, 3, 5, 5.",
      "It does not look sorted yet. One more pass."
    ],
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 12
        }
      ]
    },
    "lines": [
      10
    ]
  },
  {
    "label": "Then by the first digit",
    "kind": "Radix sort",
    "body": [
      "Second pass: bucket by the tens digit. 12 and 15 both go to bucket 1, and 12 arrives first because the last pass put it first.",
      "That is the trick. Keeping arrival order means the work of the earlier pass is not undone."
    ],
    "note": {
      "title": "The word for it",
      "text": "A sort that keeps equal items in their original order is called stable. Radix sort depends on it."
    },
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 18
        }
      ]
    },
    "lines": [
      7,
      8,
      9
    ]
  },
  {
    "label": "Sorted, digit by digit",
    "kind": "Result",
    "body": [
      "Read the buckets back once more: 12, 15, 23, 32, 35, 51. Sorted, with not one comparison between two numbers.",
      "Each pass is a counting sort on one digit, so the total is the number of digits times the size of the input."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(d × (n + k)) for d digits. Excellent for fixed-size keys such as integers, dates and postcodes."
    },
    "facts": {
      "rows": [
        {
          "label": "Comparisons",
          "value": 0,
          "active": true
        },
        {
          "label": "Moves",
          "value": 24
        }
      ],
      "note": "Two digits: two passes."
    },
    "lines": [
      10
    ]
  }
],
};
