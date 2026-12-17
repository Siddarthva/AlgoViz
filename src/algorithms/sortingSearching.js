import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

const SORT_DEFAULT = [64, 34, 25, 12, 22, 11, 90, 45];
const SEARCH_DEFAULT = { array: [4, 9, 15, 22, 31, 45, 58, 72, 84, 96], target: 45 };

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

export const sortingSearchingAlgorithms = [
  // 1. Bubble Sort
  {
    id: 'bubble-sort',
    category: 'sorting-searching',
    name: 'Bubble Sort',
    difficulty: 'Easy',
    visualizer: 'array',
    patternName: 'Adjacent Swap Pass',
    tags: ['sorting', 'in-place', 'stable', 'O(n^2)'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n²)',
      timeWorst: 'O(n²)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n2',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Tiny arrays (n <= 20) or checking if an array is nearly sorted with early exit.',
      coreIntuition: 'Repeatedly bubble the largest unsorted element to the right boundary via adjacent swaps.',
      keyTrap: 'Forgetting the `swapped` early-exit flag degrades best-case O(n) on already-sorted input to O(n²).',
    },
    leetcodeProblems: [
      lc(75, 'Sort Colors', 'Medium', 'sort-colors', 'In-Place Sorting'),
      lc(147, 'Insertion Sort List', 'Medium', 'insertion-sort-list', 'Elementary Sort'),
    ],
    inputConfig: {
      kind: 'array',
      label: 'Array of integers',
      placeholder: '64, 34, 25, 12, 22, 11, 90',
      defaultData: SORT_DEFAULT,
      allowPresets: true,
    },
    code: makeCodeBundle({
      py: `def bubble_sort(arr):
  n = len(arr)
  for i in range(n - 1):
    swapped = False
    for j in range(n - i - 1):
      if arr[j] > arr[j + 1]:
        arr[j], arr[j + 1] = arr[j + 1], arr[j]
        swapped = True
    if not swapped: break`,
      js: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}`,
      ts: `function bubbleSort(arr: number[]): void {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}`,
      java: `void bubbleSort(int[] arr) {
  int n = arr.length;
  for (int i = 0; i < n - 1; i++) {
    boolean swapped = false;
    for (int j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        int tmp = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = tmp;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}`,
      cpp: `void bubbleSort(vector<int>& arr) {
  int n = arr.size();
  for (int i = 0; i < n - 1; i++) {
    bool swapped = false;
    for (int j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        swap(arr[j], arr[j + 1]);
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      const n = arr.length;
      const sorted = [];
      let promptAdded = false;

      rec.record({ state: { array: [...arr] }, lines: 1, explanation: `Start Bubble Sort on ${n} elements.` });

      for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        for (let j = 0; j < n - i - 1; j++) {
          rec.incComparisons();
          const shouldSwap = arr[j] > arr[j + 1];
          const decisionPrompt =
            !promptAdded && j === 1
              ? {
                  id: `bubble-${i}-${j}`,
                  question: `Comparing arr[${j}]=${arr[j]} and arr[${j + 1}]=${arr[j + 1]}. Will they swap?`,
                  options: [
                    { id: 'yes', label: `Yes, swap (${arr[j]} > ${arr[j + 1]})` },
                    { id: 'no', label: 'No, keep current order' },
                  ],
                  correctOptionId: shouldSwap ? 'yes' : 'no',
                  rationale: shouldSwap
                    ? `${arr[j]} > ${arr[j + 1]}, so the larger element bubbles right.`
                    : `${arr[j]} <= ${arr[j + 1]}, so no swap is needed.`,
                }
              : undefined;
          if (decisionPrompt) promptAdded = true;

          rec.record({
            state: { array: [...arr] },
            activeIndices: [j, j + 1],
            sortedIndices: [...sorted],
            pointers: [{ index: j, label: 'j', color: 'primary' }, { index: j + 1, label: 'j+1', color: 'secondary' }],
            lines: 6,
            explanation: `Compare arr[${j}]=${arr[j]} with arr[${j + 1}]=${arr[j + 1]}.`,
            decisionPrompt,
          });

          if (shouldSwap) {
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            swapped = true;
            rec.incSwaps();
            rec.record({
              state: { array: [...arr] },
              activeIndices: [j, j + 1],
              sortedIndices: [...sorted],
              pointers: [{ index: j, label: 'j', color: 'primary' }, { index: j + 1, label: 'j+1', color: 'secondary' }],
              lines: 7,
              explanation: `Swap ${arr[j + 1]} and ${arr[j]}.`,
            });
          }
        }
        sorted.push(n - 1 - i);
        if (!swapped) {
          for (let k = 0; k < n - 1 - i; k++) sorted.push(k);
          rec.record({
            state: { array: [...arr] },
            sortedIndices: [...sorted],
            lines: 9,
            explanation: 'No swaps in this pass — array is sorted early!',
          });
          return rec.build();
        }
      }
      sorted.push(0);
      rec.record({
        state: { array: [...arr] },
        sortedIndices: Array.from({ length: n }, (_, k) => k),
        lines: 1,
        explanation: 'Bubble Sort complete.',
      });
      return rec.build();
    },
  },

  // 2. Selection Sort
  {
    id: 'selection-sort',
    category: 'sorting-searching',
    name: 'Selection Sort',
    difficulty: 'Easy',
    visualizer: 'array',
    patternName: 'Minimum Prefix Scan',
    tags: ['sorting', 'in-place', 'O(n^2)'],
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
      whenToUse: 'When memory writes/swaps are extremely expensive (does at most N-1 swaps).',
      coreIntuition: 'Find the minimum element in the unsorted suffix and swap it once into position i.',
      keyTrap: 'Selection sort is NOT stable by default because long-range swaps reorder equal keys.',
    },
    leetcodeProblems: [
      lc(215, 'Kth Largest Element in an Array', 'Medium', 'kth-largest-element-in-an-array', 'Selection'),
    ],
    inputConfig: { kind: 'array', label: 'Array', defaultData: SORT_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def selection_sort(arr):
  n = len(arr)
  for i in range(n - 1):
    min_idx = i
    for j in range(i + 1, n):
      if arr[j] < arr[min_idx]:
        min_idx = j
    arr[i], arr[min_idx] = arr[min_idx], arr[i]`,
      js: `function selectionSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
  }
}`,
      ts: `function selectionSort(arr: number[]): void {
  for (let i = 0; i < arr.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
  }
}`,
      java: `void selectionSort(int[] arr) {
  for (int i = 0; i < arr.length - 1; i++) {
    int minIdx = i;
    for (int j = i + 1; j < arr.length; j++)
      if (arr[j] < arr[minIdx]) minIdx = j;
    int t = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = t;
  }
}`,
      cpp: `void selectionSort(vector<int>& arr) {
  for (int i = 0; i < (int)arr.size() - 1; i++) {
    int minIdx = i;
    for (int j = i + 1; j < (int)arr.size(); j++)
      if (arr[j] < arr[minIdx]) minIdx = j;
    swap(arr[i], arr[minIdx]);
  }
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      const sorted = [];
      for (let i = 0; i < arr.length - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < arr.length; j++) {
          rec.incComparisons();
          rec.record({
            state: { array: [...arr] },
            activeIndices: [j],
            secondaryIndices: [minIdx],
            sortedIndices: [...sorted],
            pointers: [{ index: i, label: 'i', color: 'success' }, { index: minIdx, label: 'min', color: 'secondary' }, { index: j, label: 'j', color: 'primary' }],
            lines: 6,
            explanation: `Scan index ${j} (${arr[j]}) vs current min (${arr[minIdx]}).`,
          });
          if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
          [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
          rec.incSwaps();
        }
        sorted.push(i);
        rec.record({
          state: { array: [...arr] },
          activeIndices: [i],
          sortedIndices: [...sorted],
          lines: 8,
          explanation: `Placed minimum ${arr[i]} at sorted index ${i}.`,
        });
      }
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        lines: 1,
        explanation: 'Selection Sort complete.',
      });
      return rec.build();
    },
  },

  // 3. Insertion Sort
  {
    id: 'insertion-sort',
    category: 'sorting-searching',
    name: 'Insertion Sort',
    difficulty: 'Easy',
    visualizer: 'array',
    patternName: 'Incremental Sorted Prefix',
    tags: ['sorting', 'stable', 'adaptive', 'nearly-sorted'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n²)',
      timeWorst: 'O(n²)',
      spaceWorst: 'O(1)',
      curveBest: 'n',
      curveAverage: 'n2',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Nearly sorted streams, online insertion, or small partitions inside TimSort/IntroSort.',
      coreIntuition: 'Maintain a sorted left prefix and shift larger elements right to insert the key in place.',
      keyTrap: 'Forgetting to stop shifting when arr[j] <= key wastes comparisons and breaks stability.',
    },
    leetcodeProblems: [
      lc(147, 'Insertion Sort List', 'Medium', 'insertion-sort-list', 'Insertion Sort'),
      lc(912, 'Sort an Array', 'Medium', 'sort-an-array', 'Sorting'),
    ],
    inputConfig: { kind: 'array', label: 'Array', defaultData: SORT_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def insertion_sort(arr):
  for i in range(1, len(arr)):
    key = arr[i]
    j = i - 1
    while j >= 0 and arr[j] > key:
      arr[j + 1] = arr[j]
      j -= 1
    arr[j + 1] = key`,
      js: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}`,
      ts: `function insertionSort(arr: number[]): void {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}`,
      java: `void insertionSort(int[] arr) {
  for (int i = 1; i < arr.length; i++) {
    int key = arr[i], j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}`,
      cpp: `void insertionSort(vector<int>& arr) {
  for (int i = 1; i < (int)arr.size(); i++) {
    int key = arr[i], j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      for (let i = 1; i < arr.length; i++) {
        const key = arr[i];
        let j = i - 1;
        rec.record({
          state: { array: [...arr] },
          activeIndices: [i],
          sortedIndices: Array.from({ length: i }, (_, k) => k),
          pointers: [{ index: i, label: 'key', color: 'secondary' }],
          auxiliaryData: { key },
          lines: 3,
          explanation: `Pick key = ${key} at index ${i} to insert into sorted prefix.`,
        });
        while (j >= 0 && arr[j] > key) {
          rec.incComparisons();
          arr[j + 1] = arr[j];
          rec.incSwaps();
          rec.record({
            state: { array: [...arr] },
            activeIndices: [j, j + 1],
            pointers: [{ index: j, label: 'j', color: 'primary' }],
            auxiliaryData: { key },
            lines: 6,
            explanation: `Shift ${arr[j]} right to index ${j + 1}.`,
          });
          j--;
        }
        arr[j + 1] = key;
        rec.incSwaps();
        rec.record({
          state: { array: [...arr] },
          activeIndices: [j + 1],
          sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
          lines: 8,
          explanation: `Inserted key=${key} at index ${j + 1}.`,
        });
      }
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        lines: 1,
        explanation: 'Insertion Sort complete.',
      });
      return rec.build();
    },
  },

  // 4. Shell Sort
  {
    id: 'shell-sort',
    category: 'sorting-searching',
    name: 'Shell Sort',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Gapped Insertion Sort',
    tags: ['sorting', 'in-place', 'gap-sequence'],
    complexity: {
      timeBest: 'O(n log n)',
      timeAverage: 'O(n^1.3)',
      timeWorst: 'O(n²)',
      spaceWorst: 'O(1)',
      curveBest: 'nlogn',
      curveAverage: 'nlogn',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Embedded/in-place sorting where recursion overhead is disallowed but O(n²) is too slow.',
      coreIntuition: 'Pre-sort elements separated by shrinking gaps so the final gap=1 insertion pass runs fast.',
      keyTrap: 'Make sure the final pass always reaches gap = 1.',
    },
    leetcodeProblems: [lc(912, 'Sort an Array', 'Medium', 'sort-an-array', 'Gapped Sort')],
    inputConfig: { kind: 'array', label: 'Array', defaultData: SORT_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def shell_sort(arr):
  gap = len(arr) // 2
  while gap > 0:
    for i in range(gap, len(arr)):
      temp = arr[i]; j = i
      while j >= gap and arr[j - gap] > temp:
        arr[j] = arr[j - gap]; j -= gap
      arr[j] = temp
    gap //= 2`,
      js: `function shellSort(arr) {
  for (let gap = Math.floor(arr.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < arr.length; i++) {
      const temp = arr[i]; let j = i;
      while (j >= gap && arr[j - gap] > temp) {
        arr[j] = arr[j - gap]; j -= gap;
      }
      arr[j] = temp;
    }
  }
}`,
      ts: `function shellSort(arr: number[]): void {
  for (let gap = Math.floor(arr.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < arr.length; i++) {
      const temp = arr[i]; let j = i;
      while (j >= gap && arr[j - gap] > temp) {
        arr[j] = arr[j - gap]; j -= gap;
      }
      arr[j] = temp;
    }
  }
}`,
      java: `void shellSort(int[] arr) {
  for (int gap = arr.length / 2; gap > 0; gap /= 2) {
    for (int i = gap; i < arr.length; i++) {
      int temp = arr[i], j = i;
      while (j >= gap && arr[j - gap] > temp) {
        arr[j] = arr[j - gap]; j -= gap;
      }
      arr[j] = temp;
    }
  }
}`,
      cpp: `void shellSort(vector<int>& arr) {
  for (int gap = arr.size() / 2; gap > 0; gap /= 2) {
    for (int i = gap; i < (int)arr.size(); i++) {
      int temp = arr[i], j = i;
      while (j >= gap && arr[j - gap] > temp) {
        arr[j] = arr[j - gap]; j -= gap;
      }
      arr[j] = temp;
    }
  }
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      for (let gap = Math.floor(arr.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
        for (let i = gap; i < arr.length; i++) {
          const temp = arr[i];
          let j = i;
          while (j >= gap) {
            rec.incComparisons();
            rec.record({
              state: { array: [...arr] },
              activeIndices: [j, j - gap],
              pointers: [{ index: j, label: 'j', color: 'primary' }, { index: j - gap, label: `j-${gap}`, color: 'secondary' }],
              auxiliaryData: { gap, temp },
              lines: 6,
              explanation: `Gap=${gap}: compare arr[${j - gap}]=${arr[j - gap]} with temp=${temp}.`,
            });
            if (arr[j - gap] > temp) {
              arr[j] = arr[j - gap];
              rec.incSwaps();
              j -= gap;
            } else break;
          }
          arr[j] = temp;
          rec.incSwaps();
        }
      }
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        lines: 1,
        explanation: 'Shell Sort complete.',
      });
      return rec.build();
    },
  },

  // 5. Merge Sort (with Divide & Conquer Tree View)
  {
    id: 'merge-sort',
    category: 'sorting-searching',
    name: 'Merge Sort (Divide & Conquer)',
    shortName: 'Merge Sort',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Divide & Conquer + Two-Pointer Merge',
    tags: ['sorting', 'divide-and-conquer', 'stable', 'O(n log n)'],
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
      whenToUse: 'Need guaranteed O(n log n) worst-case, stability, or counting inversions / sorting linked lists.',
      coreIntuition: 'Split array in half recursively until size 1, then merge two sorted halves in O(n).',
      keyTrap: 'Requires O(n) auxiliary buffer for arrays; linked lists can merge in O(1) extra space.',
    },
    leetcodeProblems: [
      lc(912, 'Sort an Array', 'Medium', 'sort-an-array', 'Merge Sort'),
      lc(148, 'Sort List', 'Medium', 'sort-list', 'Linked List Merge Sort'),
      lc(315, 'Count of Smaller Numbers After Self', 'Hard', 'count-of-smaller-numbers-after-self', 'Merge Inversion Count'),
    ],
    inputConfig: { kind: 'array', label: 'Array', defaultData: SORT_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def merge_sort(arr, l, r):
  if l >= r: return
  mid = (l + r) // 2
  merge_sort(arr, l, mid)
  merge_sort(arr, mid + 1, r)
  merge(arr, l, mid, r)`,
      js: `function mergeSort(arr, l = 0, r = arr.length - 1) {
  if (l >= r) return;
  const mid = (l + r) >> 1;
  mergeSort(arr, l, mid);
  mergeSort(arr, mid + 1, r);
  merge(arr, l, mid, r);
}`,
      ts: `function mergeSort(arr: number[], l = 0, r = arr.length - 1): void {
  if (l >= r) return;
  const mid = (l + r) >> 1;
  mergeSort(arr, l, mid);
  mergeSort(arr, mid + 1, r);
  merge(arr, l, mid, r);
}`,
      java: `void mergeSort(int[] arr, int l, int r) {
  if (l >= r) return;
  int mid = l + (r - l) / 2;
  mergeSort(arr, l, mid);
  mergeSort(arr, mid + 1, r);
  merge(arr, l, mid, r);
}`,
      cpp: `void mergeSort(vector<int>& arr, int l, int r) {
  if (l >= r) return;
  int mid = l + (r - l) / 2;
  mergeSort(arr, l, mid);
  mergeSort(arr, mid + 1, r);
  merge(arr, l, mid, r);
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      const mergeTree = [];

      function solve(l, r, depth) {
        rec.setMemoryDepth(depth);
        const nodeIdx = mergeTree.length;
        mergeTree.push({ range: `${l}..${r}`, values: arr.slice(l, r + 1), active: true });

        rec.record({
          state: { array: [...arr] },
          activeIndices: [l, r],
          auxiliaryData: { range: [l, r], mergeTree: mergeTree.map((m, idx) => ({ ...m, active: idx === nodeIdx })) },
          lines: 3,
          explanation: `Divide subarray [${l}..${r}] (${arr.slice(l, r + 1).join(', ')}).`,
        });

        if (l >= r) return;
        const mid = Math.floor((l + r) / 2);
        solve(l, mid, depth + 1);
        solve(mid + 1, r, depth + 1);

        const left = arr.slice(l, mid + 1);
        const right = arr.slice(mid + 1, r + 1);
        let i = 0;
        let j = 0;
        let k = l;
        while (i < left.length && j < right.length) {
          rec.incComparisons();
          if (left[i] <= right[j]) {
            arr[k++] = left[i++];
          } else {
            arr[k++] = right[j++];
          }
          rec.incSwaps();
          rec.record({
            state: { array: [...arr] },
            activeIndices: [k - 1],
            auxiliaryData: { range: [l, r], mergeTree: mergeTree.map((m) => ({ ...m, active: false })) },
            lines: 6,
            explanation: `Merge [${l}..${r}]: write ${arr[k - 1]} at index ${k - 1}.`,
          });
        }
        while (i < left.length) {
          arr[k++] = left[i++];
          rec.incSwaps();
        }
        while (j < right.length) {
          arr[k++] = right[j++];
          rec.incSwaps();
        }
        mergeTree[nodeIdx].values = arr.slice(l, r + 1);
        rec.record({
          state: { array: [...arr] },
          sortedIndices: Array.from({ length: r - l + 1 }, (_, idx) => l + idx),
          auxiliaryData: { range: [l, r], mergeTree: mergeTree.map((m, idx) => ({ ...m, active: idx === nodeIdx })) },
          lines: 6,
          explanation: `Merged range [${l}..${r}] → [${arr.slice(l, r + 1).join(', ')}].`,
        });
      }

      solve(0, arr.length - 1, 1);
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        auxiliaryData: { mergeTree },
        lines: 1,
        explanation: 'Merge Sort complete.',
      });
      return rec.build();
    },
  },

  // 6. Quick Sort (Lomuto Partition)
  {
    id: 'quick-sort-lomuto',
    category: 'sorting-searching',
    name: 'Quick Sort (Lomuto)',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Lomuto Pivot Partitioning',
    tags: ['sorting', 'divide-and-conquer', 'quickselect', 'in-place'],
    complexity: {
      timeBest: 'O(n log n)',
      timeAverage: 'O(n log n)',
      timeWorst: 'O(n²)',
      spaceWorst: 'O(log n)',
      curveBest: 'nlogn',
      curveAverage: 'nlogn',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Fast in-place average O(n log n) sort or Kth largest/smallest via QuickSelect.',
      coreIntuition: 'Pick arr[high] as pivot; grow `< pivot` prefix with slow pointer i as fast pointer j scans.',
      keyTrap: 'Degrades to O(n²) on already-sorted or all-equal arrays unless pivot is randomized.',
    },
    leetcodeProblems: [
      lc(215, 'Kth Largest Element in an Array', 'Medium', 'kth-largest-element-in-an-array', 'QuickSelect'),
      lc(973, 'K Closest Points to Origin', 'Medium', 'k-closest-points-to-origin', 'Partition'),
    ],
    inputConfig: { kind: 'array', label: 'Array', defaultData: SORT_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def partition(arr, lo, hi):
  pivot = arr[hi]; i = lo - 1
  for j in range(lo, hi):
    if arr[j] <= pivot:
      i += 1
      arr[i], arr[j] = arr[j], arr[i]
  arr[i + 1], arr[hi] = arr[hi], arr[i + 1]
  return i + 1`,
      js: `function partition(arr, lo, hi) {
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
  return i + 1;
}`,
      ts: `function partition(arr: number[], lo: number, hi: number): number {
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
  return i + 1;
}`,
      java: `int partition(int[] arr, int lo, int hi) {
  int pivot = arr[hi], i = lo - 1;
  for (int j = lo; j < hi; j++) {
    if (arr[j] <= pivot) {
      i++;
      int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
  }
  int t = arr[i + 1]; arr[i + 1] = arr[hi]; arr[hi] = t;
  return i + 1;
}`,
      cpp: `int partition(vector<int>& arr, int lo, int hi) {
  int pivot = arr[hi], i = lo - 1;
  for (int j = lo; j < hi; j++) {
    if (arr[j] <= pivot) swap(arr[++i], arr[j]);
  }
  swap(arr[i + 1], arr[hi]);
  return i + 1;
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      const settled = new Set();

      function qs(lo, hi, depth) {
        if (lo > hi) return;
        if (lo === hi) {
          settled.add(lo);
          return;
        }
        rec.setMemoryDepth(depth);
        const pivot = arr[hi];
        let i = lo - 1;
        for (let j = lo; j < hi; j++) {
          rec.incComparisons();
          rec.record({
            state: { array: [...arr] },
            activeIndices: [j],
            secondaryIndices: [hi],
            sortedIndices: [...settled],
            pointers: [
              ...(i >= lo ? [{ index: i, label: 'i', color: 'success' }] : []),
              { index: j, label: 'j', color: 'primary' },
              { index: hi, label: 'P', color: 'secondary' },
            ],
            auxiliaryData: { range: [lo, hi], pivot },
            lines: 4,
            explanation: `Compare arr[${j}]=${arr[j]} <= pivot (${pivot}).`,
          });
          if (arr[j] <= pivot) {
            i++;
            if (i !== j) {
              [arr[i], arr[j]] = [arr[j], arr[i]];
              rec.incSwaps();
            }
          }
        }
        [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
        rec.incSwaps();
        settled.add(i + 1);
        rec.record({
          state: { array: [...arr] },
          sortedIndices: [...settled],
          pointers: [{ index: i + 1, label: 'P*', color: 'success' }],
          lines: 7,
          explanation: `Pivot ${pivot} locked at final index ${i + 1}.`,
        });
        qs(lo, i, depth + 1);
        qs(i + 2, hi, depth + 1);
      }

      qs(0, arr.length - 1, 1);
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        lines: 1,
        explanation: 'Quick Sort (Lomuto) complete.',
      });
      return rec.build();
    },
  },

  // 7. Quick Sort (Hoare Partition)
  {
    id: 'quick-sort-hoare',
    category: 'sorting-searching',
    name: 'Quick Sort (Hoare)',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Two-Pointer Converging Partition',
    tags: ['sorting', 'hoare', 'two-pointers', 'in-place'],
    complexity: {
      timeBest: 'O(n log n)',
      timeAverage: 'O(n log n)',
      timeWorst: 'O(n²)',
      spaceWorst: 'O(log n)',
      curveBest: 'nlogn',
      curveAverage: 'nlogn',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Fewer swaps than Lomuto, especially with many duplicate keys.',
      coreIntuition: 'Move left pointer right until >= pivot and right pointer left until <= pivot, then swap.',
      keyTrap: 'Pivot is NOT guaranteed to sit at partition index j; recurse on [lo..j] and [j+1..hi].',
    },
    leetcodeProblems: [lc(75, 'Sort Colors', 'Medium', 'sort-colors', 'Hoare Partition')],
    inputConfig: { kind: 'array', label: 'Array', defaultData: SORT_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def hoare(arr, lo, hi):
  pivot = arr[(lo + hi) // 2]
  i, j = lo - 1, hi + 1
  while True:
    i += 1
    while arr[i] < pivot: i += 1
    j -= 1
    while arr[j] > pivot: j -= 1
    if i >= j: return j
    arr[i], arr[j] = arr[j], arr[i]`,
      js: `function hoare(arr, lo, hi) {
  const pivot = arr[(lo + hi) >> 1];
  let i = lo - 1, j = hi + 1;
  while (true) {
    do { i++; } while (arr[i] < pivot);
    do { j--; } while (arr[j] > pivot);
    if (i >= j) return j;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}`,
      ts: `function hoare(arr: number[], lo: number, hi: number): number {
  const pivot = arr[(lo + hi) >> 1];
  let i = lo - 1, j = hi + 1;
  while (true) {
    do { i++; } while (arr[i] < pivot);
    do { j--; } while (arr[j] > pivot);
    if (i >= j) return j;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}`,
      java: `int hoare(int[] arr, int lo, int hi) {
  int pivot = arr[(lo + hi) >>> 1], i = lo - 1, j = hi + 1;
  while (true) {
    do { i++; } while (arr[i] < pivot);
    do { j--; } while (arr[j] > pivot);
    if (i >= j) return j;
    int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
}`,
      cpp: `int hoare(vector<int>& arr, int lo, int hi) {
  int pivot = arr[(lo + hi) / 2], i = lo - 1, j = hi + 1;
  while (true) {
    do { i++; } while (arr[i] < pivot);
    do { j--; } while (arr[j] > pivot);
    if (i >= j) return j;
    swap(arr[i], arr[j]);
  }
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      function qs(lo, hi, depth) {
        if (lo >= hi) return;
        rec.setMemoryDepth(depth);
        const pivot = arr[(lo + hi) >> 1];
        let i = lo - 1;
        let j = hi + 1;
        while (true) {
          do {
            i++;
            rec.incComparisons();
          } while (arr[i] < pivot);
          do {
            j--;
            rec.incComparisons();
          } while (arr[j] > pivot);
          rec.record({
            state: { array: [...arr] },
            activeIndices: [i, j],
            pointers: [{ index: i, label: 'L', color: 'primary' }, { index: j, label: 'R', color: 'secondary' }],
            auxiliaryData: { range: [lo, hi], pivot },
            lines: 7,
            explanation: `Hoare scan stopped at L=${i} (${arr[i]}) and R=${j} (${arr[j]}) around pivot=${pivot}.`,
          });
          if (i >= j) {
            qs(lo, j, depth + 1);
            qs(j + 1, hi, depth + 1);
            return;
          }
          [arr[i], arr[j]] = [arr[j], arr[i]];
          rec.incSwaps();
        }
      }
      qs(0, arr.length - 1, 1);
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        lines: 1,
        explanation: 'Quick Sort (Hoare) complete.',
      });
      return rec.build();
    },
  },

  // 8. Heap Sort
  {
    id: 'heap-sort',
    category: 'sorting-searching',
    name: 'Heap Sort',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Max-Heap Build + Extract-Max',
    tags: ['sorting', 'heap', 'in-place', 'O(n log n)'],
    complexity: {
      timeBest: 'O(n log n)',
      timeAverage: 'O(n log n)',
      timeWorst: 'O(n log n)',
      spaceWorst: 'O(1)',
      curveBest: 'nlogn',
      curveAverage: 'nlogn',
      curveWorst: 'nlogn',
    },
    patternTell: {
      whenToUse: 'Need guaranteed O(n log n) time AND O(1) extra space (IntroSort fallback).',
      coreIntuition: 'Heapify into a Max-Heap in O(n), then repeatedly swap root max to the end and sift down.',
      keyTrap: 'Build-heap loops bottom-up from n//2 - 1 down to 0, taking O(n), not O(n log n).',
    },
    leetcodeProblems: [
      lc(912, 'Sort an Array', 'Medium', 'sort-an-array', 'Heap Sort'),
      lc(215, 'Kth Largest Element in an Array', 'Medium', 'kth-largest-element-in-an-array', 'Heap'),
    ],
    inputConfig: { kind: 'array', label: 'Array', defaultData: SORT_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def heap_sort(arr):
  n = len(arr)
  for i in range(n // 2 - 1, -1, -1):
    sift_down(arr, n, i)
  for end in range(n - 1, 0, -1):
    arr[0], arr[end] = arr[end], arr[0]
    sift_down(arr, end, 0)`,
      js: `function heapSort(arr) {
  const n = arr.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(arr, n, i);
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    siftDown(arr, end, 0);
  }
}`,
      ts: `function heapSort(arr: number[]): void {
  const n = arr.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(arr, n, i);
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    siftDown(arr, end, 0);
  }
}`,
      java: `void heapSort(int[] arr) {
  int n = arr.length;
  for (int i = n / 2 - 1; i >= 0; i--) siftDown(arr, n, i);
  for (int end = n - 1; end > 0; end--) {
    int t = arr[0]; arr[0] = arr[end]; arr[end] = t;
    siftDown(arr, end, 0);
  }
}`,
      cpp: `void heapSort(vector<int>& arr) {
  int n = arr.size();
  for (int i = n / 2 - 1; i >= 0; i--) siftDown(arr, n, i);
  for (int end = n - 1; end > 0; end--) {
    swap(arr[0], arr[end]);
    siftDown(arr, end, 0);
  }
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : SORT_DEFAULT)];
      const rec = new StepRecorder();
      const n = arr.length;
      const sorted = [];

      function siftDown(size, i) {
        let largest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < size) {
          rec.incComparisons();
          if (arr[l] > arr[largest]) largest = l;
        }
        if (r < size) {
          rec.incComparisons();
          if (arr[r] > arr[largest]) largest = r;
        }
        if (largest !== i) {
          [arr[i], arr[largest]] = [arr[largest], arr[i]];
          rec.incSwaps();
          rec.record({
            state: { array: [...arr] },
            activeIndices: [i, largest],
            sortedIndices: [...sorted],
            pointers: [{ index: i, label: 'parent', color: 'primary' }, { index: largest, label: 'child', color: 'secondary' }],
            lines: 4,
            explanation: `Sift down: swap index ${i} and ${largest}.`,
          });
          siftDown(size, largest);
        }
      }

      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(n, i);
      rec.record({ state: { array: [...arr] }, lines: 3, explanation: 'Max-Heap constructed.' });

      for (let end = n - 1; end > 0; end--) {
        [arr[0], arr[end]] = [arr[end], arr[0]];
        rec.incSwaps();
        sorted.push(end);
        rec.record({
          state: { array: [...arr] },
          activeIndices: [0, end],
          sortedIndices: [...sorted],
          lines: 6,
          explanation: `Extract max ${arr[end]} to sorted position ${end}.`,
        });
        siftDown(end, 0);
      }
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        lines: 1,
        explanation: 'Heap Sort complete.',
      });
      return rec.build();
    },
  },

  // 9. Counting Sort
  {
    id: 'counting-sort',
    category: 'sorting-searching',
    name: 'Counting Sort',
    difficulty: 'Easy',
    visualizer: 'array',
    patternName: 'Frequency Histogram + Prefix Offsets',
    tags: ['sorting', 'linear-time', 'non-comparison', 'O(n+k)'],
    complexity: {
      timeBest: 'O(n + k)',
      timeAverage: 'O(n + k)',
      timeWorst: 'O(n + k)',
      spaceWorst: 'O(n + k)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Keys lie in a small bounded integer range k (e.g., ages, scores 0..100, heights).',
      coreIntuition: 'Count frequencies in O(n), take prefix sums for target positions, and place backwards for stability.',
      keyTrap: 'If range k >> n, space and time blow up; use Radix Sort or comparison sort instead.',
    },
    leetcodeProblems: [
      lc(1051, 'Height Checker', 'Easy', 'height-checker', 'Counting Sort'),
      lc(1122, 'Relative Sort Array', 'Easy', 'relative-sort-array', 'Frequency Counting'),
    ],
    inputConfig: { kind: 'array', label: 'Small integers', defaultData: [4, 2, 2, 8, 3, 3, 1, 5], allowPresets: false },
    code: makeCodeBundle({
      py: `def counting_sort(arr):
  k = max(arr) + 1
  count = [0] * k
  for x in arr: count[x] += 1
  idx = 0
  for val, freq in enumerate(count):
    for _ in range(freq):
      arr[idx] = val; idx += 1`,
      js: `function countingSort(arr) {
  const k = Math.max(...arr) + 1;
  const count = new Array(k).fill(0);
  for (const x of arr) count[x]++;
  let idx = 0;
  for (let val = 0; val < k; val++) {
    while (count[val]-- > 0) arr[idx++] = val;
  }
}`,
      ts: `function countingSort(arr: number[]): void {
  const k = Math.max(...arr) + 1;
  const count = new Array(k).fill(0);
  for (const x of arr) count[x]++;
  let idx = 0;
  for (let val = 0; val < k; val++) {
    while (count[val]-- > 0) arr[idx++] = val;
  }
}`,
      java: `void countingSort(int[] arr) {
  int max = Arrays.stream(arr).max().getAsInt();
  int[] count = new int[max + 1];
  for (int x : arr) count[x]++;
  int idx = 0;
  for (int v = 0; v <= max; v++)
    while (count[v]-- > 0) arr[idx++] = v;
}`,
      cpp: `void countingSort(vector<int>& arr) {
  int mx = *max_element(arr.begin(), arr.end());
  vector<int> count(mx + 1, 0);
  for (int x : arr) count[x]++;
  int idx = 0;
  for (int v = 0; v <= mx; v++)
    while (count[v]-- > 0) arr[idx++] = v;
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : [4, 2, 2, 8, 3, 3, 1, 5])].map((v) => Math.max(0, Math.min(30, Math.round(v))));
      const rec = new StepRecorder();
      const maxVal = Math.max(...arr);
      const counts = new Array(maxVal + 1).fill(0);
      rec.setMemoryDepth(counts.length);
      for (let i = 0; i < arr.length; i++) {
        counts[arr[i]]++;
        rec.incSwaps();
        rec.record({
          state: { array: [...arr] },
          activeIndices: [i],
          auxiliaryData: { counts: [...counts] },
          lines: 4,
          explanation: `Count value ${arr[i]} → counts[${arr[i]}] = ${counts[arr[i]]}.`,
        });
      }
      let idx = 0;
      for (let v = 0; v <= maxVal; v++) {
        while (counts[v] > 0) {
          counts[v]--;
          arr[idx] = v;
          rec.incSwaps();
          rec.record({
            state: { array: [...arr] },
            activeIndices: [idx],
            sortedIndices: Array.from({ length: idx + 1 }, (_, k) => k),
            auxiliaryData: { counts: [...counts] },
            lines: 7,
            explanation: `Write ${v} into sorted index ${idx}.`,
          });
          idx++;
        }
      }
      return rec.build();
    },
  },

  // 10. Radix Sort
  {
    id: 'radix-sort',
    category: 'sorting-searching',
    name: 'Radix Sort (LSD)',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Digit-by-Digit Bucket Distribution',
    tags: ['sorting', 'linear-time', 'buckets', 'O(d*n)'],
    complexity: {
      timeBest: 'O(d·(n+b))',
      timeAverage: 'O(d·(n+b))',
      timeWorst: 'O(d·(n+b))',
      spaceWorst: 'O(n + b)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Fixed-width integers or strings when d = O(1) digits beats O(n log n) comparison sorts.',
      coreIntuition: 'Stable-sort by least-significant digit first, then 10s, 100s... preserving relative order.',
      keyTrap: 'Each digit pass MUST be stable (counting/FIFO buckets) or higher passes scramble lower digits.',
    },
    leetcodeProblems: [
      lc(164, 'Maximum Gap', 'Medium', 'maximum-gap', 'Radix Sort O(n)'),
    ],
    inputConfig: { kind: 'array', label: 'Non-negative integers', defaultData: [170, 45, 75, 90, 802, 24, 2, 66], allowPresets: false },
    code: makeCodeBundle({
      py: `def radix_sort(arr):
  exp = 1; mx = max(arr)
  while mx // exp > 0:
    buckets = [[] for _ in range(10)]
    for x in arr: buckets[(x // exp) % 10].append(x)
    arr[:] = [x for b in buckets for x in b]
    exp *= 10`,
      js: `function radixSort(arr) {
  const max = Math.max(...arr);
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const buckets = Array.from({ length: 10 }, () => []);
    for (const x of arr) buckets[Math.floor(x / exp) % 10].push(x);
    arr.splice(0, arr.length, ...buckets.flat());
  }
}`,
      ts: `function radixSort(arr: number[]): void {
  const max = Math.max(...arr);
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const buckets: number[][] = Array.from({ length: 10 }, () => []);
    for (const x of arr) buckets[Math.floor(x / exp) % 10].push(x);
    arr.splice(0, arr.length, ...buckets.flat());
  }
}`,
      java: `void radixSort(int[] arr) {
  int max = Arrays.stream(arr).max().getAsInt();
  for (int exp = 1; max / exp > 0; exp *= 10) {
    // Stable counting sort by (arr[i] / exp) % 10
  }
}`,
      cpp: `void radixSort(vector<int>& arr) {
  int mx = *max_element(arr.begin(), arr.end());
  for (int exp = 1; mx / exp > 0; exp *= 10) {
    vector<vector<int>> b(10);
    for (int x : arr) b[(x / exp) % 10].push_back(x);
    int i = 0; for (auto& v : b) for (int x : v) arr[i++] = x;
  }
}`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : [170, 45, 75, 90, 802, 24, 2, 66])].map((v) => Math.max(0, Math.round(v)));
      const rec = new StepRecorder();
      const maxVal = Math.max(1, ...arr);
      for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
        const buckets = Array.from({ length: 10 }, () => []);
        for (let i = 0; i < arr.length; i++) {
          const digit = Math.floor(arr[i] / exp) % 10;
          buckets[digit].push(arr[i]);
          rec.incSwaps();
          rec.record({
            state: { array: [...arr] },
            activeIndices: [i],
            auxiliaryData: { exp, buckets: buckets.map((b) => [...b]) },
            lines: 5,
            explanation: `Pass exp=${exp}: place ${arr[i]} into bucket #${digit}.`,
          });
        }
        let idx = 0;
        for (let d = 0; d < 10; d++) {
          for (const val of buckets[d]) arr[idx++] = val;
        }
        rec.record({
          state: { array: [...arr] },
          auxiliaryData: { exp, buckets: [] },
          lines: 6,
          explanation: `Collected buckets for exp=${exp}.`,
        });
      }
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        lines: 1,
        explanation: 'Radix Sort complete.',
      });
      return rec.build();
    },
  },

  // 11. Bucket Sort
  {
    id: 'bucket-sort',
    category: 'sorting-searching',
    name: 'Bucket Sort',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Uniform Range Scattering',
    tags: ['sorting', 'buckets', 'O(n+k)'],
    complexity: {
      timeBest: 'O(n + k)',
      timeAverage: 'O(n + k)',
      timeWorst: 'O(n²)',
      spaceWorst: 'O(n + k)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n2',
    },
    patternTell: {
      whenToUse: 'Uniformly distributed values or Top-K frequent elements (bucket by frequency).',
      coreIntuition: 'Scatter elements into k range buckets, sort each small bucket, then concatenate.',
      keyTrap: 'Skewed inputs dump all elements into 1 bucket, degrading to O(n²).',
    },
    leetcodeProblems: [
      lc(347, 'Top K Frequent Elements', 'Medium', 'top-k-frequent-elements', 'Bucket Sort'),
      lc(451, 'Sort Characters By Frequency', 'Medium', 'sort-characters-by-frequency', 'Bucket Sort'),
    ],
    inputConfig: { kind: 'array', label: 'Array', defaultData: [78, 17, 39, 26, 72, 94, 21, 12, 23, 68], allowPresets: true },
    code: makeCodeBundle({
      py: `def bucket_sort(arr):
  n = len(arr); mn, mx = min(arr), max(arr)
  buckets = [[] for _ in range(n)]
  for x in arr:
    idx = min(n - 1, (x - mn) * n // max(1, mx - mn + 1))
    buckets[idx].append(x)
  return [x for b in buckets for x in sorted(b)]`,
      js: `function bucketSort(arr) {
  const n = arr.length, mn = Math.min(...arr), mx = Math.max(...arr);
  const buckets = Array.from({ length: n }, () => []);
  for (const x of arr) {
    const idx = Math.min(n - 1, Math.floor(((x - mn) * n) / Math.max(1, mx - mn + 1)));
    buckets[idx].push(x);
  }
  return buckets.flatMap((b) => b.sort((a, b) => a - b));
}`,
      ts: `function bucketSort(arr: number[]): number[] {
  const n = arr.length, mn = Math.min(...arr), mx = Math.max(...arr);
  const buckets: number[][] = Array.from({ length: n }, () => []);
  for (const x of arr) {
    const idx = Math.min(n - 1, Math.floor(((x - mn) * n) / Math.max(1, mx - mn + 1)));
    buckets[idx].push(x);
  }
  return buckets.flatMap((b) => b.sort((a, b) => a - b));
}`,
      java: `// Distribute into n buckets based on normalized value, sort each bucket, concatenate`,
      cpp: `// Distribute into n buckets based on normalized value, sort each bucket, concatenate`,
    }),
    generateSteps: (input) => {
      const arr = [...(Array.isArray(input) ? input : [78, 17, 39, 26, 72, 94, 21, 12, 23, 68])];
      const rec = new StepRecorder();
      const bucketCount = Math.min(10, Math.max(4, arr.length));
      const mn = Math.min(...arr);
      const mx = Math.max(...arr);
      const buckets = Array.from({ length: bucketCount }, () => []);
      for (let i = 0; i < arr.length; i++) {
        const bIdx = Math.min(bucketCount - 1, Math.floor(((arr[i] - mn) * bucketCount) / Math.max(1, mx - mn + 1)));
        buckets[bIdx].push(arr[i]);
        rec.incSwaps();
        rec.record({
          state: { array: [...arr] },
          activeIndices: [i],
          auxiliaryData: { buckets: buckets.map((b) => [...b]) },
          lines: 5,
          explanation: `Scatter ${arr[i]} into Bucket #${bIdx}.`,
        });
      }
      let idx = 0;
      for (let b = 0; b < bucketCount; b++) {
        buckets[b].sort((a, c) => a - c);
        for (const val of buckets[b]) {
          arr[idx++] = val;
          rec.incSwaps();
        }
      }
      rec.record({
        state: { array: [...arr] },
        sortedIndices: arr.map((_, k) => k),
        auxiliaryData: { buckets: buckets.map((b) => [...b]) },
        lines: 7,
        explanation: 'Sorted each bucket and concatenated into sorted array.',
      });
      return rec.build();
    },
  },

  // 12. Cyclic Sort
  {
    id: 'cyclic-sort',
    category: 'sorting-searching',
    name: 'Cyclic Sort',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: '1..N Index Placement',
    tags: ['sorting', 'cyclic-sort', 'O(n)', 'O(1)-space'],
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
      whenToUse: 'Array of length n containing numbers in range [1..n] or [0..n] (find missing/duplicate).',
      coreIntuition: 'Value v belongs at index v - 1. Keep swapping arr[i] to its home index until arr[i] == i + 1.',
      keyTrap: 'Infinite loop if duplicates exist and you do not check arr[i] !== arr[correctIdx].',
    },
    leetcodeProblems: [
      lc(268, 'Missing Number', 'Easy', 'missing-number', 'Cyclic Sort'),
      lc(448, 'Find All Numbers Disappeared in an Array', 'Easy', 'find-all-numbers-disappeared-in-an-array', 'Cyclic Sort'),
      lc(41, 'First Missing Positive', 'Hard', 'first-missing-positive', 'Cyclic Sort'),
    ],
    inputConfig: { kind: 'array', label: 'Permutation of 1..N', defaultData: [3, 5, 2, 1, 4, 7, 6], allowPresets: false },
    code: makeCodeBundle({
      py: `def cyclic_sort(nums):
  i = 0
  while i < len(nums):
    correct = nums[i] - 1
    if 0 <= correct < len(nums) and nums[i] != nums[correct]:
      nums[i], nums[correct] = nums[correct], nums[i]
    else:
      i += 1`,
      js: `function cyclicSort(nums) {
  let i = 0;
  while (i < nums.length) {
    const correct = nums[i] - 1;
    if (correct >= 0 && correct < nums.length && nums[i] !== nums[correct]) {
      [nums[i], nums[correct]] = [nums[correct], nums[i]];
    } else i++;
  }
}`,
      ts: `function cyclicSort(nums: number[]): void {
  let i = 0;
  while (i < nums.length) {
    const correct = nums[i] - 1;
    if (correct >= 0 && correct < nums.length && nums[i] !== nums[correct]) {
      [nums[i], nums[correct]] = [nums[correct], nums[i]];
    } else i++;
  }
}`,
      java: `void cyclicSort(int[] nums) {
  int i = 0;
  while (i < nums.length) {
    int c = nums[i] - 1;
    if (c >= 0 && c < nums.length && nums[i] != nums[c]) {
      int t = nums[i]; nums[i] = nums[c]; nums[c] = t;
    } else i++;
  }
}`,
      cpp: `void cyclicSort(vector<int>& nums) {
  int i = 0;
  while (i < (int)nums.size()) {
    int c = nums[i] - 1;
    if (c >= 0 && c < (int)nums.size() && nums[i] != nums[c]) swap(nums[i], nums[c]);
    else i++;
  }
}`,
    }),
    generateSteps: (input) => {
      const nums = [...(Array.isArray(input) ? input : [3, 5, 2, 1, 4, 7, 6])];
      const rec = new StepRecorder();
      let i = 0;
      while (i < nums.length) {
        const correct = nums[i] - 1;
        rec.incComparisons();
        if (correct >= 0 && correct < nums.length && nums[i] !== nums[correct]) {
          rec.record({
            state: { array: [...nums] },
            activeIndices: [i, correct],
            pointers: [{ index: i, label: 'i', color: 'primary' }, { index: correct, label: 'home', color: 'secondary' }],
            lines: 5,
            explanation: `nums[${i}]=${nums[i]} belongs at index ${correct}. Swap!`,
          });
          [nums[i], nums[correct]] = [nums[correct], nums[i]];
          rec.incSwaps();
        } else {
          rec.record({
            state: { array: [...nums] },
            sortedIndices: [i],
            pointers: [{ index: i, label: 'i', color: 'success' }],
            lines: 7,
            explanation: `nums[${i}]=${nums[i]} is in its home spot. Advance i.`,
          });
          i++;
        }
      }
      rec.record({
        state: { array: [...nums] },
        sortedIndices: nums.map((_, k) => k),
        lines: 1,
        explanation: 'Cyclic Sort complete in O(n) time & O(1) space.',
      });
      return rec.build();
    },
  },

  // 13. Linear Search
  {
    id: 'linear-search',
    category: 'sorting-searching',
    name: 'Linear Search',
    difficulty: 'Easy',
    visualizer: 'array',
    patternName: 'Sequential Scan',
    tags: ['searching', 'unsorted', 'O(n)'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Unsorted data or single-pass search where sorting O(n log n) is not amortized.',
      coreIntuition: 'Inspect each index 0..n-1 sequentially until target matches.',
      keyTrap: 'Performing repeated linear searches on static data — sort or hash it first!',
    },
    leetcodeProblems: [lc(1, 'Two Sum', 'Easy', 'two-sum', 'Scan vs Hash')],
    inputConfig: { kind: 'array-target', label: 'Array & Target', defaultData: SEARCH_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def linear_search(arr, target):
  for i, val in enumerate(arr):
    if val == target:
      return i
  return -1`,
      js: `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
      ts: `function linearSearch(arr: number[], target: number): number {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
      java: `int linearSearch(int[] arr, int target) {
  for (int i = 0; i < arr.length; i++)
    if (arr[i] == target) return i;
  return -1;
}`,
      cpp: `int linearSearch(const vector<int>& arr, int target) {
  for (int i = 0; i < (int)arr.size(); i++)
    if (arr[i] == target) return i;
  return -1;
}`,
    }),
    generateSteps: (input) => {
      const { array = SEARCH_DEFAULT.array, target = 45 } = input || SEARCH_DEFAULT;
      const rec = new StepRecorder();
      for (let i = 0; i < array.length; i++) {
        rec.incComparisons();
        const match = array[i] === target;
        rec.record({
          state: { array: [...array] },
          activeIndices: [i],
          foundIndices: match ? [i] : [],
          pointers: [{ index: i, label: 'i', color: match ? 'success' : 'primary' }],
          auxiliaryData: { target },
          lines: match ? 4 : 3,
          explanation: match ? `Found target ${target} at index ${i}!` : `Check arr[${i}]=${array[i]} != ${target}.`,
        });
        if (match) return rec.build();
      }
      rec.record({ state: { array: [...array] }, auxiliaryData: { target }, lines: 5, explanation: `Target ${target} not found.` });
      return rec.build();
    },
  },

  // 14. Binary Search
  {
    id: 'binary-search',
    category: 'sorting-searching',
    name: 'Binary Search',
    difficulty: 'Easy',
    visualizer: 'array',
    patternName: 'Monotonic Halving Search',
    tags: ['searching', 'binary-search', 'O(log n)'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Sorted array or any monotonic boolean predicate F,F,...,T,T.',
      coreIntuition: 'Compare midpoint against target and discard half the search space every step.',
      keyTrap: 'Off-by-one loop condition (l <= r vs l < r) and integer overflow in l + (r - l) // 2.',
    },
    leetcodeProblems: [
      lc(704, 'Binary Search', 'Easy', 'binary-search', 'Classic Binary Search'),
      lc(33, 'Search in Rotated Sorted Array', 'Medium', 'search-in-rotated-sorted-array', 'Modified Binary Search'),
    ],
    inputConfig: { kind: 'array-target', label: 'Sorted Array & Target', defaultData: SEARCH_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def binary_search(arr, target):
  l, r = 0, len(arr) - 1
  while l <= r:
    mid = l + (r - l) // 2
    if arr[mid] == target: return mid
    elif arr[mid] < target: l = mid + 1
    else: r = mid - 1
  return -1`,
      js: `function binarySearch(arr, target) {
  let l = 0, r = arr.length - 1;
  while (l <= r) {
    const mid = l + ((r - l) >> 1);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}`,
      ts: `function binarySearch(arr: number[], target: number): number {
  let l = 0, r = arr.length - 1;
  while (l <= r) {
    const mid = l + ((r - l) >> 1);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}`,
      java: `int binarySearch(int[] arr, int target) {
  int l = 0, r = arr.length - 1;
  while (l <= r) {
    int mid = l + (r - l) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}`,
      cpp: `int binarySearch(const vector<int>& arr, int target) {
  int l = 0, r = (int)arr.size() - 1;
  while (l <= r) {
    int mid = l + (r - l) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}`,
    }),
    generateSteps: (input) => {
      const raw = input || SEARCH_DEFAULT;
      const arr = [...(raw.array || SEARCH_DEFAULT.array)].sort((a, b) => a - b);
      const target = raw.target ?? 45;
      const rec = new StepRecorder();
      let l = 0;
      let r = arr.length - 1;
      let asked = false;

      while (l <= r) {
        const mid = l + ((r - l) >> 1);
        rec.incComparisons();
        const match = arr[mid] === target;
        const prompt =
          !asked && !match
            ? {
                id: `bsearch-${l}-${r}`,
                question: `arr[mid]=${arr[mid]} while target=${target}. Which half stays active?`,
                options: [
                  { id: 'right', label: `Right half (l = ${mid + 1})` },
                  { id: 'left', label: `Left half (r = ${mid - 1})` },
                ],
                correctOptionId: arr[mid] < target ? 'right' : 'left',
                rationale:
                  arr[mid] < target
                    ? `${arr[mid]} < ${target}, so target must be to the right.`
                    : `${arr[mid]} > ${target}, so target must be to the left.`,
              }
            : undefined;
        if (prompt) asked = true;

        rec.record({
          state: { array: [...arr] },
          activeIndices: [mid],
          foundIndices: match ? [mid] : [],
          pointers: [
            { index: l, label: 'L', color: 'accent' },
            { index: mid, label: 'M', color: match ? 'success' : 'primary' },
            { index: r, label: 'R', color: 'secondary' },
          ],
          auxiliaryData: { range: [l, r], target, midVal: arr[mid] },
          lines: match ? 5 : arr[mid] < target ? 6 : 7,
          explanation: match
            ? `Found target ${target} at mid=${mid}!`
            : `arr[${mid}]=${arr[mid]} ${arr[mid] < target ? '<' : '>'} ${target}: discard half.`,
          decisionPrompt: prompt,
        });
        if (match) return rec.build();
        if (arr[mid] < target) l = mid + 1;
        else r = mid - 1;
      }
      rec.record({ state: { array: [...arr] }, auxiliaryData: { target }, lines: 8, explanation: `Target ${target} not found.` });
      return rec.build();
    },
  },

  // 15. Binary Search on Answer (Koko Eating Bananas)
  {
    id: 'binary-search-answer',
    category: 'sorting-searching',
    name: 'Binary Search on Answer (Koko)',
    shortName: 'BS on Answer',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Feasibility Predicate Search',
    tags: ['binary-search', 'monotonic', 'leetcode-875'],
    complexity: {
      timeBest: 'O(n log M)',
      timeAverage: 'O(n log M)',
      timeWorst: 'O(n log M)',
      spaceWorst: 'O(1)',
      curveBest: 'nlogn',
      curveAverage: 'nlogn',
      curveWorst: 'nlogn',
    },
    patternTell: {
      whenToUse: '"Minimize the maximum" or "Find minimum speed/capacity such that condition holds within H hours/days."',
      coreIntuition: 'Binary search over the answer space [1..max(piles)] using an O(n) greedy feasibility check.',
      keyTrap: 'Keep r = mid (not mid - 1) when searching for the first feasible value.',
    },
    leetcodeProblems: [
      lc(875, 'Koko Eating Bananas', 'Medium', 'koko-eating-bananas', 'BS on Answer'),
      lc(1011, 'Capacity To Ship Packages Within D Days', 'Medium', 'capacity-to-ship-packages-within-d-days', 'BS on Answer'),
    ],
    inputConfig: { kind: 'array-target', label: 'Piles & Max Hours H', defaultData: { array: [3, 6, 7, 11], target: 8 }, allowPresets: false },
    code: makeCodeBundle({
      py: `def min_eating_speed(piles, h):
  l, r = 1, max(piles)
  while l < r:
    mid = (l + r) // 2
    hours = sum((p + mid - 1) // mid for p in piles)
    if hours <= h: r = mid
    else: l = mid + 1
  return l`,
      js: `function minEatingSpeed(piles, h) {
  let l = 1, r = Math.max(...piles);
  while (l < r) {
    const mid = (l + r) >> 1;
    const hours = piles.reduce((s, p) => s + Math.ceil(p / mid), 0);
    if (hours <= h) r = mid;
    else l = mid + 1;
  }
  return l;
}`,
      ts: `function minEatingSpeed(piles: number[], h: number): number {
  let l = 1, r = Math.max(...piles);
  while (l < r) {
    const mid = (l + r) >> 1;
    const hours = piles.reduce((s, p) => s + Math.ceil(p / mid), 0);
    if (hours <= h) r = mid;
    else l = mid + 1;
  }
  return l;
}`,
      java: `int minEatingSpeed(int[] piles, int h) {
  int l = 1, r = Arrays.stream(piles).max().getAsInt();
  while (l < r) {
    int mid = l + (r - l) / 2, hrs = 0;
    for (int p : piles) hrs += (p + mid - 1) / mid;
    if (hrs <= h) r = mid; else l = mid + 1;
  }
  return l;
}`,
      cpp: `int minEatingSpeed(vector<int>& piles, int h) {
  int l = 1, r = *max_element(piles.begin(), piles.end());
  while (l < r) {
    int mid = l + (r - l) / 2, hrs = 0;
    for (int p : piles) hrs += (p + mid - 1) / mid;
    if (hrs <= h) r = mid; else l = mid + 1;
  }
  return l;
}`,
    }),
    generateSteps: (input) => {
      const piles = input?.array || [3, 6, 7, 11];
      const h = input?.target || 8;
      const maxP = Math.max(1, ...piles);
      const speedSpace = Array.from({ length: maxP }, (_, i) => i + 1);
      const rec = new StepRecorder();
      let l = 1;
      let r = maxP;
      while (l < r) {
        const mid = (l + r) >> 1;
        const hours = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
        rec.incComparisons(piles.length);
        const ok = hours <= h;
        rec.record({
          state: { array: speedSpace },
          activeIndices: [mid - 1],
          pointers: [
            { index: l - 1, label: 'L', color: 'accent' },
            { index: mid - 1, label: `k=${mid}`, color: ok ? 'success' : 'error' },
            { index: r - 1, label: 'R', color: 'secondary' },
          ],
          auxiliaryData: { piles, maxHours: h, speedMid: mid, hoursNeeded: hours, feasible: ok, range: [l - 1, r - 1] },
          lines: ok ? 6 : 7,
          explanation: `Test speed k=${mid}: takes ${hours}h (limit ${h}h) → ${ok ? 'Feasible! Try slower' : 'Too slow! Increase k'}.`,
        });
        if (ok) r = mid;
        else l = mid + 1;
      }
      rec.record({
        state: { array: speedSpace },
        foundIndices: [l - 1],
        auxiliaryData: { piles, optimalSpeed: l },
        lines: 8,
        explanation: `Minimum feasible eating speed is k = ${l}.`,
      });
      return rec.build();
    },
  },

  // 16. Jump Search
  {
    id: 'jump-search',
    category: 'sorting-searching',
    name: 'Jump Search',
    difficulty: 'Easy',
    visualizer: 'array',
    patternName: '√n Block Skipping',
    tags: ['searching', 'sqrt-decomposition', 'O(sqrt(n))'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(√n)',
      timeWorst: 'O(√n)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Sorted arrays where backward jumping is costly (e.g. tape/forward-biased media).',
      coreIntuition: 'Jump ahead by step = √n until arr[step] >= target, then linearly scan the single block.',
      keyTrap: 'Clamp block end to n - 1 before indexing arr[Math.min(step, n) - 1].',
    },
    leetcodeProblems: [lc(704, 'Binary Search', 'Easy', 'binary-search', 'Sorted Search')],
    inputConfig: { kind: 'array-target', label: 'Sorted Array & Target', defaultData: SEARCH_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def jump_search(arr, target):
  n = len(arr); step = int(n ** 0.5); prev = 0
  while arr[min(step, n) - 1] < target:
    prev = step; step += int(n ** 0.5)
    if prev >= n: return -1
  while arr[prev] < target:
    prev += 1
    if prev == min(step, n): return -1
  return prev if arr[prev] == target else -1`,
      js: `function jumpSearch(arr, target) {
  const n = arr.length;
  let step = Math.floor(Math.sqrt(n)), prev = 0;
  while (arr[Math.min(step, n) - 1] < target) {
    prev = step; step += Math.floor(Math.sqrt(n));
    if (prev >= n) return -1;
  }
  for (let i = prev; i < Math.min(step, n); i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
      ts: `function jumpSearch(arr: number[], target: number): number {
  const n = arr.length;
  let step = Math.floor(Math.sqrt(n)), prev = 0;
  while (arr[Math.min(step, n) - 1] < target) {
    prev = step; step += Math.floor(Math.sqrt(n));
    if (prev >= n) return -1;
  }
  for (let i = prev; i < Math.min(step, n); i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
      java: `// Jump by sqrt(n), then linear scan within [prev, min(step, n))`,
      cpp: `// Jump by sqrt(n), then linear scan within [prev, min(step, n))`,
    }),
    generateSteps: (input) => {
      const raw = input || SEARCH_DEFAULT;
      const arr = [...(raw.array || SEARCH_DEFAULT.array)].sort((a, b) => a - b);
      const target = raw.target ?? 45;
      const n = arr.length;
      const block = Math.max(1, Math.floor(Math.sqrt(n)));
      let step = block;
      let prev = 0;
      const rec = new StepRecorder();

      while (arr[Math.min(step, n) - 1] < target) {
        const probe = Math.min(step, n) - 1;
        rec.incComparisons();
        rec.record({
          state: { array: [...arr] },
          activeIndices: [probe],
          pointers: [{ index: prev, label: 'prev', color: 'accent' }, { index: probe, label: 'jump', color: 'primary' }],
          auxiliaryData: { blockSize: block, target },
          lines: 4,
          explanation: `Jump block end arr[${probe}]=${arr[probe]} < ${target}. Advance by √n=${block}.`,
        });
        prev = step;
        step += block;
        if (prev >= n) {
          rec.record({ state: { array: [...arr] }, lines: 5, explanation: 'Reached end — target not found.' });
          return rec.build();
        }
      }
      for (let i = prev; i < Math.min(step, n); i++) {
        rec.incComparisons();
        const found = arr[i] === target;
        rec.record({
          state: { array: [...arr] },
          activeIndices: [i],
          foundIndices: found ? [i] : [],
          pointers: [{ index: i, label: 'scan', color: found ? 'success' : 'secondary' }],
          lines: 9,
          explanation: found ? `Found ${target} at index ${i}!` : `Linear scan arr[${i}]=${arr[i]} != ${target}.`,
        });
        if (found) return rec.build();
      }
      return rec.build();
    },
  },

  // 17. Interpolation Search
  {
    id: 'interpolation-search',
    category: 'sorting-searching',
    name: 'Interpolation Search',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Proportional Position Probing',
    tags: ['searching', 'interpolation', 'O(log log n)'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(log log n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Sorted, uniformly distributed numeric datasets (like phonebooks or timestamps).',
      coreIntuition: 'Estimate probe index proportionally: lo + ((target - arr[lo]) * (hi - lo)) / (arr[hi] - arr[lo]).',
      keyTrap: 'Division by zero if arr[hi] == arr[lo], and O(n) worst-case on exponential distributions.',
    },
    leetcodeProblems: [lc(704, 'Binary Search', 'Easy', 'binary-search', 'Uniform Search')],
    inputConfig: { kind: 'array-target', label: 'Sorted Array & Target', defaultData: SEARCH_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def interpolation_search(arr, x):
  lo, hi = 0, len(arr) - 1
  while lo <= hi and arr[lo] <= x <= arr[hi]:
    if lo == hi: return lo if arr[lo] == x else -1
    pos = lo + ((x - arr[lo]) * (hi - lo)) // (arr[hi] - arr[lo])
    if arr[pos] == x: return pos
    if arr[pos] < x: lo = pos + 1
    else: hi = pos - 1
  return -1`,
      js: `function interpolationSearch(arr, x) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi && x >= arr[lo] && x <= arr[hi]) {
    if (lo === hi) return arr[lo] === x ? lo : -1;
    const pos = lo + Math.floor(((x - arr[lo]) * (hi - lo)) / (arr[hi] - arr[lo]));
    if (arr[pos] === x) return pos;
    if (arr[pos] < x) lo = pos + 1;
    else hi = pos - 1;
  }
  return -1;
}`,
      ts: `function interpolationSearch(arr: number[], x: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi && x >= arr[lo] && x <= arr[hi]) {
    if (lo === hi) return arr[lo] === x ? lo : -1;
    const pos = lo + Math.floor(((x - arr[lo]) * (hi - lo)) / (arr[hi] - arr[lo]));
    if (arr[pos] === x) return pos;
    if (arr[pos] < x) lo = pos + 1;
    else hi = pos - 1;
  }
  return -1;
}`,
      java: `// Probe pos = lo + ((x - arr[lo]) * (hi - lo)) / (arr[hi] - arr[lo])`,
      cpp: `// Probe pos = lo + ((x - arr[lo]) * (hi - lo)) / (arr[hi] - arr[lo])`,
    }),
    generateSteps: (input) => {
      const raw = input || SEARCH_DEFAULT;
      const arr = [...(raw.array || SEARCH_DEFAULT.array)].sort((a, b) => a - b);
      const x = raw.target ?? 45;
      const rec = new StepRecorder();
      let lo = 0;
      let hi = arr.length - 1;
      while (lo <= hi && x >= arr[lo] && x <= arr[hi]) {
        if (arr[hi] === arr[lo]) {
          rec.record({
            state: { array: [...arr] },
            foundIndices: arr[lo] === x ? [lo] : [],
            lines: 4,
            explanation: arr[lo] === x ? `Found ${x} at ${lo}` : 'Not found',
          });
          return rec.build();
        }
        const pos = lo + Math.floor(((x - arr[lo]) * (hi - lo)) / (arr[hi] - arr[lo]));
        rec.incComparisons();
        const found = arr[pos] === x;
        rec.record({
          state: { array: [...arr] },
          activeIndices: [pos],
          foundIndices: found ? [pos] : [],
          pointers: [{ index: lo, label: 'L', color: 'accent' }, { index: pos, label: 'pos', color: found ? 'success' : 'primary' }, { index: hi, label: 'R', color: 'secondary' }],
          auxiliaryData: { range: [lo, hi], estimatedPos: pos, target: x },
          lines: 5,
          explanation: `Interpolated probe pos=${pos} (val=${arr[pos]}) for target=${x}.`,
        });
        if (found) return rec.build();
        if (arr[pos] < x) lo = pos + 1;
        else hi = pos - 1;
      }
      rec.record({ state: { array: [...arr] }, lines: 9, explanation: `Target ${x} not in range.` });
      return rec.build();
    },
  },

  // 18. Exponential Search
  {
    id: 'exponential-search',
    category: 'sorting-searching',
    name: 'Exponential Search',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Doubling Range + Binary Search',
    tags: ['searching', 'unbounded', 'O(log i)'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(log i)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Unbounded / infinite sorted arrays or when target lies near index 0.',
      coreIntuition: 'Double bound i = 1, 2, 4, 8... until arr[i] >= target, then binary search [i/2 .. min(i, n-1)].',
      keyTrap: 'Always clamp upper bound to n - 1 before binary searching.',
    },
    leetcodeProblems: [
      lc(702, 'Search in a Sorted Array of Unknown Size', 'Medium', 'search-in-a-sorted-array-of-unknown-size', 'Exponential Search'),
    ],
    inputConfig: { kind: 'array-target', label: 'Sorted Array & Target', defaultData: SEARCH_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def exponential_search(arr, x):
  if arr[0] == x: return 0
  i = 1
  while i < len(arr) and arr[i] <= x: i *= 2
  return binary_search(arr, x, i // 2, min(i, len(arr) - 1))`,
      js: `function exponentialSearch(arr, x) {
  if (arr[0] === x) return 0;
  let i = 1;
  while (i < arr.length && arr[i] <= x) i *= 2;
  return binarySearchRange(arr, x, i >> 1, Math.min(i, arr.length - 1));
}`,
      ts: `function exponentialSearch(arr: number[], x: number): number {
  if (arr[0] === x) return 0;
  let i = 1;
  while (i < arr.length && arr[i] <= x) i *= 2;
  return binarySearchRange(arr, x, i >> 1, Math.min(i, arr.length - 1));
}`,
      java: `// Double bound i *= 2 while arr[i] <= x, then binarySearch(i/2, min(i, n-1))`,
      cpp: `// Double bound i *= 2 while arr[i] <= x, then binarySearch(i/2, min(i, n-1))`,
    }),
    generateSteps: (input) => {
      const raw = input || SEARCH_DEFAULT;
      const arr = [...(raw.array || SEARCH_DEFAULT.array)].sort((a, b) => a - b);
      const x = raw.target ?? 45;
      const rec = new StepRecorder();
      if (arr[0] === x) {
        rec.record({ state: { array: [...arr] }, foundIndices: [0], lines: 2, explanation: `Found ${x} at index 0!` });
        return rec.build();
      }
      let i = 1;
      while (i < arr.length && arr[i] <= x) {
        rec.incComparisons();
        rec.record({
          state: { array: [...arr] },
          activeIndices: [i],
          pointers: [{ index: i, label: 'bound', color: 'secondary' }],
          lines: 4,
          explanation: `Exponential probe arr[${i}]=${arr[i]} <= ${x}. Double bound to ${i * 2}.`,
        });
        i *= 2;
      }
      let l = i >> 1;
      let r = Math.min(i, arr.length - 1);
      while (l <= r) {
        const mid = l + ((r - l) >> 1);
        rec.incComparisons();
        const found = arr[mid] === x;
        rec.record({
          state: { array: [...arr] },
          activeIndices: [mid],
          foundIndices: found ? [mid] : [],
          pointers: [{ index: l, label: 'L', color: 'accent' }, { index: mid, label: 'M', color: 'primary' }, { index: r, label: 'R', color: 'secondary' }],
          auxiliaryData: { range: [l, r] },
          lines: 5,
          explanation: found ? `Found ${x} at index ${mid}!` : `Binary search [${l}..${r}]: check mid=${mid} (${arr[mid]}).`,
        });
        if (found) return rec.build();
        if (arr[mid] < x) l = mid + 1;
        else r = mid - 1;
      }
      return rec.build();
    },
  },

  // 19. Ternary Search
  {
    id: 'ternary-search',
    category: 'sorting-searching',
    name: 'Ternary Search',
    difficulty: 'Medium',
    visualizer: 'array',
    patternName: 'Three-Way Divide & Unimodal Peak',
    tags: ['searching', 'ternary', 'unimodal', 'O(log3 n)'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(log₃ n)',
      timeWorst: 'O(log₃ n)',
      spaceWorst: 'O(1)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Finding the peak/minimum of a unimodal function or 3-way sorted search.',
      coreIntuition: 'Split [l..r] into thirds via m1 and m2, eliminating at least 1/3 of the domain each step.',
      keyTrap: 'On discrete arrays, binary search does fewer total comparisons (2*log3(n) > log2(n)).',
    },
    leetcodeProblems: [
      lc(852, 'Peak Index in a Mountain Array', 'Medium', 'peak-index-in-a-mountain-array', 'Unimodal Search'),
    ],
    inputConfig: { kind: 'array-target', label: 'Sorted Array & Target', defaultData: SEARCH_DEFAULT, allowPresets: true },
    code: makeCodeBundle({
      py: `def ternary_search(arr, x):
  l, r = 0, len(arr) - 1
  while l <= r:
    m1 = l + (r - l) // 3
    m2 = r - (r - l) // 3
    if arr[m1] == x: return m1
    if arr[m2] == x: return m2
    if x < arr[m1]: r = m1 - 1
    elif x > arr[m2]: l = m2 + 1
    else: l, r = m1 + 1, m2 - 1
  return -1`,
      js: `function ternarySearch(arr, x) {
  let l = 0, r = arr.length - 1;
  while (l <= r) {
    const m1 = l + Math.floor((r - l) / 3);
    const m2 = r - Math.floor((r - l) / 3);
    if (arr[m1] === x) return m1;
    if (arr[m2] === x) return m2;
    if (x < arr[m1]) r = m1 - 1;
    else if (x > arr[m2]) l = m2 + 1;
    else { l = m1 + 1; r = m2 - 1; }
  }
  return -1;
}`,
      ts: `function ternarySearch(arr: number[], x: number): number {
  let l = 0, r = arr.length - 1;
  while (l <= r) {
    const m1 = l + Math.floor((r - l) / 3);
    const m2 = r - Math.floor((r - l) / 3);
    if (arr[m1] === x) return m1;
    if (arr[m2] === x) return m2;
    if (x < arr[m1]) r = m1 - 1;
    else if (x > arr[m2]) l = m2 + 1;
    else { l = m1 + 1; r = m2 - 1; }
  }
  return -1;
}`,
      java: `// Partition [l..r] at m1 = l + (r-l)/3 and m2 = r - (r-l)/3`,
      cpp: `// Partition [l..r] at m1 = l + (r-l)/3 and m2 = r - (r-l)/3`,
    }),
    generateSteps: (input) => {
      const raw = input || SEARCH_DEFAULT;
      const arr = [...(raw.array || SEARCH_DEFAULT.array)].sort((a, b) => a - b);
      const x = raw.target ?? 45;
      const rec = new StepRecorder();
      let l = 0;
      let r = arr.length - 1;
      while (l <= r) {
        const m1 = l + Math.floor((r - l) / 3);
        const m2 = r - Math.floor((r - l) / 3);
        rec.incComparisons(2);
        const found1 = arr[m1] === x;
        const found2 = arr[m2] === x;
        rec.record({
          state: { array: [...arr] },
          activeIndices: [m1, m2],
          foundIndices: found1 ? [m1] : found2 ? [m2] : [],
          pointers: [
            { index: l, label: 'L', color: 'accent' },
            { index: m1, label: 'm1', color: 'primary' },
            { index: m2, label: 'm2', color: 'secondary' },
            { index: r, label: 'R', color: 'accent' },
          ],
          auxiliaryData: { range: [l, r], target: x },
          lines: found1 ? 6 : found2 ? 7 : 8,
          explanation: found1
            ? `Found ${x} at m1=${m1}!`
            : found2
            ? `Found ${x} at m2=${m2}!`
            : `Check thirds m1=${m1}(${arr[m1]}) and m2=${m2}(${arr[m2]}).`,
        });
        if (found1 || found2) return rec.build();
        if (x < arr[m1]) r = m1 - 1;
        else if (x > arr[m2]) l = m2 + 1;
        else {
          l = m1 + 1;
          r = m2 - 1;
        }
      }
      return rec.build();
    },
  },
];
