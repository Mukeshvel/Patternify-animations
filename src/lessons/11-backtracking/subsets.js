import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nsubsets(items, chosen so far):\n    if no items are left:\n        record chosen\n        return\n    take the next item\n    subsets(the rest, chosen + that item)\n    put it back                    // undo the choice\n    subsets(the rest, chosen)\n";

export const subsetsLesson = {
  id: "subsets",
  title: "Subsets",
  createScene: (container) => createPlaceholderScene(container, "Subsets"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Choices made")],
  steps: [
  {
    "label": "Every possible choice",
    "kind": "Problem",
    "body": [
      "List every subset of A, B, C: every way of choosing some, all or none of them. Many problems come down to this: try every combination, and keep the ones that work.",
      "<strong>Backtracking</strong> is the organised way to do it. Start with nothing chosen."
    ],
    "facts": {
      "rows": [
        {
          "label": "Items decided",
          "detail": "of A, B, C",
          "value": 0
        },
        {
          "label": "Subsets found",
          "value": 0,
          "active": true
        }
      ]
    }
  },
  {
    "label": "One decision at a time",
    "kind": "Choose",
    "body": [
      "Take the first item and make one decision about it: is A in, or out? Each answer leads somewhere different.",
      "Going left means taking it. Going right means leaving it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Items decided",
          "detail": "of A, B, C",
          "value": 1
        },
        {
          "label": "Subsets found",
          "value": 0,
          "active": true
        }
      ]
    },
    "lines": [
      5,
      6,
      8
    ]
  },
  {
    "label": "A tree of choices",
    "kind": "Choose",
    "body": [
      "From each of those, decide about B in the same way. Then C. Every decision doubles the number of ways things could have gone."
    ],
    "facts": {
      "rows": [
        {
          "label": "Items decided",
          "detail": "of A, B, C",
          "value": 2
        },
        {
          "label": "Subsets found",
          "value": 0,
          "active": true
        }
      ]
    }
  },
  {
    "label": "The leaves are the answers",
    "kind": "Result",
    "body": [
      "After three decisions there is nothing left to decide. Each leaf is one complete set of choices: one subset. There are eight, from ABC to the empty set.",
      "No subset is missed and none appears twice, because every leaf is reached by a different run of decisions."
    ],
    "facts": {
      "rows": [
        {
          "label": "Items decided",
          "detail": "of A, B, C",
          "value": 3
        },
        {
          "label": "Subsets found",
          "value": 8,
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
    "label": "Walking it: go back and try again",
    "kind": "Backtrack",
    "body": [
      "The tree is never built in memory. A recursive function walks it depth first: go down taking items until a leaf, record it, then step <strong>back</strong> one decision, undo it, and take the other branch.",
      "That step back is the backtrack. Only the current path is ever held."
    ],
    "note": {
      "title": "Cost",
      "icon": "alert",
      "text": "n items have 2ⁿ subsets. Backtracking pays off when whole branches can be ruled out early, as in the next lesson."
    },
    "facts": {
      "rows": [
        {
          "label": "Items decided",
          "detail": "of A, B, C",
          "value": 3
        },
        {
          "label": "Subsets found",
          "value": 8,
          "active": true
        }
      ],
      "note": "Numbered in the order they are reached."
    },
    "lines": [
      5,
      6,
      7,
      8
    ]
  }
],
};
