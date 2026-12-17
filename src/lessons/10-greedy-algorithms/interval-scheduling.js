import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nmost_meetings(requests):\n    sort them by when they finish\n    free_from ← the start of the day\n    for each request, in that order:\n        if it starts at or after free_from:\n            take it\n            free_from ← when it finishes\n";

export const intervalSchedulingLesson = {
  id: "interval-scheduling",
  title: "Interval Scheduling",
  createScene: (container) => createPlaceholderScene(container, "Interval Scheduling"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The room")],
  steps: [
  {
    "label": "One room, five requests",
    "kind": "Problem",
    "body": [
      "Five meetings want the same room. Each row is one request, and each block is an hour it needs. Two meetings cannot overlap.",
      "Which ones should be accepted to fit in <strong>as many meetings as possible</strong>?"
    ],
    "facts": {
      "rows": [
        {
          "label": "Taken",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ],
          "active": true
        },
        {
          "label": "Turned down",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Room free from",
          "value": "hour 0"
        }
      ]
    }
  },
  {
    "label": "A rule that sounds right",
    "kind": "Wrong turn",
    "body": [
      "A <strong>greedy</strong> algorithm makes one simple choice after another and never takes one back. The whole question is which rule to choose by.",
      "Try “whichever starts first”. That is D, and D holds the room for six hours. Every other request overlaps it: one meeting."
    ],
    "facts": {
      "rows": [
        {
          "label": "Taken",
          "chips": [
            {
              "text": "D"
            }
          ],
          "active": true
        },
        {
          "label": "Turned down",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "B"
            },
            {
              "text": "C"
            },
            {
              "text": "E"
            }
          ]
        },
        {
          "label": "Room free from",
          "value": "hour 6"
        }
      ]
    }
  },
  {
    "label": "Whichever finishes first",
    "kind": "Rule",
    "body": [
      "The rule that works: take the meeting that <strong>finishes earliest</strong>. It hands the room back soonest, leaving the most time for everything else.",
      "The rows are already in that order. A finishes first, at hour 3. Take it."
    ],
    "facts": {
      "rows": [
        {
          "label": "Taken",
          "chips": [
            {
              "text": "A"
            }
          ],
          "active": true
        },
        {
          "label": "Turned down",
          "chips": [
            {
              "text": "none",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "Room free from",
          "value": "hour 3"
        }
      ]
    },
    "lines": [
      2,
      3,
      6,
      7
    ]
  },
  {
    "label": "Skip what overlaps",
    "kind": "Step",
    "body": [
      "Go down the list. B starts at hour 2, while A still has the room. Turn it down.",
      "C starts at hour 3, exactly as A leaves. Take it. The room is now busy until hour 5."
    ],
    "facts": {
      "rows": [
        {
          "label": "Taken",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            }
          ],
          "active": true
        },
        {
          "label": "Turned down",
          "chips": [
            {
              "text": "B"
            }
          ]
        },
        {
          "label": "Room free from",
          "value": "hour 5"
        }
      ]
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "One pass to the end",
    "kind": "Step",
    "body": [
      "D started back at hour 0: turned down. E starts at hour 5, as C leaves: taken.",
      "Three meetings, A, C and E, and each request was looked at once."
    ],
    "facts": {
      "rows": [
        {
          "label": "Taken",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            },
            {
              "text": "E"
            }
          ],
          "active": true
        },
        {
          "label": "Turned down",
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "D"
            }
          ]
        },
        {
          "label": "Room free from",
          "value": "hour 8"
        }
      ]
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Why it cannot be beaten",
    "kind": "Result",
    "body": [
      "Take any best possible schedule and look at its first meeting. Swap it for A. A finishes no later, so nothing after it is disturbed, and the schedule is just as long.",
      "So there is always a best schedule that starts with the greedy choice. The same argument then applies to whatever comes after A."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n log n) to sort, then one pass."
    },
    "facts": {
      "rows": [
        {
          "label": "Taken",
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "C"
            },
            {
              "text": "E"
            }
          ],
          "active": true
        },
        {
          "label": "Turned down",
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "D"
            }
          ]
        },
        {
          "label": "Room free from",
          "value": "hour 8"
        }
      ],
      "note": "No schedule fits in four."
    }
  }
],
};
