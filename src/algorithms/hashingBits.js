import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

function to8Bits(n) {
  const v = ((n % 256) + 256) % 256;
  return Array.from({ length: 8 }, (_, i) => (v >> (7 - i)) & 1);
}

export const hashingBitAlgorithms = [
  // 1. Hash Table Separate Chaining
  {
    id: 'hash-chaining',
    category: 'hashing-bits',
    name: 'Hash Table (Separate Chaining)',
    shortName: 'Separate Chaining',
    difficulty: 'Easy',
    visualizer: 'hash-table',
    patternName: 'Bucket Linked Lists on Collision',
    tags: ['hashing', 'hash-table', 'collision', 'O(1)-avg'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1 + α)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(n + m)',
      curveBest: '1',
      curveAverage: '1',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Need O(1) expected insert/lookup when load factor α can exceed 1.',
      coreIntuition: 'Compute idx = key % capacity and append colliding keys to bucket[idx] chain.',
      keyTrap: 'Resize & rehash when load factor α = n/m > 0.75 to avoid O(n) chain traversal.',
    },
    leetcodeProblems: [
      lc(706, 'Design HashMap', 'Easy', 'design-hashmap', 'Separate Chaining'),
      lc(49, 'Group Anagrams', 'Medium', 'group-anagrams', 'Hash Bucketing'),
    ],
    inputConfig: { kind: 'array', label: 'Keys to Insert', defaultData: [15, 22, 8, 29, 43, 17, 36, 50], allowPresets: false },
    code: makeCodeBundle({
      py: `def put(buckets, key, cap=7):
  idx = key % cap
  if key not in buckets[idx]:
    buckets[idx].append(key)`,
      js: `function put(buckets, key, cap = 7) {
  const idx = key % cap;
  if (!buckets[idx].includes(key)) buckets[idx].push(key);
}`,
      ts: `function put(buckets: number[][], key: number, cap = 7): void {
  const idx = key % cap;
  if (!buckets[idx].includes(key)) buckets[idx].push(key);
}`,
      java: `// buckets[key % cap].add(key)`,
      cpp: `// buckets[key % cap].push_back(key)`,
    }),
    generateSteps: (input) => {
      const keys = Array.isArray(input) ? input : [15, 22, 8, 29, 43, 17, 36, 50];
      const cap = 7;
      const buckets = Array.from({ length: cap }, () => []);
      const rec = new StepRecorder();
      for (const k of keys) {
        const idx = ((k % cap) + cap) % cap;
        const collision = buckets[idx].length > 0;
        buckets[idx].push(k);
        rec.incOperations();
        rec.setMemoryDepth(buckets.reduce((m, b) => Math.max(m, b.length), 1));
        rec.record({
          state: { buckets: buckets.map((b) => [...b]) },
          activeIndices: [idx],
          auxiliaryData: { key: k, hashIndex: idx, collisionIndex: collision ? idx : null },
          lines: 4,
          explanation: `Insert ${k}: hash(${k}) = ${k} % ${cap} = ${idx}${collision ? ' → Collision! Appended to chain.' : '.'}`,
        });
      }
      return rec.build();
    },
  },

  // 2. Open Addressing: Linear Probing
  {
    id: 'hash-linear-probing',
    category: 'hashing-bits',
    name: 'Hash Table (Linear Probing)',
    shortName: 'Linear Probing',
    difficulty: 'Medium',
    visualizer: 'hash-table',
    patternName: 'Open Addressing +1 Probe',
    tags: ['hashing', 'open-addressing', 'linear-probing'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1/(1-α))',
      timeWorst: 'O(n)',
      spaceWorst: 'O(m)',
      curveBest: '1',
      curveAverage: '1',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Cache-friendly flat array hash tables (Python dicts, SwissTable style).',
      coreIntuition: 'On collision at idx, probe (idx + 1) % m, (idx + 2) % m until an empty slot is found.',
      keyTrap: 'Deletion requires TOMBSTONE markers, otherwise lookups break probe chains; causes primary clustering.',
    },
    leetcodeProblems: [lc(705, 'Design HashSet', 'Easy', 'design-hashset', 'Open Addressing')],
    inputConfig: { kind: 'array', label: 'Keys to Insert (cap=11)', defaultData: [22, 33, 44, 15, 26, 37, 55], allowPresets: false },
    code: makeCodeBundle({
      py: `def insert_linear(table, key):
  m = len(table); idx = key % m
  while table[idx] is not None:
    idx = (idx + 1) % m
  table[idx] = key`,
      js: `function insertLinear(table, key) {
  const m = table.length; let idx = key % m;
  while (table[idx] !== null) idx = (idx + 1) % m;
  table[idx] = key;
}`,
      ts: `// Probe (idx + step) % m until empty slot`,
      java: `// Probe (idx + step) % m until empty slot`,
      cpp: `// Probe (idx + step) % m until empty slot`,
    }),
    generateSteps: (input) => {
      const keys = (Array.isArray(input) ? input : [22, 33, 44, 15, 26, 37, 55]).slice(0, 10);
      const m = 11;
      const table = new Array(m).fill(null);
      const rec = new StepRecorder();
      for (const k of keys) {
        let idx = ((k % m) + m) % m;
        let probes = 0;
        while (table[idx] !== null && probes < m) {
          rec.incComparisons();
          rec.record({
            state: { buckets: [...table] },
            activeIndices: [idx],
            auxiliaryData: { key: k, collisionIndex: idx, probes: probes + 1 },
            lines: 4,
            explanation: `Slot ${idx} occupied by ${table[idx]}! Linear probe → ${(idx + 1) % m}.`,
          });
          idx = (idx + 1) % m;
          probes++;
        }
        table[idx] = k;
        rec.incSwaps();
        rec.record({
          state: { buckets: [...table] },
          activeIndices: [idx],
          auxiliaryData: { key: k, placedAt: idx, probes },
          lines: 5,
          explanation: `Placed key ${k} at slot ${idx} (${probes} collision probes).`,
        });
      }
      return rec.build();
    },
  },

  // 3. Open Addressing: Quadratic Probing
  {
    id: 'hash-quadratic-probing',
    category: 'hashing-bits',
    name: 'Hash Table (Quadratic Probing)',
    shortName: 'Quadratic Probing',
    difficulty: 'Medium',
    visualizer: 'hash-table',
    patternName: 'Open Addressing +i² Probe',
    tags: ['hashing', 'open-addressing', 'quadratic-probing'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1/(1-α))',
      timeWorst: 'O(n)',
      spaceWorst: 'O(m)',
      curveBest: '1',
      curveAverage: '1',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Reduces primary clustering of linear probing by spacing out probes quadratically.',
      coreIntuition: 'Probe `(hash(k) + i*i) % m` for i = 0, 1, 2, ...',
      keyTrap: 'Keep table size m prime and load factor <= 0.5 to guarantee finding an empty slot.',
    },
    leetcodeProblems: [lc(706, 'Design HashMap', 'Easy', 'design-hashmap', 'Probing')],
    inputConfig: { kind: 'array', label: 'Keys to Insert (cap=11)', defaultData: [22, 33, 44, 55, 12, 23], allowPresets: false },
    code: makeCodeBundle({
      py: `def insert_quad(table, key):
  m = len(table); h = key % m; i = 0
  while table[(h + i*i) % m] is not None: i += 1
  table[(h + i*i) % m] = key`,
      js: `function insertQuad(table, key) {
  const m = table.length, h = key % m; let i = 0;
  while (table[(h + i * i) % m] !== null) i++;
  table[(h + i * i) % m] = key;
}`,
      ts: `// Probe (h + i*i) % m to avoid primary clustering`,
      java: `// Probe (h + i*i) % m to avoid primary clustering`,
      cpp: `// Probe (h + i*i) % m to avoid primary clustering`,
    }),
    generateSteps: (input) => {
      const keys = (Array.isArray(input) ? input : [22, 33, 44, 55, 12, 23]).slice(0, 8);
      const m = 11;
      const table = new Array(m).fill(null);
      const rec = new StepRecorder();
      for (const k of keys) {
        const h = ((k % m) + m) % m;
        let i = 0;
        while (table[(h + i * i) % m] !== null && i < m) {
          const slot = (h + i * i) % m;
          rec.incComparisons();
          rec.record({
            state: { buckets: [...table] },
            activeIndices: [slot],
            auxiliaryData: { key: k, collisionIndex: slot, stepI: i },
            lines: 3,
            explanation: `Collision at slot ${slot} (i=${i}). Jump by (${i + 1})² → ${(h + (i + 1) * (i + 1)) % m}.`,
          });
          i++;
        }
        const finalSlot = (h + i * i) % m;
        table[finalSlot] = k;
        rec.incSwaps();
        rec.record({
          state: { buckets: [...table] },
          activeIndices: [finalSlot],
          auxiliaryData: { key: k, placedAt: finalSlot, i },
          lines: 4,
          explanation: `Placed key ${k} at slot ${finalSlot} via quadratic offset i²=${i * i}.`,
        });
      }
      return rec.build();
    },
  },

  // 4. Bit Manipulation Register Operations
  {
    id: 'bit-operations',
    category: 'hashing-bits',
    name: 'Bit Manipulation Register Ops',
    shortName: 'Bit Register Ops',
    difficulty: 'Easy',
    visualizer: 'bit-register',
    patternName: 'Bitwise Masking & Shifts',
    tags: ['bit-manipulation', 'xor', 'masks', 'shifts'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1)',
      timeWorst: 'O(1)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: '1',
      curveWorst: '1',
    },
    patternTell: {
      whenToUse: 'Subset bitmasks (n <= 20), finding single non-duplicate via XOR, fast flags/permissions.',
      coreIntuition: 'Set bit k: `x | (1<<k)`. Clear bit k: `x & ~(1<<k)`. Toggle: `x ^ (1<<k)`. Test: `(x >> k) & 1`.',
      keyTrap: 'In JS, bitwise operators coerce numbers to signed 32-bit ints; use `>>>` for unsigned right shift.',
    },
    leetcodeProblems: [
      lc(136, 'Single Number', 'Easy', 'single-number', 'XOR Cancellation'),
      lc(371, 'Sum of Two Integers', 'Medium', 'sum-of-two-integers', 'Bitwise Adder'),
    ],
    inputConfig: { kind: 'array', label: 'Two 8-bit Numbers [A, B]', defaultData: [42, 27], allowPresets: false },
    code: makeCodeBundle({
      py: `a, b = 42, 27
and_res = a & b
or_res  = a | b
xor_res = a ^ b
set_bit = a | (1 << 2)
clr_bit = a & ~(1 << 3)`,
      js: `const andRes = a & b;
const orRes  = a | b;
const xorRes = a ^ b;
const setBit = a | (1 << 2);
const clrBit = a & ~(1 << 3);`,
      ts: `// AND, OR, XOR, Left/Right Shift, Set/Clear Bit Masks`,
      java: `// AND, OR, XOR, Left/Right Shift, Set/Clear Bit Masks`,
      cpp: `// AND, OR, XOR, Left/Right Shift, Set/Clear Bit Masks`,
    }),
    generateSteps: (input) => {
      const a = Array.isArray(input) ? (input[0] ?? 42) & 255 : 42;
      const b = Array.isArray(input) ? (input[1] ?? 27) & 255 : 27;
      const rec = new StepRecorder();
      const ops = [
        { label: 'A & B (AND)', res: a & b, line: 2, desc: `Bitwise AND (${a} & ${b} = ${a & b}): 1 only where both bits are 1.` },
        { label: 'A | B (OR)', res: a | b, line: 3, desc: `Bitwise OR (${a} | ${b} = ${a | b}): 1 where either bit is 1.` },
        { label: 'A ^ B (XOR)', res: a ^ b, line: 4, desc: `Bitwise XOR (${a} ^ ${b} = ${a ^ b}): 1 where bits differ.` },
        { label: 'A << 1 (Shift Left)', res: (a << 1) & 255, line: 5, desc: `Left Shift (${a} << 1 = ${(a << 1) & 255}): multiplies by 2.` },
        { label: 'A | (1 << 2) (Set Bit 2)', res: a | (1 << 2), line: 5, desc: `Set bit 2 of ${a} → ${a | (1 << 2)}.` },
        { label: 'A & ~(1 << 3) (Clear Bit 3)', res: a & ~(1 << 3), line: 6, desc: `Clear bit 3 of ${a} → ${a & ~(1 << 3)}.` },
      ];
      for (const op of ops) {
        rec.incOperations();
        rec.record({
          state: {
            bitsA: a,
            registers: [
              { label: 'Register A', decimal: a, bits: to8Bits(a) },
              { label: 'Register B', decimal: b, bits: to8Bits(b) },
              { label: op.label, decimal: op.res, bits: to8Bits(op.res) },
            ],
          },
          lines: op.line,
          explanation: op.desc,
        });
      }
      return rec.build();
    },
  },

  // 5. Brian Kernighan's Algorithm
  {
    id: 'brian-kernighan',
    category: 'hashing-bits',
    name: "Brian Kernighan's Set Bits",
    shortName: 'Kernighan Bits',
    difficulty: 'Easy',
    visualizer: 'bit-register',
    patternName: 'Lowest Set Bit Clearing n & (n - 1)',
    tags: ['bit-manipulation', 'popcount', 'leetcode-191'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(k set bits)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Count set bits (Hamming weight), check power of 2 (`(n & (n-1)) == 0`), or bit flips.',
      coreIntuition: '`n & (n - 1)` always clears the rightmost 1-bit, so the loop runs ONLY k times (number of 1-bits).',
      keyTrap: 'Guard `n > 0` for power-of-two check because `0 & -1 == 0`.',
    },
    leetcodeProblems: [
      lc(191, 'Number of 1 Bits', 'Easy', 'number-of-1-bits', "Kernighan's Trick"),
      lc(231, 'Power of Two', 'Easy', 'power-of-two', 'n & (n - 1)'),
      lc(338, 'Counting Bits', 'Easy', 'counting-bits', 'Bit DP'),
    ],
    inputConfig: { kind: 'number', label: '8-bit Integer (1..255)', defaultData: 53 },
    code: makeCodeBundle({
      py: `def hamming_weight(n):
  count = 0
  while n:
    n &= (n - 1)
    count += 1
  return count`,
      js: `function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= (n - 1);
    count++;
  }
  return count;
}`,
      ts: `function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) { n &= (n - 1); count++; }
  return count;
}`,
      java: `int hammingWeight(int n) {
  int c = 0; while (n != 0) { n &= (n - 1); c++; } return c;
}`,
      cpp: `int hammingWeight(uint32_t n) {
  int c = 0; while (n) { n &= (n - 1); c++; } return c;
}`,
    }),
    generateSteps: (input) => {
      let n = typeof input === 'number' ? input & 255 : 53;
      if (n <= 0) n = 53;
      const rec = new StepRecorder();
      let count = 0;
      rec.record({
        state: {
          bitsA: n,
          registers: [{ label: 'n', decimal: n, bits: to8Bits(n) }],
        },
        lines: 2,
        explanation: `Start counting set bits for n = ${n} (${n.toString(2).padStart(8, '0')}).`,
      });
      while (n > 0) {
        const prev = n;
        const minus1 = n - 1;
        n = n & minus1;
        count++;
        rec.incOperations();
        rec.record({
          state: {
            bitsA: n,
            registers: [
              { label: 'prev n', decimal: prev, bits: to8Bits(prev) },
              { label: 'n - 1', decimal: minus1, bits: to8Bits(minus1) },
              { label: 'n & (n - 1)', decimal: n, bits: to8Bits(n) },
            ],
          },
          auxiliaryData: { setBitsCount: count },
          lines: 4,
          explanation: `Cleared lowest set bit: ${prev} & ${minus1} = ${n} → count = ${count}.`,
        });
      }
      return rec.build();
    },
  },
];
