import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard } from '../../ui/cards.js';

const PSEUDOCODE = "\npush(x):\n    put x on top\n\npop():\n    if the stack is empty: error\n    take the top item off\n    return it\n\ntop():\n    return the top item, leaving it there\n\nempty():\n    return whether nothing is left\n";

export const stacksLesson = {
  id: "stacks",
  title: "Stacks",
  createScene: (container) => createPlaceholderScene(container, "Stacks"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE)],
  steps: [
  {
    "label": "What is a stack?",
    "kind": "Concept",
    "body": [
      "A stack is a pile. You can add to the top and take from the top, and that is all.",
      "So the last item you put on is the first one you get back: <strong>LIFO</strong>, last in, first out."
    ],
    "note": {
      "title": "Picture it",
      "text": "A pile of plates. Nobody pulls one out from the middle."
    }
  },
  {
    "label": "Push",
    "kind": "Operation",
    "body": [
      "<strong>push(x)</strong> puts a new item on top. Here 40 leaves the input tray and lands on the pile.",
      "Nothing underneath has to move, so a push costs the same whether the stack holds three items or three million."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1): one step, however tall the stack is."
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Top",
    "kind": "Operation",
    "body": [
      "<strong>top()</strong> tells you what is on top without taking it off. You will also see it called <em>peek</em>.",
      "The stack is exactly as it was afterwards."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1): the top is always in the same place."
    },
    "lines": [
      9,
      10
    ]
  },
  {
    "label": "Pop",
    "kind": "Operation",
    "body": [
      "<strong>pop()</strong> removes the top item and hands it back. It is the only way to take anything out of a stack.",
      "40 was the last block in, so it is the first one out."
    ],
    "note": {
      "title": "Watch out",
      "icon": "alert",
      "text": "Popping an empty stack is an error. Check empty() first."
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Last in, first out",
    "kind": "Idea",
    "body": [
      "Pop again and 30 comes out. The blocks went in as 10, 20, 30, 40 and they are leaving as 40, 30, …",
      "A stack always gives things back in the reverse of the order they arrived."
    ],
    "note": {
      "title": "Notice",
      "text": "To reach 10 at the bottom, everything above it has to come off first."
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "Where you meet them",
    "kind": "In practice",
    "body": [
      "Each time a function calls another, the computer pushes a frame onto the <strong>call stack</strong>. When the function returns, its frame is popped and the caller carries on.",
      "Undo history and the browser’s Back button work the same way."
    ],
    "note": {
      "title": "By the way",
      "text": "“Stack overflow” is this stack running out of room, usually from recursion that never stops."
    }
  }
],
};
