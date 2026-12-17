import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

export const greedyAlgorithms = [
  // 1. Activity Selection / Non-Overlapping Intervals
  {
    id: 'activity-selection',
    category: 'greedy',
    name: 'Activity Selection (Earliest End)',
    shortName: 'Activity Selection',
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'Sort by End Time Greedy',
    tags: ['greedy', 'intervals', 'leetcode-435'],
    complexity: { timeBest: 'O(n log n)', timeAverage: 'O(n log n)', timeWorst: 'O(n log n)', spaceWorst: 'O(1)', curveBest: 'nlogn', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Select maximum non-overlapping intervals (or minimum intervals to remove).',
      coreIntuition: 'Sort by END time ascending! Always pick the interval that finishes earliest to leave maximum room for future intervals.',
      keyTrap: 'Sorting by start time or shortest duration FAILS; sorting by end time is provably optimal.',
    },
    leetcodeProblems: [
      lc(435, 'Non-overlapping Intervals', 'Medium', 'non-overlapping-intervals', 'Greedy Intervals'),
      lc(452, 'Minimum Number of Arrows to Burst Balloons', 'Medium', 'minimum-number-of-arrows-to-burst-balloons', 'Earliest End'),
    ],
    inputConfig: { kind: 'intervals', label: 'Activities [start, end]', defaultData: [[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11]] },
    code: makeCodeBundle({
      py: `def max_activities(ivs):
  ivs.sort(key=lambda x: x[1])
  picked = []; last_end = -inf
  for s, e in ivs:
    if s >= last_end:
      picked.append([s, e]); last_end = e
  return picked`,
      js: `// Sort intervals by end time; greedily take next with start >= lastEnd`,
      ts: `// Sort intervals by end time; greedily take next with start >= lastEnd`,
      java: `// Sort intervals by end time; greedily take next with start >= lastEnd`,
      cpp: `// Sort intervals by end time; greedily take next with start >= lastEnd`,
    }),
    generateSteps: (input) => {
      const ivs = (Array.isArray(input) ? input : [[1, 4], [3, 5], [0, 6], [5, 7], [5, 9], [8, 11]])
        .map((x) => [...x])
        .sort((a, b) => a[1] - b[1]);
      const rec = new StepRecorder();
      const picked = [];
      let lastEnd = -Infinity;
      for (let i = 0; i < ivs.length; i++) {
        const [s, e] = ivs[i];
        rec.incComparisons();
        const take = s >= lastEnd;
        if (take) {
          picked.push([s, e]);
          lastEnd = e;
          rec.incSwaps();
        }
        rec.record({
          state: { intervals: ivs },
          activeIndices: [i],
          sortedIndices: picked.map((p) => ivs.indexOf(p)),
          auxiliaryData: { lastEnd, merged: picked.map((m) => [...m]) },
          lines: take ? 6 : 5,
          explanation: take
            ? `Pick [${s}, ${e}] (starts >= ${lastEnd === e ? s : lastEnd}) → count=${picked.length}.`
            : `Skip [${s}, ${e}] (overlaps lastEnd=${lastEnd}).`,
        });
      }
      return rec.build();
    },
  },

  // 2. Fractional Knapsack
  {
    id: 'fractional-knapsack',
    category: 'greedy',
    name: 'Fractional Knapsack (Value/Weight)',
    shortName: 'Fractional Knapsack',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Greedy Value-Density Ratio Sort',
    tags: ['greedy', 'knapsack', 'sorting'],
    complexity: { timeBest: 'O(n log n)', timeAverage: 'O(n log n)', timeWorst: 'O(n log n)', spaceWorst: 'O(1)', curveBest: 'nlogn', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Maximize value when items CAN be broken into continuous fractions (unlike 0/1 Knapsack).',
      coreIntuition: 'Sort items descending by `value / weight` ratio; take full items until capacity runs low, then take fraction.',
      keyTrap: 'Fractional Knapsack is Greedy; 0/1 Knapsack is NOT greedy and requires DP.',
    },
    leetcodeProblems: [
      lc(1710, 'Maximum Units on a Truck', 'Easy', 'maximum-units-on-a-truck', 'Greedy Density'),
    ],
    inputConfig: { kind: 'array-target', label: 'Unit Values & Capacity', defaultData: { array: [60, 100, 120, 40], target: 50 }, allowPresets: false },
    code: makeCodeBundle({
      py: `def fractional_knapsack(items, cap):
  items.sort(key=lambda x: x.val / x.wt, reverse=True)
  total = 0.0
  for val, wt in items:
    take = min(wt, cap)
    total += take * (val / wt); cap -= take
  return total`,
      js: `// Sort descending by value/weight ratio; take min(wt, cap) greedily`,
      ts: `// Sort descending by value/weight ratio; take min(wt, cap) greedily`,
      java: `// Sort descending by value/weight ratio; take min(wt, cap) greedily`,
      cpp: `// Sort descending by value/weight ratio; take min(wt, cap) greedily`,
    }),
    generateSteps: (input) => {
      const vals = input?.array || [60, 100, 120, 40];
      const wts = vals.map((_, i) => [10, 20, 30, 15][i % 4] + i * 2);
      const items = vals.map((v, i) => ({ val: v, wt: wts[i], ratio: Number((v / wts[i]).toFixed(2)) }))
        .sort((a, b) => b.ratio - a.ratio);
      let cap = input?.target || 45;
      let total = 0;
      const rec = new StepRecorder();
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const take = Math.min(it.wt, cap);
        const gained = Number((take * it.ratio).toFixed(1));
        total = Number((total + gained).toFixed(1));
        cap -= take;
        rec.incOperations();
        rec.record({
          state: { array: items.map((x) => Math.round(x.ratio * 10)) },
          activeIndices: [i],
          sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
          auxiliaryData: { ratio: it.ratio, takenWeight: take, remainingCap: cap, totalValue: total },
          lines: 6,
          explanation: `Take ${take}/${it.wt}kg of item (ratio=${it.ratio}) → +$${gained} (Total=$${total}, rem=${cap}kg).`,
        });
        if (cap <= 0) break;
      }
      return rec.build();
    },
  },

  // 3. Huffman Coding (Live Tree Builder)
  {
    id: 'huffman-coding',
    category: 'greedy',
    name: 'Huffman Coding (Prefix Tree)',
    shortName: 'Huffman Coding',
    difficulty: 'Hard',
    visualizer: 'tree',
    patternName: 'Greedy Min-Heap Tree Merge',
    tags: ['greedy', 'huffman', 'heap', 'compression'],
    complexity: { timeBest: 'O(n log n)', timeAverage: 'O(n log n)', timeWorst: 'O(n log n)', spaceWorst: 'O(n)', curveBest: 'nlogn', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Optimal variable-length prefix-free binary codes or Minimum Cost to Connect Sticks.',
      coreIntuition: 'Repeatedly extract the TWO lowest-frequency nodes from a Min-Heap and merge them into a parent node with sum of frequencies.',
      keyTrap: 'Optimal prefix codes put frequent characters near the root and rare characters deep in the tree.',
    },
    leetcodeProblems: [
      lc(1167, 'Minimum Cost to Connect Sticks', 'Medium', 'minimum-cost-to-connect-sticks', 'Huffman Heap'),
    ],
    inputConfig: { kind: 'string', label: 'Text to Compress', defaultData: 'aabbbccccdddddd' },
    code: makeCodeBundle({
      py: `def huffman(freqs):
  pq = [Node(ch, f) for ch, f in freqs.items()]; heapify(pq)
  while len(pq) > 1:
    a, b = heappop(pq), heappop(pq)
    heappush(pq, Node('*', a.f + b.f, left=a, right=b))
  return pq[0]`,
      js: `// Pop 2 lowest-frequency subtrees from Min-Heap and merge until 1 root remains`,
      ts: `// Pop 2 lowest-frequency subtrees from Min-Heap and merge until 1 root remains`,
      java: `// Pop 2 lowest-frequency subtrees from PriorityQueue and merge until 1 root remains`,
      cpp: `// Pop 2 lowest-frequency subtrees from priority_queue and merge until 1 root remains`,
    }),
    generateSteps: (input) => {
      const str = typeof input === 'string' && input.length ? input : 'aabbbccccdddddd';
      const freq = {};
      for (const ch of str) freq[ch] = (freq[ch] || 0) + 1;
      let pq = Object.entries(freq).map(([ch, f], i) => ({
        id: `h-${i}-${ch}`,
        value: `${ch}:${f}`,
        freq: f,
        left: null,
        right: null,
      }));
      const rec = new StepRecorder();
      let stepId = 0;

      while (pq.length > 1) {
        pq.sort((a, b) => a.freq - b.freq);
        const a = pq.shift();
        const b = pq.shift();
        const merged = {
          id: `m-${stepId++}`,
          value: a.freq + b.freq,
          freq: a.freq + b.freq,
          left: a,
          right: b,
        };
        pq.push(merged);
        rec.incOperations();
        rec.record({
          state: { tree: merged },
          auxiliaryData: { activeNodeIds: [merged.id], queueNodes: pq.map((n) => n.value) },
          lines: 5,
          explanation: `Merged (${a.value}) + (${b.value}) → internal node freq=${merged.freq}.`,
        });
      }
      return rec.build();
    },
  },

  // 4. Jump Game (Greedy Reachability)
  {
    id: 'jump-game',
    category: 'greedy',
    name: 'Jump Game (Max Reachability)',
    shortName: 'Jump Game',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Greedy Furthest-Reach Envelope',
    tags: ['greedy', 'array', 'leetcode-55', 'leetcode-45'],
    complexity: { timeBest: 'O(n)', timeAverage: 'O(n)', timeWorst: 'O(n)', spaceWorst: 'O(1)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Determine reachability or minimum jumps across array indices.',
      coreIntuition: 'Track `farthest = max(farthest, i + nums[i])`. If `i > farthest`, index i is unreachable!',
      keyTrap: 'For Jump Game II (min jumps), increment jumps whenever `i == currentJumpEnd` and set `currentJumpEnd = farthest`.',
    },
    leetcodeProblems: [
      lc(55, 'Jump Game', 'Medium', 'jump-game', 'Greedy Reach'),
      lc(45, 'Jump Game II', 'Medium', 'jump-game-ii', 'Greedy BFS Envelope'),
    ],
    inputConfig: { kind: 'array', label: 'Max Jump Lengths', defaultData: [2, 3, 1, 1, 4, 2, 1], allowPresets: false },
    code: makeCodeBundle({
      py: `def can_jump(nums):
  reach = 0
  for i, jump in enumerate(nums):
    if i > reach: return False
    reach = max(reach, i + jump)
  return True`,
      js: `function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`,
      ts: `// Maintain farthest reachable index: reach = max(reach, i + nums[i])`,
      java: `// Maintain farthest reachable index: reach = Math.max(reach, i + nums[i])`,
      cpp: `// Maintain farthest reachable index: reach = max(reach, i + nums[i])`,
    }),
    generateSteps: (input) => {
      const nums = Array.isArray(input) && input.length ? input : [2, 3, 1, 1, 4, 2, 1];
      const rec = new StepRecorder();
      let reach = 0;
      for (let i = 0; i < nums.length; i++) {
        rec.incComparisons();
        if (i > reach) {
          rec.record({
            state: { array: [...nums] },
            activeIndices: [i],
            pointers: [{ index: i, label: 'stuck', color: 'error' }],
            auxiliaryData: { maxReach: reach },
            lines: 4,
            explanation: `Index ${i} > maxReach (${reach}) — unreachable! Return False.`,
          });
          return rec.build();
        }
        reach = Math.max(reach, i + nums[i]);
        rec.record({
          state: { array: [...nums] },
          activeIndices: [i],
          foundIndices: reach >= nums.length - 1 ? [nums.length - 1] : [],
          pointers: [
            { index: i, label: 'i', color: 'primary' },
            { index: Math.min(nums.length - 1, reach), label: 'reach', color: 'success' },
          ],
          auxiliaryData: { maxReach: reach, range: [0, Math.min(nums.length - 1, reach)] },
          lines: 5,
          explanation: `At i=${i} (jump=${nums[i]}): farthest reach = ${reach}${reach >= nums.length - 1 ? ' (Target reachable!)' : ''}.`,
        });
      }
      return rec.build();
    },
  },
];
