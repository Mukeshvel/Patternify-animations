import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nput(key):\n    if too many buckets are in use:\n        grow()\n    store key at bucket[hash(key) mod size]\n\ngrow():\n    make a table twice the size\n    for each key in the old table:\n        put it at its bucket in the new one    // a different bucket\n    let the old table go\n";

export const resizingLesson = {
  id: "resizing",
  title: "Resizing & Rehashing",
  createScene: (container) => createPlaceholderScene(container, "Resizing & Rehashing"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("How full")],
  steps: [
  {
    "label": "A table filling up",
    "kind": "Problem",
    "body": [
      "The table in front has four buckets and three keys: cat in 0, fox in 1, dog in 2. It is three-quarters full.",
      "How full a table is, keys divided by buckets, is its <strong>load factor</strong>. The row behind is a table twice the size, not yet in use."
    ],
    "facts": {
      "rows": [
        {
          "label": "Buckets in use",
          "detail": "of 4",
          "value": 3,
          "meter": 0.75,
          "active": true
        },
        {
          "label": "Load factor",
          "value": "0.75"
        }
      ]
    }
  },
  {
    "label": "Collisions get likelier",
    "kind": "Problem",
    "body": [
      "Store bee. Its letters add up to 300, and 300 mod 4 is 0: where cat already is.",
      "With three of four buckets taken, a new key has a three-in-four chance of colliding. Chains lengthen, probes wander, and lookups stop being O(1)."
    ],
    "facts": {
      "rows": [
        {
          "label": "Buckets in use",
          "detail": "of 4",
          "value": 3,
          "meter": 0.75,
          "active": true
        },
        {
          "label": "Load factor",
          "value": "0.75"
        }
      ],
      "note": "Past about 0.7 it is time to grow."
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Move to a bigger table",
    "kind": "Rehash",
    "body": [
      "So the table grows: twice the buckets. But the keys cannot just be copied across. A key’s bucket depends on the table size, so every one has to be <strong>rehashed</strong>.",
      "cat: 312 mod 8 = 0. fox: 333 mod 8 = 5. dog: 314 mod 8 = 2. fox has moved from bucket 1 to bucket 5."
    ],
    "facts": {
      "rows": [
        {
          "label": "Buckets in use",
          "detail": "of 8",
          "value": 3,
          "meter": 0.375,
          "active": true
        },
        {
          "label": "Load factor",
          "value": "0.38"
        }
      ]
    },
    "lines": [
      6,
      7,
      8,
      9
    ]
  },
  {
    "label": "Room again",
    "kind": "Result",
    "body": [
      "Now bee: 300 mod 8 = 4. Bucket 4 is free. The collision has gone, because the same keys are spread over twice as many buckets."
    ],
    "facts": {
      "rows": [
        {
          "label": "Buckets in use",
          "detail": "of 8",
          "value": 4,
          "meter": 0.5,
          "active": true
        },
        {
          "label": "Load factor",
          "value": "0.50"
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Expensive, but rare",
    "kind": "Cost",
    "body": [
      "A resize touches every key, so that one insert costs O(n). But the table doubles each time, so resizes come twice as far apart as the table grows.",
      "Spread over all the inserts, the extra work averages out to a constant: the insert is O(1) <strong>amortized</strong>. It is the same argument as for a dynamic array."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) amortized per insert, with an occasional O(n) pause."
    },
    "facts": {
      "rows": [
        {
          "label": "Buckets in use",
          "detail": "of 8",
          "value": 4,
          "meter": 0.5,
          "active": true
        },
        {
          "label": "Load factor",
          "value": "0.50"
        }
      ],
      "note": "Half full: comfortable."
    }
  }
],
};
