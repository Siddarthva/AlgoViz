import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

export const arrayStringAlgorithms = [
  // 1. Container With Most Water (Opposite Two Pointers)
  {
    id: 'two-pointers-water',
    category: 'arrays-strings',
    name: 'Container With Most Water',
    shortName: 'Most Water (2-Ptr)',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Opposite-Direction Two Pointers',
    tags: ['two-pointers', 'greedy', 'leetcode-11'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Pairwise optimization from opposite ends where shrinking width requires increasing the limiting height.',
      coreIntuition: 'Area = (r - l) * min(h[l], h[r]). Always advance the shorter wall because moving the taller wall can only shrink width without raising min height.',
      keyTrap: 'Never advance the taller pointer first — you might skip the global maximum.',
    },
    leetcodeProblems: [
      lc(11, 'Container With Most Water', 'Medium', 'container-with-most-water', 'Opposite Two Pointers'),
      lc(42, 'Trapping Rain Water', 'Hard', 'trapping-rain-water', 'Two Pointers'),
    ],
    inputConfig: { kind: 'array', label: 'Wall Heights', defaultData: [1, 8, 6, 2, 5, 4, 8, 3, 7], allowPresets: true },
    code: makeCodeBundle({
      py: `def max_area(h):
  l, r, best = 0, len(h) - 1, 0
  while l < r:
    best = max(best, (r - l) * min(h[l], h[r]))
    if h[l] < h[r]: l += 1
    else: r -= 1
  return best`,
      js: `function maxArea(h) {
  let l = 0, r = h.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
    if (h[l] < h[r]) l++;
    else r--;
  }
  return best;
}`,
      ts: `function maxArea(h: number[]): number {
  let l = 0, r = h.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
    if (h[l] < h[r]) l++;
    else r--;
  }
  return best;
}`,
      java: `int maxArea(int[] h) {
  int l = 0, r = h.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
    if (h[l] < h[r]) l++; else r--;
  }
  return best;
}`,
      cpp: `int maxArea(vector<int>& h) {
  int l = 0, r = (int)h.size() - 1, best = 0;
  while (l < r) {
    best = max(best, (r - l) * min(h[l], h[r]));
    if (h[l] < h[r]) l++; else r--;
  }
  return best;
}`,
    }),
    generateSteps: (input) => {
      const h = [...(Array.isArray(input) ? input : [1, 8, 6, 2, 5, 4, 8, 3, 7])];
      const rec = new StepRecorder();
      let l = 0;
      let r = h.length - 1;
      let best = 0;
      let bestPair = [0, 0];
      let asked = false;

      while (l < r) {
        const area = (r - l) * Math.min(h[l], h[r]);
        rec.incComparisons();
        if (area > best) {
          best = area;
          bestPair = [l, r];
        }
        const moveLeft = h[l] < h[r];
        const prompt =
          !asked && l === 1
            ? {
                id: `water-${l}-${r}`,
                question: `h[L]=${h[l]} vs h[R]=${h[r]}. Which pointer should advance?`,
                options: [
                  { id: 'left', label: `Move L right (L=${l + 1})` },
                  { id: 'right', label: `Move R left (R=${r - 1})` },
                ],
                correctOptionId: moveLeft ? 'left' : 'right',
                rationale: 'Always advance the shorter wall to seek a taller bottleneck.',
              }
            : undefined;
        if (prompt) asked = true;

        rec.record({
          state: { array: [...h] },
          activeIndices: [l, r],
          foundIndices: bestPair,
          pointers: [
            { index: l, label: 'L', color: 'primary' },
            { index: r, label: 'R', color: 'secondary' },
          ],
          auxiliaryData: { area, best, bestPair, range: [l, r] },
          lines: moveLeft ? 5 : 6,
          explanation: `Container [${l},${r}]: width=${r - l}, minH=${Math.min(h[l], h[r])} → area=${area} (best=${best}).`,
          decisionPrompt: prompt,
        });
        if (moveLeft) l++;
        else r--;
      }
      rec.record({
        state: { array: [...h] },
        foundIndices: bestPair,
        auxiliaryData: { best, bestPair },
        lines: 7,
        explanation: `Max water area = ${best} between indices [${bestPair[0]}, ${bestPair[1]}].`,
      });
      return rec.build();
    },
  },

  // 2. 3Sum (Sort + Two Pointers)
  {
    id: 'two-pointers-3sum',
    category: 'arrays-strings',
    name: '3Sum (Sort + Two Pointers)',
    shortName: '3Sum',
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'Anchor + Two-Pointer Squeeze',
    tags: ['two-pointers', 'sorting', 'leetcode-15'],
    complexity: {
      timeBest: 'O(n²)',
      timeAverage: 'O(n²)',
      timeWorst: 'O(n²)',
      spaceWorst: 'O(1)',
      curveBest: 'n2',
      curveAverage: 'n2',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Find unique triplets/k-tuples summing to target without duplicate combinations.',
      coreIntuition: 'Sort array, fix i, and run converging L/R two-pointers on [i+1..n-1] skipping duplicate values.',
      keyTrap: 'Skipping duplicates at BOTH anchor i AND pointers l, r after finding a match.',
    },
    leetcodeProblems: [
      lc(15, '3Sum', 'Medium', '3sum', 'Two Pointers'),
      lc(16, '3Sum Closest', 'Medium', '3sum-closest', 'Two Pointers'),
    ],
    inputConfig: { kind: 'array', label: 'Integers', defaultData: [-4, -1, -1, 0, 1, 2], allowPresets: false },
    code: makeCodeBundle({
      py: `def three_sum(nums):
  nums.sort(); res = []
  for i in range(len(nums) - 2):
    if i > 0 and nums[i] == nums[i - 1]: continue
    l, r = i + 1, len(nums) - 1
    while l < r:
      s = nums[i] + nums[l] + nums[r]
      if s == 0:
        res.append([nums[i], nums[l], nums[r]])
        l += 1; r -= 1
      elif s < 0: l += 1
      else: r -= 1
  return res`,
      js: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s === 0) { res.push([nums[i], nums[l++], nums[r--]]); }
      else if (s < 0) l++;
      else r--;
    }
  }
  return res;
}`,
      ts: `function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const res: number[][] = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s === 0) { res.push([nums[i], nums[l++], nums[r--]]); }
      else if (s < 0) l++;
      else r--;
    }
  }
  return res;
}`,
      java: `// Sort nums, fix i, squeeze l=i+1 and r=n-1 skipping duplicate values`,
      cpp: `// Sort nums, fix i, squeeze l=i+1 and r=n-1 skipping duplicate values`,
    }),
    generateSteps: (input) => {
      const nums = [...(Array.isArray(input) ? input : [-4, -1, -1, 0, 1, 2])].sort((a, b) => a - b);
      const rec = new StepRecorder();
      const triplets = [];
      for (let i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] === nums[i - 1]) continue;
        let l = i + 1;
        let r = nums.length - 1;
        while (l < r) {
          const sum = nums[i] + nums[l] + nums[r];
          rec.incComparisons();
          const match = sum === 0;
          if (match) triplets.push([nums[i], nums[l], nums[r]]);
          rec.record({
            state: { array: [...nums] },
            activeIndices: [i, l, r],
            foundIndices: match ? [i, l, r] : [],
            pointers: [
              { index: i, label: 'i', color: 'accent' },
              { index: l, label: 'L', color: 'primary' },
              { index: r, label: 'R', color: 'secondary' },
            ],
            auxiliaryData: { sum, triplets: triplets.map((t) => `[${t.join(',')}]`) },
            lines: match ? 9 : sum < 0 ? 11 : 12,
            explanation: `Triplet (${nums[i]}, ${nums[l]}, ${nums[r]}) sums to ${sum}${match ? ' → Match!' : ''}.`,
          });
          if (match) {
            while (l < r && nums[l] === nums[l + 1]) l++;
            while (l < r && nums[r] === nums[r - 1]) r--;
            l++;
            r--;
          } else if (sum < 0) l++;
          else r--;
        }
      }
      return rec.build();
    },
  },

  // 3. Remove Duplicates (Same-Direction Fast/Slow)
  {
    id: 'two-pointers-dedup',
    category: 'arrays-strings',
    name: 'Remove Duplicates (Fast/Slow)',
    shortName: 'Deduplicate (2-Ptr)',
    difficulty: 'Easy',
    visualizer: 'string-pattern',
    patternName: 'Same-Direction Read/Write Pointers',
    tags: ['two-pointers', 'in-place', 'leetcode-26'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'In-place array compaction, removing duplicates/zeros while keeping relative order.',
      coreIntuition: 'Slow pointer `w` marks the end of the unique prefix; fast pointer `r` scans for new distinct values.',
      keyTrap: 'Return w + 1 (count of unique items), not w.',
    },
    leetcodeProblems: [
      lc(26, 'Remove Duplicates from Sorted Array', 'Easy', 'remove-duplicates-from-sorted-array', 'Same-Dir Two Pointers'),
      lc(283, 'Move Zeroes', 'Easy', 'move-zeroes', 'Read/Write Pointers'),
    ],
    inputConfig: { kind: 'array', label: 'Sorted array with duplicates', defaultData: [1, 1, 2, 2, 2, 3, 4, 4, 5], allowPresets: false },
    code: makeCodeBundle({
      py: `def remove_duplicates(nums):
  w = 0
  for r in range(1, len(nums)):
    if nums[r] != nums[w]:
      w += 1
      nums[w] = nums[r]
  return w + 1`,
      js: `function removeDuplicates(nums) {
  let w = 0;
  for (let r = 1; r < nums.length; r++) {
    if (nums[r] !== nums[w]) {
      nums[++w] = nums[r];
    }
  }
  return w + 1;
}`,
      ts: `function removeDuplicates(nums: number[]): number {
  let w = 0;
  for (let r = 1; r < nums.length; r++) {
    if (nums[r] !== nums[w]) {
      nums[++w] = nums[r];
    }
  }
  return w + 1;
}`,
      java: `int removeDuplicates(int[] nums) {
  int w = 0;
  for (int r = 1; r < nums.length; r++)
    if (nums[r] != nums[w]) nums[++w] = nums[r];
  return w + 1;
}`,
      cpp: `int removeDuplicates(vector<int>& nums) {
  int w = 0;
  for (int r = 1; r < (int)nums.size(); r++)
    if (nums[r] != nums[w]) nums[++w] = nums[r];
  return w + 1;
}`,
    }),
    generateSteps: (input) => {
      const nums = [...(Array.isArray(input) ? input : [1, 1, 2, 2, 2, 3, 4, 4, 5])].sort((a, b) => a - b);
      const rec = new StepRecorder();
      let w = 0;
      for (let r = 1; r < nums.length; r++) {
        rec.incComparisons();
        const isNew = nums[r] !== nums[w];
        if (isNew) {
          w++;
          nums[w] = nums[r];
          rec.incSwaps();
        }
        rec.record({
          state: { array: [...nums] },
          activeIndices: [r],
          foundIndices: Array.from({ length: w + 1 }, (_, k) => k),
          pointers: [
            { index: w, label: 'slow', color: 'success' },
            { index: r, label: 'fast', color: 'primary' },
          ],
          auxiliaryData: { uniqueCount: w + 1 },
          lines: isNew ? 5 : 3,
          explanation: isNew
            ? `New unique value ${nums[r]} found! Advance slow=${w} and write.`
            : `nums[${r}]=${nums[r]} duplicates nums[${w}], skip.`,
        });
      }
      return rec.build();
    },
  },

  // 4. Sliding Window (Fixed Size K)
  {
    id: 'sliding-window-fixed',
    category: 'arrays-strings',
    name: 'Sliding Window (Fixed Size K)',
    shortName: 'Fixed Window',
    difficulty: 'Easy',
    visualizer: 'string-pattern',
    patternName: 'Fixed-Width Sliding Window',
    tags: ['sliding-window', 'subarray', 'O(n)'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Max/min/average over all contiguous subarrays of exact size k.',
      coreIntuition: 'Slide window by adding arr[i] entering on the right and subtracting arr[i - k] leaving on the left.',
      keyTrap: 'Re-summing k elements inside the loop turns O(n) into O(n*k).',
    },
    leetcodeProblems: [
      lc(643, 'Maximum Average Subarray I', 'Easy', 'maximum-average-subarray-i', 'Fixed Sliding Window'),
      lc(1456, 'Maximum Number of Vowels in a Substring', 'Medium', 'maximum-number-of-vowels-in-a-substring-of-given-length', 'Fixed Window'),
    ],
    inputConfig: { kind: 'array-target', label: 'Array & Window Size K', defaultData: { array: [2, 1, 5, 1, 3, 2, 8, 1], target: 3 }, allowPresets: true },
    code: makeCodeBundle({
      py: `def max_sum_k(arr, k):
  win = sum(arr[:k]); best = win
  for i in range(k, len(arr)):
    win += arr[i] - arr[i - k]
    best = max(best, win)
  return best`,
      js: `function maxSumK(arr, k) {
  let win = arr.slice(0, k).reduce((a, b) => a + b, 0), best = win;
  for (let i = k; i < arr.length; i++) {
    win += arr[i] - arr[i - k];
    best = Math.max(best, win);
  }
  return best;
}`,
      ts: `function maxSumK(arr: number[], k: number): number {
  let win = arr.slice(0, k).reduce((a, b) => a + b, 0), best = win;
  for (let i = k; i < arr.length; i++) {
    win += arr[i] - arr[i - k];
    best = Math.max(best, win);
  }
  return best;
}`,
      java: `int maxSumK(int[] arr, int k) {
  int win = 0, best;
  for (int i = 0; i < k; i++) win += arr[i];
  best = win;
  for (int i = k; i < arr.length; i++) {
    win += arr[i] - arr[i - k];
    best = Math.max(best, win);
  }
  return best;
}`,
      cpp: `int maxSumK(vector<int>& arr, int k) {
  int win = accumulate(arr.begin(), arr.begin() + k, 0), best = win;
  for (int i = k; i < (int)arr.size(); i++) {
    win += arr[i] - arr[i - k];
    best = max(best, win);
  }
  return best;
}`,
    }),
    generateSteps: (input) => {
      const arr = input?.array || [2, 1, 5, 1, 3, 2, 8, 1];
      const k = Math.max(1, Math.min(arr.length, input?.target || 3));
      const rec = new StepRecorder();
      let win = arr.slice(0, k).reduce((a, b) => a + b, 0);
      let best = win;
      let bestRange = [0, k - 1];
      rec.record({
        state: { array: [...arr] },
        activeIndices: Array.from({ length: k }, (_, j) => j),
        pointers: [{ index: 0, label: 'L', color: 'accent' }, { index: k - 1, label: 'R', color: 'primary' }],
        auxiliaryData: { window: [0, k - 1], windowSum: win, bestSum: best },
        lines: 2,
        explanation: `Initial window [0..${k - 1}] sum = ${win}.`,
      });
      for (let i = k; i < arr.length; i++) {
        win += arr[i] - arr[i - k];
        rec.incOperations(2);
        if (win > best) {
          best = win;
          bestRange = [i - k + 1, i];
        }
        rec.record({
          state: { array: [...arr] },
          activeIndices: [i],
          secondaryIndices: [i - k],
          pointers: [{ index: i - k + 1, label: 'L', color: 'accent' }, { index: i, label: 'R', color: 'primary' }],
          auxiliaryData: { window: [i - k + 1, i], windowSum: win, bestSum: best, bestRange },
          lines: 4,
          explanation: `Slide window: +${arr[i]} -${arr[i - k]} → sum=${win} (best=${best}).`,
        });
      }
      return rec.build();
    },
  },

  // 5. Variable Sliding Window w/ Live Frequency Map
  {
    id: 'sliding-window-var',
    category: 'arrays-strings',
    name: 'Sliding Window (Variable + HashMap)',
    shortName: 'Variable Window',
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'Expand-and-Shrink Frequency Window',
    tags: ['sliding-window', 'hash-map', 'string', 'leetcode-3'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(min(n, Σ))',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Longest/shortest substring or subarray satisfying a constraint (at most K distinct, no repeats).',
      coreIntuition: 'Expand R to include chars in freqMap; whenever constraint breaks, shrink L until valid again.',
      keyTrap: 'Update best length AFTER shrinking L restores the window invariant.',
    },
    leetcodeProblems: [
      lc(3, 'Longest Substring Without Repeating Characters', 'Medium', 'longest-substring-without-repeating-characters', 'Variable Window'),
      lc(76, 'Minimum Window Substring', 'Hard', 'minimum-window-substring', 'Frequency Map Window'),
    ],
    inputConfig: { kind: 'string', label: 'Input String', defaultData: 'abcabcbb' },
    code: makeCodeBundle({
      py: `def length_of_longest_substring(s):
  freq = {}; l = 0; best = 0
  for r, ch in enumerate(s):
    freq[ch] = freq.get(ch, 0) + 1
    while freq[ch] > 1:
      freq[s[l]] -= 1; l += 1
    best = max(best, r - l + 1)
  return best`,
      js: `function lengthOfLongestSubstring(s) {
  const freq = {}; let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    const ch = s[r];
    freq[ch] = (freq[ch] || 0) + 1;
    while (freq[ch] > 1) { freq[s[l]]--; l++; }
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
      ts: `function lengthOfLongestSubstring(s: string): number {
  const freq: Record<string, number> = {}; let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    const ch = s[r];
    freq[ch] = (freq[ch] || 0) + 1;
    while (freq[ch] > 1) { freq[s[l]]--; l++; }
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
      java: `// Expand r, increment freq[s.charAt(r)], while freq > 1 shrink l++`,
      cpp: `// Expand r, increment freq[s[r]], while freq > 1 shrink l++`,
    }),
    generateSteps: (input) => {
      const s = typeof input === 'string' && input.length ? input : 'abcabcbb';
      const chars = s.split('');
      const rec = new StepRecorder();
      const freq = {};
      let l = 0;
      let best = 0;
      for (let r = 0; r < chars.length; r++) {
        const ch = chars[r];
        freq[ch] = (freq[ch] || 0) + 1;
        rec.setMemoryDepth(Object.keys(freq).length);
        rec.incOperations();
        while (freq[ch] > 1) {
          rec.record({
            state: { chars },
            activeIndices: [r],
            secondaryIndices: [l],
            pointers: [{ index: l, label: 'L', color: 'secondary' }, { index: r, label: 'R', color: 'primary' }],
            auxiliaryData: { window: [l, r], freqMap: { ...freq }, best },
            lines: 6,
            explanation: `Duplicate '${ch}' detected! Shrink L=${l} ('${chars[l]}').`,
          });
          freq[chars[l]]--;
          if (freq[chars[l]] === 0) delete freq[chars[l]];
          l++;
        }
        best = Math.max(best, r - l + 1);
        rec.record({
          state: { chars },
          activeIndices: [r],
          pointers: [{ index: l, label: 'L', color: 'accent' }, { index: r, label: 'R', color: 'primary' }],
          auxiliaryData: { window: [l, r], freqMap: { ...freq }, best },
          lines: 7,
          explanation: `Valid window [${l}..${r}] ("${s.slice(l, r + 1)}") → len=${r - l + 1}, best=${best}.`,
        });
      }
      return rec.build();
    },
  },

  // 6. Prefix Sum + HashMap (Subarray Sum Equals K)
  {
    id: 'prefix-sum-k',
    category: 'arrays-strings',
    name: 'Prefix Sum (Subarray Sum = K)',
    shortName: 'Prefix Sum = K',
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'Prefix Sum + Complement Map',
    tags: ['prefix-sum', 'hash-map', 'leetcode-560'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(n)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Count subarrays with exact sum K when negative numbers break Sliding Window.',
      coreIntuition: 'If prefixSum[j] - prefixSum[i] == k, then subarray (i..j] sums to k. Look up (curSum - k) in map.',
      keyTrap: 'Must initialize map with { 0: 1 } for subarrays starting at index 0!',
    },
    leetcodeProblems: [
      lc(560, 'Subarray Sum Equals K', 'Medium', 'subarray-sum-equals-k', 'Prefix Sum + Map'),
      lc(974, 'Subarray Sums Divisible by K', 'Medium', 'subarray-sums-divisible-by-k', 'Prefix Mod'),
    ],
    inputConfig: { kind: 'array-target', label: 'Array & Target K', defaultData: { array: [1, 2, 3, -1, 1, 2], target: 3 }, allowPresets: false },
    code: makeCodeBundle({
      py: `def subarray_sum(nums, k):
  seen = {0: 1}; cur = 0; ans = 0
  for x in nums:
    cur += x
    ans += seen.get(cur - k, 0)
    seen[cur] = seen.get(cur, 0) + 1
  return ans`,
      js: `function subarraySum(nums, k) {
  const seen = { 0: 1 }; let cur = 0, ans = 0;
  for (const x of nums) {
    cur += x;
    ans += seen[cur - k] || 0;
    seen[cur] = (seen[cur] || 0) + 1;
  }
  return ans;
}`,
      ts: `function subarraySum(nums: number[], k: number): number {
  const seen: Record<number, number> = { 0: 1 }; let cur = 0, ans = 0;
  for (const x of nums) {
    cur += x;
    ans += seen[cur - k] || 0;
    seen[cur] = (seen[cur] || 0) + 1;
  }
  return ans;
}`,
      java: `// Map<Integer, Integer> seen; seed seen.put(0, 1); ans += seen.getOrDefault(cur - k, 0)`,
      cpp: `// unordered_map<int, int> seen{{0, 1}}; ans += seen[cur - k]; seen[cur]++;`,
    }),
    generateSteps: (input) => {
      const nums = input?.array || [1, 2, 3, -1, 1, 2];
      const k = input?.target ?? 3;
      const rec = new StepRecorder();
      const seen = { 0: 1 };
      let cur = 0;
      let ans = 0;
      for (let i = 0; i < nums.length; i++) {
        cur += nums[i];
        const hits = seen[cur - k] || 0;
        ans += hits;
        seen[cur] = (seen[cur] || 0) + 1;
        rec.incOperations();
        rec.setMemoryDepth(Object.keys(seen).length);
        rec.record({
          state: { array: [...nums] },
          activeIndices: [i],
          foundIndices: hits > 0 ? [i] : [],
          pointers: [{ index: i, label: 'i', color: hits > 0 ? 'success' : 'primary' }],
          auxiliaryData: { prefixSum: cur, need: cur - k, hits, totalMatches: ans, freqMap: { ...seen } },
          lines: 5,
          explanation: `i=${i} (${nums[i]}): prefix=${cur}. Need ${cur - k} → ${hits} match(es). Total=${ans}.`,
        });
      }
      return rec.build();
    },
  },

  // 7. Difference Array
  {
    id: 'difference-array',
    category: 'arrays-strings',
    name: 'Difference Array (Range Updates)',
    shortName: 'Difference Array',
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'O(1) Range Delta + Prefix Reconstruction',
    tags: ['difference-array', 'range-update', 'leetcode-1109'],
    complexity: {
      timeBest: 'O(n + q)',
      timeAverage: 'O(n + q)',
      timeWorst: 'O(n + q)',
      spaceWorst: 'O(n)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Multiple offline range add updates `[L, R] += val`, then read final array once.',
      coreIntuition: 'Mark `diff[L] += val` and `diff[R + 1] -= val` in O(1), then take one prefix sum pass.',
      keyTrap: 'Bounds check `R + 1 < n` before subtracting.',
    },
    leetcodeProblems: [
      lc(1109, 'Corporate Flight Bookings', 'Medium', 'corporate-flight-bookings', 'Difference Array'),
      lc(1094, 'Car Pooling', 'Medium', 'car-pooling', 'Sweep Line / Diff Array'),
    ],
    inputConfig: { kind: 'array', label: 'Initial Array', defaultData: [0, 0, 0, 0, 0, 0, 0], allowPresets: false },
    code: makeCodeBundle({
      py: `def range_updates(n, updates):
  diff = [0] * n
  for l, r, val in updates:
    diff[l] += val
    if r + 1 < n: diff[r + 1] -= val
  for i in range(1, n): diff[i] += diff[i - 1]
  return diff`,
      js: `function rangeUpdates(n, updates) {
  const diff = new Array(n).fill(0);
  for (const [l, r, val] of updates) {
    diff[l] += val;
    if (r + 1 < n) diff[r + 1] -= val;
  }
  for (let i = 1; i < n; i++) diff[i] += diff[i - 1];
  return diff;
}`,
      ts: `function rangeUpdates(n: number, updates: [number, number, number][]): number[] {
  const diff = new Array(n).fill(0);
  for (const [l, r, val] of updates) {
    diff[l] += val;
    if (r + 1 < n) diff[r + 1] -= val;
  }
  for (let i = 1; i < n; i++) diff[i] += diff[i - 1];
  return diff;
}`,
      java: `// diff[l] += val; if (r + 1 < n) diff[r + 1] -= val; then prefix sum`,
      cpp: `// diff[l] += val; if (r + 1 < n) diff[r + 1] -= val; then partial_sum`,
    }),
    generateSteps: (input) => {
      const base = [...(Array.isArray(input) ? input : [0, 0, 0, 0, 0, 0, 0])];
      const n = base.length;
      const diff = new Array(n).fill(0);
      const updates = [
        [1, Math.min(n - 1, 4), 10],
        [2, Math.min(n - 1, 5), 20],
        [0, Math.min(n - 1, 2), 5],
      ];
      const rec = new StepRecorder();
      for (const [l, r, val] of updates) {
        diff[l] += val;
        if (r + 1 < n) diff[r + 1] -= val;
        rec.incSwaps(2);
        rec.record({
          state: { array: [...diff] },
          activeIndices: [l, ...(r + 1 < n ? [r + 1] : [])],
          auxiliaryData: { update: `[${l}..${r}] +${val}`, lps: [...diff], tableLabel: 'Difference Array State' },
          lines: 4,
          explanation: `Apply O(1) delta [${l}..${r}] += ${val} → diff[${l}]+=${val}${r + 1 < n ? `, diff[${r + 1}]-=${val}` : ''}.`,
        });
      }
      const res = [...diff];
      for (let i = 0; i < n; i++) {
        if (i > 0) res[i] += res[i - 1];
        res[i] += base[i];
        rec.incOperations();
        rec.record({
          state: { array: [...res] },
          activeIndices: [i],
          foundIndices: Array.from({ length: i + 1 }, (_, k) => k),
          lines: 6,
          explanation: `Prefix sum reconstruction at index ${i}: final value = ${res[i]}.`,
        });
      }
      return rec.build();
    },
  },

  // 8. Kadane's Algorithm
  {
    id: 'kadane',
    category: 'arrays-strings',
    name: "Kadane's Algorithm (Max Subarray)",
    shortName: "Kadane's",
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'Local vs Global DP Subarray',
    tags: ['kadane', 'dp', 'greedy', 'leetcode-53'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Maximum sum contiguous subarray with negative and positive numbers.',
      coreIntuition: 'At each element x, either extend previous subarray (cur + x) or start fresh at x: cur = max(x, cur + x).',
      keyTrap: 'Initialize best = nums[0] (not 0) in case all elements are negative.',
    },
    leetcodeProblems: [
      lc(53, 'Maximum Subarray', 'Medium', 'maximum-subarray', "Kadane's"),
      lc(918, 'Maximum Sum Circular Subarray', 'Medium', 'maximum-sum-circular-subarray', "Kadane's"),
    ],
    inputConfig: { kind: 'array', label: 'Integers (pos/neg)', defaultData: [-2, 1, -3, 4, -1, 2, 1, -5, 4], allowPresets: false },
    code: makeCodeBundle({
      py: `def max_subarray(nums):
  cur = best = nums[0]
  for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
  return best`,
      js: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
      ts: `function maxSubArray(nums: number[]): number {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
      java: `int maxSubArray(int[] nums) {
  int cur = nums[0], best = nums[0];
  for (int i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
      cpp: `int maxSubArray(vector<int>& nums) {
  int cur = nums[0], best = nums[0];
  for (int i = 1; i < (int)nums.size(); i++) {
    cur = max(nums[i], cur + nums[i]);
    best = max(best, cur);
  }
  return best;
}`,
    }),
    generateSteps: (input) => {
      const nums = Array.isArray(input) ? input : [-2, 1, -3, 4, -1, 2, 1, -5, 4];
      const rec = new StepRecorder();
      let cur = nums[0];
      let best = nums[0];
      let start = 0;
      let bestRange = [0, 0];
      for (let i = 1; i < nums.length; i++) {
        rec.incComparisons();
        const restart = nums[i] > cur + nums[i];
        if (restart) {
          cur = nums[i];
          start = i;
        } else {
          cur += nums[i];
        }
        if (cur > best) {
          best = cur;
          bestRange = [start, i];
        }
        rec.record({
          state: { array: [...nums] },
          activeIndices: [i],
          foundIndices: Array.from({ length: bestRange[1] - bestRange[0] + 1 }, (_, k) => bestRange[0] + k),
          pointers: [{ index: start, label: 'start', color: 'accent' }, { index: i, label: 'i', color: 'primary' }],
          auxiliaryData: { window: [start, i], curSum: cur, bestSum: best, bestRange },
          lines: 4,
          explanation: `${restart ? 'Restart' : 'Extend'} at i=${i} (${nums[i]}): cur=${cur}, globalBest=${best}.`,
        });
      }
      return rec.build();
    },
  },

  // 9. Merge Intervals
  {
    id: 'merge-intervals',
    category: 'arrays-strings',
    name: 'Merge Intervals',
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'Sort by Start + Linear Merge',
    tags: ['intervals', 'sorting', 'leetcode-56'],
    complexity: {
      timeBest: 'O(n log n)',
      timeAverage: 'O(n log n)',
      timeWorst: 'O(n log n)',
      spaceWorst: 'O(n)',
      curveBest: 'nlogn',
      curveAverage: 'nlogn',
      curveWorst: 'nlogn',
    },
    patternTell: {
      whenToUse: 'Overlapping time ranges, meeting rooms, calendar merging.',
      coreIntuition: 'Sort intervals by start time. If `iv[0] <= merged[-1][1]`, extend `merged[-1][1] = max(...)`.',
      keyTrap: 'Must take max(end1, end2) when merging in case one interval completely contains the next.',
    },
    leetcodeProblems: [
      lc(56, 'Merge Intervals', 'Medium', 'merge-intervals', 'Intervals'),
      lc(57, 'Insert Interval', 'Medium', 'insert-interval', 'Intervals'),
    ],
    inputConfig: { kind: 'intervals', label: 'Intervals', defaultData: [[1, 3], [2, 6], [8, 10], [9, 12], [15, 18]] },
    code: makeCodeBundle({
      py: `def merge(intervals):
  intervals.sort(key=lambda x: x[0])
  res = [intervals[0]]
  for s, e in intervals[1:]:
    if s <= res[-1][1]: res[-1][1] = max(res[-1][1], e)
    else: res.append([s, e])
  return res`,
      js: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const res = [[...intervals[0]]];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    if (s <= res[res.length - 1][1]) res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);
    else res.push([s, e]);
  }
  return res;
}`,
      ts: `function merge(intervals: number[][]): number[][] {
  intervals.sort((a, b) => a[0] - b[0]);
  const res: number[][] = [[...intervals[0]]];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    if (s <= res[res.length - 1][1]) res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);
    else res.push([s, e]);
  }
  return res;
}`,
      java: `// Sort by start; if iv[0] <= last[1] last[1] = max(last[1], iv[1])`,
      cpp: `// Sort by start; if (iv[0] <= res.back()[1]) res.back()[1] = max(res.back()[1], iv[1])`,
    }),
    generateSteps: (input) => {
      const ivs = (Array.isArray(input) ? input : [[1, 3], [2, 6], [8, 10], [9, 12], [15, 18]])
        .map((x) => [...x])
        .sort((a, b) => a[0] - b[0]);
      const rec = new StepRecorder();
      const merged = [[...ivs[0]]];
      rec.record({
        state: { intervals: ivs },
        activeIndices: [0],
        auxiliaryData: { merged: merged.map((m) => [...m]) },
        lines: 3,
        explanation: `Sort by start and seed output with [${ivs[0][0]}, ${ivs[0][1]}].`,
      });
      for (let i = 1; i < ivs.length; i++) {
        const [s, e] = ivs[i];
        const last = merged[merged.length - 1];
        rec.incComparisons();
        const overlap = s <= last[1];
        if (overlap) {
          last[1] = Math.max(last[1], e);
        } else {
          merged.push([s, e]);
        }
        rec.incSwaps();
        rec.record({
          state: { intervals: ivs },
          activeIndices: [i],
          sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
          auxiliaryData: { merged: merged.map((m) => [...m]) },
          lines: overlap ? 5 : 6,
          explanation: overlap
            ? `[${s},${e}] overlaps last interval → extend end to ${last[1]}.`
            : `[${s},${e}] is disjoint → append new interval.`,
        });
      }
      return rec.build();
    },
  },

  // 10. Boyer-Moore Majority Voting
  {
    id: 'boyer-moore-voting',
    category: 'arrays-strings',
    name: 'Boyer-Moore Majority Voting',
    shortName: 'Majority Vote',
    difficulty: 'Easy',
    visualizer: 'string-pattern',
    patternName: 'O(1) Space Vote Cancellation',
    tags: ['voting', 'greedy', 'O(1)-space', 'leetcode-169'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Find element appearing > n/2 (or > n/3) times in O(n) time and O(1) space.',
      coreIntuition: 'Pair off different elements so they cancel each other; any true majority (> n/2) survives.',
      keyTrap: 'If majority is NOT guaranteed to exist, run a second O(n) pass to verify count > n/2.',
    },
    leetcodeProblems: [
      lc(169, 'Majority Element', 'Easy', 'majority-element', 'Boyer-Moore Voting'),
      lc(229, 'Majority Element II', 'Medium', 'majority-element-ii', 'Generalized Voting'),
    ],
    inputConfig: { kind: 'array', label: 'Votes Array', defaultData: [2, 2, 1, 1, 1, 2, 2], allowPresets: false },
    code: makeCodeBundle({
      py: `def majority_element(nums):
  cand, count = 0, 0
  for x in nums:
    if count == 0: cand = x
    count += 1 if x == cand else -1
  return cand`,
      js: `function majorityElement(nums) {
  let cand = 0, count = 0;
  for (const x of nums) {
    if (count === 0) cand = x;
    count += (x === cand) ? 1 : -1;
  }
  return cand;
}`,
      ts: `function majorityElement(nums: number[]): number {
  let cand = 0, count = 0;
  for (const x of nums) {
    if (count === 0) cand = x;
    count += (x === cand) ? 1 : -1;
  }
  return cand;
}`,
      java: `int majorityElement(int[] nums) {
  int cand = 0, count = 0;
  for (int x : nums) {
    if (count == 0) cand = x;
    count += (x == cand) ? 1 : -1;
  }
  return cand;
}`,
      cpp: `int majorityElement(vector<int>& nums) {
  int cand = 0, count = 0;
  for (int x : nums) {
    if (count == 0) cand = x;
    count += (x == cand) ? 1 : -1;
  }
  return cand;
}`,
    }),
    generateSteps: (input) => {
      const nums = Array.isArray(input) ? input : [2, 2, 1, 1, 1, 2, 2];
      const rec = new StepRecorder();
      let cand = 0;
      let count = 0;
      for (let i = 0; i < nums.length; i++) {
        if (count === 0) cand = nums[i];
        count += nums[i] === cand ? 1 : -1;
        rec.incComparisons();
        rec.record({
          state: { array: [...nums] },
          activeIndices: [i],
          pointers: [{ index: i, label: 'i', color: 'primary' }],
          auxiliaryData: { candidate: cand, voteBalance: count },
          lines: 5,
          explanation: `Read ${nums[i]}: candidate=${cand}, voteBalance=${count}.`,
        });
      }
      return rec.build();
    },
  },

  // 11. KMP String Matching (with Live LPS Array)
  {
    id: 'kmp-matching',
    category: 'arrays-strings',
    name: 'KMP String Matching (LPS)',
    shortName: 'KMP (LPS)',
    difficulty: 'Hard',
    visualizer: 'string-pattern',
    patternName: 'Prefix-Function Fallback Automaton',
    tags: ['string-matching', 'kmp', 'lps', 'O(n+m)'],
    complexity: {
      timeBest: 'O(n + m)',
      timeAverage: 'O(n + m)',
      timeWorst: 'O(n + m)',
      spaceWorst: 'O(m)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Exact pattern matching in O(n + m) worst-case without backtracking text pointer i.',
      coreIntuition: 'Precompute LPS[j] = longest proper prefix of pattern[0..j] that is also a suffix; on mismatch jump j = LPS[j - 1].',
      keyTrap: 'On mismatch at j > 0, DO NOT increment i; fall back j = lps[j - 1] first.',
    },
    leetcodeProblems: [
      lc(28, 'Find the Index of the First Occurrence in a String', 'Easy', 'find-the-index-of-the-first-occurrence-in-a-string', 'KMP'),
      lc(1392, 'Longest Happy Prefix', 'Hard', 'longest-happy-prefix', 'LPS Table'),
    ],
    inputConfig: { kind: 'two-strings', label: 'Text & Pattern', defaultData: { text: 'ababcabcabababd', pattern: 'ababd' } },
    code: makeCodeBundle({
      py: `def kmp(text, pat):
  lps = build_lps(pat); i = j = 0
  while i < len(text):
    if text[i] == pat[j]: i += 1; j += 1
    if j == len(pat): return i - j
    elif i < len(text) and text[i] != pat[j]:
      j = lps[j - 1] if j > 0 else 0
      if j == 0: i += 1`,
      js: `function kmp(text, pat) {
  const lps = buildLPS(pat);
  let i = 0, j = 0;
  while (i < text.length) {
    if (text[i] === pat[j]) { i++; j++; }
    if (j === pat.length) return i - j;
    else if (i < text.length && text[i] !== pat[j]) {
      if (j !== 0) j = lps[j - 1];
      else i++;
    }
  }
  return -1;
}`,
      ts: `// Build LPS array in O(m), then match in O(n) using j = lps[j - 1] fallback`,
      java: `// Build LPS array in O(m), then match in O(n) using j = lps[j - 1] fallback`,
      cpp: `// Build LPS array in O(m), then match in O(n) using j = lps[j - 1] fallback`,
    }),
    generateSteps: (input) => {
      const text = input?.text || 'ababcabcabababd';
      const pat = input?.pattern || 'ababd';
      const chars = text.split('');
      const patChars = pat.split('');
      const rec = new StepRecorder();

      // Build LPS
      const lps = new Array(pat.length).fill(0);
      let len = 0;
      for (let k = 1; k < pat.length; ) {
        if (pat[k] === pat[len]) {
          lps[k++] = ++len;
        } else if (len > 0) {
          len = lps[len - 1];
        } else {
          lps[k++] = 0;
        }
      }
      rec.setMemoryDepth(lps.length);
      rec.record({
        state: { chars, pattern: patChars },
        auxiliaryData: { lps: [...lps], tableLabel: 'Precomputed LPS Array', patternOffset: 0 },
        lines: 2,
        explanation: `Computed LPS array for "${pat}": [${lps.join(', ')}].`,
      });

      let i = 0;
      let j = 0;
      while (i < text.length) {
        rec.incComparisons();
        const match = text[i] === pat[j];
        rec.record({
          state: { chars, pattern: patChars },
          activeIndices: [i],
          pointers: [{ index: i, label: `i=${i}`, color: match ? 'success' : 'primary' }],
          auxiliaryData: { lps: [...lps], patternOffset: i - j, patternActive: j, j },
          lines: match ? 4 : 7,
          explanation: match
            ? `Match text[${i}]='${text[i]}' == pat[${j}]. Advance i, j.`
            : `Mismatch text[${i}]='${text[i]}' != pat[${j}]. ${j > 0 ? `Fallback j = lps[${j - 1}] = ${lps[j - 1]}` : 'Advance i'}.`,
        });
        if (match) {
          i++;
          j++;
          if (j === pat.length) {
            const start = i - j;
            rec.record({
              state: { chars, pattern: patChars },
              foundIndices: Array.from({ length: pat.length }, (_, k) => start + k),
              auxiliaryData: { lps: [...lps], patternOffset: start },
              lines: 5,
              explanation: `Pattern "${pat}" matched at index ${start}!`,
            });
            return rec.build();
          }
        } else if (j > 0) {
          j = lps[j - 1];
        } else {
          i++;
        }
      }
      return rec.build();
    },
  },

  // 12. Rabin-Karp Rolling Hash
  {
    id: 'rabin-karp',
    category: 'arrays-strings',
    name: 'Rabin-Karp Rolling Hash',
    shortName: 'Rabin-Karp',
    difficulty: 'Medium',
    visualizer: 'string-pattern',
    patternName: 'Polynomial Rolling Hash Window',
    tags: ['string-matching', 'rolling-hash', 'hashing'],
    complexity: {
      timeBest: 'O(n + m)',
      timeAverage: 'O(n + m)',
      timeWorst: 'O(n·m)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Multi-pattern search, plagiarism detection, or longest duplicate substring.',
      coreIntuition: 'Update window hash in O(1) by subtracting outgoing high-order char and adding incoming char.',
      keyTrap: 'Hash collisions require exact substring verification when hashes match.',
    },
    leetcodeProblems: [
      lc(187, 'Repeated DNA Sequences', 'Medium', 'repeated-dna-sequences', 'Rolling Hash'),
      lc(1044, 'Longest Duplicate Substring', 'Hard', 'longest-duplicate-substring', 'Rolling Hash + BS'),
    ],
    inputConfig: { kind: 'two-strings', label: 'Text & Pattern', defaultData: { text: 'ccaccaaedba', pattern: 'dba' } },
    code: makeCodeBundle({
      py: `def rabin_karp(text, pat):
  base, mod = 256, 101; m, n = len(pat), len(text)
  h = pow(base, m - 1, mod)
  p_hash = t_hash = 0
  for i in range(m):
    p_hash = (base * p_hash + ord(pat[i])) % mod
    t_hash = (base * t_hash + ord(text[i])) % mod
  for i in range(n - m + 1):
    if p_hash == t_hash and text[i:i+m] == pat: return i
    if i < n - m:
      t_hash = (base * (t_hash - ord(text[i]) * h) + ord(text[i + m])) % mod`,
      js: `// Maintain rolling hash mod 101; verify characters when pHash === tHash`,
      ts: `// Maintain rolling hash mod 101; verify characters when pHash === tHash`,
      java: `// Maintain rolling hash mod 101; verify characters when pHash == tHash`,
      cpp: `// Maintain rolling hash mod 101; verify characters when pHash == tHash`,
    }),
    generateSteps: (input) => {
      const text = input?.text || 'ccaccaaedba';
      const pat = input?.pattern || 'dba';
      const chars = text.split('');
      const patChars = pat.split('');
      const rec = new StepRecorder();
      const base = 256;
      const mod = 101;
      const m = pat.length;
      const n = text.length;
      if (m > n) return rec.build();

      let h = 1;
      for (let i = 0; i < m - 1; i++) h = (h * base) % mod;
      let pHash = 0;
      let tHash = 0;
      for (let i = 0; i < m; i++) {
        pHash = (base * pHash + pat.charCodeAt(i)) % mod;
        tHash = (base * tHash + text.charCodeAt(i)) % mod;
      }

      for (let i = 0; i <= n - m; i++) {
        rec.incComparisons();
        const hashHit = pHash === tHash;
        const exact = hashHit && text.slice(i, i + m) === pat;
        rec.record({
          state: { chars, pattern: patChars },
          activeIndices: Array.from({ length: m }, (_, k) => i + k),
          foundIndices: exact ? Array.from({ length: m }, (_, k) => i + k) : [],
          auxiliaryData: { patternOffset: i, patternHash: pHash, windowHash: tHash, hashHit },
          lines: exact ? 9 : 11,
          explanation: exact
            ? `Hash match (${tHash}) & exact character match at index ${i}!`
            : `Window [${i}..${i + m - 1}] hash=${tHash} vs patHash=${pHash}.`,
        });
        if (exact) return rec.build();
        if (i < n - m) {
          tHash = (base * (tHash - text.charCodeAt(i) * h) + text.charCodeAt(i + m)) % mod;
          if (tHash < 0) tHash += mod;
        }
      }
      return rec.build();
    },
  },

  // 13. Z-Algorithm
  {
    id: 'z-algorithm',
    category: 'arrays-strings',
    name: 'Z-Algorithm String Search',
    shortName: 'Z-Algorithm',
    difficulty: 'Hard',
    visualizer: 'string-pattern',
    patternName: 'Z-Box Longest Common Prefix',
    tags: ['string-matching', 'z-array', 'O(n+m)'],
    complexity: {
      timeBest: 'O(n + m)',
      timeAverage: 'O(n + m)',
      timeWorst: 'O(n + m)',
      spaceWorst: 'O(n + m)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Compute LCP of every suffix with the full string in linear time for pattern matching (`pat + "$" + text`).',
      coreIntuition: 'Maintain rightmost Z-box [L, R] where s[L..R] == s[0..R-L] to reuse prior comparisons.',
      keyTrap: 'Must use a separator char not present in pattern or text (like `$`).',
    },
    leetcodeProblems: [
      lc(2223, 'Sum of Scores of Built Strings', 'Hard', 'sum-of-scores-of-built-strings', 'Z-Algorithm'),
    ],
    inputConfig: { kind: 'two-strings', label: 'Text & Pattern', defaultData: { text: 'aabxaabxcaabxaabxay', pattern: 'aabx' } },
    code: makeCodeBundle({
      py: `def z_algo(s):
  n = len(s); z = [0] * n; l = r = 0
  for i in range(1, n):
    if i <= r: z[i] = min(r - i + 1, z[i - l])
    while i + z[i] < n and s[z[i]] == s[i + z[i]]: z[i] += 1
    if i + z[i] - 1 > r: l, r = i, i + z[i] - 1
  return z`,
      js: `function zAlgo(s) {
  const n = s.length, z = new Array(n).fill(0);
  let l = 0, r = 0;
  for (let i = 1; i < n; i++) {
    if (i <= r) z[i] = Math.min(r - i + 1, z[i - l]);
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
    if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }
  }
  return z;
}`,
      ts: `// Maintain [L, R] Z-box to bound work to O(n)`,
      java: `// Maintain [L, R] Z-box to bound work to O(n)`,
      cpp: `// Maintain [L, R] Z-box to bound work to O(n)`,
    }),
    generateSteps: (input) => {
      const text = input?.text || 'aabxaabxcaabxaabxay';
      const pat = input?.pattern || 'aabx';
      const combined = `${pat}$${text}`;
      const chars = combined.split('');
      const n = combined.length;
      const z = new Array(n).fill(0);
      const rec = new StepRecorder();
      let l = 0;
      let r = 0;
      for (let i = 1; i < n; i++) {
        if (i <= r) z[i] = Math.min(r - i + 1, z[i - l]);
        while (i + z[i] < n && combined[z[i]] === combined[i + z[i]]) {
          z[i]++;
          rec.incComparisons();
        }
        if (i + z[i] - 1 > r) {
          l = i;
          r = i + z[i] - 1;
        }
        const match = z[i] === pat.length;
        rec.record({
          state: { chars },
          activeIndices: [i],
          foundIndices: match ? Array.from({ length: pat.length }, (_, k) => i + k) : [],
          pointers: [{ index: i, label: 'i', color: match ? 'success' : 'primary' }],
          auxiliaryData: { lps: [...z], tableLabel: 'Z-Array', zBox: [l, r] },
          lines: 6,
          explanation: `i=${i}: Z[${i}]=${z[i]}${match ? ` == |pat| (${pat.length}) → Pattern match!` : ''}.`,
        });
      }
      return rec.build();
    },
  },

  // 14. Boyer-Moore Bad Character Search
  {
    id: 'boyer-moore-string',
    category: 'arrays-strings',
    name: 'Boyer-Moore (Bad Character)',
    shortName: 'Boyer-Moore',
    difficulty: 'Hard',
    visualizer: 'string-pattern',
    patternName: 'Right-to-Left Bad-Character Skip',
    tags: ['string-matching', 'boyer-moore', 'heuristics'],
    complexity: {
      timeBest: 'O(n / m)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n·m)',
      spaceWorst: 'O(Σ)',
      curveBest: 'logn',
      curveAverage: 'n',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Sublinear average-case search in large texts (grep / text editors).',
      coreIntuition: 'Compare pattern from RIGHT to LEFT. On mismatch at text[s + j], jump shift `max(1, j - lastOcc[text[s + j]])`.',
      keyTrap: 'Must take max(1, ...) so pattern never shifts backward.',
    },
    leetcodeProblems: [
      lc(28, 'Find the Index of the First Occurrence in a String', 'Easy', 'find-the-index-of-the-first-occurrence-in-a-string', 'String Search'),
    ],
    inputConfig: { kind: 'two-strings', label: 'Text & Pattern', defaultData: { text: 'ABAAABCDABC', pattern: 'ABC' } },
    code: makeCodeBundle({
      py: `def boyer_moore(txt, pat):
  last = {c: i for i, c in enumerate(pat)}
  s = 0; m, n = len(pat), len(txt)
  while s <= n - m:
    j = m - 1
    while j >= 0 and pat[j] == txt[s + j]: j -= 1
    if j < 0: return s
    s += max(1, j - last.get(txt[s + j], -1))`,
      js: `// Precompute last occurrence table, scan pat right-to-left, shift by max(1, j - last[ch])`,
      ts: `// Precompute last occurrence table, scan pat right-to-left, shift by max(1, j - last[ch])`,
      java: `// Precompute last occurrence table, scan pat right-to-left, shift by max(1, j - last[ch])`,
      cpp: `// Precompute last occurrence table, scan pat right-to-left, shift by max(1, j - last[ch])`,
    }),
    generateSteps: (input) => {
      const txt = input?.text || 'ABAAABCDABC';
      const pat = input?.pattern || 'ABC';
      const chars = txt.split('');
      const patChars = pat.split('');
      const last = {};
      for (let i = 0; i < pat.length; i++) last[pat[i]] = i;
      const rec = new StepRecorder();
      let s = 0;
      const m = pat.length;
      const n = txt.length;
      while (s <= n - m) {
        let j = m - 1;
        while (j >= 0 && pat[j] === txt[s + j]) {
          rec.incComparisons();
          j--;
        }
        if (j < 0) {
          rec.record({
            state: { chars, pattern: patChars },
            foundIndices: Array.from({ length: m }, (_, k) => s + k),
            auxiliaryData: { patternOffset: s, badCharTable: last },
            lines: 7,
            explanation: `Pattern "${pat}" matched at shift s=${s}!`,
          });
          return rec.build();
        }
        const badChar = txt[s + j];
        const shift = Math.max(1, j - (last[badChar] ?? -1));
        rec.incComparisons();
        rec.record({
          state: { chars, pattern: patChars },
          activeIndices: [s + j],
          auxiliaryData: { patternOffset: s, patternActive: j, badChar, shift },
          lines: 8,
          explanation: `Mismatch at j=${j} ('${badChar}' vs '${pat[j]}'): jump shift +${shift}.`,
        });
        s += shift;
      }
      return rec.build();
    },
  },
];
