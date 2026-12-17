import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nadd(x):\n    if x is no bigger than the top of low: push it on low\n    else: push it on high\n    if one heap has two more than the other:\n        move its top across\n\nmedian():\n    if the heaps are the same size:\n        return the average of their two tops\n    return the top of the bigger heap\n";

export const medianOfAStreamLesson = {
  id: "median-of-a-stream",
  title: "Median of a Stream",
  createScene: (container) => createPlaceholderScene(container, "Median of a Stream"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The two halves")],
  steps: [
  {
    "label": "The middle of a moving list",
    "kind": "Problem",
    "body": [
      "Numbers arrive one at a time, and after each you may be asked for the <strong>median</strong>: the middle value. Sorting after every arrival is far too slow.",
      "The trick is that the median only depends on the numbers either side of the middle. So keep the numbers in two halves, and watch where they meet."
    ],
    "facts": {
      "rows": [
        {
          "label": "Lower half",
          "detail": "biggest on top",
          "chips": []
        },
        {
          "label": "Upper half",
          "detail": "smallest on top",
          "chips": []
        },
        {
          "label": "Median",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "A heap each side",
    "kind": "Setup",
    "body": [
      "After 5 and 2: the smaller goes on the left, the bigger on the right. The left side is a <em>max</em>-heap, so its biggest is on top. The right is a <em>min</em>-heap, with its smallest on top.",
      "Those two tops are the numbers nearest the middle. With one each, the median is halfway between: 3.5."
    ],
    "facts": {
      "rows": [
        {
          "label": "Lower half",
          "detail": "biggest on top",
          "chips": [
            {
              "text": 2,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Upper half",
          "detail": "smallest on top",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Median",
          "value": 3.5,
          "active": true
        }
      ]
    },
    "lines": [
      8,
      9
    ]
  },
  {
    "label": "Which side does it belong to?",
    "kind": "Add",
    "body": [
      "8 arrives. It is bigger than the top of the lower half, so it goes on the right, and sinks below 5.",
      "The right side now has one more. The median is the top of the bigger side: 5."
    ],
    "facts": {
      "rows": [
        {
          "label": "Lower half",
          "detail": "biggest on top",
          "chips": [
            {
              "text": 2,
              "tone": "best"
            }
          ]
        },
        {
          "label": "Upper half",
          "detail": "smallest on top",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Median",
          "value": 5,
          "active": true
        }
      ]
    },
    "lines": [
      3,
      10
    ]
  },
  {
    "label": "Even again",
    "kind": "Add",
    "body": [
      "1 arrives and belongs on the left, under 2. Two each: the median is the average of the tops again, 3.5."
    ],
    "facts": {
      "rows": [
        {
          "label": "Lower half",
          "detail": "biggest on top",
          "chips": [
            {
              "text": 2,
              "tone": "best"
            },
            {
              "text": 1,
              "tone": ""
            }
          ]
        },
        {
          "label": "Upper half",
          "detail": "smallest on top",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": ""
            }
          ]
        },
        {
          "label": "Median",
          "value": 3.5,
          "active": true
        }
      ]
    },
    "lines": [
      2,
      8,
      9
    ]
  },
  {
    "label": "Lopsided",
    "kind": "Add",
    "body": [
      "9 and then 7 both belong on the right. That would leave four on the right against two on the left: the halves are no longer halves."
    ],
    "facts": {
      "rows": [
        {
          "label": "Lower half",
          "detail": "biggest on top",
          "chips": [
            {
              "text": 2,
              "tone": "best"
            },
            {
              "text": 1,
              "tone": ""
            }
          ]
        },
        {
          "label": "Upper half",
          "detail": "smallest on top",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            }
          ]
        },
        {
          "label": "Median",
          "value": 5,
          "active": true
        }
      ],
      "note": "7 is still to come."
    },
    "lines": [
      3
    ]
  },
  {
    "label": "Pass one across",
    "kind": "Rebalance",
    "body": [
      "So when 7 goes in on the right, the right’s top, 5, moves over to the left. It is the smallest of the upper half, which makes it the biggest of the lower.",
      "Three each. The tops are 5 and 7, and the median is 6."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(log n) to add a number, O(1) to read the median."
    },
    "facts": {
      "rows": [
        {
          "label": "Lower half",
          "detail": "biggest on top",
          "chips": [
            {
              "text": 5,
              "tone": "best"
            },
            {
              "text": 2,
              "tone": ""
            },
            {
              "text": 1,
              "tone": ""
            }
          ]
        },
        {
          "label": "Upper half",
          "detail": "smallest on top",
          "chips": [
            {
              "text": 7,
              "tone": "best"
            },
            {
              "text": 8,
              "tone": ""
            },
            {
              "text": 9,
              "tone": ""
            }
          ]
        },
        {
          "label": "Median",
          "value": 6,
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5
    ]
  }
],
};
