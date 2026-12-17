import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

export const geometryMathAlgorithms = [
  // 1. Convex Hull (Andrew's Monotone Chain / Graham Scan)
  {
    id: 'convex-hull',
    category: 'geometry-math',
    name: 'Convex Hull (Monotone Chain)',
    shortName: 'Convex Hull',
    difficulty: 'Hard',
    visualizer: 'geometry',
    patternName: 'Cross-Product Orientation Stack',
    tags: ['geometry', 'convex-hull', 'graham-scan', 'leetcode-587'],
    complexity: { timeBest: 'O(n log n)', timeAverage: 'O(n log n)', timeWorst: 'O(n log n)', spaceWorst: 'O(n)', curveBest: 'nlogn', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Minimum perimeter fence enclosing 2D points, farthest pair of points.',
      coreIntuition: 'Sort points by (x, y); build lower & upper hulls by popping points whenever 2D cross product `(b-a) × (c-a) <= 0` (clockwise turn).',
      keyTrap: 'Collinear boundary points require `cross < 0` vs `cross <= 0` depending on whether boundary points should be included.',
    },
    leetcodeProblems: [
      lc(587, 'Erect the Fence', 'Hard', 'erect-the-fence', 'Convex Hull'),
    ],
    inputConfig: {
      kind: 'points',
      label: '2D Point Set',
      defaultData: [
        { x: 60, y: 180 }, { x: 110, y: 70 }, { x: 160, y: 140 }, { x: 210, y: 45 },
        { x: 240, y: 210 }, { x: 280, y: 115 }, { x: 340, y: 235 }, { x: 390, y: 75 },
        { x: 425, y: 165 }, { x: 180, y: 220 },
      ],
    },
    code: makeCodeBundle({
      py: `def convex_hull(pts):
  pts.sort()
  lower, upper = [], []
  for p in pts:
    while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
      lower.pop()
    lower.append(p)
  for p in reversed(pts):
    while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
      upper.pop()
    upper.append(p)
  return lower[:-1] + upper[:-1]`,
      js: `// Sort points by x; pop non-CCW turns using cross(o, a, b) <= 0 for lower & upper hulls`,
      ts: `// Sort points by x; pop non-CCW turns using cross(o, a, b) <= 0 for lower & upper hulls`,
      java: `// Sort points by x; pop non-CCW turns using cross(o, a, b) <= 0 for lower & upper hulls`,
      cpp: `// Sort points by x; pop non-CCW turns using cross(o, a, b) <= 0 for lower & upper hulls`,
    }),
    generateSteps: (input) => {
      const raw = Array.isArray(input) && input.length >= 3
        ? input
        : geometryMathAlgorithms[0].inputConfig.defaultData;
      const pts = [...raw].sort((a, b) => a.x - b.x || a.y - b.y);
      const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
      const rec = new StepRecorder();
      const lower = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
          lower.pop();
          rec.incComparisons();
        }
        lower.push(p);
        rec.record({
          state: { points: pts, hull: [...lower] },
          auxiliaryData: { candidateIndex: i, phase: 'Lower Hull', closed: false },
          lines: 6,
          explanation: `Lower hull step P${i} (${p.x},${p.y}) → hull size ${lower.length}.`,
        });
      }
      const upper = [];
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
          upper.pop();
          rec.incComparisons();
        }
        upper.push(p);
        rec.record({
          state: { points: pts, hull: [...lower.slice(0, -1), ...upper] },
          auxiliaryData: { candidateIndex: i, phase: 'Upper Hull', closed: false },
          lines: 10,
          explanation: `Upper hull step P${i} (${p.x},${p.y}).`,
        });
      }
      const fullHull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
      rec.record({
        state: { points: pts, hull: fullHull },
        auxiliaryData: { closed: true, hullVertices: fullHull.length },
        lines: 12,
        explanation: `Convex Hull complete with ${fullHull.length} boundary vertices!`,
      });
      return rec.build();
    },
  },

  // 2. Sieve of Eratosthenes
  {
    id: 'sieve-eratosthenes',
    category: 'geometry-math',
    name: 'Sieve of Eratosthenes (Primes)',
    shortName: 'Prime Sieve',
    difficulty: 'Easy',
    visualizer: 'sieve',
    patternName: 'Harmonic Multiple Crossing O(n log log n)',
    tags: ['math', 'primes', 'sieve', 'leetcode-204'],
    complexity: { timeBest: 'O(n log log n)', timeAverage: 'O(n log log n)', timeWorst: 'O(n log log n)', spaceWorst: 'O(n)', curveBest: 'n', curveAverage: 'nlogn', curveWorst: 'nlogn' },
    patternTell: {
      whenToUse: 'Find all primes <= N or precompute smallest prime factor for fast O(log n) factorization.',
      coreIntuition: 'For each prime p <= √N, mark all multiples starting from p² as composite.',
      keyTrap: 'Start inner loop at `p * p` (not `2 * p`), because smaller multiples `k * p` were already crossed out by smaller primes.',
    },
    leetcodeProblems: [
      lc(204, 'Count Primes', 'Medium', 'count-primes', 'Sieve of Eratosthenes'),
      lc(2523, 'Closest Prime Numbers in Range', 'Medium', 'closest-prime-numbers-in-range', 'Prime Sieve'),
    ],
    inputConfig: { kind: 'number', label: 'Upper Bound N (10..50)', defaultData: 30 },
    code: makeCodeBundle({
      py: `def count_primes(n):
  is_p = [True] * (n + 1); is_p[0] = is_p[1] = False
  p = 2
  while p * p <= n:
    if is_p[p]:
      for m in range(p * p, n + 1, p): is_p[m] = False
    p += 1
  return [i for i, v in enumerate(is_p) if v]`,
      js: `// For p = 2..sqrt(n): if prime[p], mark multiples p*p, p*p+p, ... composite`,
      ts: `// For p = 2..sqrt(n): if prime[p], mark multiples p*p, p*p+p, ... composite`,
      java: `// For p = 2..sqrt(n): if prime[p], mark multiples p*p, p*p+p, ... composite`,
      cpp: `// For p = 2..sqrt(n): if prime[p], mark multiples p*p, p*p+p, ... composite`,
    }),
    generateSteps: (input) => {
      const n = Math.max(10, Math.min(50, Number(input) || 30));
      const status = Array.from({ length: n + 1 }, (_, i) => ({
        num: i,
        status: i < 2 ? 'composite' : 'unknown',
      }));
      const rec = new StepRecorder();
      rec.setMemoryDepth(n + 1);

      for (let p = 2; p * p <= n; p++) {
        if (status[p].status !== 'composite') {
          status[p].status = 'prime';
          const marked = [];
          for (let m = p * p; m <= n; m += p) {
            status[m].status = 'composite';
            marked.push(m);
            rec.incSwaps();
          }
          rec.record({
            state: { sieve: status.slice(2).map((s) => ({ ...s })) },
            activeIndices: [p, ...marked],
            auxiliaryData: { prime: p, crossedMultiples: marked },
            lines: 6,
            explanation: `Prime ${p}: crossed out multiples starting at ${p}²=${p * p} → [${marked.join(', ')}].`,
          });
        }
      }
      const primes = [];
      for (let i = 2; i <= n; i++) {
        if (status[i].status !== 'composite') {
          status[i].status = 'prime';
          primes.push(i);
        }
      }
      rec.record({
        state: { sieve: status.slice(2).map((s) => ({ ...s })) },
        auxiliaryData: { primes },
        lines: 8,
        explanation: `Sieve complete! Found ${primes.length} primes <= ${n}.`,
      });
      return rec.build();
    },
  },
];
