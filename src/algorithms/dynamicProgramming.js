import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

function buildFibMemoTree(n, memo = {}, depth = 0) {
  if (depth > 4) return null;
  const cached = memo[n] !== undefined;
  const node = {
    id: `fib-${n}-${depth}-${Math.random().toString(36).slice(2, 6)}`,
    value: `f(${n})`,
    meta: cached ? `hit` : undefined,
    left: n > 1 && !cached ? buildFibMemoTree(n - 1, memo, depth + 1) : null,
    right: n > 1 && !cached ? buildFibMemoTree(n - 2, memo, depth + 1) : null,
  };
  memo[n] = true;
  return node;
}

export const dpAlgorithms = [
  // 1. Fibonacci (Memo Tree + Bottom-Up)
  {
    id: 'dp-fibonacci',
    category: 'dynamic-programming',
    name: 'Fibonacci (Memo Tree ↔ Tabulation)',
    shortName: 'Fibonacci DP',
    difficulty: 'Easy',
    visualizer: 'dp-table',
    patternName: 'Overlapping Subproblems 1D Recurrence',
    tags: ['dp', 'memoization', 'tabulation', 'leetcode-509'],
    complexity: { timeBest: 'O(n)', timeAverage: 'O(n)', timeWorst: 'O(n)', spaceWorst: 'O(n)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'State depends only on previous k states (f(n) = f(n-1) + f(n-2)).',
      coreIntuition: 'Toggle Memoization Recursion Tree to see pruned overlapping calls vs Bottom-Up linear table.',
      keyTrap: 'Naive recursion takes O(2ⁿ); memoization/tabulation collapses it to O(n).',
    },
    leetcodeProblems: [lc(509, 'Fibonacci Number', 'Easy', 'fibonacci-number', '1D DP')],
    inputConfig: { kind: 'number', label: 'N (3..12)', defaultData: 6 },
    code: makeCodeBundle({
      py: `def fib(n):
  dp = [0] * (n + 1); dp[1] = 1
  for i in range(2, n + 1):
    dp[i] = dp[i - 1] + dp[i - 2]
  return dp[n]`,
      js: `function fib(n) {
  const dp = Array(n + 1).fill(0); dp[1] = 1;
  for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}`,
      ts: `// dp[i] = dp[i - 1] + dp[i - 2]`,
      java: `// dp[i] = dp[i - 1] + dp[i - 2]`,
      cpp: `// dp[i] = dp[i - 1] + dp[i - 2]`,
    }),
    generateSteps: (input) => {
      const n = Math.max(3, Math.min(12, Number(input) || 6));
      const dp = new Array(n + 1).fill(0);
      dp[1] = 1;
      const memoTree = buildFibMemoTree(Math.min(5, n));
      const rec = new StepRecorder();
      rec.setMemoryDepth(n + 1);
      rec.record({ state: { dp: [...dp] }, activeIndices: [0, 1], auxiliaryData: { memoTree }, lines: 2, explanation: `Base cases: dp[0]=0, dp[1]=1.` });
      for (let i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
        rec.incOperations();
        rec.record({
          state: { dp: [...dp] },
          activeIndices: [i],
          auxiliaryData: { memoTree, tracebackIndices: [i - 1, i - 2] },
          lines: 4,
          explanation: `dp[${i}] = dp[${i - 1}](${dp[i - 1]}) + dp[${i - 2}](${dp[i - 2]}) = ${dp[i]}.`,
        });
      }
      return rec.build();
    },
  },

  // 2. Climbing Stairs
  {
    id: 'dp-climbing-stairs',
    category: 'dynamic-programming',
    name: 'Climbing Stairs',
    shortName: 'Climbing Stairs',
    difficulty: 'Easy',
    visualizer: 'dp-table',
    patternName: 'Combinatorial Ways DP',
    tags: ['dp', '1d-dp', 'leetcode-70'],
    complexity: { timeBest: 'O(n)', timeAverage: 'O(n)', timeWorst: 'O(n)', spaceWorst: 'O(1)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Count distinct ways to reach step n taking 1 or 2 steps at a time.',
      coreIntuition: 'Ways to reach step i = ways(i-1) + ways(i-2).',
      keyTrap: 'Base case `dp[0] = 1` (1 way to stay at ground), `dp[1] = 1`.',
    },
    leetcodeProblems: [
      lc(70, 'Climbing Stairs', 'Easy', 'climbing-stairs', '1D DP'),
      lc(746, 'Min Cost Climbing Stairs', 'Easy', 'min-cost-climbing-stairs', '1D DP'),
    ],
    inputConfig: { kind: 'number', label: 'Stairs N', defaultData: 6 },
    code: makeCodeBundle({
      py: `def climb_stairs(n):
  dp = [1] * (n + 1)
  for i in range(2, n + 1):
    dp[i] = dp[i - 1] + dp[i - 2]
  return dp[n]`,
      js: `// dp[0]=1, dp[1]=1, dp[i] = dp[i-1] + dp[i-2]`,
      ts: `// dp[0]=1, dp[1]=1, dp[i] = dp[i-1] + dp[i-2]`,
      java: `// dp[0]=1, dp[1]=1, dp[i] = dp[i-1] + dp[i-2]`,
      cpp: `// dp[0]=1, dp[1]=1, dp[i] = dp[i-1] + dp[i-2]`,
    }),
    generateSteps: (input) => {
      const n = Math.max(2, Math.min(12, Number(input) || 6));
      const dp = new Array(n + 1).fill(0);
      dp[0] = 1;
      dp[1] = 1;
      const memoTree = buildFibMemoTree(Math.min(5, n));
      const rec = new StepRecorder();
      for (let i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
        rec.incOperations();
        rec.record({
          state: { dp: [...dp] },
          activeIndices: [i],
          auxiliaryData: { memoTree, tracebackIndices: [i - 1, i - 2] },
          lines: 4,
          explanation: `Step ${i}: ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]} distinct ways.`,
        });
      }
      return rec.build();
    },
  },

  // 3. House Robber (with Traceback)
  {
    id: 'dp-house-robber',
    category: 'dynamic-programming',
    name: 'House Robber (1D DP + Traceback)',
    shortName: 'House Robber',
    difficulty: 'Medium',
    visualizer: 'dp-table',
    patternName: 'Take-or-Skip Non-Adjacent DP',
    tags: ['dp', 'house-robber', 'traceback', 'leetcode-198'],
    complexity: { timeBest: 'O(n)', timeAverage: 'O(n)', timeWorst: 'O(n)', spaceWorst: 'O(n)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Maximize sum of non-adjacent elements in an array or circular buffer.',
      coreIntuition: 'At house i: `dp[i] = max(dp[i-1], nums[i] + dp[i-2])` (skip vs rob).',
      keyTrap: 'House Robber II (circular) splits into `max(rob(0..n-2), rob(1..n-1))`.',
    },
    leetcodeProblems: [
      lc(198, 'House Robber', 'Medium', 'house-robber', 'Take/Skip DP'),
      lc(213, 'House Robber II', 'Medium', 'house-robber-ii', 'Circular DP'),
    ],
    inputConfig: { kind: 'array', label: 'House Values', defaultData: [2, 7, 9, 3, 1, 5], allowPresets: false },
    code: makeCodeBundle({
      py: `def rob(nums):
  dp = [0] * (len(nums) + 1); dp[1] = nums[0]
  for i in range(2, len(nums) + 1):
    dp[i] = max(dp[i - 1], nums[i - 1] + dp[i - 2])
  return dp[-1]`,
      js: `// dp[i] = Math.max(dp[i - 1], nums[i - 1] + dp[i - 2])`,
      ts: `// dp[i] = Math.max(dp[i - 1], nums[i - 1] + dp[i - 2])`,
      java: `// dp[i] = Math.max(dp[i - 1], nums[i - 1] + dp[i - 2])`,
      cpp: `// dp[i] = max(dp[i - 1], nums[i - 1] + dp[i - 2])`,
    }),
    generateSteps: (input) => {
      const nums = Array.isArray(input) && input.length ? input : [2, 7, 9, 3, 1, 5];
      const n = nums.length;
      const dp = new Array(n + 1).fill(0);
      dp[1] = nums[0];
      const rec = new StepRecorder();
      for (let i = 2; i <= n; i++) {
        const take = nums[i - 1] + dp[i - 2];
        const skip = dp[i - 1];
        dp[i] = Math.max(take, skip);
        rec.incComparisons();
        rec.record({
          state: { dp: [...dp] },
          activeIndices: [i],
          auxiliaryData: { houseVal: nums[i - 1], take, skip },
          lines: 4,
          explanation: `House ${i - 1} ($${nums[i - 1]}): max(skip=${skip}, rob=${take}) = ${dp[i]}.`,
        });
      }
      // Traceback
      const chosen = [];
      let i = n;
      while (i >= 1) {
        if (i === 1 || dp[i] !== dp[i - 1]) {
          chosen.unshift(i - 1);
          i -= 2;
        } else i -= 1;
      }
      rec.record({
        state: { dp: [...dp] },
        auxiliaryData: { tracebackIndices: chosen.map((idx) => idx + 1), tracebackSummary: `Robbed house indices [${chosen.join(', ')}] → Total $${dp[n]}` },
        lines: 5,
        explanation: `Traceback optimal houses: indices [${chosen.join(', ')}] for max loot $${dp[n]}.`,
      });
      return rec.build();
    },
  },

  // 4. Coin Change (Min Coins + Traceback)
  {
    id: 'dp-coin-change',
    category: 'dynamic-programming',
    name: 'Coin Change (Unbounded DP)',
    shortName: 'Coin Change',
    difficulty: 'Medium',
    visualizer: 'dp-table',
    patternName: '1D Unbounded Knapsack',
    tags: ['dp', 'coin-change', 'unbounded', 'leetcode-322'],
    complexity: { timeBest: 'O(n·amount)', timeAverage: 'O(n·amount)', timeWorst: 'O(n·amount)', spaceWorst: 'O(amount)', curveBest: 'n', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Minimum coins (or number of combinations) to make target amount with infinite supply.',
      coreIntuition: '`dp[a] = min(dp[a], 1 + dp[a - coin])` for every coin <= a.',
      keyTrap: 'Initialize `dp` to `Infinity` (or `amount + 1`), except `dp[0] = 0`.',
    },
    leetcodeProblems: [
      lc(322, 'Coin Change', 'Medium', 'coin-change', 'Min Coins DP'),
      lc(518, 'Coin Change II', 'Medium', 'coin-change-ii', 'Combinations DP'),
    ],
    inputConfig: { kind: 'array-target', label: 'Coins & Target Amount', defaultData: { array: [1, 2, 5], target: 11 }, allowPresets: false },
    code: makeCodeBundle({
      py: `def coin_change(coins, amount):
  dp = [inf] * (amount + 1); dp[0] = 0
  for a in range(1, amount + 1):
    for c in coins:
      if a >= c: dp[a] = min(dp[a], dp[a - c] + 1)
  return -1 if dp[amount] == inf else dp[amount]`,
      js: `// dp[a] = Math.min(dp[a], dp[a - c] + 1)`,
      ts: `// dp[a] = Math.min(dp[a], dp[a - c] + 1)`,
      java: `// dp[a] = Math.min(dp[a], dp[a - c] + 1)`,
      cpp: `// dp[a] = min(dp[a], dp[a - c] + 1)`,
    }),
    generateSteps: (input) => {
      const coins = input?.array || [1, 2, 5];
      const amount = Math.max(1, Math.min(18, input?.target || 11));
      const dp = new Array(amount + 1).fill(Infinity);
      const choice = new Array(amount + 1).fill(-1);
      dp[0] = 0;
      const rec = new StepRecorder();
      for (let a = 1; a <= amount; a++) {
        for (const c of coins) {
          rec.incComparisons();
          if (a >= c && dp[a - c] + 1 < dp[a]) {
            dp[a] = dp[a - c] + 1;
            choice[a] = c;
            rec.incSwaps();
            rec.record({
              state: { dp: [...dp] },
              activeIndices: [a],
              auxiliaryData: { amount: a, coin: c },
              lines: 5,
              explanation: `Amount ${a} using coin ${c}: dp[${a}] = 1 + dp[${a - c}] = ${dp[a]}.`,
            });
          }
        }
      }
      const picked = [];
      let rem = amount;
      while (rem > 0 && choice[rem] !== -1) {
        picked.push(choice[rem]);
        rem -= choice[rem];
      }
      rec.record({
        state: { dp: [...dp] },
        auxiliaryData: {
          tracebackIndices: [amount],
          tracebackSummary: dp[amount] === Infinity ? 'Impossible' : `Coins [${picked.join(' + ')}] = ${amount} (${dp[amount]} coins)`,
        },
        lines: 6,
        explanation: dp[amount] === Infinity ? 'Impossible to form amount.' : `Optimal coins: [${picked.join(', ')}] (count = ${dp[amount]}).`,
      });
      return rec.build();
    },
  },

  // 5. 0/1 Knapsack (2D Table + Traceback)
  {
    id: 'dp-knapsack',
    category: 'dynamic-programming',
    name: '0/1 Knapsack (2D + Traceback)',
    shortName: '0/1 Knapsack',
    difficulty: 'Medium',
    visualizer: 'dp-table',
    patternName: '2D Include/Exclude Subset DP',
    tags: ['dp', 'knapsack', '2d-dp', 'leetcode-416'],
    complexity: { timeBest: 'O(n·W)', timeAverage: 'O(n·W)', timeWorst: 'O(n·W)', spaceWorst: 'O(n·W)', curveBest: 'n2', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Subset selection with capacity limit where each item can be taken at most once.',
      coreIntuition: '`dp[i][w] = max(dp[i-1][w], val[i-1] + dp[i-1][w - wt[i-1]])`.',
      keyTrap: 'If compressing to 1D array, iterate capacity `w` BACKWARDS from `W` down to `wt[i]` so items aren’t reused!',
    },
    leetcodeProblems: [
      lc(416, 'Partition Equal Subset Sum', 'Medium', 'partition-equal-subset-sum', '0/1 Knapsack'),
      lc(494, 'Target Sum', 'Medium', 'target-sum', 'Subset Sum DP'),
    ],
    inputConfig: { kind: 'knapsack', label: 'Items & Capacity', defaultData: { weights: [2, 3, 4, 5], values: [3, 4, 5, 6], capacity: 8 } },
    code: makeCodeBundle({
      py: `for i in range(1, n + 1):
  for w in range(W + 1):
    dp[i][w] = dp[i - 1][w]
    if wt[i - 1] <= w:
      dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]])`,
      js: `// dp[i][w] = max(exclude: dp[i-1][w], include: val + dp[i-1][w - wt])`,
      ts: `// dp[i][w] = max(exclude: dp[i-1][w], include: val + dp[i-1][w - wt])`,
      java: `// dp[i][w] = Math.max(dp[i-1][w], val + dp[i-1][w - wt])`,
      cpp: `// dp[i][w] = max(dp[i-1][w], val + dp[i-1][w - wt])`,
    }),
    generateSteps: (input) => {
      const weights = input?.weights || [2, 3, 4, 5];
      const values = input?.values || [3, 4, 5, 6];
      const W = input?.capacity || 8;
      const n = weights.length;
      const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));
      const rec = new StepRecorder();
      const rowHeaders = ['∅', ...weights.map((wt, idx) => `i${idx + 1}(${wt}kg,$${values[idx]})`)];
      const colHeaders = Array.from({ length: W + 1 }, (_, w) => `${w}`);

      for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= W; w++) {
          dp[i][w] = dp[i - 1][w];
          rec.incComparisons();
          if (weights[i - 1] <= w) {
            const inc = values[i - 1] + dp[i - 1][w - weights[i - 1]];
            if (inc > dp[i][w]) dp[i][w] = inc;
          }
          rec.record({
            state: { dp: dp.map((r) => [...r]) },
            auxiliaryData: { activeCell: [i, w], rowHeaders, colHeaders },
            lines: 5,
            explanation: `Item ${i} (wt=${weights[i - 1]}, val=${values[i - 1]}), cap=${w} → dp[${i}][${w}]=${dp[i][w]}.`,
          });
        }
      }
      // Traceback
      const traceback = [[n, W]];
      const picked = [];
      let w = W;
      for (let i = n; i >= 1; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
          picked.unshift(`Item#${i}($${values[i - 1]})`);
          w -= weights[i - 1];
        }
        traceback.push([i - 1, w]);
      }
      rec.record({
        state: { dp: dp.map((r) => [...r]) },
        auxiliaryData: { rowHeaders, colHeaders, traceback, tracebackSummary: `Max Value = $${dp[n][W]} using [${picked.join(', ')}]` },
        lines: 5,
        explanation: `Knapsack complete! Optimal items: ${picked.join(', ')} (Total $${dp[n][W]}).`,
      });
      return rec.build();
    },
  },

  // 6. Longest Common Subsequence (2D + Traceback + Memo Tree)
  {
    id: 'dp-lcs',
    category: 'dynamic-programming',
    name: 'Longest Common Subsequence (LCS)',
    shortName: 'LCS (2D DP)',
    difficulty: 'Medium',
    visualizer: 'dp-table',
    patternName: '2D Two-String Matching DP',
    tags: ['dp', 'lcs', 'string-dp', 'leetcode-1143'],
    complexity: { timeBest: 'O(m·n)', timeAverage: 'O(m·n)', timeWorst: 'O(m·n)', spaceWorst: 'O(m·n)', curveBest: 'n2', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Similarity, diffing, or longest common subsequence/palindromic subsequence between two strings.',
      coreIntuition: 'If `s1[i-1] == s2[j-1]` take `1 + dp[i-1][j-1]`; else `max(dp[i-1][j], dp[i][j-1])`.',
      keyTrap: 'Trace backwards diagonally on character matches to reconstruct the actual LCS string.',
    },
    leetcodeProblems: [
      lc(1143, 'Longest Common Subsequence', 'Medium', 'longest-common-subsequence', '2D String DP'),
      lc(516, 'Longest Palindromic Subsequence', 'Medium', 'longest-palindromic-subsequence', 'LCS(s, rev(s))'),
    ],
    inputConfig: { kind: 'two-strings', label: 'Two Strings', defaultData: { str1: 'ABCBDAB', str2: 'BDCABA' } },
    code: makeCodeBundle({
      py: `for i in range(1, m + 1):
  for j in range(1, n + 1):
    if s1[i - 1] == s2[j - 1]:
      dp[i][j] = 1 + dp[i - 1][j - 1]
    else:
      dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])`,
      js: `// Match: 1 + dp[i-1][j-1]; Mismatch: max(dp[i-1][j], dp[i][j-1])`,
      ts: `// Match: 1 + dp[i-1][j-1]; Mismatch: max(dp[i-1][j], dp[i][j-1])`,
      java: `// Match: 1 + dp[i-1][j-1]; Mismatch: Math.max(dp[i-1][j], dp[i][j-1])`,
      cpp: `// Match: 1 + dp[i-1][j-1]; Mismatch: max(dp[i-1][j], dp[i][j-1])`,
    }),
    generateSteps: (input) => {
      const s1 = input?.str1 || input?.text || 'ABCBDAB';
      const s2 = input?.str2 || input?.pattern || 'BDCABA';
      const m = s1.length;
      const n = s2.length;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      const rowHeaders = ['∅', ...s1.split('')];
      const colHeaders = ['∅', ...s2.split('')];
      const rec = new StepRecorder();
      const memoTree = {
        id: 'lcs-root',
        value: `lcs(${m},${n})`,
        left: { id: 'lcs-l', value: `lcs(${m - 1},${n})`, left: { id: 'lcs-ll', value: `lcs(${m - 2},${n})` }, right: { id: 'lcs-lr', value: `lcs(${m - 1},${n - 1})` } },
        right: { id: 'lcs-r', value: `lcs(${m},${n - 1})`, left: { id: 'lcs-rl', value: `lcs(${m - 1},${n - 1})`, meta: 'cached' }, right: { id: 'lcs-rr', value: `lcs(${m},${n - 2})` } },
      };

      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          rec.incComparisons();
          const eq = s1[i - 1] === s2[j - 1];
          dp[i][j] = eq ? 1 + dp[i - 1][j - 1] : Math.max(dp[i - 1][j], dp[i][j - 1]);
          rec.record({
            state: { dp: dp.map((r) => [...r]) },
            auxiliaryData: { activeCell: [i, j], rowHeaders, colHeaders, memoTree },
            lines: eq ? 4 : 6,
            explanation: eq
              ? `Match '${s1[i - 1]}' == '${s2[j - 1]}' → 1 + diag = ${dp[i][j]}.`
              : `'${s1[i - 1]}' != '${s2[j - 1]}' → max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}.`,
          });
        }
      }
      // Traceback
      const traceback = [];
      let i = m;
      let j = n;
      let seq = '';
      while (i > 0 && j > 0) {
        traceback.push([i, j]);
        if (s1[i - 1] === s2[j - 1]) {
          seq = s1[i - 1] + seq;
          i--;
          j--;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
        else j--;
      }
      traceback.push([i, j]);
      rec.record({
        state: { dp: dp.map((r) => [...r]) },
        auxiliaryData: { rowHeaders, colHeaders, memoTree, traceback, tracebackSummary: `LCS = "${seq}" (length ${dp[m][n]})` },
        lines: 4,
        explanation: `Traceback complete: LCS = "${seq}" (length ${dp[m][n]}).`,
      });
      return rec.build();
    },
  },

  // 7. Longest Increasing Subsequence (LIS)
  {
    id: 'dp-lis',
    category: 'dynamic-programming',
    name: 'Longest Increasing Subsequence (LIS)',
    shortName: 'LIS DP',
    difficulty: 'Medium',
    visualizer: 'dp-table',
    patternName: 'Prefix Extension DP + Reconstruction',
    tags: ['dp', 'lis', 'subsequence', 'leetcode-300'],
    complexity: { timeBest: 'O(n log n)', timeAverage: 'O(n²)', timeWorst: 'O(n²)', spaceWorst: 'O(n)', curveBest: 'nlogn', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Longest strictly increasing subsequence, Russian Doll Envelopes, Box Stacking.',
      coreIntuition: '`dp[i] = max(dp[j] + 1)` over all `j < i` with `nums[j] < nums[i]`.',
      keyTrap: 'Track `prev[i]` parent index to reconstruct the actual subsequence in reverse.',
    },
    leetcodeProblems: [
      lc(300, 'Longest Increasing Subsequence', 'Medium', 'longest-increasing-subsequence', 'LIS DP'),
      lc(354, 'Russian Doll Envelopes', 'Hard', 'russian-doll-envelopes', '2D LIS'),
    ],
    inputConfig: { kind: 'array', label: 'Sequence', defaultData: [10, 9, 2, 5, 3, 7, 101, 18], allowPresets: false },
    code: makeCodeBundle({
      py: `def length_of_lis(nums):
  dp = [1] * len(nums)
  for i in range(len(nums)):
    for j in range(i):
      if nums[j] < nums[i]:
        dp[i] = max(dp[i], dp[j] + 1)
  return max(dp)`,
      js: `// dp[i] = max(dp[i], dp[j] + 1) for all j < i where nums[j] < nums[i]`,
      ts: `// dp[i] = max(dp[i], dp[j] + 1) for all j < i where nums[j] < nums[i]`,
      java: `// dp[i] = Math.max(dp[i], dp[j] + 1) for j < i where nums[j] < nums[i]`,
      cpp: `// dp[i] = max(dp[i], dp[j] + 1) for j < i where nums[j] < nums[i]`,
    }),
    generateSteps: (input) => {
      const nums = Array.isArray(input) && input.length ? input : [10, 9, 2, 5, 3, 7, 101, 18];
      const n = nums.length;
      const dp = new Array(n).fill(1);
      const prev = new Array(n).fill(-1);
      const rec = new StepRecorder();
      for (let i = 1; i < n; i++) {
        for (let j = 0; j < i; j++) {
          rec.incComparisons();
          if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
            dp[i] = dp[j] + 1;
            prev[i] = j;
            rec.record({
              state: { dp: [...dp] },
              activeIndices: [i],
              auxiliaryData: { nums, curVal: nums[i], fromVal: nums[j] },
              lines: 6,
              explanation: `nums[${j}]=${nums[j]} < nums[${i}]=${nums[i]} → dp[${i}] = ${dp[i]}.`,
            });
          }
        }
      }
      let bestIdx = 0;
      for (let i = 1; i < n; i++) if (dp[i] > dp[bestIdx]) bestIdx = i;
      const traceIdxs = [];
      for (let cur = bestIdx; cur !== -1; cur = prev[cur]) traceIdxs.unshift(cur);
      rec.record({
        state: { dp: [...dp] },
        auxiliaryData: {
          tracebackIndices: traceIdxs,
          tracebackSummary: `LIS = [${traceIdxs.map((k) => nums[k]).join(', ')}] (len ${dp[bestIdx]})`,
        },
        lines: 7,
        explanation: `LIS reconstructed: [${traceIdxs.map((k) => nums[k]).join(', ')}] (length ${dp[bestIdx]}).`,
      });
      return rec.build();
    },
  },

  // 8. Edit Distance (Levenshtein 2D DP)
  {
    id: 'dp-edit-distance',
    category: 'dynamic-programming',
    name: 'Edit Distance (Levenshtein)',
    shortName: 'Edit Distance',
    difficulty: 'Medium',
    visualizer: 'dp-table',
    patternName: '2D Insert / Delete / Replace DP',
    tags: ['dp', 'edit-distance', 'string-dp', 'leetcode-72'],
    complexity: { timeBest: 'O(m·n)', timeAverage: 'O(m·n)', timeWorst: 'O(m·n)', spaceWorst: 'O(m·n)', curveBest: 'n2', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Minimum Insert, Delete, Replace edits to convert word1 → word2.',
      coreIntuition: 'If chars match: `dp[i-1][j-1]`; else `1 + min(insert: dp[i][j-1], delete: dp[i-1][j], replace: dp[i-1][j-1])`.',
      keyTrap: 'Don’t forget base cases `dp[i][0] = i` and `dp[0][j] = j` (converting to/from empty string).',
    },
    leetcodeProblems: [
      lc(72, 'Edit Distance', 'Medium', 'edit-distance', '2D String DP'),
      lc(583, 'Delete Operation for Two Strings', 'Medium', 'delete-operation-for-two-strings', 'Edit DP'),
    ],
    inputConfig: { kind: 'two-strings', label: 'Source & Target Words', defaultData: { str1: 'horse', str2: 'ros' } },
    code: makeCodeBundle({
      py: `for i in range(1, m + 1):
  for j in range(1, n + 1):
    if w1[i - 1] == w2[j - 1]: dp[i][j] = dp[i - 1][j - 1]
    else: dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])`,
      js: `// Equal: dp[i-1][j-1]; Diff: 1 + min(delete, insert, replace)`,
      ts: `// Equal: dp[i-1][j-1]; Diff: 1 + min(delete, insert, replace)`,
      java: `// Equal: dp[i-1][j-1]; Diff: 1 + min(delete, insert, replace)`,
      cpp: `// Equal: dp[i-1][j-1]; Diff: 1 + min({delete, insert, replace})`,
    }),
    generateSteps: (input) => {
      const w1 = input?.str1 || input?.text || 'horse';
      const w2 = input?.str2 || input?.pattern || 'ros';
      const m = w1.length;
      const n = w2.length;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      const rowHeaders = ['∅', ...w1.split('')];
      const colHeaders = ['∅', ...w2.split('')];
      const rec = new StepRecorder();

      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          rec.incComparisons();
          const eq = w1[i - 1] === w2[j - 1];
          dp[i][j] = eq
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
          rec.record({
            state: { dp: dp.map((r) => [...r]) },
            auxiliaryData: { activeCell: [i, j], rowHeaders, colHeaders },
            lines: eq ? 3 : 4,
            explanation: eq
              ? `'${w1[i - 1]}' == '${w2[j - 1]}': free copy → ${dp[i][j]}.`
              : `'${w1[i - 1]}' != '${w2[j - 1]}': 1 + min(del, ins, rep) = ${dp[i][j]}.`,
          });
        }
      }
      const traceback = [[m, n]];
      let i = m;
      let j = n;
      while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && w1[i - 1] === w2[j - 1]) {
          i--;
          j--;
        } else if (i > 0 && j > 0 && dp[i][j] === 1 + dp[i - 1][j - 1]) {
          i--;
          j--;
        } else if (i > 0 && dp[i][j] === 1 + dp[i - 1][j]) i--;
        else j--;
        traceback.push([i, j]);
      }
      rec.record({
        state: { dp: dp.map((r) => [...r]) },
        auxiliaryData: { rowHeaders, colHeaders, traceback, tracebackSummary: `Minimum Edit Distance("${w1}" → "${w2}") = ${dp[m][n]}` },
        lines: 4,
        explanation: `Minimum edits from "${w1}" to "${w2}" = ${dp[m][n]}.`,
      });
      return rec.build();
    },
  },

  // 9. Matrix Chain Multiplication (Interval DP)
  {
    id: 'dp-mcm',
    category: 'dynamic-programming',
    name: 'Matrix Chain Multiplication',
    shortName: 'Matrix Chain (MCM)',
    difficulty: 'Hard',
    visualizer: 'dp-table',
    patternName: 'Interval DP (Split Point k)',
    tags: ['dp', 'interval-dp', 'mcm', 'leetcode-312'],
    complexity: { timeBest: 'O(n³)', timeAverage: 'O(n³)', timeWorst: 'O(n³)', spaceWorst: 'O(n²)', curveBest: 'n2', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Optimal parenthesization, Burst Balloons, Minimum Cost to Merge Stones (splitting [i..j] at k).',
      coreIntuition: 'Iterate chain length L = 2..n; try every split `k ∈ [i..j-1]`: `dp[i][j] = min(dp[i][k] + dp[k+1][j] + dims[i]*dims[k+1]*dims[j+1])`.',
      keyTrap: 'Must loop by increasing interval length L, NOT standard row-major i, j.',
    },
    leetcodeProblems: [
      lc(312, 'Burst Balloons', 'Hard', 'burst-balloons', 'Interval DP'),
      lc(1000, 'Minimum Cost to Merge Stones', 'Hard', 'minimum-cost-to-merge-stones', 'Interval DP'),
    ],
    inputConfig: { kind: 'array', label: 'Matrix Dimensions p[]', defaultData: [10, 30, 5, 60], allowPresets: false },
    code: makeCodeBundle({
      py: `for length in range(2, n + 1):
  for i in range(n - length + 1):
    j = i + length - 1
    dp[i][j] = min(dp[i][k] + dp[k+1][j] + p[i]*p[k+1]*p[j+1] for k in range(i, j))`,
      js: `// Interval DP by increasing length: split [i..j] at k`,
      ts: `// Interval DP by increasing length: split [i..j] at k`,
      java: `// Interval DP by increasing length: split [i..j] at k`,
      cpp: `// Interval DP by increasing length: split [i..j] at k`,
    }),
    generateSteps: (input) => {
      const p = Array.isArray(input) && input.length >= 3 ? input.slice(0, 6) : [10, 30, 5, 60];
      const n = p.length - 1;
      const dp = Array.from({ length: n }, () => new Array(n).fill(0));
      const split = Array.from({ length: n }, () => new Array(n).fill(-1));
      const rec = new StepRecorder();
      const labels = Array.from({ length: n }, (_, k) => `M${k}`);

      for (let len = 2; len <= n; len++) {
        for (let i = 0; i <= n - len; i++) {
          const j = i + len - 1;
          dp[i][j] = Infinity;
          for (let k = i; k < j; k++) {
            rec.incComparisons();
            const cost = dp[i][k] + dp[k + 1][j] + p[i] * p[k + 1] * p[j + 1];
            if (cost < dp[i][j]) {
              dp[i][j] = cost;
              split[i][j] = k;
            }
          }
          rec.record({
            state: { dp: dp.map((r) => [...r]) },
            auxiliaryData: { activeCell: [i, j], rowHeaders: labels, colHeaders: labels, splitK: split[i][j] },
            lines: 4,
            explanation: `Chain [${i}..${j}] best split k=${split[i][j]} → min ops = ${dp[i][j]}.`,
          });
        }
      }
      const paren = (i, j) => (i === j ? `M${i}` : `(${paren(i, split[i][j])} × ${paren(split[i][j] + 1, j)})`);
      rec.record({
        state: { dp: dp.map((r) => [...r]) },
        auxiliaryData: { rowHeaders: labels, colHeaders: labels, traceback: [[0, n - 1]], tracebackSummary: `${paren(0, n - 1)} = ${dp[0][n - 1]} ops` },
        lines: 4,
        explanation: `Optimal parenthesization: ${paren(0, n - 1)} with ${dp[0][n - 1]} scalar multiplications.`,
      });
      return rec.build();
    },
  },
];
