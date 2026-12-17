import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nlongest_common(a, b):\n    same[0][any j] ← 0,  same[any i][0] ← 0\n    for i from 1 to length of a:\n        for j from 1 to length of b:\n            if a[i] = b[j]:\n                same[i][j] ← same[i − 1][j − 1] + 1\n            else:\n                same[i][j] ← the larger of\n                    same[i − 1][j] and same[i][j − 1]\n    return same[last i][last j]\n";

export const sequencesLesson = {
  id: "sequences",
  title: "Sequences",
  createScene: (container) => createPlaceholderScene(container, "Sequences"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Two words")],
  steps: [
  {
    "label": "What two sequences share",
    "kind": "Problem",
    "body": [
      "How alike are TAN and ANTS? One measure is their <strong>longest common subsequence</strong>: the longest run of letters that appears in both, in the same order, though not necessarily side by side. Here it is AN.",
      "The table asks the question of every pair of beginnings: a row for each start of TAN, a column for each start of ANTS. Against an empty word, nothing is shared: 0."
    ],
    "note": {
      "title": "Where you meet it",
      "text": "File comparison, spell checking, matching DNA."
    },
    "facts": {
      "rows": [
        {
          "label": "First word",
          "value": "TAN"
        },
        {
          "label": "Second word",
          "value": "ANTS"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 1,
          "meter": 0.25
        },
        {
          "label": "Longest so far",
          "value": 0,
          "active": true
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "When the letters match",
    "kind": "Rule one",
    "body": [
      "Row T. Against A and against AN, T matches nothing: 0. Against ANT, the last letters are the same: T and T.",
      "A match extends whatever the two words shared <em>before</em> those letters. That is the cell up and to the left, plus one: 0 + 1."
    ],
    "facts": {
      "rows": [
        {
          "label": "First word",
          "value": "TAN"
        },
        {
          "label": "Second word",
          "value": "ANTS"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 2,
          "meter": 0.5
        },
        {
          "label": "Longest so far",
          "value": 1,
          "active": true
        }
      ]
    },
    "lines": [
      5,
      6
    ]
  },
  {
    "label": "When they differ",
    "kind": "Rule two",
    "body": [
      "Row TA, column A: a match again, so 1. Now the next cell, TA against AN. The last letters, A and N, differ, so one of them is no help.",
      "Drop one or the other and take the better result: the cell above, or the cell to the left. Here, 1."
    ],
    "facts": {
      "rows": [
        {
          "label": "First word",
          "value": "TAN"
        },
        {
          "label": "Second word",
          "value": "ANTS"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 3,
          "meter": 0.75
        },
        {
          "label": "Longest so far",
          "value": 1,
          "active": true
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
    "label": "Fill the table",
    "kind": "Fill",
    "body": [
      "Row TAN. Against AN, N matches N, and before those letters the words shared 1: so 2. After that the letters differ, and the 2 is carried along.",
      "The bottom-right cell covers both whole words. The longest common subsequence has length 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "First word",
          "value": "TAN"
        },
        {
          "label": "Second word",
          "value": "ANTS"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 4,
          "meter": 1
        },
        {
          "label": "Longest so far",
          "value": 2,
          "active": true
        }
      ]
    },
    "lines": [
      10
    ]
  },
  {
    "label": "Read the letters back",
    "kind": "Trace back",
    "body": [
      "To recover the letters, walk back from the corner. Where the letters differ, step to whichever neighbour holds the same number. Where they match, that letter is part of the answer: step diagonally.",
      "The walk passes two matches, N and then A. Read in order: AN."
    ],
    "facts": {
      "rows": [
        {
          "label": "First word",
          "value": "TAN"
        },
        {
          "label": "Second word",
          "value": "ANTS"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 4,
          "meter": 1
        },
        {
          "label": "Longest so far",
          "value": "AN",
          "active": true
        }
      ]
    }
  },
  {
    "label": "One pattern, many problems",
    "kind": "Result",
    "body": [
      "Twenty cells, each filled by looking at three neighbours. Comparing every subsequence of one word with the other would double with every letter.",
      "Change the rule in the cell and the same table measures other things: the fewest edits to turn one word into another, or the best way to line up two genes."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n × m) for words of length n and m."
    },
    "facts": {
      "rows": [
        {
          "label": "First word",
          "value": "TAN"
        },
        {
          "label": "Second word",
          "value": "ANTS"
        },
        {
          "label": "Rows filled",
          "detail": "of 4",
          "value": 4,
          "meter": 1
        },
        {
          "label": "Longest so far",
          "value": "AN",
          "active": true
        }
      ],
      "note": "Longest common subsequence: AN."
    }
  }
],
};
