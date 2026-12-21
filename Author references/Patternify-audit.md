# Patternify | 3D lesson audit

The source-level probe ran each core show function in lesson order with animation enabled, a simulated studio and one reduced-motion frame where supported. It tracked top-level state reads. Sliding Window was inspected separately. Lab entries were checked for matching input only. No GPU, pixel, timing or interaction tests. An unread field is a review lead, since a scene can derive equivalent information. Same input means the values read in show matched the previous step. A recap may intentionally repeat. A dash means no signal from this check, never a visual pass.

## Reproduction notes

- Memory 4–5 throws at _foundations3d.js line 247. Compare the numeric index with the configured cell. Steps 6–7 need q at 100, x at 102, p at 105 and both pointer paths until p becomes null.
- Segment Trees 4–5 throws at _tree3d.js line 38. Filter undefined paths before layout and counting. Preserve the empty string root.
- Big O 4 and 6 dim all four lanes. Match one and lin to constant and linear. Keep equal work units the same size.
- Tree Traversals 2–5 need four different visit sequences. The scene reads walk while the lesson supplies tour.
- Binary Search 5 should explicitly show 42 > 34, high moving from 8 to 5, indices 6–8 leaving and one candidate left. Step 6 needs one legible shared marker for all three indices.
- For script omissions compare intermediate operations and the final arrangement against 2D. For say omissions compare the arithmetic, decision or result. For tour omissions check visit order. For key omissions check whether replay restarts. Check every flagged step via Next, direct jump and Back.


## big-o

1. Count steps, not seconds — –
2. Double the input — –
3. Double it again — –
4. O(1): constant — Wrong focus
5. O(log n): logarithmic — –
6. O(n): linear — Wrong focus
7. O(n²): quadratic — –


## memory

1. Numbered cells — Unread sweep
2. A variable is a named cell — –
3. A pointer holds an address — –
4. Follow the pointer — **THROWS** · Unread follow, say
5. Write through it — **THROWS** · Unread follow, say
6. Two pointers, one cell — Wrong slots and missing q arrow
7. Pointing at nothing — Wrong slots and missing q arrow


## recursion

1. A function that calls itself — –
2. Calls pile up — –
3. The base case — –
4. Handing the answer back — Unread got
5. Unwinding — Unread got
6. The answer — Unread got, done
7. Without a base case — Unread overflow


## divide-and-conquer

1. Too big to do at once — –
2. Divide — –
3. Until it is trivial — Unread spread
4. Combine on the way back — Unread spread, tour
5. Add it up level by level — Same input · Unread spread, levels
6. Or follow only one branch — Unread spread
7. When it fits — Unread spread


## arrays

1. Cells in a row — –
2. Jump straight there — –
3. Insert in the middle — –
4. Remove from the middle — –
5. Add at the end — –
6. When it is full — –


## dynamic-arrays

1. A fixed number of cells — –
2. Append, while there is room — Unread say
3. No room — –
4. Make a bigger one — –
5. Move everything across — –
6. Swap, then append — –
7. Cheap again — Unread say


## two-pointers

1. A sorted row — –
2. Start at both ends — –
3. Too big: step right in — –
4. Too small: step left in — –
5. Found — –
6. Why it is fast — Same input · Unread recap


## sliding-window

1. Best run of three — Manual source review
2. The first window — Manual source review
3. Slide, don’t start over — Manual source review
4. Keep the best — Manual source review
5. To the end — Manual source review
6. Why it is fast — Manual source review


## prefix-sums

1. Adding up a stretch — Unread slow
2. Keep a running total — –
3. One subtraction — –
4. Any stretch — –
5. From the start — –
6. What you trade — Unread recap


## maximum-subarray

1. The best stretch — Unread key
2. Keep a running total — Unread key
3. Drop a run in debt — Unread key, dim
4. Start afresh — Unread key, dim
5. A dip can be worth it — Unread key, dim
6. One pass — Unread key, dim


## merge-intervals

1. Overlapping stretches — –
2. Sort by start — –
3. Start a run — –
4. It overlaps: stretch — –
5. A gap: start again — –
6. Two stretches — –


## pattern-matching

1. Find one string in another — Unread key, piles
2. Letter by letter — Unread key, after, piles, script
3. A mismatch — Unread key, after, piles, script
4. Slide along and start again — Unread key, after, piles, script
5. A match — Unread key, after, piles, script
6. Do not look twice — Unread key, piles, bands


## kmp

1. Never look twice — Unread key, piles
2. Three match, then a miss — Unread key, after, piles, script
3. What the matches already say — Unread key, piles
4. Slide so they line up — Unread key, after, piles, script
5. Carry on from where the text stopped — Unread key, after, piles, script
6. The table that makes it work — Unread key, piles


## matrices

1. Rows and columns — Unread values
2. Two numbers find a cell — Unread values
3. Really one long row — Unread values
4. Which way you walk matters — Unread values
5. Neighbours — Unread values


## linked-lists

1. A chain of nodes — –
2. Follow the pointers — –
3. A new node — –
4. Point it forward — –
5. Re-link — –
6. Delete by bypass — –
7. What you trade — –


## doubly-linked-lists

1. A pointer each way — –
2. Walk it backwards — –
3. Holding a node — –
4. Unhook it both sides — –
5. Add at the tail — –
6. What it costs — –


## fast-slow

1. Two cursors, two speeds — Unread head
2. One round — Unread head
3. The middle — Unread head
4. A list with a loop — Unread head, flow
5. Send them round — Unread head
6. Fast comes up behind — Unread head
7. They meet — Unread head


## reversing-a-list

1. Turn every pointer round — Unread flow
2. Three cursors — –
3. Turn the pointer — –
4. Step along — –
5. Again — –
6. And again — –
7. Off the end — –
8. A new head — Unread flow


## merge-sorted-lists

1. Two lists into one — –
2. Compare the fronts — –
3. Splice the smaller one in — –
4. Again — –
5. Whichever is smaller — –
6. One list — –


## lru-cache

1. A cache with a limit — –
2. Find it at once — –
3. Unhook it — –
4. To the front — –
5. Full: evict the oldest — –
6. Two structures, one job — –


## stacks

1. What is a stack? — –
2. Push — Unread op
3. Top — Unread op, say
4. Pop — Unread op, say
5. Last in, first out — Unread op, say
6. Where you meet them — Unread cascade


## balanced-brackets

1. Does every bracket close? — –
2. Openers go on the stack — Unread op
3. The newest waits on top — Unread op
4. A closer checks the top — Unread op, say
5. Empty at the end — Unread op, say
6. Three ways to fail — Unread op, say


## queues

1. What is a queue? — –
2. Enqueue — –
3. Front — Unread say
4. Dequeue — Unread say
5. First in, first out — Unread say
6. Where you meet them — Unread cascade


## circular-buffer

1. A queue in an array — Unread key
2. Enqueue: write at tail — Unread key
3. Dequeue: read at head — Unread key
4. Off the end, back to the start — Unread key
5. Reusing the space — Unread key
6. Round and round — Unread key


## deques

1. Open at both ends — –
2. push_back — Unread say
3. push_front — Unread say
4. pop_front — Unread say
5. pop_back — Unread say
6. Using both ends — –
7. Compare the ends — Unread say
8. Until one is left — Unread say


## monotonic-stack

1. Next greater — –
2. Wait on the stack — –
3. Smaller ones wait — –
4. Always in order — –
5. A bigger one arrives — Unread answer
6. And a smaller one — –
7. Clear it again — Unread answer
8. One pass — Unread answer


## monotonic-queue

1. The biggest in every window — Unread key
2. Keep the candidates — Unread key
3. Bigger and newer beats both — Unread key
4. Slide — Unread key
5. Out of the back — Unread key
6. One pass — Unread key


## hash-tables

1. Find without searching — –
2. Turn the key into a number — –
3. Store it there — –
4. More keys — –
5. Look one up — –
6. A miss is just as quick — –


## collision-handling

1. Two keys, one bucket — –
2. Chaining — –
3. Looking along a chain — –
4. Open addressing — –
5. Probe for a free bucket — Unread say
6. Find it the same way — –


## resizing

1. A table filling up — Unread key
2. Collisions get likelier — Unread key
3. Move to a bigger table — Unread key, after, script
4. Room again — Unread key
5. Expensive, but rare — Unread key


## sets-and-maps

1. A set — –
2. Is it in? — –
3. No duplicates — –
4. A map — Unread values
5. Update a value — Unread values
6. Count anything — Unread values


## bloom-filters

1. A set that forgets the keys — Unread key
2. Adding sets a few bits — Unread key
3. Bits are shared — Unread key
4. A zero means no — Unread key
5. All ones means maybe — Unread key
6. A cheap first check — Unread key


## binary-trees

1. One node, two children — –
2. It keeps branching — –
3. Depth and height — Unread levels
4. Trees inside trees — –
5. How much fits — Unread spread, levels
6. Not always tidy — Unread spread, levels


## tree-traversals

1. Visit every node — –
2. Pre-order — Same input · Unread tour
3. In-order — Same input · Unread tour
4. Post-order — Same input · Unread tour
5. Level-order — Same input · Unread tour


## lowest-common-ancestor

1. Where two paths join — –
2. Ancestors — –
3. The first one they share — –
4. Lower down — –
5. One above the other — –
6. One walk of the tree — –


## binary-search-trees

1. Smaller left, bigger right — –
2. Search — –
3. A miss — –
4. Insert — –
5. In order means sorted — Unread tour
6. It depends on the shape — Unread levels


## bst-deletion

1. Three cases — –
2. No children — –
3. One child — –
4. Two children: find a stand-in — –
5. Swap it in — –
6. Still in order — Unread tour


## balanced-trees

1. A lopsided tree — –
2. A rotation — –
3. Insert, then check — –
4. Repair where it broke — –
5. A subtree changes sides — –
6. Short, whatever arrives — Unread levels


## tries

1. One letter per node — –
2. Shared beginnings — –
3. A word inside a word — –
4. Look a word up — –
5. A path is not a word — –
6. Everything that starts with… — –


## segment-trees

1. Range sums that keep changing — –
2. Sums of pairs, then pairs of pairs — –
3. A query takes whole nodes — –
4. An update starts at a leaf — **THROWS**
5. Then fixes the path above it — **THROWS**
6. Quick both ways — –


## binary-heaps

1. Smallest on top — –
2. Really an array — –
3. Insert at the end — –
4. Sift up — –
5. Take the smallest — –
6. Sift down — –


## building-a-heap

1. Any array is a tree — –
2. Start at the last parent — –
3. Work backwards — –
4. The root sinks — –
5. As far as it needs to — –
6. Cheaper than it looks — –


## priority-queues

1. Most urgent first — –
2. Push: a routine case — –
3. Push: an emergency — –
4. Straight to the front — –
5. Pop — –
6. Why a heap — –


## top-k

1. The three biggest — –
2. Fill the heap — –
3. A newcomer — –
4. Swap it in — –
5. Not good enough — –
6. The answer so far — –


## median-of-a-stream

1. The middle of a moving list — –
2. A heap each side — –
3. Which side does it belong to? — –
4. Even again — –
5. Lopsided — –
6. Pass one across — –


## heap-sort

1. A heap knows its biggest — –
2. Swap it to the end — –
3. Repair the heap — –
4. Again — –
5. And again — –
6. Until the heap is gone — –


## graph-representation

1. Things… — Unread weights
2. …and the links between them — Unread weights
3. Neighbours — Unread weights
4. An adjacency list — Unread weights
5. An adjacency matrix — Unread weights
6. Direction and weight — –


## breadth-first-search

1. Nearest first — –
2. The first ring — –
3. The queue keeps the order — –
4. Seen means skip — –
5. Fewest edges — –


## depth-first-search

1. As far as it goes — –
2. Go deep — –
3. Dead end: back up — –
4. Deep again — –
5. Unwind — –
6. A way, not the best way — –


## connected-components

1. How many pieces? — –
2. Spread from any node — –
3. Find the next unlabelled one — –
4. A piece of one — –
5. The paint bucket — –


## cycle-detection

1. Going round in circles — –
2. Remember the way you came — –
3. A dead end is fine — –
4. An arrow back onto the path — –
5. Visited is not enough — –


## topological-sort

1. What must come first — –
2. Count what each waits for — –
3. Do one that is ready — –
4. Finishing frees others — –
5. Keep going — –
6. Every arrow points forwards — –


## strongly-connected-components

1. There, but not back — –
2. A loop holds a group together — –
3. A one-way road divides — –
4. Pass one: go as deep as you can — –
5. Number them on the way out — –
6. Pass two: walk the arrows backwards — –
7. A map of the groups — –


## shortest-paths

1. Not all edges are equal — –
2. Best guesses — –
3. Settle the nearest — –
4. A better way round — –
5. Outwards by cost — –
6. Every distance final — –


## bellman-ford

1. A road that pays you — –
2. Settle nothing — –
3. Pass one — –
4. Pass two — –
5. Pass three — –
6. Slow, but never fooled — –


## floyd-warshall

1. Every pair at once — Unread say
2. Allow one stopover — Unread say
3. Then a second — Unread say
4. And a third — Unread say
5. The last town fills the table — Unread say
6. Three loops — –


## union-find

1. Are these two connected? — –
2. Union — –
3. Find — –
4. Join two groups — –
5. The chains grow — –
6. Path compression — –


## minimum-spanning-trees

1. Connect everything, cheaply — –
2. Cheapest edge first — –
3. Keep taking the cheapest — –
4. Skip anything that closes a loop — –
5. The cheapest network — –


## prims-algorithm

1. Grow one tree — –
2. The cheapest edge leaving the tree — –
3. Again, from the whole tree — –
4. A better offer turns up — –
5. Everyone is in — –
6. Dijkstra’s cousin — Same input


## binary-search

1. A sorted shelf — –
2. Look in the middle — Unread say
3. Throw away half — Unread out, over
4. Middle again — Unread out, say
5. And the other side — Unread out, over
6. Found — Unread out, say, claimed
7. Why it is fast — Unread claimed


## binary-search-on-answer

1. No array to search — Unread key
2. Guess the middle and check — Unread key, bands
3. Too small — Unread key, bands
4. Closing in — Unread key, bands
5. The sorted row was hidden — Unread key
6. Smallest that works — Unread key


## simple-sorts

1. Put them in order — Unread key
2. Selection: find the smallest — Unread key, after, script, bands
3. Then the next smallest — Unread key, after, script, bands
4. Until nothing is left — Unread key, after, script, bands
5. Insertion: a sorted part — Unread key, bands
6. Lift, shift, drop — Unread key, after, script, bands
7. Only as far as needed — Unread key, after, script, bands
8. Simple, and sometimes right — Unread key, after, script, bands


## merge-sort

1. Divide and conquer — Unread key
2. Split in half — Same input · Unread key, bands
3. Sort each half the same way — Unread key, bands
4. Merge: compare the fronts — Unread key, after, script, bands
5. Keep taking the smaller — Unread key, after, script, bands
6. n log n — Unread key, after, script


## quick-sort

1. Pick a pivot — Unread key
2. Smaller ones go left — Unread key, after, script
3. Keep scanning — Unread key, after, script
4. The pivot drops into place — Unread key, after, script, bands
5. The same again, each side — Unread key, bands
6. Fast, usually — Unread key, bands


## quickselect

1. One item, not the whole order — Unread key, bands
2. Partition once — Unread key, after, script
3. Throw one side away — Unread key, bands
4. Partition what is left — Unread key, after, script, bands
5. The pivot lands on the cell — Unread key, after, script, bands
6. Half the work each time — Unread key


## counting-radix-sort

1. Sorting without comparing — Unread key
2. Each to its own bucket — Unread key, after, script
3. Read the buckets back — Unread key, after, script
4. Bigger numbers — Unread key
5. By the last digit — Unread key, after, script
6. Read them back — Unread key, after, script
7. Then by the first digit — Unread key, after, script
8. Sorted, digit by digit — Unread key, after, script


## stability-and-limits

1. When two keys are equal — Unread key
2. A long swap jumps the queue — Unread key, after, script
3. Why anyone minds — Unread key
4. Insertion never passes an equal — Unread key, after, script
5. Which sorts are which — Unread key
6. How fast can sorting be? — Unread key
7. n log n is the floor — Unread key


## interval-scheduling

1. One room, five requests — –
2. A rule that sounds right — Unread say
3. Whichever finishes first — Unread say
4. Skip what overlaps — Unread say
5. One pass to the end — Unread say
6. Why it cannot be beaten — Same input


## huffman-coding

1. Short codes for common letters — –
2. Join the two rarest — –
3. And again — –
4. Until one tree is left — –
5. Read the codes off the branches — –
6. No commas needed — –


## when-greedy-fails

1. Take the best on offer — –
2. The bigger number — –
3. Stuck with what is left — –
4. What it never saw — –
5. Looking at everything — –
6. When greedy is right — –


## subsets

1. Every possible choice — –
2. One decision at a time — –
3. A tree of choices — –
4. The leaves are the answers — Unread spread
5. Walking it: go back and try again — Unread spread, tour


## permutations

1. Every possible order — Unread key
2. Choose, then choose again — Unread key, after, script
3. Undo the last choices — Unread key, after, script
4. Try the next option — Unread key, after, script
5. Back all the way — Unread key, after, script
6. A new first letter — Unread key, after, script
7. Choose, explore, un-choose — Unread key


## n-queens

1. Four queens, no attacks — –
2. Place one, cross out what it attacks — –
3. The next row — –
4. A dead end — Same input · Unread say
5. Step back and try the next — Unread say
6. A solution — –


## maze

1. A way through — –
2. Pick an order and keep to it — Unread say
3. Back up to the last choice — Unread say
4. Carry on from there — –
5. Out — –
6. The same search everywhere — Same input


## memoization

1. A recursion that branches — –
2. The same work, twice — –
3. Write the answers down — –
4. Look it up instead — –
5. Each question once — –
6. When it works — –


## tabulation

1. Start from the bottom — –
2. The base cases — –
3. Each from the two before — Unread say
4. Left to right — Unread say
5. The answer is the last cell — Unread say
6. Keep only what you need — –


## grid-paths

1. Only right, only down — Unread say
2. The edges are easy — –
3. Arrive from behind or from the left — Unread say
4. Fill the row — Unread say
5. The far corner — Unread say
6. One table, many questions — –


## knapsack

1. What to pack — –
2. One item — Unread say
3. Take it or leave it — Unread say
4. The last row — Unread say
5. Which items, though? — Unread say
6. What it cost — –


## coin-change

1. When greedy goes wrong — –
2. Build up from below — Unread say
3. Try every last coin — Unread say
4. Each cell reads back — Unread say
5. The case greedy missed — Unread say
6. Any amount — –


## longest-increasing-subsequence

1. Rising, with gaps allowed — –
2. The best run ending here — Unread say
3. Follow something smaller — Unread say
4. Only the smaller ones count — Unread say
5. Take the best of them — Unread say
6. The biggest number in the row — –


## sequences

1. What two sequences share — –
2. When the letters match — Unread say
3. When they differ — Unread say
4. Fill the table — Unread say
5. Read the letters back — Unread say
6. One pattern, many problems — –


## edit-distance

1. How far apart are two words? — –
2. When the letters differ — Unread say
3. When they match — Unread say
4. The whole table — Unread say
5. Which two changes — Unread say


## bits-and-masks

1. A number is a row of switches — Unread key
2. A mask points at one bit — Unread key
3. OR switches a bit on — Unread key
4. AND with the opposite switches it off — Unread key
5. XOR flips — Unread key
6. Eight answers in a byte — Unread key


## bit-tricks

1. Every place is worth double — Unread key
2. Shift left to double — Unread key, after, script
3. Shift right to halve — Unread key, after, script
4. What falls off the end — Unread key, after, script
5. One less than a number — Unread key
6. AND them, and the lowest 1 is gone — Unread key
7. Two things that buys — Unread key


## bitsets

1. A set in a single number — Unread key
2. Add, remove, look up — Unread key
3. A second set — Unread key
4. Intersection is AND — Unread key
5. Union is OR — Unread key
6. When the members are small numbers — Unread key


## p-vs-np

1. A delivery round — –
2. Checking an answer is quick — –
3. Finding the best is not — –
4. The count explodes — –
5. P and NP — Same input
6. Knowing when to stop looking — Same input

- lab-sliding-window — 6 matching step states, rendering untested
- lab-two-pointers — 6 matching step states, rendering untested
- lab-reversing-a-list — 8 matching step states, rendering untested
- lab-stacks — 6 matching step states, rendering untested
- lab-binary-search-trees — 6 matching step states, rendering untested
- lab-breadth-first-search — 5 matching step states, rendering untested
- lab16-arrays — 6 matching step states, rendering untested
- lab16-dynamic-arrays — 7 matching step states, rendering untested
- lab16-two-pointers — 6 matching step states, rendering untested
- lab16-sliding-window — 6 matching step states, rendering untested
- lab16-prefix-sums — 6 matching step states, rendering untested
- lab16-maximum-subarray — 6 matching step states, rendering untested
- lab16-merge-intervals — 6 matching step states, rendering untested
- lab16-pattern-matching — 6 matching step states, rendering untested
- lab16-kmp — 6 matching step states, rendering untested
- lab16-matrices — 5 matching step states, rendering untested
- lab16-binary-search-trees — 6 matching step states, rendering untested
- lab16-breadth-first-search — 5 matching step states, rendering untested
