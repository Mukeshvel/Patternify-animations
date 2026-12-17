import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nselect(a, k):\n    p ← partition(a)        // as in quick sort\n    if p = k: return a[p]\n    if k < p:\n        return select(the part before p, k)\n    return select(the part after p, k)\n";

export const quickselectLesson = {
  id: "quickselect",
  title: "Quickselect",
  createScene: (container) => createPlaceholderScene(container, "Quickselect"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The search")],
  steps: [
  {
    "label": "One item, not the whole order",
    "kind": "Problem",
    "body": [
      "Which is the 2nd smallest of these? Or the median? You could sort the row and read off the cell, but that does far more work than the question asks for.",
      "In a sorted row the 2nd smallest sits in cell 1. The only thing that matters is what ends up in that one cell."
    ],
    "facts": {
      "rows": [
        {
          "label": "Looking for",
          "detail": "the 2nd smallest",
          "value": "cell 1"
        },
        {
          "label": "Pivot landed in",
          "value": "–"
        },
        {
          "label": "Still searching",
          "value": "cells 0 to 7",
          "active": true
        },
        {
          "label": "Items looked at",
          "value": 0
        }
      ]
    }
  },
  {
    "label": "Partition once",
    "kind": "Step",
    "body": [
      "Do one quick sort partition around the last item, 4. Smaller items go to its left, bigger to its right, and 4 drops into cell 3.",
      "That is 4’s final cell. So 4 is the 4th smallest, without anything having been sorted."
    ],
    "facts": {
      "rows": [
        {
          "label": "Looking for",
          "detail": "the 2nd smallest",
          "value": "cell 1"
        },
        {
          "label": "Pivot landed in",
          "value": "cell 3"
        },
        {
          "label": "Still searching",
          "value": "cells 0 to 7",
          "active": true
        },
        {
          "label": "Items looked at",
          "value": 8
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Throw one side away",
    "kind": "Step",
    "body": [
      "Cell 1 is to the left of cell 3. So the answer is one of the three items on the left.",
      "Quick sort would now sort <em>both</em> sides. Quickselect drops the right side for good: five items it will never look at again."
    ],
    "facts": {
      "rows": [
        {
          "label": "Looking for",
          "detail": "the 2nd smallest",
          "value": "cell 1"
        },
        {
          "label": "Pivot landed in",
          "value": "cell 3"
        },
        {
          "label": "Still searching",
          "value": "cells 0 to 2",
          "active": true
        },
        {
          "label": "Items looked at",
          "value": 8
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  },
  {
    "label": "Partition what is left",
    "kind": "Step",
    "body": [
      "Same again on those three, around the last one, 1. Nothing is smaller, so 1 swaps into cell 0.",
      "Cell 1 is to its right this time. Two items left."
    ],
    "facts": {
      "rows": [
        {
          "label": "Looking for",
          "detail": "the 2nd smallest",
          "value": "cell 1"
        },
        {
          "label": "Pivot landed in",
          "value": "cell 0"
        },
        {
          "label": "Still searching",
          "value": "cells 1 to 2",
          "active": true
        },
        {
          "label": "Items looked at",
          "value": 11
        }
      ]
    },
    "lines": [
      2,
      6
    ]
  },
  {
    "label": "The pivot lands on the cell",
    "kind": "Found",
    "body": [
      "Partition the last two around 2. It swaps into cell 1: exactly the cell being asked about.",
      "The 2nd smallest is 2. The right side of the row is still a jumble, and it does not matter."
    ],
    "facts": {
      "rows": [
        {
          "label": "Looking for",
          "detail": "the 2nd smallest",
          "value": "cell 1"
        },
        {
          "label": "Pivot landed in",
          "value": "cell 1"
        },
        {
          "label": "Still searching",
          "value": "found",
          "active": true
        },
        {
          "label": "Items looked at",
          "value": 13
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "Half the work each time",
    "kind": "Result",
    "body": [
      "Each round looks only at what survived the last: 8 items, then 3, then 2. On average the pile halves, and n + n/2 + n/4 + … never reaches 2n.",
      "Like quick sort, a run of bad pivots makes it slow. Picking the pivot at random makes that very unlikely."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) on average, against O(n log n) to sort first. O(n²) at worst."
    },
    "facts": {
      "rows": [
        {
          "label": "Looking for",
          "detail": "the 2nd smallest",
          "value": "cell 1"
        },
        {
          "label": "Pivot landed in",
          "value": "cell 1"
        },
        {
          "label": "Still searching",
          "value": "found",
          "active": true
        },
        {
          "label": "Items looked at",
          "value": 13
        }
      ],
      "note": "Sorting would have looked at about 24."
    }
  }
],
};
