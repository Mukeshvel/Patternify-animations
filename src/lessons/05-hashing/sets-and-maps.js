import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nseen ← an empty set\nfor each animal that goes by:\n    if seen has it: skip it\n    else: add it to seen\n\ncount ← an empty map\nfor each animal that goes by:\n    if count has it: count[animal] ← count[animal] + 1\n    else: count[animal] ← 1\n";

export const setsAndMapsLesson = {
  id: "sets-and-maps",
  title: "Sets & Maps",
  createScene: (container) => createPlaceholderScene(container, "Sets & Maps"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("What is stored")],
  steps: [
  {
    "label": "A set",
    "kind": "Concept",
    "body": [
      "You rarely build a hash table yourself. You use the two things made from one. The first is a <strong>set</strong>: a collection of keys and nothing else.",
      "A set answers one question, fast: “is this in here?”. It has no order and no positions."
    ],
    "facts": {
      "rows": [
        {
          "label": "This is a",
          "value": "set",
          "active": true
        },
        {
          "label": "It holds",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "dog"
            },
            {
              "text": "owl"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Is it in?",
    "kind": "Set",
    "body": [
      "Has a dog been seen? Hash the key, look in its bucket: yes.",
      "That is the lookup from the hash table lesson, and it is the whole of what a set is for."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1) on average, where searching a list is O(n)."
    },
    "facts": {
      "rows": [
        {
          "label": "This is a",
          "value": "set",
          "active": true
        },
        {
          "label": "It holds",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "dog"
            },
            {
              "text": "owl"
            }
          ]
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "No duplicates",
    "kind": "Set",
    "body": [
      "Add cat again. It hashes to the bucket where cat already is, so there is nothing to do.",
      "A set holds each key once, however often it is added. Pour a list into a set and the repeats are gone."
    ],
    "facts": {
      "rows": [
        {
          "label": "This is a",
          "value": "set",
          "active": true
        },
        {
          "label": "It holds",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "dog"
            },
            {
              "text": "owl"
            }
          ]
        }
      ],
      "note": "Still three keys."
    },
    "lines": [
      3,
      4
    ]
  },
  {
    "label": "A map",
    "kind": "Concept",
    "body": [
      "The second is a <strong>map</strong> (also called a dictionary): the same table, with a <strong>value</strong> kept beside each key.",
      "The key says which bucket. The value rides along with it. Here each animal carries how many times it has been seen."
    ],
    "facts": {
      "rows": [
        {
          "label": "This is a",
          "value": "map",
          "active": true
        },
        {
          "label": "It holds",
          "chips": [
            {
              "text": "cat → 2"
            },
            {
              "text": "dog → 1"
            },
            {
              "text": "owl → 5"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Update a value",
    "kind": "Map",
    "body": [
      "Another dog goes by. Find dog by its key, read its value, write back one more.",
      "Only the value changed. The key is still in the same bucket, because its hash has not changed."
    ],
    "facts": {
      "rows": [
        {
          "label": "This is a",
          "value": "map",
          "active": true
        },
        {
          "label": "It holds",
          "chips": [
            {
              "text": "cat → 2"
            },
            {
              "text": "dog → 2"
            },
            {
              "text": "owl → 5"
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
    "label": "Count anything",
    "kind": "Pattern",
    "body": [
      "An ant, never seen before: it goes in with a count of 1. Those two cases, “seen it” and “new”, are the whole loop.",
      "This is how words in a book are counted, how votes are tallied, how duplicates are found. One pass over the data, one quick step per item."
    ],
    "note": {
      "title": "Rule of thumb",
      "text": "Need “have I seen this?”: a set. Need “what goes with this?”: a map."
    },
    "facts": {
      "rows": [
        {
          "label": "This is a",
          "value": "map",
          "active": true
        },
        {
          "label": "It holds",
          "chips": [
            {
              "text": "cat → 2"
            },
            {
              "text": "dog → 2"
            },
            {
              "text": "owl → 5"
            },
            {
              "text": "ant → 1"
            }
          ]
        }
      ]
    },
    "lines": [
      9
    ]
  }
],
};
