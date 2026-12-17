import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nadd(key):\n    for each hash function h:\n        bits[h(key)] ← 1\n\nmight_contain(key):\n    for each hash function h:\n        if bits[h(key)] = 0: return no     // certain\n    return maybe                           // probably\n";

export const bloomFiltersLesson = {
  id: "bloom-filters",
  title: "Bloom Filters",
  createScene: (container) => createPlaceholderScene(container, "Bloom Filters"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The filter")],
  steps: [
  {
    "label": "A set that forgets the keys",
    "kind": "Concept",
    "body": [
      "A hash set answers “is this in here?” exactly, but it has to store every key. A <strong>Bloom filter</strong> answers the same question in a sliver of the memory, by storing no keys at all: only a row of bits.",
      "The price is that it is sometimes wrong, in one direction only."
    ],
    "facts": {
      "rows": [
        {
          "label": "Added",
          "chips": [
            {
              "text": "nothing",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Asked about",
          "value": "–"
        },
        {
          "label": "Answer",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Adding sets a few bits",
    "kind": "Add",
    "body": [
      "To add cat, run it through two different hash functions. They give 1 and 4. Set those two bits to 1.",
      "Nothing else about cat is kept."
    ],
    "facts": {
      "rows": [
        {
          "label": "Added",
          "chips": [
            {
              "text": "cat"
            }
          ]
        },
        {
          "label": "Asked about",
          "value": "–"
        },
        {
          "label": "Answer",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Bits are shared",
    "kind": "Add",
    "body": [
      "Add dog: its two hashes are 4 and 6. Bit 4 was already set by cat. That is fine: a bit only records that <em>something</em> set it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Added",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "dog"
            }
          ]
        },
        {
          "label": "Asked about",
          "value": "–"
        },
        {
          "label": "Answer",
          "value": "–",
          "active": true
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "A zero means no",
    "kind": "Query",
    "body": [
      "Is bee in the set? Its hashes are 3 and 6. Bit 3 is 0. If bee had ever been added, that bit would be 1.",
      "So bee is <strong>definitely not</strong> there. A Bloom filter never says no by mistake."
    ],
    "facts": {
      "rows": [
        {
          "label": "Added",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "dog"
            }
          ]
        },
        {
          "label": "Asked about",
          "value": "bee"
        },
        {
          "label": "Answer",
          "value": "no",
          "active": true
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "All ones means maybe",
    "kind": "Query",
    "body": [
      "Is owl in the set? Its hashes are 1 and 6. Both bits are 1, so the filter says yes. But owl was never added: cat set bit 1 and dog set bit 6.",
      "This is a <strong>false positive</strong>. A yes only ever means “maybe”."
    ],
    "facts": {
      "rows": [
        {
          "label": "Added",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "dog"
            }
          ]
        },
        {
          "label": "Asked about",
          "value": "owl"
        },
        {
          "label": "Answer",
          "value": "maybe",
          "active": true
        }
      ],
      "note": "Wrong this time."
    },
    "lines": [
      8
    ]
  },
  {
    "label": "A cheap first check",
    "kind": "Trade-off",
    "body": [
      "That one-sided error is very useful. Put the filter in front of something slow, such as a disk or a network call. A “no” skips the slow step entirely; a “maybe” goes on to the real check.",
      "More bits and more hash functions make false positives rarer. Keys cannot be removed, since a bit may belong to several."
    ],
    "note": {
      "title": "Where you meet them",
      "text": "Databases checking whether a file could hold a key; browsers checking a URL against a list of unsafe sites."
    },
    "facts": {
      "rows": [
        {
          "label": "Added",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "dog"
            }
          ]
        },
        {
          "label": "Asked about",
          "value": "–"
        },
        {
          "label": "Answer",
          "value": "–",
          "active": true
        }
      ],
      "note": "Three bits stand for two keys of any size."
    }
  }
],
};
