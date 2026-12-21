const TONE_NAMES = ['emerald', 'cyan', 'blue', 'violet', 'amber', 'rose', 'indigo'];

const TONE_DEFAULTS = {
  emerald: {
    top0: '#ecfdf5',
    top1: '#a7f3d0',
    left0: '#6ee7b7',
    left1: '#34d399',
    right0: '#10b981',
    right1: '#059669',
  },
  cyan: {
    top0: '#ecfeff',
    top1: '#a5f3fc',
    left0: '#67e8f9',
    left1: '#22d3ee',
    right0: '#06b6d4',
    right1: '#0891b2',
  },
  blue: {
    top0: '#eff6ff',
    top1: '#bfdbfe',
    left0: '#93c5fd',
    left1: '#60a5fa',
    right0: '#3b82f6',
    right1: '#2563eb',
  },
  violet: {
    top0: '#f5f3ff',
    top1: '#ddd6fe',
    left0: '#c4b5fd',
    left1: '#a78bfa',
    right0: '#8b5cf6',
    right1: '#7c3aed',
  },
  amber: {
    top0: '#fffbeb',
    top1: '#fde68a',
    left0: '#fcd34d',
    left1: '#fbbf24',
    right0: '#f59e0b',
    right1: '#d97706',
  },
  rose: {
    top0: '#fff1f2',
    top1: '#fecdd3',
    left0: '#fda4af',
    left1: '#fb7185',
    right0: '#f43f5e',
    right1: '#e11d48',
  },
  indigo: {
    top0: '#eef2ff',
    top1: '#c7d2fe',
    left0: '#a5b4fc',
    left1: '#818cf8',
    right0: '#6366f1',
    right1: '#4f46e5',
  },
};

function varStop(offset, cssVar, fallback, opacityVar = null, fallbackOpacity = null) {
  const op = opacityVar ? `;stop-opacity:var(${opacityVar},${fallbackOpacity})` : '';
  return `<stop offset="${offset}" style="stop-color:var(${cssVar},${fallback})${op}"/>`;
}

function triGradient(idPrefix, cssPrefix, defaults, { x2 = '100%', y2 = '100%' } = {}) {
  return `
  <linearGradient id="${idPrefix}-top" x1="0%" y1="0%" x2="${x2}" y2="${y2}">
    ${varStop('0%', `--${cssPrefix}-top-0`, defaults.top0, `--${cssPrefix}-top-0a`, defaults.top0a ?? 0.98)}
    ${varStop('100%', `--${cssPrefix}-top-1`, defaults.top1, `--${cssPrefix}-top-1a`, defaults.top1a ?? 0.94)}
  </linearGradient>
  <linearGradient id="${idPrefix}-left" x1="0%" y1="0%" x2="15%" y2="100%">
    ${varStop('0%', `--${cssPrefix}-left-0`, defaults.left0, `--${cssPrefix}-left-0a`, defaults.left0a ?? 0.96)}
    ${varStop('100%', `--${cssPrefix}-left-1`, defaults.left1, `--${cssPrefix}-left-1a`, defaults.left1a ?? 0.94)}
  </linearGradient>
  <linearGradient id="${idPrefix}-right" x1="0%" y1="0%" x2="100%" y2="100%">
    ${varStop('0%', `--${cssPrefix}-right-0`, defaults.right0, `--${cssPrefix}-right-0a`, defaults.right0a ?? 0.95)}
    ${varStop('100%', `--${cssPrefix}-right-1`, defaults.right1, `--${cssPrefix}-right-1a`, defaults.right1a ?? 0.96)}
  </linearGradient>`;
}

const TONE_GRADIENTS = TONE_NAMES.map((tone) =>
  triGradient(`glass-tone-${tone}`, `gt-${tone}`, TONE_DEFAULTS[tone])
).join('');

export const SCENE_GLASS_DEFS = `
  <filter id="sc-tag-shadow" x="-18%" y="-18%" width="136%" height="146%">
    <feDropShadow dx="0" dy="3" stdDeviation="3.2" flood-color="var(--g-shadow-color, #1e3a8a)" flood-opacity="var(--g-shadow-op, 0.16)"/>
  </filter>
  ${triGradient('glass-strip', 'g-strip', {
    top0: '#ffffff',
    top1: '#dbeafe',
    top0a: 0.97,
    top1a: 0.92,
    left0: '#6b9bf7',
    left1: '#436ce0',
    right0: '#8ab4ff',
    right1: '#6366f1',
  })}
  ${triGradient('glass-block', 'g-blk', {
    top0: '#ffffff',
    top1: '#e4efff',
    top0a: 0.99,
    top1a: 0.93,
    left0: '#eaf2ff',
    left1: '#bdd8ff',
    left0a: 0.96,
    left1a: 0.92,
    right0: '#a3c6ff',
    right1: '#74a4f8',
    right0a: 0.93,
    right1a: 0.95,
  })}
  ${triGradient('glass-block-active', 'g-act', {
    top0: '#eff6ff',
    top1: '#93c5fd',
    left0: '#dbeafe',
    left1: '#60a5fa',
    right0: '#60a5fa',
    right1: '#2563eb',
  })}
  ${triGradient('glass-block-found', 'g-fnd', TONE_DEFAULTS.emerald)}
  ${triGradient('glass-block-covered', 'g-cov', {
    top0: '#f5f3ff',
    top1: '#ddd6fe',
    left0: '#e0e7ff',
    left1: '#c7d2fe',
    right0: '#a5b4fc',
    right1: '#818cf8',
  })}
  ${triGradient('glass-block-out', 'g-out', {
    top0: '#f8fafc',
    top1: '#e2e8f0',
    top0a: 0.86,
    top1a: 0.82,
    left0: '#e2e8f0',
    left1: '#cbd5e1',
    left0a: 0.84,
    left1a: 0.82,
    right0: '#cbd5e1',
    right1: '#94a3b8',
    right0a: 0.82,
    right1a: 0.84,
  })}
  ${TONE_GRADIENTS}
  <linearGradient id="glass-gloss-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" style="stop-color:var(--g-gloss-0,#ffffff);stop-opacity:var(--g-gloss-0a,0.52)"/>
    <stop offset="52%" style="stop-color:var(--g-gloss-1,#ffffff);stop-opacity:var(--g-gloss-1a,0.14)"/>
    <stop offset="100%" style="stop-color:var(--g-gloss-1,#ffffff);stop-opacity:0"/>
  </linearGradient>
  <linearGradient id="glass-win-fill" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" style="stop-color:var(--g-win-0,#c4b5fd);stop-opacity:0.42"/>
    <stop offset="100%" style="stop-color:var(--g-win-1,#7c3aed);stop-opacity:0.32"/>
  </linearGradient>
  <linearGradient id="glass-win-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" style="stop-color:var(--g-win-top-0,#f5f3ff);stop-opacity:var(--g-win-top-0a,0.28)"/>
    <stop offset="100%" style="stop-color:var(--g-win-0,#c4b5fd);stop-opacity:var(--g-win-top-1a,0.22)"/>
  </linearGradient>
  <linearGradient id="glass-win-left" x1="0%" y1="0%" x2="15%" y2="100%">
    <stop offset="0%" style="stop-color:var(--g-win-0,#c4b5fd);stop-opacity:var(--g-win-side-0a,0.16)"/>
    <stop offset="100%" style="stop-color:var(--g-win-1,#7c3aed);stop-opacity:var(--g-win-side-1a,0.24)"/>
  </linearGradient>
  <linearGradient id="glass-win-right" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" style="stop-color:var(--g-win-0,#c4b5fd);stop-opacity:var(--g-win-right-0a,0.22)"/>
    <stop offset="100%" style="stop-color:var(--g-win-1,#7c3aed);stop-opacity:var(--g-win-right-1a,0.34)"/>
  </linearGradient>
  <linearGradient id="glass-panel-fill" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" style="stop-color:var(--g-panel-0,#ffffff);stop-opacity:0.96"/>
    <stop offset="100%" style="stop-color:var(--g-panel-1,#eff6ff);stop-opacity:0.94"/>
  </linearGradient>
  <linearGradient id="glass-panel-head" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" style="stop-color:var(--g-head-0,#3b82f6)"/>
    <stop offset="100%" style="stop-color:var(--g-head-1,#6366f1)"/>
  </linearGradient>
  <radialGradient id="glass-orb" cx="34%" cy="30%" r="70%">
    <stop offset="0%" style="stop-color:var(--g-orb-0,#ffffff)"/>
    <stop offset="38%" style="stop-color:var(--g-orb-1,#60a5fa)"/>
    <stop offset="100%" style="stop-color:var(--g-orb-2,#2563eb)"/>
  </radialGradient>
  <pattern id="glass-sheen" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
    <rect width="3.2" height="9" style="fill:var(--g-sheen-color,#ffffff);fill-opacity:var(--g-sheen-op,0.28)"/>
  </pattern>`;

export const LESSON_THEME_MAP = {
  // 01 Foundations
  'big-o': 'indigo',
  memory: 'indigo',
  recursion: 'violet',
  'divide-and-conquer': 'cyan',

  // 02 Arrays & Strings
  arrays: 'blue',
  'dynamic-arrays': 'cyan',
  'two-pointers': 'blue',
  'sliding-window': 'violet',
  'prefix-sums': 'teal',
  'pattern-matching': 'violet',
  kmp: 'indigo',
  'maximum-subarray': 'emerald',
  'merge-intervals': 'prism',
  matrices: 'cyan',

  // 03 Linked Lists
  'linked-lists': 'teal',
  'doubly-linked-lists': 'cyan',
  'reversing-a-list': 'violet',
  'merge-sorted-lists': 'emerald',
  'fast-slow': 'violet',
  'lru-cache': 'indigo',

  // 04 Stacks & Queues
  stacks: 'blue',
  'balanced-brackets': 'emerald',
  queues: 'teal',
  deques: 'cyan',
  'circular-buffer': 'indigo',
  'monotonic-stack': 'violet',
  'monotonic-queue': 'cyan',

  // 05 Hashing
  'hash-tables': 'cyan',
  'collision-handling': 'violet',
  resizing: 'blue',
  'sets-and-maps': 'teal',
  'bloom-filters': 'indigo',

  // 06 Trees
  'binary-trees': 'blue',
  'tree-traversals': 'emerald',
  'binary-search-trees': 'teal',
  'bst-deletion': 'amber',
  'balanced-trees': 'indigo',
  'lowest-common-ancestor': 'violet',
  tries: 'emerald',
  'segment-trees': 'cyan',

  // 07 Heaps
  'binary-heaps': 'cyan',
  'priority-queues': 'amber',
  'building-a-heap': 'teal',
  'heap-sort': 'indigo',
  'top-k': 'emerald',
  'median-of-a-stream': 'prism',

  // 08 Graphs
  'graph-representation': 'indigo',
  'breadth-first-search': 'cyan',
  'depth-first-search': 'violet',
  'connected-components': 'prism',
  'cycle-detection': 'rose',
  'topological-sort': 'amber',
  'shortest-paths': 'emerald',
  'bellman-ford': 'teal',
  'floyd-warshall': 'indigo',
  'minimum-spanning-trees': 'emerald',
  'prims-algorithm': 'cyan',
  'union-find': 'violet',
  'strongly-connected-components': 'indigo',

  // 09 Sorting & Searching
  'simple-sorts': 'blue',
  'merge-sort': 'violet',
  'quick-sort': 'quicksort',
  'binary-search': 'bsearch',
  'binary-search-on-answer': 'bsearch-ans',
  'counting-radix-sort': 'teal',
  quickselect: 'amber',
  'stability-and-limits': 'indigo',

  // 10 Greedy Algorithms
  'interval-scheduling': 'cyan',
  'huffman-coding': 'amber',
  'when-greedy-fails': 'rose',

  // 11 Backtracking
  subsets: 'violet',
  permutations: 'indigo',
  'n-queens': 'amber',
  maze: 'teal',

  // 12 Dynamic Programming
  memoization: 'violet',
  tabulation: 'cyan',
  'coin-change': 'amber',
  knapsack: 'emerald',
  'grid-paths': 'emerald',
  'longest-increasing-subsequence': 'teal',
  'edit-distance': 'indigo',
  sequences: 'blue',

  // 13 Bit Manipulation
  'bits-and-masks': 'indigo',
  'bit-tricks': 'cyan',
  bitsets: 'teal',

  // 14 Hard Problems
  'p-vs-np': 'violet',

  // 15 Visual Lab
  'lab-sliding-window': 'violet',
  'lab-two-pointers': 'blue',
  'lab-reversing-a-list': 'violet',
  'lab-stacks': 'blue',
  'lab-binary-search-trees': 'teal',
  'lab-breadth-first-search': 'cyan',

  // 16 Arrays & Strings (3D)
  'lab16-arrays': 'indigo',
  'lab16-dynamic-arrays': 'violet',
  'lab16-two-pointers': 'blue',
  'lab16-sliding-window': 'violet',
  'lab16-prefix-sums': 'teal',
  'lab16-maximum-subarray': 'amber',
  'lab16-merge-intervals': 'emerald',
  'lab16-pattern-matching': 'blue',
  'lab16-kmp': 'violet',
  'lab16-matrices': 'indigo',
  'lab16-binary-search-trees': 'teal',
  'lab16-breadth-first-search': 'cyan',

  // 17 Color Panels
  'lab17-colors': 'indigo',
  'lab17-shapes': 'violet',
};

export function getLessonTheme(lessonId) {
  return LESSON_THEME_MAP[lessonId] ?? 'blue';
}

export function applySceneTheme(container, lessonId) {
  const svg = container?.querySelector('.scene');
  if (!svg) return;
  const theme = getLessonTheme(lessonId);
  svg.classList.add('scene--glass', `scene--theme-${theme}`);
  if (lessonId) svg.dataset.lesson = lessonId;
}
