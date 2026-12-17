/**
 * Deterministic AnimationStep trace builder.
 */
export class StepRecorder {
  constructor() {
    this.steps = [];
    this.comparisons = 0;
    this.swapsOrWrites = 0;
    this.operations = 0;
    this.memoryDepth = 1;
  }

  incComparisons(by = 1) {
    this.comparisons += by;
    this.operations += by;
    return this.comparisons;
  }

  incSwaps(by = 1) {
    this.swapsOrWrites += by;
    this.operations += by;
    return this.swapsOrWrites;
  }

  incOperations(by = 1) {
    this.operations += by;
    return this.operations;
  }

  setMemoryDepth(depth) {
    this.memoryDepth = Math.max(this.memoryDepth, depth);
  }

  record(input) {
    const highlightedCodeLines =
      typeof input.lines === 'number'
        ? {
            python: [input.lines],
            javascript: [input.lines],
            typescript: [input.lines],
            java: [input.lines],
            cpp: [input.lines],
          }
        : Array.isArray(input.lines)
        ? {
            python: input.lines,
            javascript: input.lines,
            typescript: input.lines,
            java: input.lines,
            cpp: input.lines,
          }
        : input.lines || {};

    this.steps.push({
      id: this.steps.length,
      state: cloneSafe(input.state),
      activeIndices: [...(input.activeIndices || [])],
      secondaryIndices: input.secondaryIndices ? [...input.secondaryIndices] : undefined,
      sortedIndices: input.sortedIndices ? [...input.sortedIndices] : undefined,
      foundIndices: input.foundIndices ? [...input.foundIndices] : undefined,
      pointers: (input.pointers || []).map((p) => ({ ...p })),
      auxiliaryData: input.auxiliaryData ? cloneSafe(input.auxiliaryData) : undefined,
      highlightedCodeLines,
      explanation: input.explanation || '',
      metrics: {
        comparisons: this.comparisons,
        swapsOrWrites: this.swapsOrWrites,
        memoryDepth: this.memoryDepth,
        operations: this.operations,
        ...(input.metrics || {}),
      },
      decisionPrompt: input.decisionPrompt || undefined,
    });
  }

  build() {
    return this.steps;
  }
}

export function cloneSafe(val) {
  if (val === null || typeof val !== 'object') return val;
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(val);
    } catch {
      // Fallback
    }
  }
  return JSON.parse(JSON.stringify(val));
}

export function generateArrayPreset(preset, size = 16) {
  const n = Math.max(4, Math.min(150, size));
  switch (preset) {
    case 'nearly-sorted': {
      const arr = Array.from({ length: n }, (_, i) => Math.round(((i + 1) / n) * 88) + 6);
      for (let i = 1; i < n - 1; i += 4) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
      }
      return arr;
    }
    case 'reversed':
      return Array.from({ length: n }, (_, i) => Math.round(((n - i) / n) * 88) + 6);
    case 'duplicates': {
      const pool = [14, 29, 44, 61, 77, 92];
      return Array.from({ length: n }, (_, i) => pool[(i * 7 + 3) % pool.length]);
    }
    case 'edge-case':
      return [8, 8, 95, 3, 95, 8, 48, 3];
    case 'random':
    default:
      return Array.from({ length: n }, () => Math.floor(Math.random() * 88) + 8);
  }
}

export function makeCodeBundle({ py, js, ts, java, cpp }) {
  return {
    python: (py || '').trim(),
    javascript: (js || '').trim(),
    typescript: (ts || js || '').trim(),
    java: (java || '').trim(),
    cpp: (cpp || '').trim(),
  };
}

export function lineMap(py, js, ts, java, cpp) {
  return {
    python: Array.isArray(py) ? py : [py],
    javascript: Array.isArray(js) ? js : [js],
    typescript: Array.isArray(ts) ? ts : [ts],
    java: Array.isArray(java) ? java : [java],
    cpp: Array.isArray(cpp) ? cpp : [cpp],
  };
}
