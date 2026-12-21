import { bigOLesson } from './01-foundations/big-o.js';
import { memoryLesson } from './01-foundations/memory.js';
import { recursionLesson } from './01-foundations/recursion.js';
import { divideAndConquerLesson } from './01-foundations/divide-and-conquer.js';
import { arraysLesson } from './02-arrays-and-strings/arrays.js';
import { dynamicArraysLesson } from './02-arrays-and-strings/dynamic-arrays.js';
import { twoPointersLesson } from './02-arrays-and-strings/two-pointers.js';
import { slidingWindowLesson } from './02-arrays-and-strings/sliding-window.js';
import { prefixSumsLesson } from './02-arrays-and-strings/prefix-sums.js';
import { maximumSubarrayLesson } from './02-arrays-and-strings/maximum-subarray.js';
import { mergeIntervalsLesson } from './02-arrays-and-strings/merge-intervals.js';
import { patternMatchingLesson } from './02-arrays-and-strings/pattern-matching.js';
import { kmpLesson } from './02-arrays-and-strings/kmp.js';
import { matricesLesson } from './02-arrays-and-strings/matrices.js';
import { linkedListsLesson } from './03-linked-lists/linked-lists.js';
import { doublyLinkedListsLesson } from './03-linked-lists/doubly-linked-lists.js';
import { fastSlowLesson } from './03-linked-lists/fast-slow.js';
import { reversingAListLesson } from './03-linked-lists/reversing-a-list.js';
import { mergeSortedListsLesson } from './03-linked-lists/merge-sorted-lists.js';
import { lruCacheLesson } from './03-linked-lists/lru-cache.js';
import { stacksLesson } from './04-stacks-and-queues/stacks.js';
import { balancedBracketsLesson } from './04-stacks-and-queues/balanced-brackets.js';
import { queuesLesson } from './04-stacks-and-queues/queues.js';
import { circularBufferLesson } from './04-stacks-and-queues/circular-buffer.js';
import { dequesLesson } from './04-stacks-and-queues/deques.js';
import { monotonicStackLesson } from './04-stacks-and-queues/monotonic-stack.js';
import { monotonicQueueLesson } from './04-stacks-and-queues/monotonic-queue.js';
import { hashTablesLesson } from './05-hashing/hash-tables.js';
import { collisionHandlingLesson } from './05-hashing/collision-handling.js';
import { resizingLesson } from './05-hashing/resizing.js';
import { setsAndMapsLesson } from './05-hashing/sets-and-maps.js';
import { bloomFiltersLesson } from './05-hashing/bloom-filters.js';
import { binaryTreesLesson } from './06-trees/binary-trees.js';
import { treeTraversalsLesson } from './06-trees/tree-traversals.js';
import { lowestCommonAncestorLesson } from './06-trees/lowest-common-ancestor.js';
import { binarySearchTreesLesson } from './06-trees/binary-search-trees.js';
import { bstDeletionLesson } from './06-trees/bst-deletion.js';
import { balancedTreesLesson } from './06-trees/balanced-trees.js';
import { triesLesson } from './06-trees/tries.js';
import { segmentTreesLesson } from './06-trees/segment-trees.js';
import { binaryHeapsLesson } from './07-heaps/binary-heaps.js';
import { buildingAHeapLesson } from './07-heaps/building-a-heap.js';
import { priorityQueuesLesson } from './07-heaps/priority-queues.js';
import { topKLesson } from './07-heaps/top-k.js';
import { medianOfAStreamLesson } from './07-heaps/median-of-a-stream.js';
import { heapSortLesson } from './07-heaps/heap-sort.js';
import { graphRepresentationLesson } from './08-graphs/graph-representation.js';
import { breadthFirstSearchLesson } from './08-graphs/breadth-first-search.js';
import { depthFirstSearchLesson } from './08-graphs/depth-first-search.js';
import { connectedComponentsLesson } from './08-graphs/connected-components.js';
import { cycleDetectionLesson } from './08-graphs/cycle-detection.js';
import { topologicalSortLesson } from './08-graphs/topological-sort.js';
import { stronglyConnectedComponentsLesson } from './08-graphs/strongly-connected-components.js';
import { shortestPathsLesson } from './08-graphs/shortest-paths.js';
import { bellmanFordLesson } from './08-graphs/bellman-ford.js';
import { floydWarshallLesson } from './08-graphs/floyd-warshall.js';
import { unionFindLesson } from './08-graphs/union-find.js';
import { minimumSpanningTreesLesson } from './08-graphs/minimum-spanning-trees.js';
import { primsAlgorithmLesson } from './08-graphs/prims-algorithm.js';
import { binarySearchLesson } from './09-sorting-and-searching/binary-search.js';
import { binarySearchOnAnswerLesson } from './09-sorting-and-searching/binary-search-on-answer.js';
import { simpleSortsLesson } from './09-sorting-and-searching/simple-sorts.js';
import { mergeSortLesson } from './09-sorting-and-searching/merge-sort.js';
import { quickSortLesson } from './09-sorting-and-searching/quick-sort.js';
import { quickselectLesson } from './09-sorting-and-searching/quickselect.js';
import { countingRadixSortLesson } from './09-sorting-and-searching/counting-radix-sort.js';
import { stabilityAndLimitsLesson } from './09-sorting-and-searching/stability-and-limits.js';
import { intervalSchedulingLesson } from './10-greedy-algorithms/interval-scheduling.js';
import { huffmanCodingLesson } from './10-greedy-algorithms/huffman-coding.js';
import { whenGreedyFailsLesson } from './10-greedy-algorithms/when-greedy-fails.js';
import { subsetsLesson } from './11-backtracking/subsets.js';
import { permutationsLesson } from './11-backtracking/permutations.js';
import { nQueensLesson } from './11-backtracking/n-queens.js';
import { mazeLesson } from './11-backtracking/maze.js';
import { memoizationLesson } from './12-dynamic-programming/memoization.js';
import { tabulationLesson } from './12-dynamic-programming/tabulation.js';
import { gridPathsLesson } from './12-dynamic-programming/grid-paths.js';
import { knapsackLesson } from './12-dynamic-programming/knapsack.js';
import { coinChangeLesson } from './12-dynamic-programming/coin-change.js';
import { longestIncreasingSubsequenceLesson } from './12-dynamic-programming/longest-increasing-subsequence.js';
import { sequencesLesson } from './12-dynamic-programming/sequences.js';
import { editDistanceLesson } from './12-dynamic-programming/edit-distance.js';
import { bitsAndMasksLesson } from './13-bit-manipulation/bits-and-masks.js';
import { bitTricksLesson } from './13-bit-manipulation/bit-tricks.js';
import { bitsetsLesson } from './13-bit-manipulation/bitsets.js';
import { pVsNpLesson } from './14-hard-problems/p-vs-np.js';
import { labSlidingWindowLesson } from './15-lab/sliding-window.js';
import { labTwoPointersLesson } from './15-lab/two-pointers.js';
import { labReversingAListLesson } from './15-lab/reversing-a-list.js';
import { labStacksLesson } from './15-lab/stacks.js';
import { labBinarySearchTreesLesson } from './15-lab/binary-search-trees.js';
import { labBreadthFirstSearchLesson } from './15-lab/breadth-first-search.js';
import { lab16ArraysLesson } from './16-arrays-3d/arrays.js';
import { lab16DynamicArraysLesson } from './16-arrays-3d/dynamic-arrays.js';
import { lab16TwoPointersLesson } from './16-arrays-3d/two-pointers.js';
import { lab16SlidingWindowLesson } from './16-arrays-3d/sliding-window.js';
import { lab16PrefixSumsLesson } from './16-arrays-3d/prefix-sums.js';
import { lab16MaximumSubarrayLesson } from './16-arrays-3d/maximum-subarray.js';
import { lab16MergeIntervalsLesson } from './16-arrays-3d/merge-intervals.js';
import { lab16PatternMatchingLesson } from './16-arrays-3d/pattern-matching.js';
import { lab16KmpLesson } from './16-arrays-3d/kmp.js';
import { lab16MatricesLesson } from './16-arrays-3d/matrices.js';
import { lab16BinarySearchTreesLesson } from './16-arrays-3d/binary-search-trees.js';
import { lab16BreadthFirstSearchLesson } from './16-arrays-3d/breadth-first-search.js';
import { lab17ColorsLesson } from './17-color-panels/colors.js';
import { lab17ShapesLesson } from './17-color-panels/shapes.js';

export const LESSONS = {
  [bigOLesson.id]: bigOLesson,
  [memoryLesson.id]: memoryLesson,
  [recursionLesson.id]: recursionLesson,
  [divideAndConquerLesson.id]: divideAndConquerLesson,
  [arraysLesson.id]: arraysLesson,
  [dynamicArraysLesson.id]: dynamicArraysLesson,
  [twoPointersLesson.id]: twoPointersLesson,
  [slidingWindowLesson.id]: slidingWindowLesson,
  [prefixSumsLesson.id]: prefixSumsLesson,
  [maximumSubarrayLesson.id]: maximumSubarrayLesson,
  [mergeIntervalsLesson.id]: mergeIntervalsLesson,
  [patternMatchingLesson.id]: patternMatchingLesson,
  [kmpLesson.id]: kmpLesson,
  [matricesLesson.id]: matricesLesson,
  [linkedListsLesson.id]: linkedListsLesson,
  [doublyLinkedListsLesson.id]: doublyLinkedListsLesson,
  [fastSlowLesson.id]: fastSlowLesson,
  [reversingAListLesson.id]: reversingAListLesson,
  [mergeSortedListsLesson.id]: mergeSortedListsLesson,
  [lruCacheLesson.id]: lruCacheLesson,
  [stacksLesson.id]: stacksLesson,
  [balancedBracketsLesson.id]: balancedBracketsLesson,
  [queuesLesson.id]: queuesLesson,
  [circularBufferLesson.id]: circularBufferLesson,
  [dequesLesson.id]: dequesLesson,
  [monotonicStackLesson.id]: monotonicStackLesson,
  [monotonicQueueLesson.id]: monotonicQueueLesson,
  [hashTablesLesson.id]: hashTablesLesson,
  [collisionHandlingLesson.id]: collisionHandlingLesson,
  [resizingLesson.id]: resizingLesson,
  [setsAndMapsLesson.id]: setsAndMapsLesson,
  [bloomFiltersLesson.id]: bloomFiltersLesson,
  [binaryTreesLesson.id]: binaryTreesLesson,
  [treeTraversalsLesson.id]: treeTraversalsLesson,
  [lowestCommonAncestorLesson.id]: lowestCommonAncestorLesson,
  [binarySearchTreesLesson.id]: binarySearchTreesLesson,
  [bstDeletionLesson.id]: bstDeletionLesson,
  [balancedTreesLesson.id]: balancedTreesLesson,
  [triesLesson.id]: triesLesson,
  [segmentTreesLesson.id]: segmentTreesLesson,
  [binaryHeapsLesson.id]: binaryHeapsLesson,
  [buildingAHeapLesson.id]: buildingAHeapLesson,
  [priorityQueuesLesson.id]: priorityQueuesLesson,
  [topKLesson.id]: topKLesson,
  [medianOfAStreamLesson.id]: medianOfAStreamLesson,
  [heapSortLesson.id]: heapSortLesson,
  [graphRepresentationLesson.id]: graphRepresentationLesson,
  [breadthFirstSearchLesson.id]: breadthFirstSearchLesson,
  [depthFirstSearchLesson.id]: depthFirstSearchLesson,
  [connectedComponentsLesson.id]: connectedComponentsLesson,
  [cycleDetectionLesson.id]: cycleDetectionLesson,
  [topologicalSortLesson.id]: topologicalSortLesson,
  [stronglyConnectedComponentsLesson.id]: stronglyConnectedComponentsLesson,
  [shortestPathsLesson.id]: shortestPathsLesson,
  [bellmanFordLesson.id]: bellmanFordLesson,
  [floydWarshallLesson.id]: floydWarshallLesson,
  [unionFindLesson.id]: unionFindLesson,
  [minimumSpanningTreesLesson.id]: minimumSpanningTreesLesson,
  [primsAlgorithmLesson.id]: primsAlgorithmLesson,
  [binarySearchLesson.id]: binarySearchLesson,
  [binarySearchOnAnswerLesson.id]: binarySearchOnAnswerLesson,
  [simpleSortsLesson.id]: simpleSortsLesson,
  [mergeSortLesson.id]: mergeSortLesson,
  [quickSortLesson.id]: quickSortLesson,
  [quickselectLesson.id]: quickselectLesson,
  [countingRadixSortLesson.id]: countingRadixSortLesson,
  [stabilityAndLimitsLesson.id]: stabilityAndLimitsLesson,
  [intervalSchedulingLesson.id]: intervalSchedulingLesson,
  [huffmanCodingLesson.id]: huffmanCodingLesson,
  [whenGreedyFailsLesson.id]: whenGreedyFailsLesson,
  [subsetsLesson.id]: subsetsLesson,
  [permutationsLesson.id]: permutationsLesson,
  [nQueensLesson.id]: nQueensLesson,
  [mazeLesson.id]: mazeLesson,
  [memoizationLesson.id]: memoizationLesson,
  [tabulationLesson.id]: tabulationLesson,
  [gridPathsLesson.id]: gridPathsLesson,
  [knapsackLesson.id]: knapsackLesson,
  [coinChangeLesson.id]: coinChangeLesson,
  [longestIncreasingSubsequenceLesson.id]: longestIncreasingSubsequenceLesson,
  [sequencesLesson.id]: sequencesLesson,
  [editDistanceLesson.id]: editDistanceLesson,
  [bitsAndMasksLesson.id]: bitsAndMasksLesson,
  [bitTricksLesson.id]: bitTricksLesson,
  [bitsetsLesson.id]: bitsetsLesson,
  [pVsNpLesson.id]: pVsNpLesson,
  [labSlidingWindowLesson.id]: labSlidingWindowLesson,
  [labTwoPointersLesson.id]: labTwoPointersLesson,
  [labReversingAListLesson.id]: labReversingAListLesson,
  [labStacksLesson.id]: labStacksLesson,
  [labBinarySearchTreesLesson.id]: labBinarySearchTreesLesson,
  [labBreadthFirstSearchLesson.id]: labBreadthFirstSearchLesson,
  [lab16ArraysLesson.id]: lab16ArraysLesson,
  [lab16DynamicArraysLesson.id]: lab16DynamicArraysLesson,
  [lab16TwoPointersLesson.id]: lab16TwoPointersLesson,
  [lab16SlidingWindowLesson.id]: lab16SlidingWindowLesson,
  [lab16PrefixSumsLesson.id]: lab16PrefixSumsLesson,
  [lab16MaximumSubarrayLesson.id]: lab16MaximumSubarrayLesson,
  [lab16MergeIntervalsLesson.id]: lab16MergeIntervalsLesson,
  [lab16PatternMatchingLesson.id]: lab16PatternMatchingLesson,
  [lab16KmpLesson.id]: lab16KmpLesson,
  [lab16MatricesLesson.id]: lab16MatricesLesson,
  [lab16BinarySearchTreesLesson.id]: lab16BinarySearchTreesLesson,
  [lab16BreadthFirstSearchLesson.id]: lab16BreadthFirstSearchLesson,
  [lab17ColorsLesson.id]: lab17ColorsLesson,
  [lab17ShapesLesson.id]: lab17ShapesLesson,
};
