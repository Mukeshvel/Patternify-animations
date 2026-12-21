# Patternify repair playbook

Paste prompt 0 first and repeat it in each new Antigravity chat. Then paste one numbered task at a time. Keep the audit file attached if the external path is inaccessible. Use the same progress ledger across chats.

## 0 — Standing instructions

```text
You are repairing Patternify in the open local project. Public reference https://patternifyanimations.vercel.app/
Read this saved audit as background
C:/Users/HP/.codex/visualizations/2026/12/20/01a29396-95ff-7d33-99b9-23f0d1182606/Patternify-audit.md
It covers 86 core lessons with 529 steps plus 18 experiments with 108 steps. The prior audit simulated 523 core steps and inspected Sliding Window separately. It did not verify pixels. Unread fields and repeated states are leads, not proof. Verify against the current source and rendered 2D behavior. Preserve the original 2D reference, text, routes, styling and unrelated user edits. Do not fake 3D with a flat overlay. Match the meaning, sequence and timing of 2D using real 3D motion. Keep objects identifiable and show decisions before results.

Wait for the numbered task before editing. For implementation tasks make the repairs locally. Follow chapter ownership in CHAPTER_WORKFLOW.md. Integration tasks belong in a separate integration chat. Override any automatic commit/push instructions. No commit, push, deployment, destructive reset or broad rewrite. Keep audit evidence and a persistent progress ledger outside the repository in a separate local folder. Report its absolute path and reuse it in later chats.

For each assigned lesson inspect every step, including unflagged ones. Record lesson, step, expected 2D behavior, actual 3D behavior, cause, fix, evidence and remaining uncertainty. Run npm run build and exercise local preview in a WebGL browser. Test Next, Back, direct entry, replay, interruption and switching modes. Check actual intermediate motion, labels, values, arrows, occlusion and final state. Capture before/after evidence for defects. A build or screenshot alone cannot prove animation parity. Mark unavailable checks unverified. End each task with changed files, test counts, unresolved issues and a copyable handoff. Stop before the next numbered task.
```

## 1 — Baseline and test harness

```text
Apply standing instructions to task 1, Baseline and test harness. Read-only application baseline. Inspect CHAPTER_WORKFLOW.md and identify which chapters own shared helpers. Enumerate actual lessons from the registry and navigation. Reproduce Memory 4, Segment Trees 4, Big O 4 and Binary Search 5 first. Build a reusable browser test harness outside the project for direct jumps, sequential playback, reverse navigation, console errors and screenshots of both panels. Confirm actual WebGL content is drawn. Record pre-existing failures and the current revision. Do not repair yet.
```

## 2 — Comparison reliability

```text
Apply standing instructions to task 2, Comparison reliability. Integration task, separate from chapter branches. In _compare16.js isolate initialization, show, delayed playback and cleanup failures in either panel. Keep the healthy panel working, expose a useful fallback and retain diagnostics. Cancel stale callbacks on step and mode changes. Verify with injected test failures in both directions, rapid switching and WebGL unavailable. Preserve the current step and prevent duplicate playback.
```

## 3 — Memory

```text
Apply standing instructions to task 3, Memory. Fix numeric lit by comparing the configured cell index. Use the supplied config for every block, address, name and arrow. Animate sweep and follow. Step 4 trace p at 105 to 102 and reveal 42. Step 5 follow before replacing 42 with 7. Step 6 show p and q at 105 and 100 both targeting x at 102. Step 7 p becomes null, only q remains connected. Test all seven steps including jumps 1→7→4→5→3.
```

## 4 — Segment Trees

```text
Apply standing instructions to task 4, Segment Trees. Normalize deleted nodes before layout, counting, links and traversal. Skip undefined paths and preserve the empty string root. Animate replacement at the leaf in step 4 and recompute only ancestors in step 5. Check sums against 2D including step 6 and reverse playback. Regression test other tree users.
```

## 5 — Big O

```text
Apply standing instructions to task 5, Big O. Map one/lin to constant/linear consistently. Verify focus separately for steps 4–7. For n=2,4,8 show counts (1,1,2,4), (1,2,4,16), (1,3,8,64). Keep work units equal, retain old units and animate additions, with readable counters per lane and stable framing. Make the 8×8 quadratic grouping countable. Test backward shrinking.
```

## 6 — Binary Search

```text
Apply standing instructions to task 6, Binary Search. Implement all seven steps. Animate low, mid and high rather than snapping. Show 28 < 34 then eliminate indices 0–4. Show 42 > 34 then move high from 8 to 5 and eliminate 6–8. Step 5 must make the single candidate at index 5 obvious even on a direct jump. Step 6 combine colliding markers and show 34 = 34. Check step 7 against the 2D recap. Preserve previous comparison context without depending on playback history.
```

## 7 — Tree Traversals

```text
Apply standing instructions to task 7, Tree Traversals. Translate tour into ordered visits using the actual tree paths. Animate current node, traversed edge, visited nodes and output order. Assert pre-order ABDECFG, in-order DBEAFCG, post-order DEBFGCA, level-order ABCDEFG for the existing A–G example. Derive the order dynamically. Test interrupting one traversal with another.
```

## 8 — Finish Foundations

```text
Apply standing instructions to task 8, Finish Foundations. Show recursion return values, unwinding, completion and overflow. Verify divide-and-conquer splitting, levels, tour and recombination, especially step 5. Scope includes big-o, memory, recursion, divide-and-conquer. Split by actual folder if necessary.
```

## 9 — Arrays and Strings

```text
Apply standing instructions to task 9, Arrays and Strings. Review slow versus fast prefix sums, recap, dimming, matrix values, pattern matching and KMP scripts, bands, failure links and shifts. Check Sliding Window step 5 plays both frames and step 6 preserves the best sum 17. Scope includes arrays, dynamic-arrays, two-pointers, sliding-window, prefix-sums, maximum-subarray, merge-intervals, pattern-matching, kmp, matrices. Split by actual folder if necessary.
```

## 10 — Linked Lists

```text
Apply standing instructions to task 10, Linked Lists. Trace head, current and next, fast/slow flow, pointer rewiring, null links and both directions. Keep node identity during reversal, merging and LRU eviction. Scope includes linked-lists, doubly-linked-lists, fast-slow, reversing-a-list, merge-sorted-lists, lru-cache. Split by actual folder if necessary.
```

## 11 — Stacks and Queues

```text
Apply standing instructions to task 11, Stacks and Queues. Animate push/pop, enqueue/dequeue, bracket matching, wraparound, cascades and monotonic answers. Label the active end and returned value. Scope includes stacks, balanced-brackets, queues, circular-buffer, deques, monotonic-stack, monotonic-queue. Split by actual folder if necessary.
```

## 12 — Hashing

```text
Apply standing instructions to task 12, Hashing. Show collision probes, resize and rehash scripts, bucket identities, map values and Bloom filter decisions. Scope includes hash-tables, collision-handling, resizing, sets-and-maps, bloom-filters. Split by actual folder if necessary.
```

## 13 — Finish Trees

```text
Apply standing instructions to task 13, Finish Trees. Check spread, levels, search tours, deletion and rotations. Regression test both repaired lessons. Scope includes binary-trees, tree-traversals, lowest-common-ancestor, binary-search-trees, bst-deletion, balanced-trees, tries, segment-trees. Split by actual folder if necessary.
```

## 14 — Heaps

```text
Apply standing instructions to task 14, Heaps. Verify parent/child indices, sift paths, root extraction, swaps, heap boundaries and the two median heaps. A clean smoke test is insufficient. Scope includes binary-heaps, building-a-heap, priority-queues, top-k, median-of-a-stream, heap-sort. Split by actual folder if necessary.
```

## 15 — Graphs

```text
Apply standing instructions to task 15, Graphs. Check edge direction, weights, queue/stack order, components, cycles, relaxation arithmetic, rejected edges and MST totals. Review Prim’s final state. Scope includes graph-representation, breadth-first-search, depth-first-search, connected-components, cycle-detection, topological-sort, strongly-connected-components, shortest-paths, bellman-ford, floyd-warshall, union-find, minimum-spanning-trees, prims-algorithm. Split by actual folder if necessary.
```

## 16 — Sorting and Searching

```text
Apply standing instructions to task 16, Sorting and Searching. Compare each script, after state, band, held item, pile and marker against 2D. Restore intermediate swaps, pivots, partitions, merge stages, stability and answer ranges. Check Merge Sort step 2 and rerun Binary Search. Scope includes binary-search, binary-search-on-answer, simple-sorts, merge-sort, quick-sort, quickselect, counting-radix-sort, stability-and-limits. Split by actual folder if necessary.
```

## 17 — Greedy

```text
Apply standing instructions to task 17, Greedy. Show decisions, rejected alternatives, running totals, Huffman merges and the counterexample. Check interval scheduling recap. Scope includes interval-scheduling, huffman-coding, when-greedy-fails. Split by actual folder if necessary.
```

## 18 — Backtracking

```text
Apply standing instructions to task 18, Backtracking. Show choice, rejection, undo and restored state. Verify subset tours, permutations, N-Queens step 4 and maze step 6. Scope includes subsets, permutations, n-queens, maze. Split by actual folder if necessary.
```

## 19 — Dynamic Programming

```text
Apply standing instructions to task 19, Dynamic Programming. Show dependencies, arithmetic, winning candidate, result and reuse beside active cells. Check every say annotation and distinguish cached from recomputed results. Scope includes memoization, tabulation, grid-paths, knapsack, coin-change, longest-increasing-subsequence, sequences, edit-distance. Split by actual folder if necessary.
```

## 20 — Bits and Complexity

```text
Apply standing instructions to task 20, Bits and Complexity. Check mask alignment, intermediate operations, bitsets and P vs NP steps 4–6. Distinguish checking one route from searching routes and preserve intentional recaps. Scope includes bits-and-masks, bit-tricks, bitsets, p-vs-np. Split by actual folder if necessary.
```

## 21 — Experimental lessons

```text
Apply standing instructions to task 21, Experimental lessons. Inventory all lab and lab16 entries. Compare all 108 original lab step inputs and rendered outputs to the corresponding core reference. Verify each distinct renderer separately. Preserve intentionally different experiments. Test shared helpers for regressions.
```

## 22 — Motion and mobile

```text
Apply standing instructions to task 22, Motion and mobile. Integration task. Test 360×800, 768×1024 and 1440×900 in 3D, Both and 2D. Prevent label and control collisions. Stack panels on narrow screens if needed. Keep focus, contrast, keyboard controls, stable camera, reduced motion and existing playback controls working. Measure frame stalls, lingering timers and GPU resource growth during repeated switches. Fix demonstrated problems. List optional new features separately.
```

## 23 — Release verification

```text
Apply standing instructions to task 23, Release verification. Rebuild and rerun the entire browser matrix against local preview. Compare the original baseline and current 2D to detect regressions. Review intermediate frames and final states, including direct jumps, Back, replay and rapid interruptions. Reconcile all 529 core and 108 lab steps or document inventory changes. Report exact passed, failed and unverified counts separately for functional and visual checks with evidence paths. Fix remaining defects in scoped batches and rerun affected suites. Do not deploy.
```

## Resume after interruption

```text
Read the standing instructions, saved audit and latest progress ledger. Inspect the current diff without discarding work. Resume the first unfinished step in the current task. Reproduce any claimed fix lacking browser evidence before marking it verified. Continue only this task and update the ledger.
```
