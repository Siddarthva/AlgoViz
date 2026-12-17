import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

const DEFAULT_WEIGHTED_GRAPH = {
  directed: false,
  weighted: true,
  nodes: [
    { id: 'A', x: 80, y: 150 },
    { id: 'B', x: 185, y: 65 },
    { id: 'C', x: 185, y: 235 },
    { id: 'D', x: 300, y: 65 },
    { id: 'E', x: 300, y: 235 },
    { id: 'F', x: 405, y: 150 },
  ],
  edges: [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'C', weight: 1 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'E', weight: 8 },
    { from: 'D', to: 'E', weight: 2 },
    { from: 'D', to: 'F', weight: 6 },
    { from: 'E', to: 'F', weight: 3 },
  ],
};

const DEFAULT_DAG = {
  directed: true,
  weighted: false,
  nodes: [
    { id: '0', x: 75, y: 80 },
    { id: '1', x: 75, y: 220 },
    { id: '2', x: 200, y: 150 },
    { id: '3', x: 315, y: 80 },
    { id: '4', x: 315, y: 220 },
    { id: '5', x: 420, y: 150 },
  ],
  edges: [
    { from: '0', to: '2', directed: true },
    { from: '1', to: '2', directed: true },
    { from: '2', to: '3', directed: true },
    { from: '2', to: '4', directed: true },
    { from: '3', to: '5', directed: true },
    { from: '4', to: '5', directed: true },
  ],
};

function buildAdj(graph) {
  const adj = {};
  (graph.nodes || []).forEach((n) => {
    adj[n.id] = [];
  });
  (graph.edges || []).forEach((e) => {
    adj[e.from]?.push({ to: e.to, weight: e.weight ?? 1 });
    if (!graph.directed && !e.directed) {
      adj[e.to]?.push({ to: e.from, weight: e.weight ?? 1 });
    }
  });
  return adj;
}

export const graphsFlowAlgorithms = [
  // 1. Graph BFS
  {
    id: 'graph-bfs',
    category: 'graphs-flow',
    name: 'Breadth-First Search (BFS)',
    shortName: 'Graph BFS',
    difficulty: 'Easy',
    visualizer: 'graph',
    patternName: 'FIFO Shortest Unweighted Path',
    tags: ['bfs', 'graph', 'shortest-path', 'queue'],
    complexity: { timeBest: 'O(V + E)', timeAverage: 'O(V + E)', timeWorst: 'O(V + E)', spaceWorst: 'O(V)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Shortest path in unweighted graphs, level-order expansion, bipartite checking.',
      coreIntuition: 'Explore all neighbors at distance d before distance d+1 using a FIFO queue.',
      keyTrap: 'Mark nodes `visited` AT ENQUEUE TIME (not dequeue) to avoid duplicate pushes!',
    },
    leetcodeProblems: [
      lc(127, 'Word Ladder', 'Hard', 'word-ladder', 'BFS Shortest Path'),
      lc(1091, 'Shortest Path in Binary Matrix', 'Medium', 'shortest-path-in-binary-matrix', 'BFS'),
    ],
    inputConfig: { kind: 'graph', label: 'Graph Topology', defaultData: DEFAULT_WEIGHTED_GRAPH, allowCustomGraph: true },
    code: makeCodeBundle({
      py: `def bfs(adj, start):
  q = deque([start]); vis = {start}
  while q:
    u = q.popleft()
    for v in adj[u]:
      if v not in vis:
        vis.add(v); q.append(v)`,
      js: `function bfs(adj, start) {
  const q = [start], vis = new Set([start]);
  while (q.length) {
    const u = q.shift();
    for (const v of adj[u]) {
      if (!vis.has(v)) { vis.add(v); q.push(v); }
    }
  }
}`,
      ts: `// Mark visited on enqueue so each vertex enters queue at most once`,
      java: `// Mark visited on enqueue so each vertex enters queue at most once`,
      cpp: `// Mark visited on enqueue so each vertex enters queue at most once`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const adj = buildAdj(graph);
      const start = graph.nodes[0]?.id;
      const rec = new StepRecorder();
      if (!start) return rec.build();
      const vis = new Set([start]);
      const q = [start];
      while (q.length > 0) {
        const u = q.shift();
        rec.setMemoryDepth(q.length + 1);
        rec.incOperations();
        rec.record({
          state: { graph },
          auxiliaryData: { activeNodeIds: [u], visitedNodeIds: [...vis], queue: [...q] },
          lines: 4,
          explanation: `Dequeue ${u}. Queue=[${q.join(', ')}].`,
        });
        for (const edge of adj[u] || []) {
          rec.incComparisons();
          if (!vis.has(edge.to)) {
            vis.add(edge.to);
            q.push(edge.to);
            rec.record({
              state: { graph },
              auxiliaryData: { activeNodeIds: [u, edge.to], visitedNodeIds: [...vis], activeEdges: [{ from: u, to: edge.to }], queue: [...q] },
              lines: 7,
              explanation: `Discover ${edge.to} from ${u} → mark visited & enqueue.`,
            });
          }
        }
      }
      return rec.build();
    },
  },

  // 2. Graph DFS
  {
    id: 'graph-dfs',
    category: 'graphs-flow',
    name: 'Depth-First Search (DFS)',
    shortName: 'Graph DFS',
    difficulty: 'Easy',
    visualizer: 'graph',
    patternName: 'Recursive / LIFO Backtracking Traversal',
    tags: ['dfs', 'graph', 'connected-components'],
    complexity: { timeBest: 'O(V + E)', timeAverage: 'O(V + E)', timeWorst: 'O(V + E)', spaceWorst: 'O(V)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Connected components, cycle detection, topological ordering, or path existence.',
      coreIntuition: 'Plunge as deep as possible along each branch before backtracking.',
      keyTrap: 'Track `visited` set for undirected graphs and 3-color states (unvisited/visiting/done) for directed cycles.',
    },
    leetcodeProblems: [
      lc(200, 'Number of Islands', 'Medium', 'number-of-islands', 'DFS Components'),
      lc(133, 'Clone Graph', 'Medium', 'clone-graph', 'DFS + Map'),
    ],
    inputConfig: { kind: 'graph', label: 'Graph Topology', defaultData: DEFAULT_WEIGHTED_GRAPH, allowCustomGraph: true },
    code: makeCodeBundle({
      py: `def dfs(u, adj, vis):
  vis.add(u)
  for v in adj[u]:
    if v not in vis:
      dfs(v, adj, vis)`,
      js: `function dfs(u, adj, vis) {
  vis.add(u);
  for (const v of adj[u]) if (!vis.has(v)) dfs(v, adj, vis);
}`,
      ts: `// Recursively visit unvisited neighbors`,
      java: `// Recursively visit unvisited neighbors`,
      cpp: `// Recursively visit unvisited neighbors`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const adj = buildAdj(graph);
      const start = graph.nodes[0]?.id;
      const rec = new StepRecorder();
      const vis = new Set();
      function dfs(u, depth) {
        vis.add(u);
        rec.setMemoryDepth(depth);
        rec.incOperations();
        rec.record({
          state: { graph },
          auxiliaryData: { activeNodeIds: [u], visitedNodeIds: [...vis], stackDepth: depth },
          lines: 2,
          explanation: `Visit ${u} at recursion depth ${depth}.`,
        });
        for (const edge of adj[u] || []) {
          rec.incComparisons();
          if (!vis.has(edge.to)) {
            rec.record({
              state: { graph },
              auxiliaryData: { activeNodeIds: [u], visitedNodeIds: [...vis], activeEdges: [{ from: u, to: edge.to }] },
              lines: 5,
              explanation: `Recurse ${u} → ${edge.to}.`,
            });
            dfs(edge.to, depth + 1);
          }
        }
      }
      if (start) dfs(start, 1);
      return rec.build();
    },
  },

  // 3. Multi-Source BFS (Rotting Oranges)
  {
    id: 'multi-source-bfs',
    category: 'graphs-flow',
    name: 'Multi-Source BFS (Rotting Oranges)',
    shortName: 'Multi-Source BFS',
    difficulty: 'Medium',
    visualizer: 'grid',
    patternName: 'Simultaneous Wavefront Grid BFS',
    tags: ['bfs', 'multi-source', 'grid', 'leetcode-994'],
    complexity: { timeBest: 'O(R·C)', timeAverage: 'O(R·C)', timeWorst: 'O(R·C)', spaceWorst: 'O(R·C)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Minimum time/distance from ANY of multiple sources simultaneously (Rotting Oranges, 01 Matrix, Walls & Gates).',
      coreIntuition: 'Seed the queue with ALL initial sources at minute 0, then expand level-by-level.',
      keyTrap: 'Check if `fresh > 0` after BFS terminates to return `-1` for unreachable cells.',
    },
    leetcodeProblems: [
      lc(994, 'Rotting Oranges', 'Medium', 'rotting-oranges', 'Multi-Source BFS'),
      lc(542, '01 Matrix', 'Medium', '01-matrix', 'Multi-Source BFS'),
    ],
    inputConfig: {
      kind: 'grid',
      label: 'Orange Grid (2=Rotten, 1=Fresh, 0=Empty)',
      defaultData: {
        grid: [
          [2, 1, 1, 0, 1],
          [1, 1, 0, 1, 1],
          [0, 1, 1, 1, 2],
          [1, 0, 1, 1, 1],
        ],
      },
    },
    code: makeCodeBundle({
      py: `def oranges_rotting(grid):
  q = deque([(r, c) for r in range(R) for c in range(C) if grid[r][c] == 2])
  mins = 0
  while q and fresh > 0:
    for _ in range(len(q)):
      r, c = q.popleft()
      for nr, nc in neighbors(r, c):
        if grid[nr][nc] == 1:
          grid[nr][nc] = 2; fresh -= 1; q.append((nr, nc))
    mins += 1
  return mins if fresh == 0 else -1`,
      js: `// Seed queue with all rotten cells (val===2), expand 4-dir level by level`,
      ts: `// Seed queue with all rotten cells (val===2), expand 4-dir level by level`,
      java: `// Seed queue with all rotten cells (val==2), expand 4-dir level by level`,
      cpp: `// Seed queue with all rotten cells (val==2), expand 4-dir level by level`,
    }),
    generateSteps: (input) => {
      const grid = (input?.grid || [
        [2, 1, 1, 0, 1],
        [1, 1, 0, 1, 1],
        [0, 1, 1, 1, 2],
        [1, 0, 1, 1, 1],
      ]).map((r) => [...r]);
      const R = grid.length;
      const C = grid[0].length;
      const rec = new StepRecorder();
      const q = [];
      let fresh = 0;
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          if (grid[r][c] === 2) q.push([r, c]);
          if (grid[r][c] === 1) fresh++;
        }
      }
      rec.record({
        state: { grid: grid.map((r) => [...r]) },
        auxiliaryData: { mode: 'oranges', activeCells: [...q], minute: 0, fresh },
        lines: 2,
        explanation: `Minute 0: seeded ${q.length} rotten sources; ${fresh} fresh oranges remaining.`,
      });
      let mins = 0;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      while (q.length > 0 && fresh > 0) {
        const sz = q.length;
        const newlyRotten = [];
        for (let k = 0; k < sz; k++) {
          const [r, c] = q.shift();
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === 1) {
              grid[nr][nc] = 2;
              fresh--;
              q.push([nr, nc]);
              newlyRotten.push([nr, nc]);
              rec.incSwaps();
            }
          }
        }
        mins++;
        rec.record({
          state: { grid: grid.map((r) => [...r]) },
          auxiliaryData: { mode: 'oranges', activeCells: newlyRotten, minute: mins, fresh },
          lines: 9,
          explanation: `Minute ${mins}: ${newlyRotten.length} orange(s) rotted; ${fresh} fresh left.`,
        });
      }
      return rec.build();
    },
  },

  // 4. Dijkstra's Shortest Path (with Live Priority Queue Table)
  {
    id: 'dijkstra',
    category: 'graphs-flow',
    name: "Dijkstra's Shortest Path (PQ)",
    shortName: "Dijkstra's PQ",
    difficulty: 'Medium',
    visualizer: 'graph',
    patternName: 'Greedy Min-Heap Relaxation',
    tags: ['dijkstra', 'shortest-path', 'priority-queue', 'leetcode-743'],
    complexity: { timeBest: 'O(E log V)', timeAverage: 'O(E log V)', timeWorst: 'O(E log V)', spaceWorst: 'O(V + E)', curveBest: 'nlogn', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Single-source shortest path with NON-NEGATIVE edge weights.',
      coreIntuition: 'Pop the unsettled node with minimum tentative distance from a Min-Heap and relax outgoing edges.',
      keyTrap: 'Skip stale PQ entries (`if d > dist[u]: continue`), and NEVER use Dijkstra if negative weights exist!',
    },
    leetcodeProblems: [
      lc(743, 'Network Delay Time', 'Medium', 'network-delay-time', 'Dijkstra'),
      lc(1631, 'Path With Minimum Effort', 'Medium', 'path-with-minimum-effort', 'Dijkstra Grid'),
    ],
    inputConfig: { kind: 'graph', label: 'Weighted Graph', defaultData: DEFAULT_WEIGHTED_GRAPH, allowCustomGraph: true },
    code: makeCodeBundle({
      py: `def dijkstra(adj, src):
  dist = {u: inf for u in adj}; dist[src] = 0
  pq = [(0, src)]
  while pq:
    d, u = heappop(pq)
    if d > dist[u]: continue
    for v, w in adj[u]:
      if d + w < dist[v]:
        dist[v] = d + w
        heappush(pq, (dist[v], v))`,
      js: `// Min-heap PQ of (dist, node); pop min, skip stale, relax neighbors`,
      ts: `// Min-heap PQ of (dist, node); pop min, skip stale, relax neighbors`,
      java: `// PriorityQueue<int[]> of {dist, node}; skip if d > dist[u]`,
      cpp: `// priority_queue<pair<int,int>, vector<...>, greater<>>`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const adj = buildAdj(graph);
      const start = graph.nodes[0]?.id;
      const rec = new StepRecorder();
      if (!start) return rec.build();
      const dist = {};
      graph.nodes.forEach((n) => {
        dist[n.id] = n.id === start ? 0 : Infinity;
      });
      const settled = new Set();
      let pq = [{ node: start, dist: 0 }];

      while (pq.length > 0) {
        pq.sort((a, b) => a.dist - b.dist);
        const { node: u, dist: d } = pq.shift();
        if (d > dist[u]) continue;
        settled.add(u);
        rec.setMemoryDepth(pq.length + 1);
        rec.record({
          state: { graph },
          auxiliaryData: { activeNodeIds: [u], visitedNodeIds: [...settled], distances: { ...dist }, pq: [...pq] },
          lines: 5,
          explanation: `Pop (${u}, d=${d}) from PQ — shortest path to ${u} finalized!`,
        });

        for (const edge of adj[u] || []) {
          rec.incComparisons();
          const nd = d + edge.weight;
          if (nd < dist[edge.to]) {
            dist[edge.to] = nd;
            pq.push({ node: edge.to, dist: nd });
            pq.sort((a, b) => a.dist - b.dist);
            rec.incSwaps();
            rec.record({
              state: { graph },
              auxiliaryData: {
                activeNodeIds: [u, edge.to],
                visitedNodeIds: [...settled],
                activeEdges: [{ from: u, to: edge.to }],
                distances: { ...dist },
                pq: [...pq],
              },
              lines: 9,
              explanation: `Relax ${u}→${edge.to} (w=${edge.weight}): dist[${edge.to}] updated to ${nd}.`,
            });
          }
        }
      }
      return rec.build();
    },
  },

  // 5. Bellman-Ford (Negative Cycle Detection)
  {
    id: 'bellman-ford',
    category: 'graphs-flow',
    name: 'Bellman-Ford (Negative Weights)',
    shortName: 'Bellman-Ford',
    difficulty: 'Medium',
    visualizer: 'graph',
    patternName: 'V-1 Edge Relaxations + Cycle Check',
    tags: ['bellman-ford', 'negative-weights', 'leetcode-787'],
    complexity: { timeBest: 'O(V·E)', timeAverage: 'O(V·E)', timeWorst: 'O(V·E)', spaceWorst: 'O(V)', curveBest: 'n2', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Graphs with negative edge weights, negative cycle detection, or at-most-K-stops shortest path.',
      coreIntuition: 'Relax ALL edges V - 1 times. If any edge can still relax on pass V, a negative weight cycle exists.',
      keyTrap: 'For Cheapest Flights Within K Stops, clone the `dist` array each pass so paths don’t exceed k+1 edges in one iteration.',
    },
    leetcodeProblems: [
      lc(787, 'Cheapest Flights Within K Stops', 'Medium', 'cheapest-flights-within-k-stops', 'Bellman-Ford K Passes'),
    ],
    inputConfig: { kind: 'graph', label: 'Weighted Graph', defaultData: DEFAULT_WEIGHTED_GRAPH, allowCustomGraph: true },
    code: makeCodeBundle({
      py: `def bellman_ford(V, edges, src):
  dist = [inf] * V; dist[src] = 0
  for _ in range(V - 1):
    for u, v, w in edges:
      if dist[u] + w < dist[v]: dist[v] = dist[u] + w
  for u, v, w in edges:
    if dist[u] + w < dist[v]: return "Negative Cycle"`,
      js: `// Relax all edges V - 1 times; V-th relaxation detects negative cycles`,
      ts: `// Relax all edges V - 1 times; V-th relaxation detects negative cycles`,
      java: `// Relax all edges V - 1 times; V-th relaxation detects negative cycles`,
      cpp: `// Relax all edges V - 1 times; V-th relaxation detects negative cycles`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const start = graph.nodes[0]?.id;
      const rec = new StepRecorder();
      if (!start) return rec.build();
      const dist = {};
      graph.nodes.forEach((n) => {
        dist[n.id] = n.id === start ? 0 : Infinity;
      });
      const edges = graph.directed
        ? graph.edges
        : graph.edges.flatMap((e) => [e, { from: e.to, to: e.from, weight: e.weight }]);

      for (let pass = 1; pass < graph.nodes.length; pass++) {
        let changed = false;
        for (const e of edges) {
          const w = e.weight ?? 1;
          rec.incComparisons();
          if (dist[e.from] !== Infinity && dist[e.from] + w < dist[e.to]) {
            dist[e.to] = dist[e.from] + w;
            changed = true;
            rec.incSwaps();
            rec.record({
              state: { graph },
              auxiliaryData: { activeNodeIds: [e.from, e.to], activeEdges: [e], distances: { ...dist }, pass },
              lines: 5,
              explanation: `Pass ${pass}: relax ${e.from}→${e.to} (w=${w}) → dist[${e.to}]=${dist[e.to]}.`,
            });
          }
        }
        if (!changed) break;
      }
      const negCycle = edges.some((e) => dist[e.from] !== Infinity && dist[e.from] + (e.weight ?? 1) < dist[e.to]);
      rec.record({
        state: { graph },
        auxiliaryData: { distances: { ...dist }, negativeCycleDetected: negCycle },
        lines: 7,
        explanation: negCycle ? 'Pass V detected a Negative Weight Cycle!' : 'No negative cycle detected. Distances converged.',
      });
      return rec.build();
    },
  },

  // 6. Floyd-Warshall (2D Distance Matrix)
  {
    id: 'floyd-warshall',
    category: 'graphs-flow',
    name: 'Floyd-Warshall (All-Pairs)',
    shortName: 'Floyd-Warshall',
    difficulty: 'Medium',
    visualizer: 'graph',
    patternName: '3-Nested-Loop DP Over Intermediate Node k',
    tags: ['floyd-warshall', 'all-pairs', 'dp', 'matrix'],
    complexity: { timeBest: 'O(V³)', timeAverage: 'O(V³)', timeWorst: 'O(V³)', spaceWorst: 'O(V²)', curveBest: 'n2', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'All-pairs shortest paths on small dense graphs (V <= 400) or transitive closure.',
      coreIntuition: '`dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])` trying every vertex k as an intermediate bridge.',
      keyTrap: 'The intermediate node loop `for k` MUST be the OUTERMOST loop!',
    },
    leetcodeProblems: [
      lc(1334, 'Find the City With the Smallest Number of Neighbors', 'Medium', 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', 'Floyd-Warshall'),
    ],
    inputConfig: {
      kind: 'graph',
      label: '4-Node Directed Graph',
      defaultData: {
        directed: true,
        weighted: true,
        nodes: [
          { id: 'A', x: 110, y: 70 },
          { id: 'B', x: 350, y: 70 },
          { id: 'C', x: 110, y: 230 },
          { id: 'D', x: 350, y: 230 },
        ],
        edges: [
          { from: 'A', to: 'B', weight: 3, directed: true },
          { from: 'A', to: 'C', weight: 8, directed: true },
          { from: 'B', to: 'D', weight: 1, directed: true },
          { from: 'C', to: 'B', weight: 4, directed: true },
          { from: 'D', to: 'A', weight: 2, directed: true },
        ],
      },
    },
    code: makeCodeBundle({
      py: `for k in range(V):
  for i in range(V):
    for j in range(V):
      dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`,
      js: `// Outer loop k, inner loops i, j: dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j])`,
      ts: `// Outer loop k, inner loops i, j: dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j])`,
      java: `// Outer loop k, inner loops i, j: dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j])`,
      cpp: `// Outer loop k, inner loops i, j: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const n = graph.nodes.length;
      const ids = graph.nodes.map((x) => x.id);
      const dist = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
      graph.edges.forEach((e) => {
        const u = ids.indexOf(e.from);
        const v = ids.indexOf(e.to);
        if (u >= 0 && v >= 0) {
          dist[u][v] = Math.min(dist[u][v], e.weight ?? 1);
          if (!graph.directed && !e.directed) dist[v][u] = Math.min(dist[v][u], e.weight ?? 1);
        }
      });
      const rec = new StepRecorder();
      rec.setMemoryDepth(n * n);
      rec.record({ state: { graph }, auxiliaryData: { matrix: dist.map((r) => [...r]), k: '-' }, lines: 1, explanation: 'Initialized V×V distance matrix.' });
      for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            rec.incComparisons();
            if (dist[i][k] + dist[k][j] < dist[i][j]) {
              dist[i][j] = dist[i][k] + dist[k][j];
              rec.incSwaps();
              rec.record({
                state: { graph },
                auxiliaryData: { activeNodeIds: [ids[k]], matrix: dist.map((r) => [...r]), k: ids[k], i, j },
                lines: 4,
                explanation: `Via k=${ids[k]}: dist[${ids[i]}][${ids[j]}] improved to ${dist[i][j]}.`,
              });
            }
          }
        }
      }
      return rec.build();
    },
  },

  // 7. A* Search (Grid + Heuristic f = g + h)
  {
    id: 'a-star',
    category: 'graphs-flow',
    name: 'A* Heuristic Pathfinding',
    shortName: 'A* Search',
    difficulty: 'Hard',
    visualizer: 'grid',
    patternName: 'Informed Best-First f(n) = g(n) + h(n)',
    tags: ['a-star', 'heuristic', 'grid', 'pathfinding'],
    complexity: { timeBest: 'O(E)', timeAverage: 'O(E log V)', timeWorst: 'O(b^d)', spaceWorst: 'O(V)', curveBest: 'n', curveAverage: 'nlogn', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Grid/map shortest path to a known target where Manhattan/Euclidean heuristic guides search.',
      coreIntuition: 'Prioritize nodes by `f = g + h` (actual cost so far + admissible Manhattan estimate to target).',
      keyTrap: 'Heuristic `h(n)` must NEVER overestimate true remaining cost (admissibility) or optimality breaks.',
    },
    leetcodeProblems: [
      lc(1091, 'Shortest Path in Binary Matrix', 'Medium', 'shortest-path-in-binary-matrix', 'A* / BFS'),
      lc(773, 'Sliding Puzzle', 'Hard', 'sliding-puzzle', 'Heuristic Search'),
    ],
    inputConfig: {
      kind: 'grid',
      label: 'Pathfinding Maze',
      defaultData: {
        start: [0, 0],
        end: [4, 5],
        grid: [
          [0, 0, 0, 1, 0, 0],
          [0, 1, 0, 1, 0, 0],
          [0, 1, 0, 0, 0, 1],
          [0, 0, 0, 1, 0, 0],
          [1, 1, 0, 0, 0, 0],
        ],
      },
    },
    code: makeCodeBundle({
      py: `def a_star(grid, start, goal):
  pq = [(h(start), 0, start)]
  while pq:
    f, g, u = heappop(pq)
    if u == goal: return reconstruct(u)
    for v in neighbors(u):
      ng = g + 1
      if ng < best_g[v]: heappush(pq, (ng + h(v), ng, v))`,
      js: `// Priority queue ordered by f(n) = g(n) + manhattan(n, goal)`,
      ts: `// Priority queue ordered by f(n) = g(n) + manhattan(n, goal)`,
      java: `// PriorityQueue ordered by f(n) = g(n) + manhattan(n, goal)`,
      cpp: `// priority_queue ordered by f(n) = g(n) + manhattan(n, goal)`,
    }),
    generateSteps: (input) => {
      const grid = (input?.grid || [[0,0,0,1,0,0],[0,1,0,1,0,0],[0,1,0,0,0,1],[0,0,0,1,0,0],[1,1,0,0,0,0]]).map((r) => [...r]);
      const start = input?.start || [0, 0];
      const end = input?.end || [grid.length - 1, grid[0].length - 1];
      const R = grid.length;
      const C = grid[0].length;
      const h = (r, c) => Math.abs(r - end[0]) + Math.abs(c - end[1]);
      const rec = new StepRecorder();
      const gScore = { [`${start[0]},${start[1]}`]: 0 };
      const parent = {};
      const cellCosts = { [`${start[0]},${start[1]}`]: h(start[0], start[1]) };
      const open = [{ r: start[0], c: start[1], g: 0, f: h(start[0], start[1]) }];
      const closed = new Set();

      while (open.length > 0) {
        open.sort((a, b) => a.f - b.f);
        const cur = open.shift();
        const key = `${cur.r},${cur.c}`;
        if (closed.has(key)) continue;
        closed.add(key);
        rec.incOperations();
        if (cur.r === end[0] && cur.c === end[1]) {
          const pathCells = [];
          let trace = key;
          while (trace) {
            const [pr, pc] = trace.split(',').map(Number);
            pathCells.push([pr, pc]);
            trace = parent[trace];
          }
          rec.record({
            state: { grid, start, end },
            auxiliaryData: { visitedCells: [...closed].map((k) => k.split(',').map(Number)), pathCells, cellCosts },
            lines: 5,
            explanation: `Target reached! A* shortest path length = ${cur.g}.`,
          });
          return rec.build();
        }
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = cur.r + dr;
          const nc = cur.c + dc;
          if (nr < 0 || nr >= R || nc < 0 || nc >= C || grid[nr][nc] === 1) continue;
          const nKey = `${nr},${nc}`;
          const ng = cur.g + 1;
          if (ng < (gScore[nKey] ?? Infinity)) {
            gScore[nKey] = ng;
            parent[nKey] = key;
            const nf = ng + h(nr, nc);
            cellCosts[nKey] = nf;
            open.push({ r: nr, c: nc, g: ng, f: nf });
          }
        }
        rec.record({
          state: { grid, start, end },
          auxiliaryData: { activeCells: [[cur.r, cur.c]], visitedCells: [...closed].map((k) => k.split(',').map(Number)), cellCosts },
          lines: 8,
          explanation: `Expand (${cur.r},${cur.c}) with g=${cur.g}, h=${cur.f - cur.g}, f=${cur.f}.`,
        });
      }
      return rec.build();
    },
  },

  // 8. Kruskal's MST
  {
    id: 'kruskal-mst',
    category: 'graphs-flow',
    name: "Kruskal's MST (+ DSU)",
    shortName: "Kruskal's MST",
    difficulty: 'Medium',
    visualizer: 'graph',
    patternName: 'Sort Edges + Union-Find Cycle Check',
    tags: ['mst', 'kruskal', 'union-find', 'greedy', 'leetcode-1584'],
    complexity: { timeBest: 'O(E log E)', timeAverage: 'O(E log E)', timeWorst: 'O(E log E)', spaceWorst: 'O(V)', curveBest: 'nlogn', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Minimum cost to connect all points/cities in sparse graphs.',
      coreIntuition: 'Sort edges ascending by weight; greedily add each edge if its endpoints are in different DSU components.',
      keyTrap: 'Stop early once `mstEdges.length == V - 1`!',
    },
    leetcodeProblems: [
      lc(1584, 'Min Cost to Connect All Points', 'Medium', 'min-cost-to-connect-all-points', 'MST'),
      lc(1135, 'Connecting Cities With Minimum Cost', 'Medium', 'connecting-cities-with-minimum-cost', "Kruskal's"),
    ],
    inputConfig: { kind: 'graph', label: 'Weighted Graph', defaultData: DEFAULT_WEIGHTED_GRAPH, allowCustomGraph: true },
    code: makeCodeBundle({
      py: `def kruskal(V, edges):
  edges.sort(key=lambda e: e[2]); mst = []
  for u, v, w in edges:
    if union(u, v): mst.append((u, v, w))
  return mst`,
      js: `// Sort edges by weight; union(u, v) returns true if cycle-free`,
      ts: `// Sort edges by weight; union(u, v) returns true if cycle-free`,
      java: `// Sort edges by weight; union(u, v) returns true if cycle-free`,
      cpp: `// Sort edges by weight; union(u, v) returns true if cycle-free`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const rec = new StepRecorder();
      const parent = {};
      graph.nodes.forEach((n) => {
        parent[n.id] = n.id;
      });
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      const sorted = [...graph.edges].sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));
      const mstEdges = [];
      let totalWeight = 0;

      for (const e of sorted) {
        const ru = find(e.from);
        const rv = find(e.to);
        rec.incComparisons();
        if (ru !== rv) {
          parent[rv] = ru;
          mstEdges.push(e);
          totalWeight += e.weight ?? 1;
          rec.incSwaps();
          rec.record({
            state: { graph },
            auxiliaryData: { activeEdges: [e], mstEdges: [...mstEdges], totalWeight },
            lines: 4,
            explanation: `Accept edge ${e.from}–${e.to} (w=${e.weight ?? 1}). MST weight = ${totalWeight}.`,
          });
        } else {
          rec.record({
            state: { graph },
            auxiliaryData: { activeEdges: [e], mstEdges: [...mstEdges], totalWeight },
            lines: 3,
            explanation: `Skip edge ${e.from}–${e.to} (w=${e.weight ?? 1}) — would form a cycle.`,
          });
        }
      }
      return rec.build();
    },
  },

  // 9. Prim's MST
  {
    id: 'prim-mst',
    category: 'graphs-flow',
    name: "Prim's Minimum Spanning Tree",
    shortName: "Prim's MST",
    difficulty: 'Medium',
    visualizer: 'graph',
    patternName: 'Greedy Frontier Cut Min-Heap',
    tags: ['mst', 'prim', 'priority-queue', 'greedy'],
    complexity: { timeBest: 'O(E log V)', timeAverage: 'O(E log V)', timeWorst: 'O(E log V)', spaceWorst: 'O(V + E)', curveBest: 'nlogn', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Minimum Spanning Tree on dense graphs or growing from a single root vertex.',
      coreIntuition: 'Start at any node; repeatedly pick the minimum-weight edge crossing the cut from visited to unvisited.',
      keyTrap: 'Check `if visited.has(v): continue` when popping from PQ.',
    },
    leetcodeProblems: [lc(1584, 'Min Cost to Connect All Points', 'Medium', 'min-cost-to-connect-all-points', "Prim's MST")],
    inputConfig: { kind: 'graph', label: 'Weighted Graph', defaultData: DEFAULT_WEIGHTED_GRAPH, allowCustomGraph: true },
    code: makeCodeBundle({
      py: `def prim(adj, start):
  vis = {start}; pq = [(w, start, v) for v, w in adj[start]]; heapify(pq)
  while pq:
    w, u, v = heappop(pq)
    if v in vis: continue
    vis.add(v); mst.append((u, v, w))
    for nxt, nw in adj[v]:
      if nxt not in vis: heappush(pq, (nw, v, nxt))`,
      js: `// Start from node 0; grow MST by picking min-weight frontier edge in PQ`,
      ts: `// Start from node 0; grow MST by picking min-weight frontier edge in PQ`,
      java: `// Start from node 0; grow MST by picking min-weight frontier edge in PQ`,
      cpp: `// Start from node 0; grow MST by picking min-weight frontier edge in PQ`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const adj = buildAdj(graph);
      const start = graph.nodes[0]?.id;
      const rec = new StepRecorder();
      if (!start) return rec.build();
      const vis = new Set([start]);
      const mstEdges = [];
      let totalWeight = 0;
      const pq = (adj[start] || []).map((n) => ({ from: start, to: n.to, weight: n.weight }));
      while (pq.length > 0 && vis.size < graph.nodes.length) {
        pq.sort((a, b) => a.weight - b.weight);
        const edge = pq.shift();
        rec.incComparisons();
        if (vis.has(edge.to)) continue;
        vis.add(edge.to);
        mstEdges.push(edge);
        totalWeight += edge.weight;
        rec.incSwaps();
        for (const nxt of adj[edge.to] || []) {
          if (!vis.has(nxt.to)) pq.push({ from: edge.to, to: nxt.to, weight: nxt.weight });
        }
        rec.record({
          state: { graph },
          auxiliaryData: { activeNodeIds: [edge.to], visitedNodeIds: [...vis], mstEdges: [...mstEdges], totalWeight },
          lines: 6,
          explanation: `Grow Prim's MST via ${edge.from}–${edge.to} (w=${edge.weight}). Total=${totalWeight}.`,
        });
      }
      return rec.build();
    },
  },

  // 10. Union-Find / DSU (Path Compression + Union by Rank)
  {
    id: 'union-find',
    category: 'graphs-flow',
    name: 'Union-Find / DSU (Path Compression)',
    shortName: 'Union-Find DSU',
    difficulty: 'Medium',
    visualizer: 'graph',
    patternName: 'Disjoint Set Forest α(n) ≈ O(1)',
    tags: ['dsu', 'union-find', 'path-compression', 'leetcode-684'],
    complexity: { timeBest: 'O(α(n))', timeAverage: 'O(α(n))', timeWorst: 'O(α(n))', spaceWorst: 'O(n)', curveBest: '1', curveAverage: '1', curveWorst: '1' },
    patternTell: {
      whenToUse: 'Dynamic connectivity queries, cycle detection in undirected graphs, Kruskal’s MST, Accounts Merge.',
      coreIntuition: '`find(x)` flattens parent pointers via path compression; `union(x,y)` attaches shorter tree under taller tree via rank.',
      keyTrap: 'Always compare roots `find(u) !== find(v)` rather than `parent[u] !== parent[v]`.',
    },
    leetcodeProblems: [
      lc(684, 'Redundant Connection', 'Medium', 'redundant-connection', 'DSU Cycle'),
      lc(721, 'Accounts Merge', 'Medium', 'accounts-merge', 'Union-Find'),
    ],
    inputConfig: { kind: 'graph', label: 'Edges to Union', defaultData: DEFAULT_WEIGHTED_GRAPH },
    code: makeCodeBundle({
      py: `def find(x):
  if parent[x] != x: parent[x] = find(parent[x])
  return parent[x]
def union(x, y):
  rx, ry = find(x), find(y)
  if rx == ry: return False
  if rank[rx] < rank[ry]: rx, ry = ry, rx
  parent[ry] = rx
  if rank[rx] == rank[ry]: rank[rx] += 1`,
      js: `// Path compression in find(), union by rank in union()`,
      ts: `// Path compression in find(), union by rank in union()`,
      java: `// Path compression in find(), union by rank in union()`,
      cpp: `// Path compression in find(), union by rank in union()`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_WEIGHTED_GRAPH;
      const parent = {};
      const rank = {};
      graph.nodes.forEach((n) => {
        parent[n.id] = n.id;
        rank[n.id] = 0;
      });
      const rec = new StepRecorder();
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      const mergedEdges = [];
      for (const e of graph.edges) {
        let rx = find(e.from);
        let ry = find(e.to);
        rec.incComparisons();
        if (rx === ry) {
          rec.record({
            state: { graph },
            auxiliaryData: { activeEdges: [e], mstEdges: [...mergedEdges], parent: { ...parent }, rank: { ...rank } },
            lines: 6,
            explanation: `union(${e.from}, ${e.to}): same root '${rx}' → Cycle detected!`,
          });
        } else {
          if (rank[rx] < rank[ry]) [rx, ry] = [ry, rx];
          parent[ry] = rx;
          if (rank[rx] === rank[ry]) rank[rx]++;
          mergedEdges.push(e);
          rec.incSwaps();
          rec.record({
            state: { graph },
            auxiliaryData: { activeEdges: [e], mstEdges: [...mergedEdges], parent: { ...parent }, rank: { ...rank } },
            lines: 8,
            explanation: `union(${e.from}, ${e.to}): attached root '${ry}' under '${rx}' (rank=${rank[rx]}).`,
          });
        }
      }
      return rec.build();
    },
  },

  // 11. Topological Sort (Kahn's Algorithm)
  {
    id: 'topological-sort',
    category: 'graphs-flow',
    name: "Topological Sort (Kahn's BFS)",
    shortName: "Topo Sort (Kahn's)",
    difficulty: 'Medium',
    visualizer: 'graph',
    patternName: 'In-Degree Zero Queue Peeling',
    tags: ['topological-sort', 'kahns', 'dag', 'leetcode-207'],
    complexity: { timeBest: 'O(V + E)', timeAverage: 'O(V + E)', timeWorst: 'O(V + E)', spaceWorst: 'O(V + E)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Course prerequisites, build order, dependency resolution, or cycle detection in directed graphs.',
      coreIntuition: 'Enqueue all nodes with indegree == 0; pop each, emit to order, and decrement neighbors’ indegrees.',
      keyTrap: 'If output length < V, the directed graph contains a cycle (no valid topological order).',
    },
    leetcodeProblems: [
      lc(207, 'Course Schedule', 'Medium', 'course-schedule', "Kahn's Topo Sort"),
      lc(210, 'Course Schedule II', 'Medium', 'course-schedule-ii', 'Topological Order'),
    ],
    inputConfig: { kind: 'graph', label: 'Directed Acyclic Graph', defaultData: DEFAULT_DAG, allowCustomGraph: true },
    code: makeCodeBundle({
      py: `def topo_sort(V, edges):
  indeg = [0] * V
  for u, v in edges: indeg[v] += 1
  q = deque([i for i in range(V) if indeg[i] == 0])
  order = []
  while q:
    u = q.popleft(); order.append(u)
    for v in adj[u]:
      indeg[v] -= 1
      if indeg[v] == 0: q.append(v)`,
      js: `// Seed queue with indegree === 0 nodes; peel and decrement neighbors' indegree`,
      ts: `// Seed queue with indegree === 0 nodes; peel and decrement neighbors' indegree`,
      java: `// Seed queue with indegree == 0 nodes; peel and decrement neighbors' indegree`,
      cpp: `// Seed queue with indegree == 0 nodes; peel and decrement neighbors' indegree`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? { ...input, directed: true } : DEFAULT_DAG;
      const indeg = {};
      const adj = {};
      graph.nodes.forEach((n) => {
        indeg[n.id] = 0;
        adj[n.id] = [];
      });
      graph.edges.forEach((e) => {
        adj[e.from]?.push(e.to);
        indeg[e.to] = (indeg[e.to] || 0) + 1;
      });
      const rec = new StepRecorder();
      const q = graph.nodes.map((n) => n.id).filter((id) => indeg[id] === 0);
      const order = [];
      while (q.length > 0) {
        const u = q.shift();
        order.push(u);
        rec.incOperations();
        for (const v of adj[u] || []) {
          indeg[v]--;
          if (indeg[v] === 0) q.push(v);
        }
        rec.record({
          state: { graph },
          auxiliaryData: { activeNodeIds: [u], visitedNodeIds: [...order], indegree: { ...indeg }, topoOrder: [...order] },
          lines: 7,
          explanation: `Peel node ${u} (indegree=0). Topo order = [${order.join(' → ')}].`,
        });
      }
      return rec.build();
    },
  },

  // 12. Tarjan's SCC & Bridges
  {
    id: 'tarjan-scc',
    category: 'graphs-flow',
    name: "Tarjan's SCC / Critical Bridges",
    shortName: "Tarjan's SCC",
    difficulty: 'Hard',
    visualizer: 'graph',
    patternName: 'DFS Discovery Time & Low-Link Values',
    tags: ['tarjan', 'scc', 'bridges', 'leetcode-1192'],
    complexity: { timeBest: 'O(V + E)', timeAverage: 'O(V + E)', timeWorst: 'O(V + E)', spaceWorst: 'O(V)', curveBest: 'n', curveAverage: 'n', curveWorst: 'n' },
    patternTell: {
      whenToUse: 'Find Strongly Connected Components (directed) or Critical Bridges / Articulation Points (undirected).',
      coreIntuition: 'Track `disc[u]` and `low[u]` (earliest reachable ancestor). In SCC, `low[u] == disc[u]` pops a complete SCC from the stack.',
      keyTrap: 'On back-edge to a node already on stack, update `low[u] = min(low[u], disc[v])` (not `low[v]`).',
    },
    leetcodeProblems: [
      lc(1192, 'Critical Connections in a Network', 'Hard', 'critical-connections-in-a-network', "Tarjan's Bridges"),
    ],
    inputConfig: {
      kind: 'graph',
      label: 'Directed Graph for SCC',
      defaultData: {
        directed: true,
        nodes: [
          { id: '0', x: 90, y: 90 },
          { id: '1', x: 200, y: 90 },
          { id: '2', x: 145, y: 210 },
          { id: '3', x: 310, y: 90 },
          { id: '4', x: 400, y: 210 },
        ],
        edges: [
          { from: '0', to: '1', directed: true },
          { from: '1', to: '2', directed: true },
          { from: '2', to: '0', directed: true },
          { from: '1', to: '3', directed: true },
          { from: '3', to: '4', directed: true },
          { from: '4', to: '3', directed: true },
        ],
      },
    },
    code: makeCodeBundle({
      py: `def dfs(u):
  disc[u] = low[u] = timer; timer += 1
  st.append(u); on_st[u] = True
  for v in adj[u]:
    if disc[v] == -1: dfs(v); low[u] = min(low[u], low[v])
    elif on_st[v]: low[u] = min(low[u], disc[v])
  if low[u] == disc[u]: pop_scc(u)`,
      js: `// Track disc[u] & low[u]; when low[u] === disc[u], pop stack until u to form an SCC`,
      ts: `// Track disc[u] & low[u]; when low[u] === disc[u], pop stack until u to form an SCC`,
      java: `// Track disc[u] & low[u]; when low[u] == disc[u], pop stack until u to form an SCC`,
      cpp: `// Track disc[u] & low[u]; when low[u] == disc[u], pop stack until u to form an SCC`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : DEFAULT_DAG;
      const adj = buildAdj({ ...graph, directed: true });
      const rec = new StepRecorder();
      const disc = {};
      const low = {};
      const onStack = {};
      const st = [];
      const sccColors = {};
      const palette = ['#52525b', '#3f3f46', '#71717a', '#27272a', '#18181b'];
      let timer = 0;
      let sccCount = 0;

      function dfs(u) {
        disc[u] = low[u] = timer++;
        st.push(u);
        onStack[u] = true;
        rec.incOperations();
        rec.record({
          state: { graph },
          auxiliaryData: { activeNodeIds: [u], disc: { ...disc }, low: { ...low }, sccColors: { ...sccColors } },
          lines: 3,
          explanation: `Visit ${u}: disc=${disc[u]}, low=${low[u]}.`,
        });
        for (const e of adj[u] || []) {
          const v = e.to;
          if (disc[v] === undefined) {
            dfs(v);
            low[u] = Math.min(low[u], low[v]);
          } else if (onStack[v]) {
            low[u] = Math.min(low[u], disc[v]);
          }
        }
        if (low[u] === disc[u]) {
          const col = palette[sccCount % palette.length];
          const comp = [];
          while (st.length) {
            const w = st.pop();
            onStack[w] = false;
            sccColors[w] = col;
            comp.push(w);
            if (w === u) break;
          }
          sccCount++;
          rec.record({
            state: { graph },
            auxiliaryData: { activeNodeIds: comp, sccColors: { ...sccColors }, lastSCC: comp },
            lines: 7,
            explanation: `SCC #${sccCount} rooted at ${u} (low==disc=${disc[u]}): {${comp.join(', ')}}.`,
          });
        }
      }
      graph.nodes.forEach((n) => {
        if (disc[n.id] === undefined) dfs(n.id);
      });
      return rec.build();
    },
  },

  // 13. Edmonds-Karp Max Flow
  {
    id: 'edmonds-karp',
    category: 'graphs-flow',
    name: 'Edmonds-Karp Max Flow',
    shortName: 'Max Flow (EK)',
    difficulty: 'Hard',
    visualizer: 'graph',
    patternName: 'Ford-Fulkerson with Shortest Augmenting Path BFS',
    tags: ['max-flow', 'edmonds-karp', 'network-flow', 'residual-graph'],
    complexity: { timeBest: 'O(V·E²)', timeAverage: 'O(V·E²)', timeWorst: 'O(V·E²)', spaceWorst: 'O(V + E)', curveBest: 'n2', curveAverage: 'n2', curveWorst: 'n2' },
    patternTell: {
      whenToUse: 'Maximum s-t flow, bipartite matching, or min-cut network capacity problems.',
      coreIntuition: 'Repeatedly run BFS on residual capacities to find shortest augmenting s→t path, push bottleneck flow, and update reverse edges.',
      keyTrap: 'Must add reverse residual edges `cap[v][u] += bottleneck` so earlier greedy choices can be undone!',
    },
    leetcodeProblems: [
      lc(1947, 'Maximum Compatibility Score Sum', 'Medium', 'maximum-compatibility-score-sum', 'Matching'),
    ],
    inputConfig: {
      kind: 'graph',
      label: 'Flow Network (S → T)',
      defaultData: {
        directed: true,
        nodes: [
          { id: 'S', x: 65, y: 150 },
          { id: 'A', x: 195, y: 70 },
          { id: 'B', x: 195, y: 230 },
          { id: 'C', x: 330, y: 70 },
          { id: 'D', x: 330, y: 230 },
          { id: 'T', x: 430, y: 150 },
        ],
        edges: [
          { from: 'S', to: 'A', capacity: 10, directed: true },
          { from: 'S', to: 'B', capacity: 8, directed: true },
          { from: 'A', to: 'B', capacity: 2, directed: true },
          { from: 'A', to: 'C', capacity: 8, directed: true },
          { from: 'B', to: 'D', capacity: 9, directed: true },
          { from: 'C', to: 'T', capacity: 7, directed: true },
          { from: 'D', to: 'C', capacity: 3, directed: true },
          { from: 'D', to: 'T', capacity: 10, directed: true },
        ],
      },
    },
    code: makeCodeBundle({
      py: `def edmonds_karp(cap, s, t):
  max_flow = 0
  while path := bfs_residual(cap, s, t):
    bottle = min(cap[u][v] for u, v in path)
    for u, v in path:
      cap[u][v] -= bottle; cap[v][u] += bottle
    max_flow += bottle
  return max_flow`,
      js: `// BFS residual graph for shortest augmenting s->t path; push bottleneck flow & add reverse capacity`,
      ts: `// BFS residual graph for shortest augmenting s->t path; push bottleneck flow & add reverse capacity`,
      java: `// BFS residual graph for shortest augmenting s->t path; push bottleneck flow & add reverse capacity`,
      cpp: `// BFS residual graph for shortest augmenting s->t path; push bottleneck flow & add reverse capacity`,
    }),
    generateSteps: (input) => {
      const graph = input?.nodes ? input : graphsFlowAlgorithms[12].inputConfig.defaultData;
      const cap = {};
      const flow = {};
      graph.nodes.forEach((u) => {
        cap[u.id] = {};
        graph.nodes.forEach((v) => {
          cap[u.id][v.id] = 0;
        });
      });
      graph.edges.forEach((e) => {
        cap[e.from][e.to] = e.capacity ?? e.weight ?? 1;
        flow[`${e.from}->${e.to}`] = 0;
      });
      const s = graph.nodes[0]?.id;
      const t = graph.nodes[graph.nodes.length - 1]?.id;
      const rec = new StepRecorder();
      let maxFlow = 0;

      while (true) {
        const parent = { [s]: null };
        const q = [s];
        while (q.length && parent[t] === undefined) {
          const u = q.shift();
          for (const v of graph.nodes.map((x) => x.id)) {
            if (parent[v] === undefined && cap[u][v] > 0) {
              parent[v] = u;
              q.push(v);
            }
          }
        }
        if (parent[t] === undefined) break;
        let bottle = Infinity;
        const pathEdges = [];
        for (let v = t; v !== s; v = parent[v]) {
          const u = parent[v];
          bottle = Math.min(bottle, cap[u][v]);
          pathEdges.unshift({ from: u, to: v });
        }
        for (const e of pathEdges) {
          cap[e.from][e.to] -= bottle;
          cap[e.to][e.from] += bottle;
          if (flow[`${e.from}->${e.to}`] !== undefined) flow[`${e.from}->${e.to}`] += bottle;
        }
        maxFlow += bottle;
        rec.incSwaps();
        rec.record({
          state: { graph },
          auxiliaryData: { activeEdges: pathEdges, flows: { ...flow }, bottleneck: bottle, maxFlow },
          lines: 6,
          explanation: `Augmenting path ${pathEdges.map((e) => e.from).join('→')}→${t} pushes bottleneck +${bottle}. Total Max Flow = ${maxFlow}.`,
        });
      }
      return rec.build();
    },
  },
];
