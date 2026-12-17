import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nfind(text, pattern):\n    for each place the pattern could start:\n        compare it with the text, letter by letter\n        if every letter matches: return this place\n    return not found\n";

export const patternMatchingLesson = {
  id: "pattern-matching",
  title: "Pattern Matching",
  createScene: (container) => createPlaceholderScene(container, "Pattern Matching"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "Find one string in another",
    "kind": "Problem",
    "body": [
      "A string is an array of characters. The commonest thing to ask of one is whether it contains another: is ABAC somewhere in ABABAC?",
      "The text is the row behind. The pattern starts lined up with its beginning."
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
        }
      ]
    }
  },
  {
    "label": "Letter by letter",
    "kind": "Compare",
    "body": [
      "Compare the pattern with the text beneath it, left to right. A and A, B and B, A and A: three matches."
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
          "value": 3
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "A mismatch",
    "kind": "Compare",
    "body": [
      "The fourth letter fails: the pattern wants C, and the text has B. The pattern is not here."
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
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "Slide along and start again",
    "kind": "Shift",
    "body": [
      "The simple method moves the pattern one place to the right and begins again from its first letter. This time it fails at once: A against B."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pattern starts at",
          "value": 1,
          "active": true
        },
        {
          "label": "Letters compared",
          "value": 5
        }
      ]
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "A match",
    "kind": "Result",
    "body": [
      "One more place along, and all four letters agree. The pattern is in the text, starting at index 2."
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
          "value": 9
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Do not look twice",
    "kind": "Faster",
    "body": [
      "Nine comparisons, and some were wasted. When the first try failed, three letters had already matched, so the text there was known to be A B A. Starting at the next place could never have worked.",
      "Smarter methods use what has already matched to jump straight to the next place that could. The best known, KMP, never moves backwards in the text."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "Slide-and-retry is O(n × m) at worst. KMP is O(n + m)."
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
          "value": 9
        }
      ],
      "note": "With the jump: 8 comparisons."
    }
  }
],
};
