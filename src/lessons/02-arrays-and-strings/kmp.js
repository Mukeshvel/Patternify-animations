import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nfind(text, pattern):\n    table ← for each beginning of pattern, the length of\n        its longest start, short of the whole, that is also its end\n    m ← 0                          // letters matched so far\n    for each letter c of text:\n        while m > 0 and c ≠ pattern[m]:\n            m ← table[m − 1]       // fall back, re-read nothing\n        if c = pattern[m]: m ← m + 1\n        if m = length of pattern: return found\n    return not found\n";

export const kmpLesson = {
  id: "kmp",
  title: "KMP Search",
  createScene: (container) => createPlaceholderScene(container, "KMP Search"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "Never look twice",
    "kind": "Problem",
    "body": [
      "The simple search found A B A C in this text with nine comparisons. Each time it failed it moved along one place and started the pattern again from its first letter, re-reading text it had already seen.",
      "The <strong>Knuth–Morris–Pratt</strong> search, KMP, reads each letter of the text once and never goes back."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pattern starts at",
          "value": 0,
          "active": true
        },
        {
          "label": "Letters compared",
          "value": 0
        },
        {
          "label": "Fallback table",
          "detail": "for A, AB, ABA, ABAC",
          "chips": [
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 0,
              "tone": ""
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Three match, then a miss",
    "kind": "Step",
    "body": [
      "It begins the same way. A, B, A all match. The fourth letter does not: the pattern wants C and the text has B.",
      "The simple search would now throw those three matches away."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pattern starts at",
          "value": 0,
          "active": true
        },
        {
          "label": "Letters compared",
          "value": 4
        },
        {
          "label": "Fallback table",
          "detail": "for A, AB, ABA, ABAC",
          "chips": [
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 0,
              "tone": ""
            }
          ]
        }
      ]
    },
    "lines": [
      5,
      6
    ]
  },
  {
    "label": "What the matches already say",
    "kind": "Idea",
    "body": [
      "Three letters matched, so the text there is known to be A B A, without looking at it again. Could a match start one place along? It would need B to equal A. No.",
      "Two places along? It would need A to equal A. Yes. That works because the matched part <strong>ends the way it begins</strong>: with an A."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pattern starts at",
          "value": 0,
          "active": true
        },
        {
          "label": "Letters compared",
          "value": 4
        },
        {
          "label": "Fallback table",
          "detail": "for A, AB, ABA, ABAC",
          "chips": [
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 0,
              "tone": ""
            }
          ]
        }
      ],
      "note": "ABA: its longest start that is also its end has length 1."
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "Slide so they line up",
    "kind": "Step",
    "body": [
      "So slide the pattern two places, putting its first A under the A that ended the match. That letter is already known to match. It is not compared again.",
      "One of the pattern’s letters is accounted for before a single new comparison is made."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pattern starts at",
          "value": 2,
          "active": true
        },
        {
          "label": "Letters compared",
          "value": 4
        },
        {
          "label": "Fallback table",
          "detail": "for A, AB, ABA, ABAC",
          "chips": [
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 0,
              "tone": ""
            }
          ]
        }
      ]
    },
    "lines": [
      6,
      7
    ]
  },
  {
    "label": "Carry on from where the text stopped",
    "kind": "Found",
    "body": [
      "The text was at its fourth letter, and it stays there. Compare it with the pattern’s second letter: B = B. Then A = A, then C = C.",
      "Found at place 2 with seven comparisons instead of nine, and no letter of the text read twice."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pattern starts at",
          "value": 2,
          "active": true
        },
        {
          "label": "Letters compared",
          "value": 7
        },
        {
          "label": "Fallback table",
          "detail": "for A, AB, ABA, ABAC",
          "chips": [
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 0,
              "tone": ""
            }
          ]
        }
      ]
    },
    "lines": [
      8,
      9
    ]
  },
  {
    "label": "The table that makes it work",
    "kind": "Result",
    "body": [
      "How far to fall back depends only on the pattern, so it is worked out once, before the search. For every beginning of the pattern, note the length of its longest start that is also its end: A is 0, AB is 0, ABA is 1, ABAC is 0.",
      "After a miss with m letters matched, keep table[m − 1] of them and carry on."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n + m) for a text of n letters and a pattern of m. The simple search is O(n × m) at worst."
    },
    "facts": {
      "rows": [
        {
          "label": "Pattern starts at",
          "value": 2,
          "active": true
        },
        {
          "label": "Letters compared",
          "value": 7
        },
        {
          "label": "Fallback table",
          "detail": "for A, AB, ABA, ABAC",
          "chips": [
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 0,
              "tone": ""
            },
            {
              "text": 1,
              "tone": "best"
            },
            {
              "text": 0,
              "tone": ""
            }
          ]
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  }
],
};
