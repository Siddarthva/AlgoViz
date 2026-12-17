/**
 * @typedef {'sorting-searching'|'arrays-strings'|'linked-stacks-queues'|'hashing-bits'|'trees-heaps-tries'|'graphs-flow'|'dynamic-programming'|'backtracking'|'greedy'|'geometry-math'} CategoryId
 * @typedef {'Easy'|'Medium'|'Hard'} Difficulty
 * @typedef {'python'|'javascript'|'typescript'|'java'|'cpp'} CodeLanguage
 * @typedef {'array'|'string-pattern'|'linked-list'|'stack-queue'|'lru-cache'|'hash-table'|'bit-register'|'tree'|'trie'|'segment-tree'|'graph'|'grid'|'dp-table'|'backtracking'|'geometry'|'sieve'} VisualizerKind
 * @typedef {'cyber-dark'|'midnight-pro'|'light-lab'} ThemeId
 */

/**
 * @typedef {Object} PointerMarker
 * @property {number} index
 * @property {string} label
 * @property {'primary'|'secondary'|'accent'|'success'|'warning'|'error'} [color]
 */

/**
 * @typedef {Object} DecisionPrompt
 * @property {string} id
 * @property {string} question
 * @property {{ id: string, label: string }[]} options
 * @property {string} correctOptionId
 * @property {string} rationale
 */

/**
 * @typedef {Object} StepMetrics
 * @property {number} comparisons
 * @property {number} swapsOrWrites
 * @property {number} memoryDepth
 * @property {number} operations
 */

/**
 * @typedef {Object} AnimationStep
 * @property {number} id
 * @property {Object} state
 * @property {number[]} activeIndices
 * @property {number[]} [secondaryIndices]
 * @property {number[]} [sortedIndices]
 * @property {number[]} [foundIndices]
 * @property {PointerMarker[]} pointers
 * @property {Object} [auxiliaryData]
 * @property {Partial<Record<CodeLanguage, number[]>>} highlightedCodeLines
 * @property {string} explanation
 * @property {StepMetrics} metrics
 * @property {DecisionPrompt} [decisionPrompt]
 */

/**
 * @typedef {Object} ComplexityProfile
 * @property {string} timeBest
 * @property {string} timeAverage
 * @property {string} timeWorst
 * @property {string} spaceWorst
 * @property {'1'|'logn'|'n'|'nlogn'|'n2'|'2n'} curveBest
 * @property {'1'|'logn'|'n'|'nlogn'|'n2'|'2n'} curveAverage
 * @property {'1'|'logn'|'n'|'nlogn'|'n2'|'2n'} curveWorst
 * @property {string} [notes]
 */

/**
 * @typedef {Object} LeetCodeReference
 * @property {number} id
 * @property {string} title
 * @property {Difficulty} difficulty
 * @property {string} url
 * @property {string} patternTag
 */

/**
 * @typedef {Object} AlgorithmMeta
 * @property {string} id
 * @property {CategoryId} category
 * @property {string} name
 * @property {string} [shortName]
 * @property {Difficulty} difficulty
 * @property {VisualizerKind} visualizer
 * @property {string} patternName
 * @property {string[]} tags
 * @property {ComplexityProfile} complexity
 * @property {{ whenToUse: string, coreIntuition: string, keyTrap: string }} patternTell
 * @property {LeetCodeReference[]} leetcodeProblems
 * @property {{ kind: string, label: string, placeholder?: string, defaultData: *, allowCustomGraph?: boolean, allowPresets?: boolean }} inputConfig
 * @property {Record<CodeLanguage, string>} code
 * @property {function(*): AnimationStep[]} generateSteps
 */

export const CODE_LANGUAGES = [
  { id: 'python', label: 'Python', short: 'PY' },
  { id: 'javascript', label: 'JavaScript', short: 'JS' },
  { id: 'typescript', label: 'TypeScript', short: 'TS' },
  { id: 'java', label: 'Java', short: 'JAVA' },
  { id: 'cpp', label: 'C++', short: 'C++' },
];

export const CATEGORIES = [
  {
    id: 'sorting-searching',
    number: 1,
    name: 'Sorting & Searching',
    shortName: 'Sort & Search',
    description: 'Comparison & linear-time sorts, binary search & search on answer.',
    accentColor: '#00f0ff',
  },
  {
    id: 'arrays-strings',
    number: 2,
    name: 'Arrays, Strings & Pointer Patterns',
    shortName: 'Arrays & Strings',
    description: 'Two pointers, sliding windows, prefix sums, intervals & string matching.',
    accentColor: '#38bdf8',
  },
  {
    id: 'linked-stacks-queues',
    number: 3,
    name: 'Linked Lists, Stacks & Queues',
    shortName: 'Lists & Stacks',
    description: 'In-place reversal, Floyd cycle, LRU cache, monotonic stack & deque.',
    accentColor: '#a78bfa',
  },
  {
    id: 'hashing-bits',
    number: 4,
    name: 'Hashing & Bit Manipulation',
    shortName: 'Hash & Bits',
    description: 'Separate chaining, open addressing & binary register bit tricks.',
    accentColor: '#f472b6',
  },
  {
    id: 'trees-heaps-tries',
    number: 5,
    name: 'Trees, Heaps & Tries',
    shortName: 'Trees & Heaps',
    description: 'BST, AVL/RB balancing, traversals, views, heaps, Trie, Segment & Fenwick trees.',
    accentColor: '#10b981',
  },
  {
    id: 'graphs-flow',
    number: 6,
    name: 'Graphs & Network Flow',
    shortName: 'Graphs & Flow',
    description: 'BFS/DFS, Dijkstra, Bellman-Ford, Floyd-Warshall, A*, MST, DSU, Tarjan & Max Flow.',
    accentColor: '#f59e0b',
  },
  {
    id: 'dynamic-programming',
    number: 7,
    name: 'Dynamic Programming',
    shortName: 'DP',
    description: 'Toggleable Memoization Recursion Tree & Bottom-Up Tabulation with Traceback.',
    accentColor: '#ec4899',
  },
  {
    id: 'backtracking',
    number: 8,
    name: 'Backtracking & Recursion',
    shortName: 'Backtracking',
    description: 'N-Queens, Sudoku, Maze, Subsets, Permutations & state-space trees.',
    accentColor: '#8b5cf6',
  },
  {
    id: 'greedy',
    number: 9,
    name: 'Greedy Algorithms',
    shortName: 'Greedy',
    description: 'Activity selection, fractional knapsack, Huffman coding & jump game.',
    accentColor: '#22c55e',
  },
  {
    id: 'geometry-math',
    number: 10,
    name: 'Computational Geometry & Math',
    shortName: 'Geometry & Math',
    description: 'Convex Hull (Graham Scan / Monotone Chain) & Sieve of Eratosthenes.',
    accentColor: '#06b6d4',
  },
];
