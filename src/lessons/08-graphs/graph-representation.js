import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createFactsCard } from '../../ui/cards.js';

export const graphRepresentationLesson = {
  id: "graph-representation",
  title: "Graph Representation",
  createScene: (container) => createPlaceholderScene(container, "Graph Representation"),
  cards: [createStepCard, createFactsCard("How it is stored")],
  steps: [
  {
    "label": "Things…",
    "kind": "Concept",
    "body": [
      "A list puts things in a line. A tree puts them in a hierarchy. Most of the world is neither: towns joined by roads, people who know each other, pages that link to pages.",
      "A <strong>graph</strong> is how to hold that. It starts with a set of things, called <strong>nodes</strong> (or vertices)."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": "no neighbours",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": "no neighbours",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "C",
          "chips": [
            {
              "text": "no neighbours",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "D",
          "chips": [
            {
              "text": "no neighbours",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "E",
          "chips": [
            {
              "text": "no neighbours",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "F",
          "chips": [
            {
              "text": "no neighbours",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Six nodes, nothing joining them yet."
    }
  },
  {
    "label": "…and the links between them",
    "kind": "Concept",
    "body": [
      "Then come the <strong>edges</strong>: each one joins two nodes. That is all a graph is. There is no first node, no root, no order.",
      "A linked list is a graph where every node has one way on. A tree is a graph with no loops. Graphs are the general case."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "active": false,
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "B",
          "active": false,
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "D"
            },
            {
              "text": "E"
            }
          ]
        },
        {
          "label": "C",
          "active": false,
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "F"
            }
          ]
        },
        {
          "label": "D",
          "active": false,
          "chips": [
            {
              "text": "B"
            }
          ]
        },
        {
          "label": "E",
          "active": false,
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "F"
            }
          ]
        },
        {
          "label": "F",
          "active": false,
          "chips": [
            {
              "text": "C"
            },
            {
              "text": "E"
            }
          ]
        }
      ],
      "note": "Each row lists a node’s neighbours."
    }
  },
  {
    "label": "Neighbours",
    "kind": "Concept",
    "body": [
      "Two nodes joined by an edge are <strong>neighbours</strong>. B has three: A, D and E.",
      "Nearly every graph algorithm comes down to one move, repeated: “for each neighbour of this node…”. So the way a graph is stored has to make that move quick."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "active": false,
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "B",
          "active": true,
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "D"
            },
            {
              "text": "E"
            }
          ]
        },
        {
          "label": "C",
          "active": false,
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "F"
            }
          ]
        },
        {
          "label": "D",
          "active": false,
          "chips": [
            {
              "text": "B"
            }
          ]
        },
        {
          "label": "E",
          "active": false,
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "F"
            }
          ]
        },
        {
          "label": "F",
          "active": false,
          "chips": [
            {
              "text": "C"
            },
            {
              "text": "E"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "An adjacency list",
    "kind": "Storage",
    "body": [
      "The usual way: for every node, keep a list of its neighbours. To visit E’s neighbours, go to E’s list and read it: B, F.",
      "It takes space for each node and each edge and nothing more. For graphs where most pairs are <em>not</em> joined, which is almost all real ones, this is what you want."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "Space O(V + E). Listing a node’s neighbours takes as long as it has neighbours."
    },
    "facts": {
      "rows": [
        {
          "label": "A",
          "active": false,
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "C"
            }
          ]
        },
        {
          "label": "B",
          "active": false,
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "D"
            },
            {
              "text": "E"
            }
          ]
        },
        {
          "label": "C",
          "active": false,
          "chips": [
            {
              "text": "A"
            },
            {
              "text": "F"
            }
          ]
        },
        {
          "label": "D",
          "active": false,
          "chips": [
            {
              "text": "B"
            }
          ]
        },
        {
          "label": "E",
          "active": true,
          "chips": [
            {
              "text": "B"
            },
            {
              "text": "F"
            }
          ]
        },
        {
          "label": "F",
          "active": false,
          "chips": [
            {
              "text": "C"
            },
            {
              "text": "E"
            }
          ]
        }
      ]
    }
  },
  {
    "label": "An adjacency matrix",
    "kind": "Storage",
    "body": [
      "The other way: a grid with a row and a column for every node, and a 1 wherever two are joined. “Is C joined to F?” is one look: row C, column F.",
      "That answer is instant. But the grid has a cell for every possible pair, used or not, and finding a node’s neighbours means reading its whole row."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "Space O(V²). Good for small or dense graphs; wasteful for big sparse ones."
    },
    "facts": {
      "rows": [
        {
          "label": "A",
          "active": false,
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "B",
          "active": false,
          "chips": [
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "C",
          "active": true,
          "chips": [
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "D",
          "active": false,
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        },
        {
          "label": "E",
          "active": false,
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            }
          ]
        },
        {
          "label": "F",
          "active": false,
          "chips": [
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            },
            {
              "text": "1",
              "tone": "best"
            },
            {
              "text": "0",
              "tone": "quiet"
            }
          ]
        }
      ],
      "note": "Columns run A to F, like the rows."
    }
  },
  {
    "label": "Direction and weight",
    "kind": "Variations",
    "body": [
      "Two things can be added to an edge. A <strong>weight</strong>: a number for what it costs to use, such as a distance or a time. And a <strong>direction</strong>: a one-way street, or “follows” on a social network.",
      "Either store is easily extended. A list keeps the weight beside each neighbour; a matrix puts the weight where the 1 was."
    ],
    "facts": {
      "rows": [
        {
          "label": "A",
          "chips": [
            {
              "text": "B 4"
            },
            {
              "text": "C 2"
            }
          ]
        },
        {
          "label": "B",
          "chips": [
            {
              "text": "A 4"
            },
            {
              "text": "D 5"
            },
            {
              "text": "E 3"
            }
          ]
        },
        {
          "label": "C",
          "chips": [
            {
              "text": "A 2"
            },
            {
              "text": "F 6"
            }
          ]
        },
        {
          "label": "D",
          "chips": [
            {
              "text": "B 5"
            }
          ]
        },
        {
          "label": "E",
          "chips": [
            {
              "text": "B 3"
            },
            {
              "text": "F 1"
            }
          ]
        },
        {
          "label": "F",
          "chips": [
            {
              "text": "C 6"
            },
            {
              "text": "E 1"
            }
          ]
        }
      ],
      "note": "Each neighbour, with the weight of the edge to it."
    }
  }
],
};
