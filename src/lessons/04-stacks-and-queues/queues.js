import { createPlaceholderScene } from '../placeholder-scene.js';
import { createStepCard, createCodeCard } from '../../ui/cards.js';

const PSEUDOCODE = "\nenqueue(x):\n    put x at the rear\n\ndequeue():\n    if the queue is empty: error\n    take the front item off\n    return it\n\nfront():\n    return the front item, leaving it there\n";

export const queuesLesson = {
  id: "queues",
  title: "Queues",
  createScene: (container) => createPlaceholderScene(container, "Queues"),
  cards: [createStepCard, createCodeCard(PSEUDOCODE)],
  steps: [
  {
    "label": "What is a queue?",
    "kind": "Concept",
    "body": [
      "A queue is a line. You join at the back and you leave from the front, and nobody jumps ahead.",
      "So the first item in is the first one out: <strong>FIFO</strong>, first in, first out."
    ],
    "note": {
      "title": "Picture it",
      "text": "The line at a checkout. Whoever has waited longest is served next."
    }
  },
  {
    "label": "Enqueue",
    "kind": "Operation",
    "body": [
      "<strong>enqueue(x)</strong> adds a new item at the <strong>rear</strong>. Here 40 leaves the input tray and joins the back of the line.",
      "Nobody already waiting has to move."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1): one step, however long the line is."
    },
    "lines": [
      1,
      2
    ]
  },
  {
    "label": "Front",
    "kind": "Operation",
    "body": [
      "<strong>front()</strong> tells you who is next without taking them out of the line. You will also see it called <em>peek</em>.",
      "The queue is exactly as it was afterwards."
    ],
    "note": {
      "title": "Cost",
      "icon": "bolt",
      "text": "O(1): the front is always in the same place."
    },
    "lines": [
      9,
      10
    ]
  },
  {
    "label": "Dequeue",
    "kind": "Operation",
    "body": [
      "<strong>dequeue()</strong> removes the item at the <strong>front</strong> and hands it back. 10 has waited longest, so 10 goes.",
      "Everyone behind moves up one place, and 20 is now at the front."
    ],
    "note": {
      "title": "Watch out",
      "icon": "alert",
      "text": "Dequeuing from an empty queue is an error."
    },
    "lines": [
      4,
      5,
      6,
      7
    ]
  },
  {
    "label": "First in, first out",
    "kind": "Idea",
    "body": [
      "Dequeue again and 20 comes out. They joined as 10, 20, 30, 40 and they are leaving as 10, 20, …",
      "A queue gives things back in exactly the order they arrived. A stack gives them back in reverse."
    ],
    "note": {
      "title": "Notice",
      "text": "You add at one end and remove at the other. A stack does both at the same end."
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
      "Whenever work arrives faster than it can be done, it waits in a queue. Send three files to a printer and they come out in the order you sent them.",
      "Requests to a web server, keys you have typed, messages between programs: all queued."
    ],
    "note": {
      "title": "By the way",
      "text": "Exploring a maze level by level, or a graph breadth-first, also runs on a queue."
    }
  }
],
};
