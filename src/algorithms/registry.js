import { sortingSearchingAlgorithms } from './sortingSearching';
import { arrayStringAlgorithms } from './arrayStrings';
import { linkedStackQueueAlgorithms } from './linkedStackQueue';
import { hashingBitAlgorithms } from './hashingBits';
import { treesHeapsTriesAlgorithms } from './treesHeapsTries';
import { graphsFlowAlgorithms } from './graphsFlow';
import { dpAlgorithms } from './dynamicProgramming';
import { backtrackingAlgorithms } from './backtracking';
import { greedyAlgorithms } from './greedy';
import { geometryMathAlgorithms } from './geometryMath';

export const ALL_ALGORITHMS = [
  ...sortingSearchingAlgorithms,
  ...arrayStringAlgorithms,
  ...linkedStackQueueAlgorithms,
  ...hashingBitAlgorithms,
  ...treesHeapsTriesAlgorithms,
  ...graphsFlowAlgorithms,
  ...dpAlgorithms,
  ...backtrackingAlgorithms,
  ...greedyAlgorithms,
  ...geometryMathAlgorithms,
];

export const ALGORITHM_MAP = ALL_ALGORITHMS.reduce((acc, algo) => {
  acc[algo.id] = algo;
  return acc;
}, {});

export function getAlgorithmById(id) {
  return ALGORITHM_MAP[id] || ALL_ALGORITHMS[0];
}
