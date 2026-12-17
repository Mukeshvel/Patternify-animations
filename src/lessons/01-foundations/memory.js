import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nx ← 42\np ← the address of x\nread the value at p        // 42\nthe value at p ← 7         // x is now 7\nq ← p\np ← nothing\n";

export const memoryLesson = {
  id: "memory",
  title: "Memory & Pointers",
  createScene: (container) => createPlaceholderScene(container, "Memory & Pointers"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard("Who holds what")],
  steps: [
  {
    "label": "Numbered cells",
    "kind": "Concept",
    "body": [
      "A computer’s memory is one long row of cells. Every cell has a number, its <strong>address</strong>, and can hold one value.",
      "Here are seven of them, at addresses 100 to 106. Real memory has billions."
    ],
    "note": {
      "title": "Picture it",
      "text": "A street of houses. The address tells you where; the house holds what."
    },
    "facts": {
      "rows": [],
      "note": "Nothing is stored yet."
    }
  },
  {
    "label": "A variable is a named cell",
    "kind": "Store",
    "body": [
      "Writing <strong>x ← 42</strong> picks a free cell, puts 42 in it, and remembers that <em>x</em> means that cell.",
      "You say x; the computer goes to address 102."
    ],
    "note": {
      "title": "Notice",
      "text": "The name is for you. The machine only ever uses the address."
    },
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "at 102",
          "value": "42",
          "active": true
        }
      ]
    },
    "lines": [
      1
    ]
  },
  {
    "label": "A pointer holds an address",
    "kind": "Point",
    "body": [
      "A cell can hold any number, and an address is a number. So a cell can hold the address of another cell.",
      "That is a <strong>pointer</strong>. Here <em>p</em> lives at 105 and holds 102: it points at x."
    ],
    "note": {
      "title": "Read it as",
      "text": "“p knows where x is,” not “p is 42.”"
    },
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "at 102",
          "value": "42"
        },
        {
          "label": "p",
          "detail": "at 105",
          "value": "102",
          "active": true
        }
      ]
    },
    "lines": [
      2
    ]
  },
  {
    "label": "Follow the pointer",
    "kind": "Read",
    "body": [
      "To use a pointer you <strong>follow</strong> it: read the address it holds, go to that cell, and take what is there.",
      "Following p leads to cell 102, which holds 42."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "One extra hop. This is the hop a linked list makes for every node."
    },
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "at 102",
          "value": "42",
          "active": true
        },
        {
          "label": "p",
          "detail": "at 105",
          "value": "102"
        }
      ]
    },
    "lines": [
      3
    ]
  },
  {
    "label": "Write through it",
    "kind": "Write",
    "body": [
      "You can also store through a pointer. Putting 7 “at p” goes to cell 102 and replaces what is there.",
      "Nobody mentioned x, but x is now 7. It is the same cell."
    ],
    "note": {
      "title": "Watch out",
      "icon": "alert",
      "text": "This is how one part of a program changes data another part thought was its own."
    },
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "at 102",
          "value": "7",
          "active": true
        },
        {
          "label": "p",
          "detail": "at 105",
          "value": "102"
        }
      ]
    },
    "lines": [
      4
    ]
  },
  {
    "label": "Two pointers, one cell",
    "kind": "Copy",
    "body": [
      "Copying a pointer copies the <em>address</em>, not the thing it points at. <strong>q ← p</strong> gives q the number 102 too.",
      "Now p and q both lead to the same cell. Change it through either and both see the change."
    ],
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "at 102",
          "value": "7"
        },
        {
          "label": "p",
          "detail": "at 105",
          "value": "102"
        },
        {
          "label": "q",
          "detail": "at 100",
          "value": "102",
          "active": true
        }
      ]
    },
    "lines": [
      5
    ]
  },
  {
    "label": "Pointing at nothing",
    "kind": "Null",
    "body": [
      "A pointer does not have to point anywhere. A special value, usually called <strong>null</strong>, means “nothing”.",
      "p is now null. q still points at x, and x is untouched."
    ],
    "note": {
      "title": "Watch out",
      "icon": "alert",
      "text": "Following a null pointer is an error. It is what ends a linked list."
    },
    "facts": {
      "rows": [
        {
          "label": "x",
          "detail": "at 102",
          "value": "7"
        },
        {
          "label": "p",
          "detail": "at 105",
          "value": "null",
          "active": true
        },
        {
          "label": "q",
          "detail": "at 100",
          "value": "102"
        }
      ]
    },
    "lines": [
      6
    ]
  }
],
};
