import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nreverse(head):\n    prev ← nothing\n    cur ← head\n    while cur is not nothing:\n        next ← cur.next      // remember the rest\n        cur.next ← prev      // turn the pointer round\n        prev ← cur           // step along\n        cur ← next\n    return prev              // the new head\n";

export const reversingAListLesson = {
  id: "reversing-a-list",
  title: "Reversing a List",
  createScene: (container) => createPlaceholderScene(container, "Reversing a List"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Two halves")],
  steps: [
  {
    "label": "Turn every pointer round",
    "kind": "Problem",
    "body": [
      "This list reads 12, 20, 27, 33. Reverse it, so it reads 33, 27, 20, 12.",
      "With an array you would swap values. With a linked list the nodes can stay exactly where they are: only the <strong>pointers</strong> need to turn round."
    ],
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "nothing yet",
          "active": false
        },
        {
          "label": "Still to do",
          "value": "12 → 20 → 27 → 33"
        }
      ]
    }
  },
  {
    "label": "Three cursors",
    "kind": "Setup",
    "body": [
      "Turning 12’s pointer round would cut off the rest of the list, so first take hold of it: <em>next</em> remembers the node after <em>cur</em>.",
      "<em>prev</em> is what cur should point at instead. For the first node that is nothing at all: it will be the new end."
    ],
    "note": {
      "title": "Watch out",
      "icon": "alert",
      "text": "Forget to save next and the rest of the list is unreachable the moment you rewrite the pointer."
    },
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "nothing yet",
          "active": false
        },
        {
          "label": "Still to do",
          "value": "12 → 20 → 27 → 33"
        }
      ]
    },
    "lines": [
      2,
      3,
      5
    ]
  },
  {
    "label": "Turn the pointer",
    "kind": "Rewrite",
    "body": [
      "Now it is safe. <strong>cur.next ← prev</strong>: 12 stops pointing at 20 and points back at nothing.",
      "The list is in two pieces for the moment, and the cursors are holding one end of each."
    ],
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "12",
          "active": true
        },
        {
          "label": "Still to do",
          "value": "20 → 27 → 33"
        }
      ]
    },
    "lines": [
      6
    ]
  },
  {
    "label": "Step along",
    "kind": "Advance",
    "body": [
      "All three cursors move one node on: prev takes cur’s place, cur takes next’s, and next looks one further.",
      "Everything behind cur is already reversed. Everything from cur onwards is untouched."
    ],
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "12",
          "active": true
        },
        {
          "label": "Still to do",
          "value": "20 → 27 → 33"
        }
      ]
    },
    "lines": [
      7,
      8,
      5
    ]
  },
  {
    "label": "Again",
    "kind": "Rewrite",
    "body": [
      "The same two moves. 20’s pointer swings back to 12, then the cursors step along.",
      "One node joins the reversed part each time."
    ],
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "20 → 12",
          "active": true
        },
        {
          "label": "Still to do",
          "value": "27 → 33"
        }
      ]
    },
    "lines": [
      5,
      6,
      7,
      8
    ]
  },
  {
    "label": "And again",
    "kind": "Rewrite",
    "body": [
      "27 now points back at 20. Looking ahead, next finds nothing after 33: one node to go."
    ],
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "27 → 20 → 12",
          "active": true
        },
        {
          "label": "Still to do",
          "value": "33"
        }
      ]
    },
    "lines": [
      5,
      6,
      7,
      8
    ]
  },
  {
    "label": "Off the end",
    "kind": "Rewrite",
    "body": [
      "33 turns to point at 27, and cur steps off the end of the list. There is nothing left to turn round, so the loop stops.",
      "prev is standing on 33: the last node that was handled."
    ],
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "33 → 27 → 20 → 12",
          "active": true
        },
        {
          "label": "Still to do",
          "value": "nothing"
        }
      ]
    },
    "lines": [
      4,
      6,
      7,
      8
    ]
  },
  {
    "label": "A new head",
    "kind": "Result",
    "body": [
      "One thing is still wrong: head points at 12, which is now the end. Move it to where prev is.",
      "The list reads 33, 27, 20, 12. No node moved and none was copied: one pass, and three cursors of extra memory."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) time, O(1) extra space."
    },
    "facts": {
      "rows": [
        {
          "label": "Turned round",
          "value": "33 → 27 → 20 → 12",
          "active": true
        },
        {
          "label": "Still to do",
          "value": "nothing"
        }
      ],
      "note": "Reversed in place."
    },
    "lines": [
      9
    ]
  }
],
};
