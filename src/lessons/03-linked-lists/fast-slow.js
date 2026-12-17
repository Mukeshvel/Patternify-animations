import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nmiddle(head):\n    slow ← head\n    fast ← head\n    while fast can make two more hops:\n        slow ← slow.next\n        fast ← fast.next.next\n    return slow\n\nhas_loop(head):\n    slow ← head\n    fast ← head\n    while fast can make two more hops:\n        slow ← slow.next\n        fast ← fast.next.next\n        if slow = fast: return yes\n    return no                // fast ran off the end\n";

export const fastSlowLesson = {
  id: "fast-slow",
  title: "Fast & Slow Pointers",
  createScene: (container) => createPlaceholderScene(container, "Fast & Slow Pointers"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("The two cursors")],
  steps: [
  {
    "label": "Two cursors, two speeds",
    "kind": "Concept",
    "body": [
      "A linked list has no indexes and does not know its own length. To find its middle you could walk it once to count, then again to the halfway point.",
      "Or send <strong>two cursors</strong> down it together: <em>slow</em> takes one hop at a time, <em>fast</em> takes two."
    ],
    "note": {
      "title": "Also known as",
      "text": "The tortoise and the hare."
    },
    "facts": {
      "rows": [
        {
          "label": "slow is on",
          "detail": "0 hops",
          "value": 3
        },
        {
          "label": "fast is on",
          "detail": "0 hops",
          "value": 3,
          "active": true
        }
      ],
      "note": "Both start at the head."
    },
    "lines": [
      2,
      3
    ]
  },
  {
    "label": "One round",
    "kind": "Step",
    "body": [
      "In each round slow follows one pointer and fast follows two.",
      "After one round slow is on 8 and fast is on 12. Fast is always twice as far from the head as slow."
    ],
    "facts": {
      "rows": [
        {
          "label": "slow is on",
          "detail": "1 hop",
          "value": 8
        },
        {
          "label": "fast is on",
          "detail": "2 hops",
          "value": 12,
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
    "label": "The middle",
    "kind": "Result",
    "body": [
      "Another round, and fast is on the last node: it cannot make two more hops, so the walk stops.",
      "Fast has covered the whole list. Slow has covered half of it, so slow is standing on the <strong>middle</strong>."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "One pass, no counting, and only two cursors of extra memory."
    },
    "facts": {
      "rows": [
        {
          "label": "slow is on",
          "detail": "2 hops",
          "value": 12
        },
        {
          "label": "fast is on",
          "detail": "4 hops",
          "value": 27,
          "active": true
        }
      ],
      "note": "Fast went twice as far."
    },
    "lines": [
      4,
      7
    ]
  },
  {
    "label": "A list with a loop",
    "kind": "Problem",
    "body": [
      "Now a bug: the last node points back into the list instead of at nothing. There is no end any more.",
      "Anything that walks this list “until null” will go round for ever. How can a program tell, without remembering every node it has seen?"
    ],
    "facts": {
      "rows": [
        {
          "label": "slow is on",
          "detail": "0 hops",
          "value": 3
        },
        {
          "label": "fast is on",
          "detail": "0 hops",
          "value": 3,
          "active": true
        }
      ],
      "note": "Back at the head, ready to try."
    }
  },
  {
    "label": "Send them round",
    "kind": "Step",
    "body": [
      "Use the same two cursors. After two rounds slow is on 12 and fast is on 27, just as before.",
      "Last time the walk ended here. This time fast still has somewhere to go."
    ],
    "facts": {
      "rows": [
        {
          "label": "slow is on",
          "detail": "2 hops",
          "value": 12
        },
        {
          "label": "fast is on",
          "detail": "4 hops",
          "value": 27,
          "active": true
        }
      ]
    },
    "lines": [
      12,
      13,
      14
    ]
  },
  {
    "label": "Fast comes up behind",
    "kind": "Step",
    "body": [
      "Fast follows the pointer round the back and lands on 12, where slow has just left: slow is one node ahead, on 20.",
      "Inside a loop there is no “ahead” for long. Each round fast gains one node on slow."
    ],
    "facts": {
      "rows": [
        {
          "label": "slow is on",
          "detail": "3 hops",
          "value": 20
        },
        {
          "label": "fast is on",
          "detail": "6 hops",
          "value": 12,
          "active": true
        }
      ],
      "note": "Fast is one node behind slow."
    },
    "lines": [
      13,
      14
    ]
  },
  {
    "label": "They meet",
    "kind": "Result",
    "body": [
      "One more round and they are on the same node. Two cursors moving forward at different speeds can only meet if the list bends back on itself: <strong>there is a loop</strong>.",
      "If there were none, fast would simply have reached the end, as it did before."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(n) time and no extra memory. Remembering every visited node would cost O(n) memory."
    },
    "facts": {
      "rows": [
        {
          "label": "slow is on",
          "detail": "4 hops",
          "value": 27
        },
        {
          "label": "fast is on",
          "detail": "8 hops",
          "value": 27,
          "active": true
        }
      ],
      "note": "Same node: the list has a loop."
    },
    "lines": [
      15
    ]
  }
],
};
