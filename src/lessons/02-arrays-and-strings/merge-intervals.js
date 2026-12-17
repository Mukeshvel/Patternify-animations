import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nmerge(intervals):\n    sort them by where they start\n    run ← the first interval\n    for each of the others:\n        if it starts before run ends:\n            stretch run to cover it\n        else:\n            keep run, and start a new one here\n    keep the last run\n";

export const mergeIntervalsLesson = {
  id: "merge-intervals",
  title: "Merge Intervals",
  createScene: (container) => createPlaceholderScene(container, "Merge Intervals"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("On the timeline")],
  steps: [
  {
    "label": "Overlapping stretches",
    "kind": "Problem",
    "body": [
      "Three bookings on a timeline. Each row is one booking; the blocks are the hours it covers. Some overlap.",
      "Combine any that overlap, so that what is left is a list of separate busy stretches. Calendars, memory allocators and genome tools all need this."
    ],
    "facts": {
      "rows": [
        {
          "label": "Intervals",
          "chips": [
            {
              "text": "A 0–2"
            },
            {
              "text": "B 1–4"
            },
            {
              "text": "C 6–7"
            }
          ]
        },
        {
          "label": "Merged",
          "chips": [
            {
              "text": "nothing yet",
              "tone": "quiet"
            }
          ],
          "active": true
        }
      ]
    }
  },
  {
    "label": "Sort by start",
    "kind": "Setup",
    "body": [
      "Put the intervals in order of where they begin. These already are: 0, 1, 6.",
      "Sorted this way, anything that overlaps an interval must come straight after it. One pass will be enough."
    ],
    "facts": {
      "rows": [
        {
          "label": "Intervals",
          "chips": [
            {
              "text": "A 0–2"
            },
            {
              "text": "B 1–4"
            },
            {
              "text": "C 6–7"
            }
          ]
        },
        {
          "label": "Merged",
          "chips": [
            {
              "text": "nothing yet",
              "tone": "quiet"
            }
          ],
          "active": true
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Start a run",
    "kind": "Step",
    "body": [
      "Begin the result with the first interval: a run from 0 to 2."
    ],
    "facts": {
      "rows": [
        {
          "label": "Intervals",
          "chips": [
            {
              "text": "A 0–2"
            },
            {
              "text": "B 1–4"
            },
            {
              "text": "C 6–7"
            }
          ]
        },
        {
          "label": "Merged",
          "chips": [
            {
              "text": "0–2",
              "tone": "best"
            }
          ],
          "active": true
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "It overlaps: stretch",
    "kind": "Step",
    "body": [
      "B starts at 1. The run does not end until 2, so they overlap. Stretch the run to wherever B ends: 4.",
      "Only two numbers were compared: B’s start and the run’s end."
    ],
    "facts": {
      "rows": [
        {
          "label": "Intervals",
          "chips": [
            {
              "text": "A 0–2"
            },
            {
              "text": "B 1–4"
            },
            {
              "text": "C 6–7"
            }
          ]
        },
        {
          "label": "Merged",
          "chips": [
            {
              "text": "0–4",
              "tone": "best"
            }
          ],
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
    "label": "A gap: start again",
    "kind": "Step",
    "body": [
      "C starts at 6, after the run has ended at 4. There is a gap, so the run is finished. Keep it, and start a new one at C."
    ],
    "facts": {
      "rows": [
        {
          "label": "Intervals",
          "chips": [
            {
              "text": "A 0–2"
            },
            {
              "text": "B 1–4"
            },
            {
              "text": "C 6–7"
            }
          ]
        },
        {
          "label": "Merged",
          "chips": [
            {
              "text": "0–4",
              "tone": "best"
            },
            {
              "text": "6–7",
              "tone": "best"
            }
          ],
          "active": true
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  },
  {
    "label": "Two stretches",
    "kind": "Result",
    "body": [
      "Three bookings became two busy stretches. Each interval was looked at once, after sorting.",
      "Sorting first is what makes it easy. Without it, every interval would have to be checked against every other."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n log n) for the sort, then O(n) for the pass."
    },
    "facts": {
      "rows": [
        {
          "label": "Intervals",
          "chips": [
            {
              "text": "A 0–2"
            },
            {
              "text": "B 1–4"
            },
            {
              "text": "C 6–7"
            }
          ]
        },
        {
          "label": "Merged",
          "chips": [
            {
              "text": "0–4",
              "tone": "best"
            },
            {
              "text": "6–7",
              "tone": "best"
            }
          ],
          "active": true
        }
      ]
    },
    "lines": [
      9
    ]
  }
],
};
