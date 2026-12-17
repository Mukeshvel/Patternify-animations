import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nput with chaining(key):\n    add key to the list at bucket[hash(key)]\n\nhas with chaining(key):\n    for each item in the list at bucket[hash(key)]:\n        if item = key: return yes\n    return no\n\nput with probing(key):\n    i ← hash(key)\n    while bucket[i] is taken:\n        i ← the next bucket\n    bucket[i] ← key\n\nhas with probing(key):\n    i ← hash(key)\n    while bucket[i] is taken:\n        if bucket[i] = key: return yes\n        i ← the next bucket\n    return no\n";

export const collisionHandlingLesson = {
  id: "collision-handling",
  title: "Collision Handling",
  createScene: (container) => createPlaceholderScene(container, "Collision Handling"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("How full, how far")],
  steps: [
  {
    "label": "Two keys, one bucket",
    "kind": "Problem",
    "body": [
      "Store bee. Its letters add up to 300, and 300 mod 7 is 6. But dog is already in bucket 6.",
      "This is a <strong>collision</strong>. It is not a bug in the hash function: there are far more possible keys than buckets, so some are bound to share."
    ],
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "detail": "in 7 buckets",
          "value": 3,
          "meter": 0.42857142857142855
        },
        {
          "label": "Places looked at",
          "detail": "for the last request",
          "value": 1,
          "active": true
        }
      ],
      "note": "Bucket 6 is taken."
    }
  },
  {
    "label": "Chaining",
    "kind": "Fix one",
    "body": [
      "One answer: let a bucket hold more than one key. Each bucket is the head of a small linked list, and a colliding key is simply added to it.",
      "bee joins the chain at bucket 6, behind dog."
    ],
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "detail": "in 7 buckets",
          "value": 4,
          "meter": 0.5714285714285714
        },
        {
          "label": "Places looked at",
          "detail": "for the last request",
          "value": 1,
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
    "label": "Looking along a chain",
    "kind": "Lookup",
    "body": [
      "To find bee, hash it to bucket 6 as usual, then walk that bucket’s chain comparing keys: dog, no; bee, yes.",
      "Only the keys that collided are checked, never the whole table."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) to reach the bucket, plus the length of its chain. Short chains keep it fast."
    },
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "detail": "in 7 buckets",
          "value": 4,
          "meter": 0.5714285714285714
        },
        {
          "label": "Places looked at",
          "detail": "for the last request",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Open addressing",
    "kind": "Fix two",
    "body": [
      "The other answer keeps one key per bucket, with no lists. Start again without bee, and store fox: it hashes to 4, where cat already is.",
      "With nowhere to chain, fox must find a different bucket."
    ],
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "detail": "in 7 buckets",
          "value": 3,
          "meter": 0.42857142857142855
        },
        {
          "label": "Places looked at",
          "detail": "for the last request",
          "value": 1,
          "active": true
        }
      ],
      "note": "Bucket 4 is taken."
    },
    "lines": [
      9,
      10
    ]
  },
  {
    "label": "Probe for a free bucket",
    "kind": "Fix two",
    "body": [
      "The simplest rule is <strong>linear probing</strong>: try the next bucket along, and the next, until one is free. Bucket 5 is empty, so fox goes there.",
      "It is not where its hash said. That is fine, as long as lookups follow the same rule."
    ],
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "detail": "in 7 buckets",
          "value": 4,
          "meter": 0.5714285714285714
        },
        {
          "label": "Places looked at",
          "detail": "for the last request",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      11,
      12,
      13
    ]
  },
  {
    "label": "Find it the same way",
    "kind": "Lookup",
    "body": [
      "Looking for fox: hash to 4, find cat, not it. Move along to 5: fox. An empty bucket would have meant “not stored”.",
      "Either way, the fuller the table, the longer the chains or the probing. So tables watch how full they are, and move everything into a bigger array before it hurts."
    ],
    "note": {
      "title": "Rule of thumb",
      "text": "Keep it under about two-thirds full. Past that, grow and re-hash every key."
    },
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "detail": "in 7 buckets",
          "value": 4,
          "meter": 0.5714285714285714
        },
        {
          "label": "Places looked at",
          "detail": "for the last request",
          "value": 2,
          "active": true
        }
      ],
      "note": "Four of seven buckets used."
    },
    "lines": [
      15,
      16,
      17,
      18,
      19
    ]
  }
],
};
