# Animation System Changes & Rebuild Log

This document summarizes the 3D animation rebuild, `3D | Both | 2D` comparison workflow, and lesson-by-lesson upgrades implemented across Lab 15, Lab 16, and Chapter 3 (`03. Linked Lists`).

---

## 1. Core 3D Comparison & Switching Architecture

- **Side-by-Side Comparison (`src/lessons/16-arrays-3d/_compare16.js`)**
  - Wraps each lesson's Three.js 3D scene alongside its original 2D isometric SVG scene with a `3D | Both | 2D` mode switcher.
  - Defaulted `mode` to `'Both'` (`7296f12`) for side-by-side verification, and updated `syncMode()` to skip calling `show()` on an empty state before the lesson player passes the first step's state (`hasShown` guard).
  - Positioned the `3D | Both | 2D` pill bar at `top: 12px; right: 12px` (`23da55e`) so it does not overlap the top-left 3D HUD readout in `Both` mode.
  - Applies `applySceneTheme(host2d, lessonId)` and `fixSvgHost(host2d)` (`eba8500`) so the 2D pane preserves its original glass styling and responsive SVG sizing.

---

## 2. Chapter 3: Linked Lists (`src/lessons/03-linked-lists/`)

All 6 lessons in Chapter 3 are wired to `createCompare16Scene` (`7296f12`, rebuilt in `23da55e`):
- [linked-lists.js](src/lessons/03-linked-lists/linked-lists.js) (`Singly Linked Lists`)
- [doubly-linked-lists.js](src/lessons/03-linked-lists/doubly-linked-lists.js) (`Doubly Linked Lists`)
- [fast-slow.js](src/lessons/03-linked-lists/fast-slow.js) (`Fast & Slow Pointers`)
- [reversing-a-list.js](src/lessons/03-linked-lists/reversing-a-list.js) (`Reversing a List`, using `createReversingList3DScene`)
- [merge-sorted-lists.js](src/lessons/03-linked-lists/merge-sorted-lists.js) (`Merging Sorted Lists`)
- [lru-cache.js](src/lessons/03-linked-lists/lru-cache.js) (`LRU Cache`)

### Key 3D Animation & Visual Upgrades (`_list3d.js`, `23da55e`)
1. **Compartmentalized 3D Nodes (`createCompartmentNode`)**
   - **Singly Linked Nodes**: 2-compartment ceramic blocks (`[ data | next• ]`) with a recessed dark pointer bay, right-facing metallic socket stud, and memory address labels (`0x2C`, `0x58`, `0x14`, `0x70`) when `addrs` is passed.
   - **Doubly Linked Nodes**: 3-compartment blocks (`[ •prev | data | next• ]`) with dedicated left (`prev`) and right (`next`) ports.
2. **High-Contrast Pointers & Explicit `null` Arrows**
   - Darker, higher-contrast arrow palettes (`#1E3A8A` for `next`, `#0F766E` for `prev`, `#6D28D9` for newly rewired links, and translucent `#64748B` at `opacity: 0.42` for bypassed/dead links).
   - Tail nodes render an explicit 3D arrow from their `next` socket to a `null` badge.
   - Doubly linked lists also render an explicit arrow from `head`'s `prev` socket to a left `null` badge.
3. **Non-Overlapping Badge Tiers**
   - `head` and `tail` badges sit on the upper-back tier (`y + 1.62, z - 0.36`).
   - `prev` sits on the upper-front tier (`y + 1.62, z + 0.38`).
   - `cur` (traversal cursor) sits on a higher center tier (`y + 2.38, z + 0.14`) with a longer stem so it never collides with `head` or `tail`.
4. **Accurate `off`-Row Mapping & Bypass/Merge Choreography**
   - Maps 2D `off[id]` X coordinates onto the back lane (`z = -2.0`) relative to the primary row center (`PITCH_2D = 137.5`) instead of stacking all detached nodes at `x = 0`.
   - In `Merging Sorted Lists`, the second sorted list (`2 -> 3 -> 5`) stays spread horizontally in the back lane and each spliced node glides into its slot in the front merged list (`1 -> 4 -> 6 -> null`).
   - In `LRU Cache`, unhooked nodes (such as `A`) remain cleanly separated in the back/off lane while `head`/`tail` and dual `next`/`prev` links update.
   - Bypassed (`dead`) nodes drop slightly and fade to `opacity: 0.48` while keeping their outgoing link briefly visible in faded slate.
5. **Fast & Slow Pointers (`createPointerList3DScene`)**
   - Raised the cycle loop arc (`27 -> 8`, `curvedArc: 1.85`, `curvedZ: -0.95`) behind and above the nodes so it does not collide with `slow` or `fast` badges.
   - Added hop-by-hop cursor interpolation along `hops.slow` and `hops.fast` (including following the quadratic Bezier loop arc when `fast` wraps from `27` back to `8`).
   - Added explicit `e -> null` arrow on acyclic steps and `found` / `say` callout highlighting.

---

## 3. Lab 16: Arrays, Strings, BST & BFS (`src/lessons/16-arrays-3d/`)

- **Arrays, Dynamic Arrays, Two Pointers, Sliding Window, Prefix Sums, Max Subarray, Merge Intervals, String Search, KMP, 2D Matrices** (`d3be17c`, `746fd58`, `738709c`, `95a7e6c`, `3efb58f`, `1781547`, `04b3140`):
  - Added staggered 3D choreography, darkened/bolded index numerals, step-1 Sliding Window hood hiding, 3D window frames, 4×8 grid slots, mismatch dimming (`state.dim`), and 3D pointer badges.
- **Binary Search Tree (`BST`)** (`9e1a45b`, `f71bb52`, `b9e655e`, `3ba91e6`):
  - Slowed walk and in-order traversal animations, added `1..8` step badges and smooth gliding pointer, and added waypoint-queue branch following during in-order traversal.
- **Breadth-First Search (`BFS`)** (`9e1a45b`, `f71bb52`, `5a56de8`):
  - Animated BFS tour sequentially along graph edges with progressive distance marks and live queue visualization.
