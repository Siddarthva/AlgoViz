import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

export const backtrackingAlgorithms = [
  // 1. N-Queens
  {
    id: 'n-queens',
    category: 'backtracking',
    name: 'N-Queens Solver + Decision Tree',
    shortName: 'N-Queens',
    difficulty: 'Hard',
    visualizer: 'backtracking',
    patternName: 'Row-by-Row Constraint Backtracking',
    tags: ['backtracking', 'n-queens', 'chess', 'leetcode-51'],
    complexity: { timeBest: 'O(N!)', timeAverage: 'O(N!)', timeWorst: 'O(N!)', spaceWorst: 'O(N²)', curveBest: '2n', curveAverage: '2n', curveWorst: '2n' },
    patternTell: {
      whenToUse: 'Place N non-attacking items on a grid with row/col/diagonal constraints.',
      coreIntuition: 'Place one queen per row; track used `cols`, `r-c` main diagonals, and `r+c` anti-diagonals in O(1) sets.',
      keyTrap: 'Always undo (remove from sets and clear cell) immediately after recursive call returns.',
    },
    leetcodeProblems: [
      lc(51, 'N-Queens', 'Hard', 'n-queens', 'Grid Backtracking'),
      lc(52, 'N-Queens II', 'Hard', 'n-queens-ii', 'Constraint Sets'),
    ],
    inputConfig: { kind: 'number', label: 'Board Size N (4..6)', defaultData: 4 },
    code: makeCodeBundle({
      py: `def backtrack(r):
  if r == N: save_solution(); return
  for c in range(N):
    if c in cols or (r-c) in diag1 or (r+c) in diag2: continue
    place_queen(r, c)
    backtrack(r + 1)
    remove_queen(r, c)`,
      js: `// Try col c in row r; prune with cols, diag1 (r-c), diag2 (r+c) sets`,
      ts: `// Try col c in row r; prune with cols, diag1 (r-c), diag2 (r+c) sets`,
      java: `// Try col c in row r; prune with cols, diag1 (r-c), diag2 (r+c) sets`,
      cpp: `// Try col c in row r; prune with cols, diag1 (r-c), diag2 (r+c) sets`,
    }),
    generateSteps: (input) => {
      const N = Math.max(4, Math.min(6, Number(input) || 4));
      const board = Array.from({ length: N }, () => new Array(N).fill(0));
      const cols = new Set();
      const d1 = new Set();
      const d2 = new Set();
      const decisionTree = [];
      const rec = new StepRecorder();
      let solved = false;

      function dfs(r) {
        if (solved || rec.steps.length > 90) return;
        if (r === N) {
          solved = true;
          decisionTree.push({ depth: r, label: `Row ${r}: Valid Board Found!`, solution: true });
          rec.record({
            state: { board: board.map((x) => [...x]), chess: true },
            auxiliaryData: { decisionTree: [...decisionTree] },
            lines: 2,
            explanation: `${N}-Queens solution found!`,
          });
          return;
        }
        for (let c = 0; c < N; c++) {
          if (solved) return;
          rec.incComparisons();
          if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) {
            decisionTree.push({ depth: r, label: `(${r},${c}) conflict`, pruned: true });
            continue;
          }
          board[r][c] = 'Q';
          cols.add(c);
          d1.add(r - c);
          d2.add(r + c);
          rec.incSwaps();
          decisionTree.push({ depth: r, label: `Place Q at (${r},${c})`, active: true });
          rec.record({
            state: { board: board.map((x) => [...x]), chess: true },
            auxiliaryData: { activeCell: [r, c], decisionTree: [...decisionTree] },
            lines: 5,
            explanation: `Place Queen at (${r}, ${c}).`,
          });
          dfs(r + 1);
          if (!solved) {
            board[r][c] = 0;
            cols.delete(c);
            d1.delete(r - c);
            d2.delete(r + c);
            decisionTree.push({ depth: r, label: `Backtrack (${r},${c})`, pruned: true });
          }
        }
      }
      dfs(0);
      return rec.build();
    },
  },

  // 2. Sudoku Solver (4x4 Mini-Sudoku for Crystal-Clear Visualization)
  {
    id: 'sudoku-solver',
    category: 'backtracking',
    name: 'Sudoku Solver (Backtracking)',
    shortName: 'Sudoku Solver',
    difficulty: 'Hard',
    visualizer: 'backtracking',
    patternName: 'Constraint Satisfaction Search',
    tags: ['backtracking', 'sudoku', 'matrix', 'leetcode-37'],
    complexity: { timeBest: 'O(1)', timeAverage: 'O(9^m)', timeWorst: 'O(9^m)', spaceWorst: 'O(m)', curveBest: '1', curveAverage: '2n', curveWorst: '2n' },
    patternTell: {
      whenToUse: 'Fill grid cells where each row, column, and sub-box must contain unique digits.',
      coreIntuition: 'Find next empty cell, try valid digits 1..4 (or 1..9), recurse, and undo on dead-end.',
      keyTrap: 'Sub-box index is `(r // box) * box + (c // box)` — precompute row/col/box sets for O(1) validity.',
    },
    leetcodeProblems: [
      lc(37, 'Sudoku Solver', 'Hard', 'sudoku-solver', 'Backtracking'),
      lc(36, 'Valid Sudoku', 'Medium', 'valid-sudoku', 'Hash Sets'),
    ],
    inputConfig: { kind: 'number', label: '4x4 Sudoku Puzzle', defaultData: 4 },
    code: makeCodeBundle({
      py: `def solve_sudoku(board):
  for r in range(N):
    for c in range(N):
      if board[r][c] == 0:
        for d in range(1, N + 1):
          if valid(board, r, c, d):
            board[r][c] = d
            if solve_sudoku(board): return True
            board[r][c] = 0
        return False
  return True`,
      js: `// Find empty cell, try valid candidates 1..N, recurse, reset to 0 on backtrack`,
      ts: `// Find empty cell, try valid candidates 1..N, recurse, reset to 0 on backtrack`,
      java: `// Find empty cell, try valid candidates 1..N, recurse, reset to 0 on backtrack`,
      cpp: `// Find empty cell, try valid candidates 1..N, recurse, reset to 0 on backtrack`,
    }),
    generateSteps: () => {
      const board = [
        [1, 0, 0, 4],
        [0, 4, 1, 0],
        [0, 1, 4, 0],
        [4, 0, 0, 1],
      ];
      const N = 4;
      const decisionTree = [];
      const rec = new StepRecorder();

      const valid = (r, c, d) => {
        for (let i = 0; i < N; i++) {
          if (board[r][i] === d || board[i][c] === d) return false;
        }
        const br = Math.floor(r / 2) * 2;
        const bc = Math.floor(c / 2) * 2;
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            if (board[br + i][bc + j] === d) return false;
          }
        }
        return true;
      };

      function solve(depth) {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (board[r][c] === 0) {
              for (let d = 1; d <= N; d++) {
                rec.incComparisons();
                if (valid(r, c, d)) {
                  board[r][c] = d;
                  rec.incSwaps();
                  decisionTree.push({ depth, label: `(${r},${c}) = ${d}`, active: true });
                  rec.record({
                    state: { board: board.map((x) => [...x]) },
                    auxiliaryData: { activeCell: [r, c], decisionTree: [...decisionTree] },
                    lines: 7,
                    explanation: `Try digit ${d} at cell (${r}, ${c}).`,
                  });
                  if (solve(depth + 1)) return true;
                  board[r][c] = 0;
                  decisionTree.push({ depth, label: `Undo (${r},${c})`, pruned: true });
                }
              }
              return false;
            }
          }
        }
        decisionTree.push({ depth, label: 'Sudoku Solved!', solution: true });
        rec.record({
          state: { board: board.map((x) => [...x]) },
          auxiliaryData: { decisionTree: [...decisionTree] },
          lines: 11,
          explanation: 'Sudoku board completely solved!',
        });
        return true;
      }
      solve(0);
      return rec.build();
    },
  },

  // 3. Rat in a Maze
  {
    id: 'rat-in-maze',
    category: 'backtracking',
    name: 'Rat in a Maze (Pathfinding)',
    shortName: 'Rat in a Maze',
    difficulty: 'Medium',
    visualizer: 'backtracking',
    patternName: '4-Directional Matrix DFS + Unmark',
    tags: ['backtracking', 'maze', 'dfs', 'matrix'],
    complexity: { timeBest: 'O(N²)', timeAverage: 'O(3^(N²))', timeWorst: 'O(3^(N²))', spaceWorst: 'O(N²)', curveBest: 'n2', curveAverage: '2n', curveWorst: '2n' },
    patternTell: {
      whenToUse: 'Find path(s) from top-left to bottom-right avoiding blocked `#` cells.',
      coreIntuition: 'Mark current cell `*` as visited on path, recurse D/R/U/L, unmark if dead-end.',
      keyTrap: 'Word Search & Rat in a Maze MUST unmark visited cells when backtracking so other paths can use them.',
    },
    leetcodeProblems: [
      lc(79, 'Word Search', 'Medium', 'word-search', 'Grid Backtracking'),
      lc(980, 'Unique Paths III', 'Hard', 'unique-paths-iii', 'Grid Backtracking'),
    ],
    inputConfig: { kind: 'number', label: 'Maze Size', defaultData: 4 },
    code: makeCodeBundle({
      py: `def solve_maze(r, c):
  if (r, c) == (N-1, N-1): mark(r, c); return True
  if not open_cell(r, c): return False
  maze[r][c] = '*'
  for dr, dc in [(1,0),(0,1),(-1,0),(0,-1)]:
    if solve_maze(r+dr, c+dc): return True
  maze[r][c] = '.'
  return False`,
      js: `// Mark '*', try D/R/U/L, restore '.' if dead-end`,
      ts: `// Mark '*', try D/R/U/L, restore '.' if dead-end`,
      java: `// Mark '*', try D/R/U/L, restore '.' if dead-end`,
      cpp: `// Mark '*', try D/R/U/L, restore '.' if dead-end`,
    }),
    generateSteps: () => {
      const board = [
        ['.', '#', '.', '.'],
        ['.', '.', '.', '#'],
        ['#', '.', '#', '.'],
        ['.', '.', '.', '.'],
      ];
      const N = 4;
      const decisionTree = [];
      const rec = new StepRecorder();

      function dfs(r, c, depth) {
        if (r < 0 || c < 0 || r >= N || c >= N || board[r][c] !== '.') return false;
        board[r][c] = '*';
        rec.incSwaps();
        decisionTree.push({ depth, label: `Visit (${r},${c})`, active: true });
        rec.record({
          state: { board: board.map((x) => [...x]) },
          auxiliaryData: { activeCell: [r, c], decisionTree: [...decisionTree] },
          lines: 4,
          explanation: `Step to (${r}, ${c}).`,
        });
        if (r === N - 1 && c === N - 1) {
          decisionTree.push({ depth, label: `Reached Exit (${r},${c})!`, solution: true });
          rec.record({
            state: { board: board.map((x) => [...x]) },
            auxiliaryData: { activeCell: [r, c], decisionTree: [...decisionTree] },
            lines: 2,
            explanation: 'Rat reached exit (3, 3)!',
          });
          return true;
        }
        for (const [dr, dc] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          if (dfs(r + dr, c + dc, depth + 1)) return true;
        }
        board[r][c] = '.';
        decisionTree.push({ depth, label: `Dead-end (${r},${c})`, pruned: true });
        rec.record({
          state: { board: board.map((x) => [...x]) },
          auxiliaryData: { activeCell: [r, c], decisionTree: [...decisionTree] },
          lines: 7,
          explanation: `Dead-end at (${r}, ${c}) — backtrack.`,
        });
        return false;
      }
      dfs(0, 0, 0);
      return rec.build();
    },
  },

  // 4. Subsets (Power Set)
  {
    id: 'subsets',
    category: 'backtracking',
    name: 'Subsets (Power Set + State Tree)',
    shortName: 'Subsets',
    difficulty: 'Medium',
    visualizer: 'backtracking',
    patternName: 'Include / Exclude Decision Tree',
    tags: ['backtracking', 'subsets', 'power-set', 'leetcode-78'],
    complexity: { timeBest: 'O(n·2ⁿ)', timeAverage: 'O(n·2ⁿ)', timeWorst: 'O(n·2ⁿ)', spaceWorst: 'O(n)', curveBest: '2n', curveAverage: '2n', curveWorst: '2n' },
    patternTell: {
      whenToUse: 'Generate all 2ⁿ subsets, subsequences, or combinations without order.',
      coreIntuition: 'At index i, branch into Include nums[i] and Exclude nums[i] (or loop `j` from `start` to `n-1`).',
      keyTrap: 'Push a shallow COPY `[...path]` when recording a subset, never the mutable reference!',
    },
    leetcodeProblems: [
      lc(78, 'Subsets', 'Medium', 'subsets', 'Include/Exclude'),
      lc(90, 'Subsets II', 'Medium', 'subsets-ii', 'Sort + Skip Dupes'),
    ],
    inputConfig: { kind: 'array', label: 'Elements', defaultData: [1, 2, 3], allowPresets: false },
    code: makeCodeBundle({
      py: `def subsets(nums):
  res = []
  def dfs(i, path):
    if i == len(nums): res.append(path[:]); return
    dfs(i + 1, path + [nums[i]])
    dfs(i + 1, path)
  dfs(0, [])
  return res`,
      js: `// Branch at i: include nums[i] vs exclude nums[i]`,
      ts: `// Branch at i: include nums[i] vs exclude nums[i]`,
      java: `// Branch at i: include nums[i] vs exclude nums[i]`,
      cpp: `// Branch at i: include nums[i] vs exclude nums[i]`,
    }),
    generateSteps: (input) => {
      const nums = (Array.isArray(input) && input.length ? input : [1, 2, 3]).slice(0, 4);
      const solutions = [];
      const decisionTree = [];
      const rec = new StepRecorder();
      function dfs(i, path) {
        if (i === nums.length) {
          solutions.push([...path]);
          decisionTree.push({ depth: i, label: `Leaf [${path.join(',')}]`, solution: true });
          rec.record({
            state: { currentPath: [...path] },
            auxiliaryData: { solutions: solutions.map((s) => [...s]), decisionTree: [...decisionTree] },
            lines: 4,
            explanation: `Collected subset [${path.join(', ')}].`,
          });
          return;
        }
        decisionTree.push({ depth: i, label: `+ Include ${nums[i]}`, active: true });
        rec.incOperations();
        rec.record({
          state: { currentPath: [...path, nums[i]] },
          auxiliaryData: { solutions: solutions.map((s) => [...s]), decisionTree: [...decisionTree] },
          lines: 5,
          explanation: `Include ${nums[i]} → path=[${[...path, nums[i]].join(', ')}].`,
        });
        dfs(i + 1, [...path, nums[i]]);

        decisionTree.push({ depth: i, label: `- Skip ${nums[i]}`, active: false });
        dfs(i + 1, [...path]);
      }
      dfs(0, []);
      return rec.build();
    },
  },

  // 5. Permutations
  {
    id: 'permutations',
    category: 'backtracking',
    name: 'Permutations + State-Space Tree',
    shortName: 'Permutations',
    difficulty: 'Medium',
    visualizer: 'backtracking',
    patternName: 'Used-Boolean Selection Tree',
    tags: ['backtracking', 'permutations', 'leetcode-46'],
    complexity: { timeBest: 'O(n·n!)', timeAverage: 'O(n·n!)', timeWorst: 'O(n·n!)', spaceWorst: 'O(n)', curveBest: '2n', curveAverage: '2n', curveWorst: '2n' },
    patternTell: {
      whenToUse: 'Generate all N! orderings where position matters.',
      coreIntuition: 'At each depth, try every unused element, mark `used[i] = true`, recurse, then unmark.',
      keyTrap: 'If input has duplicates (Permutations II), sort first and skip `if i > 0 and nums[i] == nums[i-1] and not used[i-1]`.',
    },
    leetcodeProblems: [
      lc(46, 'Permutations', 'Medium', 'permutations', 'Backtracking'),
      lc(47, 'Permutations II', 'Medium', 'permutations-ii', 'Deduplicated Permutations'),
    ],
    inputConfig: { kind: 'array', label: 'Elements (max 3-4)', defaultData: [1, 2, 3], allowPresets: false },
    code: makeCodeBundle({
      py: `def permute(nums):
  res = []
  def dfs(path, used):
    if len(path) == len(nums): res.append(path[:]); return
    for i in range(len(nums)):
      if used[i]: continue
      used[i] = True; path.append(nums[i])
      dfs(path, used)
      path.pop(); used[i] = False`,
      js: `// Track used[] array; pick unused item, recurse, pop & unmark`,
      ts: `// Track used[] array; pick unused item, recurse, pop & unmark`,
      java: `// Track used[] array; pick unused item, recurse, pop & unmark`,
      cpp: `// Track used[] array; pick unused item, recurse, pop & unmark`,
    }),
    generateSteps: (input) => {
      const nums = (Array.isArray(input) && input.length ? input : [1, 2, 3]).slice(0, 3);
      const used = new Array(nums.length).fill(false);
      const solutions = [];
      const decisionTree = [];
      const rec = new StepRecorder();
      function dfs(path, depth) {
        if (path.length === nums.length) {
          solutions.push([...path]);
          decisionTree.push({ depth, label: `[${path.join(',')}]`, solution: true });
          rec.record({
            state: { currentPath: [...path] },
            auxiliaryData: { solutions: solutions.map((s) => [...s]), decisionTree: [...decisionTree] },
            lines: 4,
            explanation: `Permutation complete: [${path.join(', ')}].`,
          });
          return;
        }
        for (let i = 0; i < nums.length; i++) {
          if (used[i]) continue;
          used[i] = true;
          path.push(nums[i]);
          rec.incOperations();
          decisionTree.push({ depth, label: `Pick ${nums[i]} → [${path.join(',')}]`, active: true });
          rec.record({
            state: { currentPath: [...path] },
            auxiliaryData: { solutions: solutions.map((s) => [...s]), decisionTree: [...decisionTree] },
            lines: 7,
            explanation: `Pick ${nums[i]} at depth ${depth}.`,
          });
          dfs(path, depth + 1);
          path.pop();
          used[i] = false;
        }
      }
      dfs([], 0);
      return rec.build();
    },
  },

  // 6. Combination Sum
  {
    id: 'combination-sum',
    category: 'backtracking',
    name: 'Combination Sum (Bounded Pruning)',
    shortName: 'Combination Sum',
    difficulty: 'Medium',
    visualizer: 'backtracking',
    patternName: 'Start-Index Reuse + Target Pruning',
    tags: ['backtracking', 'combination-sum', 'pruning', 'leetcode-39'],
    complexity: { timeBest: 'O(N^(T/M))', timeAverage: 'O(N^(T/M))', timeWorst: 'O(N^(T/M))', spaceWorst: 'O(T/M)', curveBest: '2n', curveAverage: '2n', curveWorst: '2n' },
    patternTell: {
      whenToUse: 'Find all unique combinations summing to Target (candidates reusable).',
      coreIntuition: 'Pass `start = i` (not `i + 1`) to allow reusing the same element while preventing duplicate permutations like [2,3] & [3,2].',
      keyTrap: 'Sort candidates first so you can `break` early as soon as `candidates[i] > remaining`.',
    },
    leetcodeProblems: [
      lc(39, 'Combination Sum', 'Medium', 'combination-sum', 'Reusable Backtracking'),
      lc(40, 'Combination Sum II', 'Medium', 'combination-sum-ii', 'Single-Use + Dedup'),
    ],
    inputConfig: { kind: 'array-target', label: 'Candidates & Target', defaultData: { array: [2, 3, 6, 7], target: 7 }, allowPresets: false },
    code: makeCodeBundle({
      py: `def combination_sum(cands, target):
  cands.sort(); res = []
  def dfs(start, rem, path):
    if rem == 0: res.append(path[:]); return
    for i in range(start, len(cands)):
      if cands[i] > rem: break
      dfs(i, rem - cands[i], path + [cands[i]])
  dfs(0, target, [])
  return res`,
      js: `// Sort cands; pass i (not i+1) to allow reuse; break if cands[i] > rem`,
      ts: `// Sort cands; pass i (not i+1) to allow reuse; break if cands[i] > rem`,
      java: `// Sort cands; pass i (not i+1) to allow reuse; break if cands[i] > rem`,
      cpp: `// Sort cands; pass i (not i+1) to allow reuse; break if cands[i] > rem`,
    }),
    generateSteps: (input) => {
      const cands = [...(input?.array || [2, 3, 6, 7])].sort((a, b) => a - b);
      const target = input?.target || 7;
      const solutions = [];
      const decisionTree = [];
      const rec = new StepRecorder();
      function dfs(start, rem, path, depth) {
        if (rem === 0) {
          solutions.push([...path]);
          decisionTree.push({ depth, label: `Hit ${target}: [${path.join('+')}]`, solution: true });
          rec.record({
            state: { currentPath: [...path] },
            auxiliaryData: { remaining: 0, solutions: solutions.map((s) => [...s]), decisionTree: [...decisionTree] },
            lines: 4,
            explanation: `Exact sum ${target} reached: [${path.join(' + ')}]!`,
          });
          return;
        }
        for (let i = start; i < cands.length; i++) {
          rec.incComparisons();
          if (cands[i] > rem) {
            decisionTree.push({ depth, label: `Prune ${cands[i]} > rem(${rem})`, pruned: true });
            break;
          }
          decisionTree.push({ depth, label: `+${cands[i]} (rem=${rem - cands[i]})`, active: true });
          rec.record({
            state: { currentPath: [...path, cands[i]] },
            auxiliaryData: { remaining: rem - cands[i], solutions: solutions.map((s) => [...s]), decisionTree: [...decisionTree] },
            lines: 7,
            explanation: `Choose ${cands[i]} → remaining=${rem - cands[i]}.`,
          });
          dfs(i, rem - cands[i], [...path, cands[i]], depth + 1);
        }
      }
      dfs(0, target, [], 0);
      return rec.build();
    },
  },
];
