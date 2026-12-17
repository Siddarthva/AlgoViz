import { StepRecorder, makeCodeBundle } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

export const linkedStackQueueAlgorithms = [
  // 1. Singly Linked List Ops
  {
    id: 'singly-linked-list',
    category: 'linked-stacks-queues',
    name: 'Singly Linked List Operations',
    shortName: 'Singly Linked List',
    difficulty: 'Easy',
    visualizer: 'linked-list',
    patternName: 'Pointer Chaining & Dummy Head',
    tags: ['linked-list', 'pointers', 'O(1)-insert'],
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
      whenToUse: 'O(1) head insertion/deletion or dynamic pointer rewiring without array resizing.',
      coreIntuition: 'Use a dummy sentinel node before head to eliminate edge cases when mutating head.',
      keyTrap: 'Always save `curr.next` before reassigning pointers or you lose the rest of the list.',
    },
    leetcodeProblems: [
      lc(707, 'Design Linked List', 'Medium', 'design-linked-list', 'Linked List'),
      lc(203, 'Remove Linked List Elements', 'Easy', 'remove-linked-list-elements', 'Dummy Head'),
    ],
    inputConfig: { kind: 'array', label: 'Node Values', defaultData: [10, 20, 30, 40, 50], allowPresets: false },
    code: makeCodeBundle({
      py: `def insert_after(node, val):
  new_node = Node(val, node.next)
  node.next = new_node`,
      js: `function insertAfter(node, val) {
  const newNode = { val, next: node.next };
  node.next = newNode;
}`,
      ts: `function insertAfter(node: ListNode, val: number): void {
  const newNode = { val, next: node.next };
  node.next = newNode;
}`,
      java: `void insertAfter(ListNode node, int val) {
  ListNode n = new ListNode(val); n.next = node.next; node.next = n;
}`,
      cpp: `void insertAfter(ListNode* node, int val) {
  node->next = new ListNode(val, node->next);
}`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) ? input : [10, 20, 30, 40, 50];
      const rec = new StepRecorder();
      let nodes = vals.map((v, i) => ({ id: i, val: v, next: i < vals.length - 1 ? i + 1 : null }));
      rec.record({ state: { nodes }, pointers: [{ index: 0, label: 'head', color: 'primary' }], lines: 1, explanation: 'Initialized Singly Linked List.' });
      for (let i = 0; i < nodes.length; i++) {
        rec.incOperations();
        rec.record({
          state: { nodes },
          activeIndices: [i],
          pointers: [{ index: i, label: 'curr', color: 'primary' }],
          lines: 2,
          explanation: `Traverse node[${i}] (val=${nodes[i].val}).`,
        });
      }
      // Insert 99 at index 2
      const insertVal = 99;
      const mid = Math.min(2, nodes.length);
      nodes = [...nodes.slice(0, mid), { id: 99, val: insertVal, next: mid + 1 }, ...nodes.slice(mid)].map((n, idx, arr) => ({
        ...n,
        next: idx < arr.length - 1 ? idx + 1 : null,
      }));
      rec.incSwaps();
      rec.record({
        state: { nodes },
        foundIndices: [mid],
        pointers: [{ index: mid, label: 'inserted', color: 'success' }],
        lines: 3,
        explanation: `Inserted node(${insertVal}) in O(1) by rewiring prev.next → new → oldNext.`,
      });
      return rec.build();
    },
  },

  // 2. Doubly Linked List
  {
    id: 'doubly-linked-list',
    category: 'linked-stacks-queues',
    name: 'Doubly Linked List Operations',
    shortName: 'Doubly Linked List',
    difficulty: 'Easy',
    visualizer: 'linked-list',
    patternName: 'Bidirectional Prev/Next Links',
    tags: ['linked-list', 'doubly-linked', 'O(1)-delete'],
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
      whenToUse: 'O(1) node removal given a direct node reference (e.g., LRU Cache, Browser History).',
      coreIntuition: 'Update both `node.prev.next = node.next` and `node.next.prev = node.prev` simultaneously.',
      keyTrap: 'Forgetting to wire sentinel head <-> tail leads to null pointer checks on every splice.',
    },
    leetcodeProblems: [
      lc(1472, 'Design Browser History', 'Medium', 'design-browser-history', 'Doubly Linked List'),
      lc(430, 'Flatten a Multilevel Doubly Linked List', 'Medium', 'flatten-a-multilevel-doubly-linked-list', 'DLL'),
    ],
    inputConfig: { kind: 'array', label: 'Node Values', defaultData: [12, 24, 36, 48], allowPresets: false },
    code: makeCodeBundle({
      py: `def remove(node):
  node.prev.next = node.next
  node.next.prev = node.prev`,
      js: `function remove(node) {
  node.prev.next = node.next;
  node.next.prev = node.prev;
}`,
      ts: `function remove(node: DLLNode): void {
  node.prev.next = node.next;
  node.next.prev = node.prev;
}`,
      java: `void remove(DLLNode node) {
  node.prev.next = node.next; node.next.prev = node.prev;
}`,
      cpp: `void remove(DLLNode* node) {
  node->prev->next = node->next; node->next->prev = node->prev;
}`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) ? input : [12, 24, 36, 48];
      const rec = new StepRecorder();
      let nodes = vals.map((v, i) => ({ id: i, val: v, next: i < vals.length - 1 ? i + 1 : null }));
      rec.record({ state: { nodes, doubly: true }, lines: 1, explanation: 'Doubly Linked List with prev & next pointers.' });
      if (nodes.length > 2) {
        rec.record({
          state: { nodes, doubly: true },
          activeIndices: [1],
          pointers: [{ index: 1, label: 'target', color: 'error' }],
          lines: 2,
          explanation: `Select node(${nodes[1].val}) for O(1) bidirectional removal.`,
        });
        nodes = nodes.filter((_, idx) => idx !== 1).map((n, idx, arr) => ({ ...n, next: idx < arr.length - 1 ? idx + 1 : null }));
        rec.incSwaps(2);
        rec.record({
          state: { nodes, doubly: true },
          foundIndices: [0, 1],
          lines: 3,
          explanation: 'Rewired left.next ↔ right.prev in O(1) time.',
        });
      }
      return rec.build();
    },
  },

  // 3. In-Place Linked List Reversal
  {
    id: 'linked-list-reversal',
    category: 'linked-stacks-queues',
    name: 'In-Place Linked List Reversal',
    shortName: 'List Reversal',
    difficulty: 'Easy',
    visualizer: 'linked-list',
    patternName: 'Three-Pointer In-Place Reversal',
    tags: ['linked-list', 'in-place', 'leetcode-206'],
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
      whenToUse: 'Reverse entire list, reverse K-group, or palindrome linked list check.',
      coreIntuition: 'Keep `prev`, `curr`, `nxt`: save `nxt = curr.next`, flip `curr.next = prev`, then slide `prev = curr, curr = nxt`.',
      keyTrap: 'Forgetting to save `nxt` before overwriting `curr.next` drops the remaining nodes.',
    },
    leetcodeProblems: [
      lc(206, 'Reverse Linked List', 'Easy', 'reverse-linked-list', 'In-Place Reversal'),
      lc(92, 'Reverse Linked List II', 'Medium', 'reverse-linked-list-ii', 'Sublist Reversal'),
      lc(25, 'Reverse Nodes in k-Group', 'Hard', 'reverse-nodes-in-k-group', 'K-Group Reversal'),
    ],
    inputConfig: { kind: 'array', label: 'List Values', defaultData: [1, 2, 3, 4, 5], allowPresets: false },
    code: makeCodeBundle({
      py: `def reverse_list(head):
  prev, curr = None, head
  while curr:
    nxt = curr.next
    curr.next = prev
    prev, curr = curr, nxt
  return prev`,
      js: `function reverseList(head) {
  let prev = null, curr = head;
  while (curr) {
    const nxt = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nxt;
  }
  return prev;
}`,
      ts: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null, curr = head;
  while (curr) {
    const nxt = curr.next;
    curr.next = prev;
    prev = curr; curr = nxt;
  }
  return prev;
}`,
      java: `ListNode reverseList(ListNode head) {
  ListNode prev = null, curr = head;
  while (curr != null) {
    ListNode nxt = curr.next;
    curr.next = prev; prev = curr; curr = nxt;
  }
  return prev;
}`,
      cpp: `ListNode* reverseList(ListNode* head) {
  ListNode *prev = nullptr, *curr = head;
  while (curr) {
    ListNode* nxt = curr->next;
    curr->next = prev; prev = curr; curr = nxt;
  }
  return prev;
}`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) ? input : [1, 2, 3, 4, 5];
      const rec = new StepRecorder();
      const nodes = vals.map((v, i) => ({ id: i, val: v, next: i < vals.length - 1 ? i + 1 : null }));
      let prev = null;
      let curr = 0;

      while (curr !== null && curr < nodes.length) {
        const nxt = nodes[curr].next;
        rec.record({
          state: { nodes: nodes.map((n) => ({ ...n })) },
          activeIndices: [curr],
          pointers: [
            ...(prev !== null ? [{ index: prev, label: 'prev', color: 'success' }] : []),
            { index: curr, label: 'curr', color: 'primary' },
            ...(nxt !== null ? [{ index: nxt, label: 'nxt', color: 'secondary' }] : []),
          ],
          lines: 4,
          explanation: `Save nxt=${nxt !== null ? nodes[nxt].val : 'null'}, flip curr(${nodes[curr].val}).next → ${prev !== null ? nodes[prev].val : 'null'}.`,
        });
        nodes[curr].next = prev;
        rec.incSwaps();
        prev = curr;
        curr = nxt;
      }
      rec.record({
        state: { nodes: nodes.map((n) => ({ ...n })) },
        foundIndices: [prev],
        pointers: [{ index: prev, label: 'newHead', color: 'success' }],
        lines: 7,
        explanation: `Reversal complete! New head is node(${nodes[prev]?.val}).`,
      });
      return rec.build();
    },
  },

  // 4. Floyd's Tortoise & Hare Cycle Detection
  {
    id: 'floyd-cycle',
    category: 'linked-stacks-queues',
    name: "Floyd's Cycle Detection",
    shortName: "Floyd's Cycle",
    difficulty: 'Medium',
    visualizer: 'linked-list',
    patternName: 'Fast & Slow Pointers',
    tags: ['linked-list', 'fast-slow', 'cycle', 'leetcode-142'],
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
      whenToUse: 'Detect a cycle, find cycle entry node, find middle of linked list, or duplicate number in O(1) space.',
      coreIntuition: 'Slow moves 1 step, Fast moves 2 steps. Inside a cycle they MUST collide; resetting slow to head and stepping both by 1 finds the cycle start.',
      keyTrap: 'Always guard `while fast and fast.next` to avoid null dereference on acyclic lists.',
    },
    leetcodeProblems: [
      lc(141, 'Linked List Cycle', 'Easy', 'linked-list-cycle', 'Fast & Slow'),
      lc(142, 'Linked List Cycle II', 'Medium', 'linked-list-cycle-ii', "Floyd's Entry"),
      lc(287, 'Find the Duplicate Number', 'Medium', 'find-the-duplicate-number', "Floyd's Array Cycle"),
    ],
    inputConfig: { kind: 'array', label: 'Node Values (tail connects to index 2)', defaultData: [3, 2, 0, -4, 7, 9], allowPresets: false },
    code: makeCodeBundle({
      py: `def detect_cycle(head):
  slow = fast = head
  while fast and fast.next:
    slow = slow.next
    fast = fast.next.next
    if slow == fast:
      slow = head
      while slow != fast:
        slow, fast = slow.next, fast.next
      return slow`,
      js: `function detectCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      slow = head;
      while (slow !== fast) { slow = slow.next; fast = fast.next; }
      return slow;
    }
  }
  return null;
}`,
      ts: `// Step slow by 1, fast by 2; on collision reset slow=head and step both by 1`,
      java: `// Step slow by 1, fast by 2; on collision reset slow=head and step both by 1`,
      cpp: `// Step slow by 1, fast by 2; on collision reset slow=head and step both by 1`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) ? input : [3, 2, 0, -4, 7, 9];
      const cycleTarget = Math.min(2, Math.max(0, vals.length - 2));
      const nodes = vals.map((v, i) => ({ id: i, val: v, next: i < vals.length - 1 ? i + 1 : cycleTarget }));
      const rec = new StepRecorder();
      let slow = 0;
      let fast = 0;

      for (let step = 0; step < vals.length * 2; step++) {
        slow = nodes[slow].next;
        fast = nodes[nodes[fast].next].next;
        rec.incComparisons();
        const met = slow === fast;
        rec.record({
          state: { nodes },
          activeIndices: [slow, fast],
          foundIndices: met ? [slow] : [],
          pointers: [
            { index: slow, label: 'slow', color: 'primary' },
            { index: fast, label: 'fast', color: 'secondary' },
          ],
          auxiliaryData: { cycleTarget, phase: met ? 'Collision!' : 'Phase 1: Racing' },
          lines: met ? 6 : 5,
          explanation: met
            ? `Tortoise & Hare collided at node[${slow}] (val=${nodes[slow].val})!`
            : `slow → [${slow}], fast → [${fast}].`,
        });
        if (met) {
          slow = 0;
          while (slow !== fast) {
            slow = nodes[slow].next;
            fast = nodes[fast].next;
            rec.incComparisons();
            rec.record({
              state: { nodes },
              activeIndices: [slow, fast],
              pointers: [{ index: slow, label: 'slow', color: 'success' }, { index: fast, label: 'fast', color: 'warning' }],
              auxiliaryData: { cycleTarget, phase: 'Phase 2: Find Entry' },
              lines: 9,
              explanation: `Phase 2: advance both by 1 → slow=[${slow}], fast=[${fast}].`,
            });
          }
          rec.record({
            state: { nodes },
            foundIndices: [slow],
            pointers: [{ index: slow, label: 'ENTRY', color: 'success' }],
            auxiliaryData: { cycleTarget, cycleEntryVal: nodes[slow].val },
            lines: 10,
            explanation: `Cycle entry found at index ${slow} (val=${nodes[slow].val})!`,
          });
          return rec.build();
        }
      }
      return rec.build();
    },
  },

  // 5. Stack Operations (Valid Parentheses)
  {
    id: 'stack-ops',
    category: 'linked-stacks-queues',
    name: 'Stack (Valid Parentheses)',
    shortName: 'Stack LIFO',
    difficulty: 'Easy',
    visualizer: 'stack-queue',
    patternName: 'LIFO Bracket Matching',
    tags: ['stack', 'lifo', 'leetcode-20'],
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
      whenToUse: 'Nested structures, undo history, expression parsing, DFS iterative state.',
      coreIntuition: 'Push opening tokens onto LIFO stack; every closing token must match stack top.',
      keyTrap: 'Check stack is non-empty before popping and empty at the end.',
    },
    leetcodeProblems: [
      lc(20, 'Valid Parentheses', 'Easy', 'valid-parentheses', 'LIFO Stack'),
      lc(155, 'Min Stack', 'Medium', 'min-stack', 'Stack Design'),
    ],
    inputConfig: { kind: 'string', label: 'Brackets Expression', defaultData: '({[]})' },
    code: makeCodeBundle({
      py: `def is_valid(s):
  stack = []; pairs = {')':'(', ']':'[', '}':'{'}
  for ch in s:
    if ch in '([{': stack.append(ch)
    elif not stack or stack.pop() != pairs[ch]: return False
  return len(stack) == 0`,
      js: `function isValid(s) {
  const stack = [], pairs = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}`,
      ts: `function isValid(s: string): boolean {
  const stack: string[] = [], pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}`,
      java: `// Push openers, pop and verify matching opener on closers`,
      cpp: `// Push openers, pop and verify matching opener on closers`,
    }),
    generateSteps: (input) => {
      const s = typeof input === 'string' && input.length ? input : '({[]})';
      const chars = s.split('');
      const stack = [];
      const pairs = { ')': '(', ']': '[', '}': '{' };
      const rec = new StepRecorder();
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        rec.incOperations();
        if ('([{'.includes(ch)) {
          stack.push(ch);
          rec.setMemoryDepth(stack.length);
          rec.record({
            state: { array: chars, stack: [...stack] },
            activeIndices: [i],
            auxiliaryData: { containerTitle: 'LIFO Call/Bracket Stack' },
            lines: 4,
            explanation: `Push '${ch}' onto stack.`,
          });
        } else {
          const top = stack.pop();
          const ok = top === pairs[ch];
          rec.record({
            state: { array: chars, stack: [...stack] },
            activeIndices: [i],
            auxiliaryData: { containerTitle: 'LIFO Call/Bracket Stack', popped: top, matched: ok },
            lines: 5,
            explanation: ok ? `Popped '${top}' matches '${ch}'.` : `Mismatch! '${top || 'empty'}' != '${pairs[ch]}'.`,
          });
          if (!ok) return rec.build();
        }
      }
      return rec.build();
    },
  },

  // 6. Queue Circular FIFO Operations
  {
    id: 'queue-ops',
    category: 'linked-stacks-queues',
    name: 'Queue (Circular FIFO Buffer)',
    shortName: 'Queue FIFO',
    difficulty: 'Easy',
    visualizer: 'stack-queue',
    patternName: 'FIFO Enqueue / Dequeue',
    tags: ['queue', 'fifo', 'bfs', 'leetcode-622'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1)',
      timeWorst: 'O(1)',
      spaceWorst: 'O(k)',
      curveBest: '1',
      curveAverage: '1',
      curveWorst: '1',
    },
    patternTell: {
      whenToUse: 'BFS level-order processing, task scheduling, sliding window buffers.',
      coreIntuition: 'Maintain head & tail modulo capacity `(idx + 1) % k` for O(1) array-backed FIFO operations.',
      keyTrap: 'Using `Array.shift()` in JS/Python list `pop(0)` is O(n) — use a circular index or deque.',
    },
    leetcodeProblems: [
      lc(622, 'Design Circular Queue', 'Medium', 'design-circular-queue', 'Circular Queue'),
      lc(933, 'Number of Recent Calls', 'Easy', 'number-of-recent-calls', 'FIFO Queue'),
    ],
    inputConfig: { kind: 'array', label: 'Stream Elements', defaultData: [10, 20, 30, 40, 50], allowPresets: false },
    code: makeCodeBundle({
      py: `def enqueue(q, val): q.append(val)
def dequeue(q): return q.popleft()`,
      js: `// Circular index: tail = (tail + 1) % cap; head = (head + 1) % cap`,
      ts: `// Circular index: tail = (tail + 1) % cap; head = (head + 1) % cap`,
      java: `// ArrayDeque<Integer> q = new ArrayDeque<>(); q.offer(x); q.poll();`,
      cpp: `// queue<int> q; q.push(x); q.pop();`,
    }),
    generateSteps: (input) => {
      const items = Array.isArray(input) ? input : [10, 20, 30, 40, 50];
      const rec = new StepRecorder();
      const queue = [];
      for (let i = 0; i < items.length; i++) {
        queue.push(items[i]);
        rec.incOperations();
        rec.setMemoryDepth(queue.length);
        rec.record({
          state: { array: items, queue: [...queue] },
          activeIndices: [i],
          auxiliaryData: { containerTitle: 'FIFO Queue (Front → Back)' },
          lines: 1,
          explanation: `Enqueue ${items[i]} at back of queue.`,
        });
      }
      while (queue.length > 0) {
        const front = queue.shift();
        rec.incOperations();
        rec.record({
          state: { array: items, queue: [...queue] },
          auxiliaryData: { containerTitle: 'FIFO Queue (Front → Back)', dequeued: front },
          lines: 2,
          explanation: `Dequeue ${front} from front of queue.`,
        });
      }
      return rec.build();
    },
  },

  // 7. LRU Cache (Doubly Linked List + HashMap side-by-side)
  {
    id: 'lru-cache',
    category: 'linked-stacks-queues',
    name: 'LRU Cache (DLL + HashMap)',
    shortName: 'LRU Cache',
    difficulty: 'Medium',
    visualizer: 'lru-cache',
    patternName: 'O(1) HashMap + Doubly Linked List',
    tags: ['lru-cache', 'design', 'hashmap', 'doubly-linked-list', 'leetcode-146'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1)',
      timeWorst: 'O(1)',
      spaceWorst: 'O(capacity)',
      curveBest: '1',
      curveAverage: '1',
      curveWorst: '1',
    },
    patternTell: {
      whenToUse: 'O(1) key lookup combined with O(1) recency promotion and least-recently-used eviction.',
      coreIntuition: 'HashMap maps key → DLL Node for O(1) access; DLL orders nodes from MRU (head) to LRU (tail).',
      keyTrap: 'Don’t forget to delete the evicted tail key from BOTH the DLL AND the HashMap!',
    },
    leetcodeProblems: [
      lc(146, 'LRU Cache', 'Medium', 'lru-cache', 'DLL + HashMap'),
      lc(460, 'LFU Cache', 'Hard', 'lfu-cache', 'Freq Buckets + DLL'),
    ],
    inputConfig: { kind: 'lru', label: 'Capacity & Operations', defaultData: { capacity: 3 } },
    code: makeCodeBundle({
      py: `class LRUCache:
  def get(self, k):
    if k not in self.map: return -1
    self.move_to_front(self.map[k])
    return self.map[k].val
  def put(self, k, v):
    if k in self.map: self.remove(self.map[k])
    self.insert_front(Node(k, v))
    if len(self.map) > self.cap: self.evict_tail()`,
      js: `// get(k): O(1) map lookup + move node to MRU head
// put(k, v): update or insert at MRU head; if size > cap evict LRU tail`,
      ts: `// get(k): O(1) map lookup + move node to MRU head`,
      java: `// HashMap<Integer, Node> + DoublyLinkedList with dummy head/tail`,
      cpp: `// unordered_map<int, list<pair<int,int>>::iterator> + std::list`,
    }),
    generateSteps: () => {
      const cap = 3;
      const ops = [
        ['put', 1, 10],
        ['put', 2, 20],
        ['put', 3, 30],
        ['get', 1],
        ['put', 4, 40],
        ['get', 2],
        ['put', 3, 35],
      ];
      const rec = new StepRecorder();
      let list = []; // index 0 is MRU, end is LRU
      const map = {};

      for (const op of ops) {
        rec.incOperations();
        if (op[0] === 'put') {
          const [, k, v] = op;
          const existed = map[k] !== undefined;
          list = list.filter((e) => e.key !== k);
          list.unshift({ key: k, val: v });
          map[k] = v;
          let evicted = null;
          if (list.length > cap) {
            const tail = list.pop();
            delete map[tail.key];
            evicted = tail.key;
            rec.incSwaps();
          }
          rec.setMemoryDepth(list.length);
          rec.record({
            state: { cacheList: list.map((x) => ({ ...x })), cacheMap: { ...map }, capacity: cap },
            activeIndices: [0],
            auxiliaryData: { op: `put(${k}, ${v})`, evicted },
            lines: evicted ? 9 : 8,
            explanation: `put(${k}, ${v})${existed ? ' (updated & promoted)' : ''}${evicted !== null ? ` → Capacity full! Evicted LRU key ${evicted}.` : '.'}`,
          });
        } else {
          const [, k] = op;
          if (map[k] === undefined) {
            rec.record({
              state: { cacheList: list.map((x) => ({ ...x })), cacheMap: { ...map }, capacity: cap },
              auxiliaryData: { op: `get(${k})`, hit: false },
              lines: 3,
              explanation: `get(${k}) → Cache MISS (-1).`,
            });
          } else {
            const val = map[k];
            list = [{ key: k, val }, ...list.filter((e) => e.key !== k)];
            rec.record({
              state: { cacheList: list.map((x) => ({ ...x })), cacheMap: { ...map }, capacity: cap },
              activeIndices: [0],
              auxiliaryData: { op: `get(${k})`, hit: true, returned: val },
              lines: 4,
              explanation: `get(${k}) → Cache HIT (${val})! Promoted key ${k} to MRU head.`,
            });
          }
        }
      }
      return rec.build();
    },
  },

  // 8. Monotonic Stack (Next Greater Element)
  {
    id: 'monotonic-stack-nge',
    category: 'linked-stacks-queues',
    name: 'Monotonic Stack (Next Greater)',
    shortName: 'Monotonic Stack',
    difficulty: 'Medium',
    visualizer: 'stack-queue',
    patternName: 'Decreasing Monotonic Stack',
    tags: ['monotonic-stack', 'next-greater', 'O(n)', 'leetcode-496'],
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
      whenToUse: 'Next/Previous Greater or Smaller element, daily temperatures, stock span.',
      coreIntuition: 'Store unresolved indices in decreasing stack; when a larger element arrives, pop smaller elements and resolve their answer.',
      keyTrap: 'Each element is pushed once and popped at most once → amortized O(n), NOT O(n²).',
    },
    leetcodeProblems: [
      lc(739, 'Daily Temperatures', 'Medium', 'daily-temperatures', 'Monotonic Stack'),
      lc(496, 'Next Greater Element I', 'Easy', 'next-greater-element-i', 'Monotonic Stack'),
    ],
    inputConfig: { kind: 'array', label: 'Array Values', defaultData: [2, 1, 5, 6, 2, 3], allowPresets: true },
    code: makeCodeBundle({
      py: `def next_greater(nums):
  res = [-1] * len(nums); stack = []
  for i, x in enumerate(nums):
    while stack and nums[stack[-1]] < x:
      res[stack.pop()] = x
    stack.append(i)
  return res`,
      js: `function nextGreater(nums) {
  const res = new Array(nums.length).fill(-1), stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
      res[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return res;
}`,
      ts: `function nextGreater(nums: number[]): number[] {
  const res = new Array(nums.length).fill(-1), stack: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
      res[stack.pop()!] = nums[i];
    }
    stack.push(i);
  }
  return res;
}`,
      java: `// Push indices while decreasing; pop and assign res[idx] = nums[i] when nums[i] > top`,
      cpp: `// Push indices while decreasing; pop and assign res[idx] = nums[i] when nums[i] > top`,
    }),
    generateSteps: (input) => {
      const nums = Array.isArray(input) ? input : [2, 1, 5, 6, 2, 3];
      const res = new Array(nums.length).fill(-1);
      const stack = [];
      const rec = new StepRecorder();
      for (let i = 0; i < nums.length; i++) {
        while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
          rec.incComparisons();
          const popped = stack.pop();
          res[popped] = nums[i];
          rec.incSwaps();
          rec.record({
            state: { array: [...nums], stack: stack.map((idx) => `${idx}:${nums[idx]}`) },
            activeIndices: [i, popped],
            auxiliaryData: { containerTitle: 'Decreasing Monotonic Stack', result: [...res] },
            lines: 5,
            explanation: `${nums[i]} > ${nums[popped]} (idx ${popped}) → NextGreater[${popped}] = ${nums[i]}.`,
          });
        }
        stack.push(i);
        rec.setMemoryDepth(stack.length);
        rec.record({
          state: { array: [...nums], stack: stack.map((idx) => `${idx}:${nums[idx]}`) },
          activeIndices: [i],
          auxiliaryData: { containerTitle: 'Decreasing Monotonic Stack', result: [...res] },
          lines: 6,
          explanation: `Push index ${i} (val=${nums[i]}) onto stack.`,
        });
      }
      return rec.build();
    },
  },

  // 9. Monotonic Stack (Largest Rectangle in Histogram)
  {
    id: 'monotonic-stack-histogram',
    category: 'linked-stacks-queues',
    name: 'Largest Rectangle in Histogram',
    shortName: 'Histogram Area',
    difficulty: 'Hard',
    visualizer: 'stack-queue',
    patternName: 'Increasing Monotonic Stack',
    tags: ['monotonic-stack', 'histogram', 'leetcode-84'],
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
      whenToUse: 'Find largest rectangular area bounded by shorter bars on left and right.',
      coreIntuition: 'Maintain increasing bar heights; when a shorter bar arrives, pop taller bars and compute width = i - stack[-1] - 1.',
      keyTrap: 'Append a sentinel height 0 at the end so all remaining bars in stack get flushed.',
    },
    leetcodeProblems: [
      lc(84, 'Largest Rectangle in Histogram', 'Hard', 'largest-rectangle-in-histogram', 'Monotonic Stack'),
      lc(85, 'Maximal Rectangle', 'Hard', 'maximal-rectangle', 'Histogram DP'),
    ],
    inputConfig: { kind: 'array', label: 'Bar Heights', defaultData: [2, 1, 5, 6, 2, 3], allowPresets: true },
    code: makeCodeBundle({
      py: `def largest_rectangle(heights):
  stack = []; max_area = 0
  for i, h in enumerate(heights + [0]):
    while stack and heights[stack[-1]] > h:
      height = heights[stack.pop()]
      width = i if not stack else i - stack[-1] - 1
      max_area = max(max_area, height * width)
    stack.append(i)
  return max_area`,
      js: `function largestRectangleArea(heights) {
  const stack = []; let maxArea = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (stack.length && heights[stack[stack.length - 1]] > h) {
      const height = heights[stack.pop()];
      const width = stack.length ? i - stack[stack.length - 1] - 1 : i;
      maxArea = Math.max(maxArea, height * width);
    }
    stack.push(i);
  }
  return maxArea;
}`,
      ts: `// Maintain increasing stack; pop on shorter bar and compute width * poppedHeight`,
      java: `// Maintain increasing stack; pop on shorter bar and compute width * poppedHeight`,
      cpp: `// Maintain increasing stack; pop on shorter bar and compute width * poppedHeight`,
    }),
    generateSteps: (input) => {
      const heights = Array.isArray(input) ? input : [2, 1, 5, 6, 2, 3];
      const stack = [];
      let maxArea = 0;
      const rec = new StepRecorder();
      for (let i = 0; i <= heights.length; i++) {
        const h = i === heights.length ? 0 : heights[i];
        while (stack.length && heights[stack[stack.length - 1]] > h) {
          rec.incComparisons();
          const idx = stack.pop();
          const height = heights[idx];
          const width = stack.length ? i - stack[stack.length - 1] - 1 : i;
          const area = height * width;
          maxArea = Math.max(maxArea, area);
          rec.record({
            state: { array: heights, stack: stack.map((k) => `${k}:h=${heights[k]}`) },
            activeIndices: [idx],
            auxiliaryData: { containerTitle: 'Increasing Stack', poppedHeight: height, width, area, maxArea },
            lines: 7,
            explanation: `Pop h=${height}: width=${width} → area=${area} (max=${maxArea}).`,
          });
        }
        stack.push(i);
        rec.setMemoryDepth(stack.length);
      }
      return rec.build();
    },
  },

  // 10. Monotonic Deque (Sliding Window Maximum)
  {
    id: 'monotonic-deque-max',
    category: 'linked-stacks-queues',
    name: 'Monotonic Deque (Window Max)',
    shortName: 'Monotonic Deque',
    difficulty: 'Hard',
    visualizer: 'stack-queue',
    patternName: 'Bounded Decreasing Deque',
    tags: ['monotonic-deque', 'sliding-window', 'O(n)', 'leetcode-239'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(k)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'O(1) window maximum/minimum query as a fixed-size window slides.',
      coreIntuition: 'Pop out-of-window indices from front, pop smaller values from back, so deque front is always the window max.',
      keyTrap: 'Store INDICES in the deque (not values) so you can evict expired indices `dq[0] <= i - k`.',
    },
    leetcodeProblems: [
      lc(239, 'Sliding Window Maximum', 'Hard', 'sliding-window-maximum', 'Monotonic Deque'),
      lc(1438, 'Longest Continuous Subarray With Abs Diff <= Limit', 'Medium', 'longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit', 'Two Deques'),
    ],
    inputConfig: { kind: 'array-target', label: 'Array & Window K', defaultData: { array: [1, 3, -1, -3, 5, 3, 6, 7], target: 3 }, allowPresets: true },
    code: makeCodeBundle({
      py: `def max_sliding_window(nums, k):
  dq = deque(); res = []
  for i, x in enumerate(nums):
    if dq and dq[0] <= i - k: dq.popleft()
    while dq and nums[dq[-1]] <= x: dq.pop()
    dq.append(i)
    if i >= k - 1: res.append(nums[dq[0]])
  return res`,
      js: `function maxSlidingWindow(nums, k) {
  const dq = [], res = [];
  for (let i = 0; i < nums.length; i++) {
    if (dq.length && dq[0] <= i - k) dq.shift();
    while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) res.push(nums[dq[0]]);
  }
  return res;
}`,
      ts: `// Maintain decreasing indices in deque; front dq[0] is max for window ending at i`,
      java: `// Maintain decreasing indices in ArrayDeque; front is window max`,
      cpp: `// Maintain decreasing indices in std::deque; front is window max`,
    }),
    generateSteps: (input) => {
      const nums = input?.array || [1, 3, -1, -3, 5, 3, 6, 7];
      const k = Math.max(1, Math.min(nums.length, input?.target || 3));
      const dq = [];
      const res = [];
      const rec = new StepRecorder();
      for (let i = 0; i < nums.length; i++) {
        if (dq.length && dq[0] <= i - k) dq.shift();
        while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) {
          rec.incComparisons();
          dq.pop();
        }
        dq.push(i);
        if (i >= k - 1) res.push(nums[dq[0]]);
        rec.setMemoryDepth(dq.length);
        rec.record({
          state: { array: nums, queue: dq.map((idx) => `${idx}:${nums[idx]}`) },
          activeIndices: [i],
          auxiliaryData: { containerTitle: 'Decreasing Monotonic Deque', result: [...res], windowMax: i >= k - 1 ? nums[dq[0]] : null },
          lines: 7,
          explanation: `i=${i} (${nums[i]}): Deque front=${dq[0]} (${nums[dq[0]]})${i >= k - 1 ? ` → Window max = ${nums[dq[0]]}` : ''}.`,
        });
      }
      return rec.build();
    },
  },
];
