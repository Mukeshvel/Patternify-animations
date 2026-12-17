import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nbellman_ford(start):\n    best[start] ← 0, all the others ← ∞\n    repeat (number of nodes − 1) times:\n        for each edge u → v, of weight w:\n            if best[u] + w < best[v]:\n                best[v] ← best[u] + w\n    if any edge could still improve something:\n        there is a negative cycle\n";

export const bellmanFordLesson = {
  id: "bellman-ford",
  title: "Bellman–Ford",
  createScene: (container) => createPlaceholderScene(container, "Bellman–Ford"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Best known distance from A")],
  steps: [
  {
    "label": "A road that pays you",
    "kind": "Problem",
    "body": [
      "Dijkstra’s algorithm settles the nearest node and never looks at it again. Here it would settle B at 4, by the direct road.",
      "But C to B costs −3. Going round by C costs 5 − 3 = 2. With a negative edge, a longer way round can turn out cheaper, and settling early is wrong."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pass",
          "value": "–"
        },
        {
          "label": "A",
          "value": "–",
          "active": false
        },
        {
          "label": "B",
          "value": "–",
          "active": false
        },
        {
          "label": "C",
          "value": "–",
          "active": false
        },
        {
          "label": "D",
          "value": "–",
          "active": false
        }
      ]
    }
  },
  {
    "label": "Settle nothing",
    "kind": "Setup",
    "body": [
      "<strong>Bellman–Ford</strong> makes no early decisions. Start the same way: A is 0, everything else infinity.",
      "Then go through <em>every edge</em>, asking one question each time: does this edge give its far end a better distance? And do that whole pass again and again."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pass",
          "value": 0
        },
        {
          "label": "A",
          "value": 0,
          "active": true
        },
        {
          "label": "B",
          "value": "∞",
          "active": false
        },
        {
          "label": "C",
          "value": "∞",
          "active": false
        },
        {
          "label": "D",
          "value": "∞",
          "active": false
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Pass one",
    "kind": "Pass",
    "body": [
      "B to D and C to B do nothing yet: B and C are still at infinity. A to B gives B a distance of 4. A to C gives C 5.",
      "One pass, and everything one edge from A is known."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pass",
          "value": 1
        },
        {
          "label": "A",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "value": 4,
          "active": true
        },
        {
          "label": "C",
          "value": 5,
          "active": true
        },
        {
          "label": "D",
          "value": "∞",
          "active": false
        }
      ]
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "Pass two",
    "kind": "Pass",
    "body": [
      "B to D: 4 + 2 gives D a distance of 6. Then C to B: 5 − 3 = 2, which beats 4. B improves.",
      "D’s 6 was worked out from B’s old distance, so it is now out of date. Nobody goes back to fix it. The next pass will."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pass",
          "value": 2
        },
        {
          "label": "A",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "value": 2,
          "active": true
        },
        {
          "label": "C",
          "value": 5,
          "active": false
        },
        {
          "label": "D",
          "value": 6,
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "Pass three",
    "kind": "Pass",
    "body": [
      "B to D again: 2 + 2 = 4, better than 6. Nothing else changes.",
      "Each pass pushes correct distances one edge further out. The cheapest way to D is three edges long, so it took three passes."
    ],
    "facts": {
      "rows": [
        {
          "label": "Pass",
          "value": 3
        },
        {
          "label": "A",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "value": 2,
          "active": false
        },
        {
          "label": "C",
          "value": 5,
          "active": false
        },
        {
          "label": "D",
          "value": 4,
          "active": true
        }
      ]
    },
    "lines": [
      4,
      5,
      6
    ]
  },
  {
    "label": "Slow, but never fooled",
    "kind": "Result",
    "body": [
      "A cheapest route never needs more than (nodes − 1) edges, so that many passes is always enough.",
      "Run one extra pass. If something <em>still</em> improves, there is a loop whose total is negative: go round it for ever and the cost keeps falling. Bellman–Ford is how you find that out."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(V × E). Dijkstra is much faster, so use this only when an edge can be negative."
    },
    "facts": {
      "rows": [
        {
          "label": "Pass",
          "value": 3
        },
        {
          "label": "A",
          "value": 0,
          "active": false
        },
        {
          "label": "B",
          "value": 2,
          "active": false
        },
        {
          "label": "C",
          "value": 5,
          "active": false
        },
        {
          "label": "D",
          "value": 4,
          "active": false
        }
      ]
    },
    "lines": [
      7,
      8
    ]
  }
],
};
