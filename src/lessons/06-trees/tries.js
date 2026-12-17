import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\ninsert(word):\n    node ← root\n    for each letter in word:\n        if node has no child for it: add one\n        node ← that child\n    mark node as the end of a word\n\ncontains(word):\n    node ← root\n    for each letter in word:\n        if node has no child for it: return no\n        node ← that child\n    return whether node is marked\n";

export const triesLesson = {
  id: "tries",
  title: "Tries",
  createScene: (container) => createPlaceholderScene(container, "Tries"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("What is stored")],
  steps: [
  {
    "label": "One letter per node",
    "kind": "Concept",
    "body": [
      "A <strong>trie</strong> (say “try”) stores words by spelling them out down a tree, one letter per node. A word is a path from the root.",
      "Here is CAT. The last letter is marked: that mark says “a word ends here”."
    ],
    "note": {
      "title": "Picture it",
      "text": "The way a dictionary’s page headers narrow down: C, then CA, then CAT."
    },
    "facts": {
      "rows": [
        {
          "label": "Words stored",
          "chips": [
            {
              "text": "cat"
            }
          ]
        },
        {
          "label": "Letters stored",
          "value": 3,
          "detail": "of 3 written out"
        }
      ]
    },
    "lines": [
      2,
      3,
      4,
      5,
      6
    ]
  },
  {
    "label": "Shared beginnings",
    "kind": "Insert",
    "body": [
      "Add CAR. Walk down from the root: C is already there, and so is A. Only R is new.",
      "Words that start the same way share their first nodes. The beginning is stored once, however many words use it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Words stored",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "car"
            }
          ]
        },
        {
          "label": "Letters stored",
          "value": 4,
          "detail": "of 6 written out"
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
    "label": "A word inside a word",
    "kind": "Insert",
    "body": [
      "Add DO and DOG. Nothing starts with D yet, so a new branch grows from the root.",
      "Both O and G are marked. DO ends at O even though the path carries on: the mark, not the end of the branch, is what makes it a word."
    ],
    "facts": {
      "rows": [
        {
          "label": "Words stored",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "car"
            },
            {
              "text": "do"
            },
            {
              "text": "dog"
            }
          ]
        },
        {
          "label": "Letters stored",
          "value": 7,
          "detail": "of 11 written out"
        }
      ]
    },
    "lines": [
      4,
      6
    ]
  },
  {
    "label": "Look a word up",
    "kind": "Search",
    "body": [
      "Is DOG in there? Follow D, O, G from the root. The path exists and ends on a marked node: yes.",
      "Three letters, three steps. It makes no difference whether the trie holds four words or four million."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(length of the word). The number of words stored does not come into it."
    },
    "facts": {
      "rows": [
        {
          "label": "Words stored",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "car"
            },
            {
              "text": "do"
            },
            {
              "text": "dog"
            }
          ]
        },
        {
          "label": "Letters stored",
          "value": 7,
          "detail": "of 11 written out"
        }
      ]
    },
    "lines": [
      9,
      10,
      11,
      12,
      13
    ]
  },
  {
    "label": "A path is not a word",
    "kind": "Search",
    "body": [
      "Is CA in there? C, then A: the path exists. But A is not marked, so no word ends there.",
      "CA is not a word in this trie. It is a <strong>prefix</strong>: the start of words that are."
    ],
    "facts": {
      "rows": [
        {
          "label": "Words stored",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "car"
            },
            {
              "text": "do"
            },
            {
              "text": "dog"
            }
          ]
        },
        {
          "label": "Letters stored",
          "value": 7,
          "detail": "of 11 written out"
        }
      ]
    },
    "lines": [
      13
    ]
  },
  {
    "label": "Everything that starts with…",
    "kind": "Result",
    "body": [
      "And that is what a trie is best at. Walk to the end of a prefix, and every word that starts with it is in the subtree below: CAT and CAR.",
      "A hash table can tell you whether CAT is stored. It cannot tell you what begins with CA without checking every key."
    ],
    "note": {
      "title": "Where you meet them",
      "text": "Autocomplete, spell checkers, the routing tables that send packets across the internet."
    },
    "facts": {
      "rows": [
        {
          "label": "Words stored",
          "chips": [
            {
              "text": "cat"
            },
            {
              "text": "car"
            }
          ]
        },
        {
          "label": "Letters stored",
          "value": 7,
          "detail": "of 6 written out"
        }
      ],
      "note": "The two words under C, A."
    }
  }
],
};
