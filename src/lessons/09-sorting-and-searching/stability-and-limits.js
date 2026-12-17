import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createFactsCard } from '../../ui/cards.js';

export const stabilityAndLimitsLesson = {
  id: "stability-and-limits",
  title: "Stability & the Sorting Limit",
  createScene: (container) => createPlaceholderScene(container, "Stability & the Sorting Limit"),
  cards: [createStepCard, createFactsCard("At a glance")],
  steps: [
  {
    "label": "When two keys are equal",
    "kind": "Problem",
    "body": [
      "Two of these cards carry a 3. They are different cards, 3a and 3b, and 3a came first.",
      "A sort only cares about the number. So after sorting, which 3 should be in front? There are two honest answers, and sorts differ in which one they give."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sorted with",
          "value": "–"
        },
        {
          "label": "The two 3s",
          "value": "3a, then 3b",
          "active": true
        },
        {
          "label": "Stable",
          "chips": [
            {
              "text": "insertion",
              "tone": "best"
            },
            {
              "text": "merge",
              "tone": "best"
            },
            {
              "text": "counting",
              "tone": "best"
            },
            {
              "text": "radix",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Not stable",
          "chips": [
            {
              "text": "selection",
              "tone": "quiet"
            },
            {
              "text": "quick",
              "tone": "quiet"
            },
            {
              "text": "heap",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "A long swap jumps the queue",
    "kind": "Unstable",
    "body": [
      "Selection sort: find the smallest and swap it to the front. 1 swaps with 3a. Then the next smallest, 2, swaps with 3a again.",
      "That second swap carried 3a right over 3b. The row is sorted, but the two 3s have changed places. A sort that can do this is <strong>unstable</strong>."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sorted with",
          "value": "selection sort"
        },
        {
          "label": "The two 3s",
          "value": "swapped",
          "active": true
        },
        {
          "label": "Stable",
          "chips": [
            {
              "text": "insertion",
              "tone": "best"
            },
            {
              "text": "merge",
              "tone": "best"
            },
            {
              "text": "counting",
              "tone": "best"
            },
            {
              "text": "radix",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Not stable",
          "chips": [
            {
              "text": "selection",
              "tone": "quiet"
            },
            {
              "text": "quick",
              "tone": "quiet"
            },
            {
              "text": "heap",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Why anyone minds",
    "kind": "Why",
    "body": [
      "Deal the same four again. Suppose the letter is a name and the number a grade, and the list arrives in name order. Sort it by grade with an unstable sort and the names inside each grade come out shuffled.",
      "A <strong>stable</strong> sort keeps equal keys in the order they arrived. That is what makes “sort by name, then by grade” work."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sorted with",
          "value": "–"
        },
        {
          "label": "The two 3s",
          "value": "3a, then 3b",
          "active": true
        },
        {
          "label": "Stable",
          "chips": [
            {
              "text": "insertion",
              "tone": "best"
            },
            {
              "text": "merge",
              "tone": "best"
            },
            {
              "text": "counting",
              "tone": "best"
            },
            {
              "text": "radix",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Not stable",
          "chips": [
            {
              "text": "selection",
              "tone": "quiet"
            },
            {
              "text": "quick",
              "tone": "quiet"
            },
            {
              "text": "heap",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Insertion never passes an equal",
    "kind": "Stable",
    "body": [
      "Insertion sort lifts each card and slides the <em>bigger</em> ones along to make room. 1 goes in front of 3a. 3b is not smaller than 3a, so it stays put.",
      "2 slides in under both 3s, which each move one place and keep their order. Nothing ever hops over a card equal to it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sorted with",
          "value": "insertion sort"
        },
        {
          "label": "The two 3s",
          "value": "3a, then 3b",
          "active": true
        },
        {
          "label": "Stable",
          "chips": [
            {
              "text": "insertion",
              "tone": "best"
            },
            {
              "text": "merge",
              "tone": "best"
            },
            {
              "text": "counting",
              "tone": "best"
            },
            {
              "text": "radix",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Not stable",
          "chips": [
            {
              "text": "selection",
              "tone": "quiet"
            },
            {
              "text": "quick",
              "tone": "quiet"
            },
            {
              "text": "heap",
              "tone": "quiet"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "Which sorts are which",
    "kind": "Summary",
    "body": [
      "Sorts that only move cards past strictly bigger neighbours, or that merge taking from the left side first, are stable: insertion, merge, counting and radix.",
      "Sorts that swap across a distance are not: selection, quick sort and heap sort. Any of them can be made stable by sorting on the pair (key, original position), at the cost of extra memory."
    ],
    "facts": {
      "rows": [
        {
          "label": "Sorted with",
          "value": "insertion sort"
        },
        {
          "label": "The two 3s",
          "value": "3a, then 3b",
          "active": true
        },
        {
          "label": "Stable",
          "chips": [
            {
              "text": "insertion",
              "tone": "best"
            },
            {
              "text": "merge",
              "tone": "best"
            },
            {
              "text": "counting",
              "tone": "best"
            },
            {
              "text": "radix",
              "tone": "best"
            }
          ]
        },
        {
          "label": "Not stable",
          "chips": [
            {
              "text": "selection",
              "tone": "quiet"
            },
            {
              "text": "quick",
              "tone": "quiet"
            },
            {
              "text": "heap",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Radix sort relies on it: each pass must not undo the last."
    }
  },
  {
    "label": "How fast can sorting be?",
    "kind": "Limit",
    "body": [
      "A different question about the same cards. A sort that works by comparing learns one thing per comparison: yes or no. Four cards can arrive in 24 different orders, and the sort has to find out which.",
      "A yes-or-no answer can at best rule out half of the orders still possible. 24, 12, 6, 3, 2, 1: no method can be sure in fewer than five comparisons."
    ],
    "facts": {
      "rows": [
        {
          "label": "Possible orders of 4 cards",
          "value": 24
        },
        {
          "label": "Left after each answer",
          "detail": "at best",
          "chips": [
            {
              "text": 24
            },
            {
              "text": 12
            },
            {
              "text": 6
            },
            {
              "text": 3
            },
            {
              "text": 2
            },
            {
              "text": 1
            }
          ],
          "active": true
        },
        {
          "label": "Comparisons needed",
          "detail": "at least",
          "value": 5
        },
        {
          "label": "For n items",
          "value": "about n log n"
        }
      ]
    }
  },
  {
    "label": "n log n is the floor",
    "kind": "Result",
    "body": [
      "For n items there are n! orders, and halving that down to one takes about n log n answers. So every comparison sort needs that many in its worst case. Merge sort and heap sort already achieve it: they cannot be beaten, only matched.",
      "Counting and radix sort go faster only because they never compare. They read the keys directly, which is a different game with its own conditions."
    ],
    "note": {
      "title": "The limit",
      "icon": "bolt",
      "text": "No comparison sort can do better than O(n log n) in the worst case."
    },
    "facts": {
      "rows": [
        {
          "label": "Possible orders of 4 cards",
          "value": 24
        },
        {
          "label": "Left after each answer",
          "detail": "at best",
          "chips": [
            {
              "text": 24
            },
            {
              "text": 12
            },
            {
              "text": 6
            },
            {
              "text": 3
            },
            {
              "text": 2
            },
            {
              "text": 1
            }
          ],
          "active": true
        },
        {
          "label": "Comparisons needed",
          "detail": "at least",
          "value": 5
        },
        {
          "label": "For n items",
          "value": "about n log n"
        }
      ],
      "note": "Proved, not just observed."
    }
  }
],
};
