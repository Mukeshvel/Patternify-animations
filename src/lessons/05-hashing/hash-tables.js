import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nhash(key):\n    add up the codes of its letters\n    return the sum mod the number of buckets\n\nput(key):\n    bucket[hash(key)] ← key\n\nhas(key):\n    return bucket[hash(key)] = key\n";

export const hashTablesLesson = {
  id: "hash-tables",
  title: "Hash Tables",
  createScene: (container) => createPlaceholderScene(container, "Hash Tables"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Finding a key")],
  steps: [
  {
    "label": "Find without searching",
    "kind": "Problem",
    "body": [
      "An array finds things instantly, but only by index: “what is in cell 4?”. Real questions are about <em>names</em>: “is cat in here?”. Answering that from a list means checking it item by item.",
      "A <strong>hash table</strong> gets the speed of an index for any kind of key. It starts as a plain array of <strong>buckets</strong>."
    ],
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "value": 0
        },
        {
          "label": "Buckets looked in",
          "detail": "for the last request",
          "value": "–",
          "active": false
        },
        {
          "label": "In a plain list",
          "detail": "worst case",
          "value": "–"
        }
      ],
      "note": "Seven buckets, all empty."
    }
  },
  {
    "label": "Turn the key into a number",
    "kind": "Hash",
    "body": [
      "The trick is a <strong>hash function</strong>: a fixed recipe that turns a key into a number. Here: add up the code numbers of the letters. For cat that is 99 + 97 + 116 = 312.",
      "There is no bucket 312, so keep only the remainder after dividing by the number of buckets: 312 mod 7 = <strong>4</strong>."
    ],
    "note": {
      "title": "The one rule",
      "text": "The same key must always give the same number. Nothing random, nothing that changes."
    },
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "value": 0
        },
        {
          "label": "Buckets looked in",
          "detail": "for the last request",
          "value": "–",
          "active": false
        },
        {
          "label": "In a plain list",
          "detail": "worst case",
          "value": "–"
        }
      ]
    },
    "lines": [
      1,
      2,
      3
    ]
  },
  {
    "label": "Store it there",
    "kind": "Put",
    "body": [
      "The hash says bucket 4, so cat goes in bucket 4. No other bucket was even looked at."
    ],
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "value": 1
        },
        {
          "label": "Buckets looked in",
          "detail": "for the last request",
          "value": 1,
          "active": true
        },
        {
          "label": "In a plain list",
          "detail": "worst case",
          "value": 1
        }
      ]
    },
    "lines": [
      5,
      6
    ]
  },
  {
    "label": "More keys",
    "kind": "Put",
    "body": [
      "Each key is hashed in the same way and goes straight to its own bucket: dog to 6, owl to 2.",
      "The buckets fill in no particular order. A hash table does not keep its keys sorted, or in the order they arrived."
    ],
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "value": 3
        },
        {
          "label": "Buckets looked in",
          "detail": "for the last request",
          "value": 1,
          "active": true
        },
        {
          "label": "In a plain list",
          "detail": "worst case",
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
    "label": "Look one up",
    "kind": "Lookup",
    "body": [
      "Is dog in the table? Hash it again. The recipe has not changed, so the answer is 6 again. Look in bucket 6: there it is.",
      "One bucket checked, however many keys are stored. That is the whole point."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) on average, for storing and for finding. A list would be O(n)."
    },
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "value": 3
        },
        {
          "label": "Buckets looked in",
          "detail": "for the last request",
          "value": 1,
          "active": true
        },
        {
          "label": "In a plain list",
          "detail": "worst case",
          "value": 3
        }
      ]
    },
    "lines": [
      8,
      9
    ]
  },
  {
    "label": "A miss is just as quick",
    "kind": "Lookup",
    "body": [
      "Is ant in the table? It hashes to 1, and bucket 1 is empty. If ant were stored, that is the only place it could be.",
      "So it is not here. One look answered that too."
    ],
    "note": {
      "title": "Next",
      "text": "Two different keys can hash to the same bucket. What then is the next lesson."
    },
    "facts": {
      "rows": [
        {
          "label": "Keys stored",
          "value": 3
        },
        {
          "label": "Buckets looked in",
          "detail": "for the last request",
          "value": 1,
          "active": true
        },
        {
          "label": "In a plain list",
          "detail": "worst case",
          "value": 3
        }
      ]
    },
    "lines": [
      8,
      9
    ]
  }
],
};
