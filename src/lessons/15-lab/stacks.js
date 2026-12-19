import { createCodeCard, createStepCard } from '../../ui/cards.js';
import { createVersionedScene } from './_versioned.js';
import { createStacks3DScene } from './stacks-3d.js';
import { createStacks3DScene as createStacksV2 } from './versions/v2/stacks-3d.js';
import { createStacks3DScene as createStacksV3 } from './versions/v3/stacks-3d.js';
import { labStacksLesson as stacksV4 } from './versions/v4/stacks.js';
import { labStacksLesson as stacksV5 } from './versions/v5/stacks.js';
import { labStacksLesson as stacksV6 } from './versions/v6/stacks.js';
import { labStacksLesson as stacksV7 } from './versions/v7/stacks.js';
import { labStacksLesson as stacksV8 } from './versions/v8/stacks.js';

const STACK_ITEMS = {
  b10: '10',
  b20: '20',
  b30: '30',
  b40: '40',
  f1: 'main()',
  f2: 'load()',
  f3: 'parse()',
};

const PSEUDOCODE = `
push(x):
    put x on top

pop():
    if the stack is empty: error
    take the top item off
    return it

top():
    return the top item, leaving it there

empty():
    return whether nothing is left
`;

export const labStacksLesson = {
  id: 'lab-stacks',
  title: 'Stacks',
  createScene: (container) =>
    createVersionedScene(container, {
      1: (c) => createStacks3DScene(c, STACK_ITEMS),
      2: (c) => createStacksV2(c, STACK_ITEMS),
      3: (c) => createStacksV3(c, STACK_ITEMS),
      4: stacksV4.createScene,
      5: stacksV5.createScene,
      6: stacksV6.createScene,
      7: stacksV7.createScene,
      8: stacksV8.createScene,
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE)],
  steps: [
    {
      label: 'What is a stack?',
      kind: 'Concept',
      body: [
        'A stack is a pile. You can add to the top and take from the top, and that is all.',
        'So the last item you put on is the first one you get back: <strong>LIFO</strong>, last in, first out.',
      ],
      note: {
        title: 'Picture it',
        text: 'A pile of plates. Nobody pulls one out from the middle.',
      },
      state: { stack: ['b10', 'b20', 'b30'], inbox: 'b40' },
    },
    {
      label: 'Push',
      kind: 'Operation',
      body: [
        '<strong>push(x)</strong> puts a new item on top. Here 40 leaves the input tray and lands on the pile.',
        'Nothing underneath has to move, so a push costs the same whether the stack holds three items or three million.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1): one step, however tall the stack is.',
      },
      state: { stack: ['b10', 'b20', 'b30', 'b40'], op: 'push' },
      lines: [1, 2],
    },
    {
      label: 'Top',
      kind: 'Operation',
      body: [
        '<strong>top()</strong> tells you what is on top without taking it off. You will also see it called <em>peek</em>.',
        'The stack is exactly as it was afterwards.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1): the top is always in the same place.',
      },
      state: {
        stack: ['b10', 'b20', 'b30', 'b40'],
        op: 'top',
        peek: true,
        say: { top: 'top() → 40' },
      },
      lines: [9, 10],
    },
    {
      label: 'Pop',
      kind: 'Operation',
      body: [
        '<strong>pop()</strong> removes the top item and hands it back. It is the only way to take anything out of a stack.',
        '40 was the last block in, so it is the first one out.',
      ],
      note: {
        title: 'Watch out',
        icon: 'alert',
        text: 'Popping an empty stack is an error. Check empty() first.',
      },
      state: {
        stack: ['b10', 'b20', 'b30'],
        out: ['b40'],
        op: 'pop',
        say: { out: 'pop() → 40' },
      },
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Last in, first out',
      kind: 'Idea',
      body: [
        'Pop again and 30 comes out. The blocks went in as 10, 20, 30, 40 and they are leaving as 40, 30, …',
        'A stack always gives things back in the reverse of the order they arrived.',
      ],
      note: {
        title: 'Notice',
        text: 'To reach 10 at the bottom, everything above it has to come off first.',
      },
      state: {
        stack: ['b10', 'b20'],
        out: ['b40', 'b30'],
        op: 'pop',
        say: { out: 'pop() → 30' },
      },
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Where you meet them',
      kind: 'In practice',
      body: [
        'Each time a function calls another, the computer pushes a frame onto the <strong>call stack</strong>. When the function returns, its frame is popped and the caller carries on.',
        'Undo history and the browser’s Back button work the same way.',
      ],
      note: {
        title: 'By the way',
        text: '“Stack overflow” is this stack running out of room, usually from recursion that never stops.',
      },
      state: { stack: ['f1', 'f2', 'f3'], cascade: true },
    },
  ],
};
