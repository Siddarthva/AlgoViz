import { StepRecorder, makeCodeBundle, cloneSafe } from '../engine/stepEngine';

function lc(id, title, difficulty, slug, patternTag) {
  return { id, title, difficulty, url: `https://leetcode.com/problems/${slug}/`, patternTag };
}

function makeNode(val, left = null, right = null, extra = {}) {
  return { id: String(val), value: val, left, right, ...extra };
}

function defaultBST() {
  return makeNode(
    50,
    makeNode(30, makeNode(20), makeNode(40)),
    makeNode(70, makeNode(60), makeNode(80))
  );
}

export const treesHeapsTriesAlgorithms = [
  // 1. BST Insert, Search & Delete
  {
    id: 'bst-operations',
    category: 'trees-heaps-tries',
    name: 'Binary Search Tree (Insert/Search/Delete)',
    shortName: 'BST Ops',
    difficulty: 'Medium',
    visualizer: 'tree',
    patternName: 'Ordered Binary Tree Invariant',
    tags: ['bst', 'tree', 'insert', 'delete', 'leetcode-450'],
    complexity: {
      timeBest: 'O(log n)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(h)',
      curveBest: 'logn',
      curveAverage: 'logn',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Dynamic sorted set with O(log n) search, predecessor/successor, and inorder sorted output.',
      coreIntuition: 'Left subtree < root < right subtree. Deleting a 2-child node swaps with its inorder successor (min of right subtree).',
      keyTrap: 'Skewed insertion order creates a degenerate linked list of height O(n) unless balanced (AVL/RB).',
    },
    leetcodeProblems: [
      lc(701, 'Insert into a Binary Search Tree', 'Medium', 'insert-into-a-binary-search-tree', 'BST Insert'),
      lc(450, 'Delete Node in a BST', 'Medium', 'delete-node-in-a-bst', 'BST Delete'),
      lc(98, 'Validate Binary Search Tree', 'Medium', 'validate-binary-search-tree', 'BST Bounds'),
    ],
    inputConfig: { kind: 'array', label: 'Keys to Insert into BST', defaultData: [50, 30, 70, 20, 40, 60, 80, 35], allowPresets: false },
    code: makeCodeBundle({
      py: `def insert(root, val):
  if not root: return TreeNode(val)
  if val < root.val: root.left = insert(root.left, val)
  elif val > root.val: root.right = insert(root.right, val)
  return root`,
      js: `function insert(root, val) {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) root.left = insert(root.left, val);
  else if (val > root.val) root.right = insert(root.right, val);
  return root;
}`,
      ts: `// Recurse left if val < root.val, right if val > root.val; on delete with 2 kids use inorder successor`,
      java: `// Recurse left if val < root.val, right if val > root.val; on delete with 2 kids use inorder successor`,
      cpp: `// Recurse left if val < root->val, right if val > root->val; on delete with 2 kids use inorder successor`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) && input.length ? input : [50, 30, 70, 20, 40, 60, 80, 35];
      const rec = new StepRecorder();
      let root = null;

      function insert(node, v, path) {
        if (!node) return makeNode(v);
        path.push(String(node.value));
        rec.incComparisons();
        rec.record({
          state: { tree: cloneSafe(root) },
          auxiliaryData: { activeNodeIds: [String(node.value)], visitedNodeIds: [...path], op: `Insert ${v}` },
          lines: v < node.value ? 3 : 4,
          explanation: `Insert ${v}: compare with ${node.value} → go ${v < node.value ? 'left' : 'right'}.`,
        });
        if (v < node.value) node.left = insert(node.left, v, path);
        else if (v > node.value) node.right = insert(node.right, v, path);
        return node;
      }

      for (const v of vals) {
        root = insert(root, v, []);
        rec.incSwaps();
        rec.record({
          state: { tree: cloneSafe(root) },
          auxiliaryData: { activeNodeIds: [String(v)] },
          lines: 2,
          explanation: `Inserted ${v} into BST.`,
        });
      }

      // Search & Delete demonstration on root.left if present
      const targetDel = vals[1];
      if (targetDel !== undefined) {
        rec.record({
          state: { tree: cloneSafe(root) },
          auxiliaryData: { activeNodeIds: [String(targetDel)], op: `Delete ${targetDel}` },
          lines: 5,
          explanation: `Now delete ${targetDel}: replace with inorder successor from right subtree.`,
        });
        const del = (node, key) => {
          if (!node) return null;
          if (key < node.value) node.left = del(node.left, key);
          else if (key > node.value) node.right = del(node.right, key);
          else {
            if (!node.left) return node.right;
            if (!node.right) return node.left;
            let succ = node.right;
            while (succ.left) succ = succ.left;
            node.value = succ.value;
            node.id = String(succ.value);
            node.right = del(node.right, succ.value);
          }
          return node;
        };
        root = del(root, targetDel);
        rec.incSwaps();
        rec.record({
          state: { tree: cloneSafe(root) },
          auxiliaryData: { op: `Deleted ${targetDel}` },
          lines: 5,
          explanation: `Deleted ${targetDel} while preserving BST invariant.`,
        });
      }
      return rec.build();
    },
  },

  // 2. Binary Tree DFS Traversals (Recursive & Iterative Stack)
  {
    id: 'tree-traversals',
    category: 'trees-heaps-tries',
    name: 'Tree DFS (In/Pre/Post + Iterative Stack)',
    shortName: 'Tree Traversals',
    difficulty: 'Easy',
    visualizer: 'tree',
    patternName: 'DFS Recursive & Explicit Stack',
    tags: ['tree', 'inorder', 'preorder', 'postorder', 'iterative-stack'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(h)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Preorder (serialize/clone), Inorder (BST sorted order), Postorder (bottom-up subtree DP/delete).',
      coreIntuition: 'Iterative Inorder pushes all left descendants onto an explicit stack, pops & visits, then steps right.',
      keyTrap: 'Iterative Postorder requires tracking `lastVisited` or reversing `Root -> Right -> Left`.',
    },
    leetcodeProblems: [
      lc(94, 'Binary Tree Inorder Traversal', 'Easy', 'binary-tree-inorder-traversal', 'Iterative Stack'),
      lc(144, 'Binary Tree Preorder Traversal', 'Easy', 'binary-tree-preorder-traversal', 'DFS'),
      lc(145, 'Binary Tree Postorder Traversal', 'Easy', 'binary-tree-postorder-traversal', 'DFS'),
    ],
    inputConfig: { kind: 'tree', label: 'Balanced BST', defaultData: defaultBST() },
    code: makeCodeBundle({
      py: `def inorder_iterative(root):
  stack, res, curr = [], [], root
  while curr or stack:
    while curr:
      stack.append(curr); curr = curr.left
    curr = stack.pop()
    res.append(curr.val)
    curr = curr.right
  return res`,
      js: `function inorderIterative(root) {
  const stack = [], res = []; let curr = root;
  while (curr || stack.length) {
    while (curr) { stack.push(curr); curr = curr.left; }
    curr = stack.pop();
    res.push(curr.value);
    curr = curr.right;
  }
  return res;
}`,
      ts: `// Push left spine to explicit stack, pop & visit, then shift curr = curr.right`,
      java: `// Push left spine to Stack<TreeNode>, pop & visit, then curr = curr.right`,
      cpp: `// Push left spine to stack<TreeNode*>, pop & visit, then curr = curr->right`,
    }),
    generateSteps: (input) => {
      const root = input?.value !== undefined ? input : defaultBST();
      const rec = new StepRecorder();
      const stack = [];
      const visited = [];
      let curr = root;

      while (curr || stack.length > 0) {
        while (curr) {
          stack.push(curr);
          rec.setMemoryDepth(stack.length);
          rec.incOperations();
          rec.record({
            state: { tree: root },
            auxiliaryData: {
              activeNodeIds: [curr.id],
              visitedNodeIds: [...visited],
              stack: stack.map((n) => n.value),
              output: [...visited],
            },
            lines: 5,
            explanation: `Push ${curr.value} onto explicit stack and go left.`,
          });
          curr = curr.left;
        }
        curr = stack.pop();
        visited.push(curr.id);
        rec.incOperations();
        rec.record({
          state: { tree: root },
          auxiliaryData: {
            activeNodeIds: [curr.id],
            visitedNodeIds: [...visited],
            stack: stack.map((n) => n.value),
            output: visited.map((v) => v),
          },
          lines: 7,
          explanation: `Pop & Visit ${curr.value} (Inorder). Move to right child.`,
        });
        curr = curr.right;
      }
      return rec.build();
    },
  },

  // 3. Level-Order BFS & Tree Views (Top / Bottom / Left / Right)
  {
    id: 'tree-level-order',
    category: 'trees-heaps-tries',
    name: 'Level-Order BFS & Tree Views',
    shortName: 'BFS & Tree Views',
    difficulty: 'Medium',
    visualizer: 'tree',
    patternName: 'BFS Queue + Horizontal Distance (HD)',
    tags: ['tree', 'bfs', 'right-view', 'top-view', 'leetcode-199'],
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n)',
      timeWorst: 'O(n)',
      spaceWorst: 'O(w)',
      curveBest: 'n',
      curveAverage: 'n',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Level-by-level traversal, Zigzag, Left/Right Side View, or Top/Bottom Vertical View.',
      coreIntuition: 'Track `(node, hd)` in BFS queue: Left/Right view takes first/last per level; Top/Bottom view takes first/last per horizontal distance `hd`.',
      keyTrap: 'Snapshot `levelSize = queue.length` at the start of each level.',
    },
    leetcodeProblems: [
      lc(102, 'Binary Tree Level Order Traversal', 'Medium', 'binary-tree-level-order-traversal', 'Level BFS'),
      lc(199, 'Binary Tree Right Side View', 'Medium', 'binary-tree-right-side-view', 'Right View'),
      lc(987, 'Vertical Order Traversal of a Binary Tree', 'Hard', 'vertical-order-traversal-of-a-binary-tree', 'HD Mapping'),
    ],
    inputConfig: { kind: 'tree', label: 'Binary Tree', defaultData: defaultBST() },
    code: makeCodeBundle({
      py: `def views_bfs(root):
  q = deque([(root, 0)]); right_view, top_view = [], {}
  while q:
    sz = len(q)
    for i in range(sz):
      node, hd = q.popleft()
      if i == sz - 1: right_view.append(node.val)
      if hd not in top_view: top_view[hd] = node.val
      if node.left: q.append((node.left, hd - 1))
      if node.right: q.append((node.right, hd + 1))`,
      js: `// BFS with (node, hd): capture first/last per level (Left/Right view) & per hd (Top/Bottom view)`,
      ts: `// BFS with (node, hd): capture first/last per level (Left/Right view) & per hd (Top/Bottom view)`,
      java: `// BFS with (node, hd): capture first/last per level (Left/Right view) & per hd (Top/Bottom view)`,
      cpp: `// BFS with (node, hd): capture first/last per level (Left/Right view) & per hd (Top/Bottom view)`,
    }),
    generateSteps: (input) => {
      const root = input?.value !== undefined ? input : defaultBST();
      const rec = new StepRecorder();
      const q = [{ node: root, hd: 0 }];
      const visited = [];
      const rightView = [];
      const leftView = [];
      const topView = {};
      const bottomView = {};

      while (q.length > 0) {
        const sz = q.length;
        rec.setMemoryDepth(sz);
        for (let i = 0; i < sz; i++) {
          const { node, hd } = q.shift();
          visited.push(node.id);
          if (i === 0) leftView.push(node.value);
          if (i === sz - 1) rightView.push(node.value);
          if (topView[hd] === undefined) topView[hd] = node.value;
          bottomView[hd] = node.value;
          rec.incOperations();
          if (node.left) q.push({ node: node.left, hd: hd - 1 });
          if (node.right) q.push({ node: node.right, hd: hd + 1 });
          rec.record({
            state: { tree: root },
            auxiliaryData: {
              activeNodeIds: [node.id],
              visitedNodeIds: [...visited],
              leftView: [...leftView],
              rightView: [...rightView],
              topView: { ...topView },
              bottomView: { ...bottomView },
              output: [...visited],
            },
            lines: 7,
            explanation: `BFS visit ${node.value} (hd=${hd}): RightView=[${rightView.join(',')}], LeftView=[${leftView.join(',')}].`,
          });
        }
      }
      return rec.build();
    },
  },

  // 4. AVL Tree (Live LL, RR, LR, RL Rotations)
  {
    id: 'avl-tree',
    category: 'trees-heaps-tries',
    name: 'AVL Self-Balancing Tree',
    shortName: 'AVL Rotations',
    difficulty: 'Hard',
    visualizer: 'tree',
    patternName: 'Height-Balanced Rotations (LL/RR/LR/RL)',
    tags: ['avl', 'rotations', 'balanced-bst', 'O(log n)'],
    complexity: {
      timeBest: 'O(log n)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(n)',
      curveBest: 'logn',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Strict O(log n) worst-case lookup where read queries vastly outnumber writes.',
      coreIntuition: 'Maintain balance factor `bf = h(left) - h(right) ∈ {-1, 0, +1}`. Rebalance via LL, RR, LR, or RL rotations.',
      keyTrap: 'Update child height BEFORE parent height during rotation, and remember LR/RL require TWO rotations.',
    },
    leetcodeProblems: [
      lc(110, 'Balanced Binary Tree', 'Easy', 'balanced-binary-tree', 'Height Balance'),
      lc(1382, 'Balance a Binary Search Tree', 'Medium', 'balance-a-binary-search-tree', 'BST Balancing'),
    ],
    inputConfig: { kind: 'array', label: 'Insertion Sequence (triggers rotations)', defaultData: [30, 20, 10, 25, 40, 50, 45], allowPresets: false },
    code: makeCodeBundle({
      py: `def insert_avl(node, key):
  # standard BST insert, then update height
  bf = height(node.left) - height(node.right)
  if bf > 1 and key < node.left.val: return rotate_right(node)      # LL
  if bf < -1 and key > node.right.val: return rotate_left(node)      # RR
  if bf > 1 and key > node.left.val:
    node.left = rotate_left(node.left); return rotate_right(node)    # LR
  if bf < -1 and key < node.right.val:
    node.right = rotate_right(node.right); return rotate_left(node)  # RL`,
      js: `// Compute bf = h(L) - h(R); apply LL (Right), RR (Left), LR (Left+Right), RL (Right+Left)`,
      ts: `// Compute bf = h(L) - h(R); apply LL (Right), RR (Left), LR (Left+Right), RL (Right+Left)`,
      java: `// Compute bf = h(L) - h(R); apply LL (Right), RR (Left), LR (Left+Right), RL (Right+Left)`,
      cpp: `// Compute bf = h(L) - h(R); apply LL (Right), RR (Left), LR (Left+Right), RL (Right+Left)`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) && input.length ? input : [30, 20, 10, 25, 40, 50, 45];
      const rec = new StepRecorder();
      let root = null;
      const h = (n) => (n ? n.height : 0);
      const upd = (n) => {
        if (!n) return;
        n.height = 1 + Math.max(h(n.left), h(n.right));
        n.meta = `h:${n.height}`;
      };
      const bf = (n) => (n ? h(n.left) - h(n.right) : 0);

      const rotR = (y) => {
        const x = y.left;
        y.left = x.right;
        x.right = y;
        upd(y);
        upd(x);
        rec.incSwaps();
        return x;
      };
      const rotL = (x) => {
        const y = x.right;
        x.right = y.left;
        y.left = x;
        upd(x);
        upd(y);
        rec.incSwaps();
        return y;
      };

      function insert(node, val) {
        if (!node) return makeNode(val, null, null, { height: 1, meta: 'h:1' });
        rec.incComparisons();
        if (val < node.value) node.left = insert(node.left, val);
        else if (val > node.value) node.right = insert(node.right, val);
        else return node;
        upd(node);
        const balance = bf(node);
        if (balance > 1 && val < node.left.value) {
          rec.record({ state: { tree: cloneSafe(root) }, auxiliaryData: { activeNodeIds: [node.id], rotation: 'LL' }, lines: 4, explanation: `Imbalance (bf=${balance}) at ${node.value} → LL Case: Right Rotation.` });
          return rotR(node);
        }
        if (balance < -1 && val > node.right.value) {
          rec.record({ state: { tree: cloneSafe(root) }, auxiliaryData: { activeNodeIds: [node.id], rotation: 'RR' }, lines: 5, explanation: `Imbalance (bf=${balance}) at ${node.value} → RR Case: Left Rotation.` });
          return rotL(node);
        }
        if (balance > 1 && val > node.left.value) {
          rec.record({ state: { tree: cloneSafe(root) }, auxiliaryData: { activeNodeIds: [node.id], rotation: 'LR' }, lines: 7, explanation: `Imbalance (bf=${balance}) at ${node.value} → LR Case: Left-Right Double Rotation.` });
          node.left = rotL(node.left);
          return rotR(node);
        }
        if (balance < -1 && val < node.right.value) {
          rec.record({ state: { tree: cloneSafe(root) }, auxiliaryData: { activeNodeIds: [node.id], rotation: 'RL' }, lines: 9, explanation: `Imbalance (bf=${balance}) at ${node.value} → RL Case: Right-Left Double Rotation.` });
          node.right = rotR(node.right);
          return rotL(node);
        }
        return node;
      }

      for (const v of vals) {
        root = insert(root, v);
        rec.record({
          state: { tree: cloneSafe(root) },
          auxiliaryData: { activeNodeIds: [String(v)] },
          lines: 1,
          explanation: `AVL tree after inserting ${v}.`,
        });
      }
      return rec.build();
    },
  },

  // 5. Red-Black Tree
  {
    id: 'red-black-tree',
    category: 'trees-heaps-tries',
    name: 'Red-Black Tree Insertion',
    shortName: 'Red-Black Tree',
    difficulty: 'Hard',
    visualizer: 'tree',
    patternName: '2-3-4 Equivalence via Color Flips & Rotations',
    tags: ['red-black-tree', 'self-balancing', 'llrb'],
    complexity: {
      timeBest: 'O(log n)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(n)',
      curveBest: 'logn',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Ordered maps/sets (`std::map`, Java `TreeMap`) needing fast amortized inserts with <= 2 rotations.',
      coreIntuition: 'New nodes start RED. Maintain: root is BLACK, no two consecutive RED nodes, equal black-height on all paths.',
      keyTrap: 'Always force root back to BLACK after recoloring/rotation cascade.',
    },
    leetcodeProblems: [lc(220, 'Contains Duplicate III', 'Hard', 'contains-duplicate-iii', 'Ordered TreeSet')],
    inputConfig: { kind: 'array', label: 'Keys to Insert', defaultData: [10, 20, 30, 15, 25, 5, 1], allowPresets: false },
    code: makeCodeBundle({
      py: `def insert_llrb(h, key):
  if not h: return Node(key, color='red')
  if key < h.val: h.left = insert_llrb(h.left, key)
  else: h.right = insert_llrb(h.right, key)
  if is_red(h.right) and not is_red(h.left): h = rotate_left(h)
  if is_red(h.left) and is_red(h.left.left): h = rotate_right(h)
  if is_red(h.left) and is_red(h.right): flip_colors(h)
  return h`,
      js: `// Left-Leaning Red-Black: rotateLeft on right-leaning red, rotateRight on double left red, flipColors on 2 red kids`,
      ts: `// Left-Leaning Red-Black: rotateLeft on right-leaning red, rotateRight on double left red, flipColors on 2 red kids`,
      java: `// Left-Leaning Red-Black: rotateLeft on right-leaning red, rotateRight on double left red, flipColors on 2 red kids`,
      cpp: `// Left-Leaning Red-Black: rotateLeft on right-leaning red, rotateRight on double left red, flipColors on 2 red kids`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) && input.length ? input : [10, 20, 30, 15, 25, 5, 1];
      const rec = new StepRecorder();
      let root = null;
      const isRed = (n) => Boolean(n && n.color === 'red');
      const rotL = (h) => {
        const x = h.right;
        h.right = x.left;
        x.left = h;
        x.color = h.color;
        h.color = 'red';
        rec.incSwaps();
        return x;
      };
      const rotR = (h) => {
        const x = h.left;
        h.left = x.right;
        x.right = h;
        x.color = h.color;
        h.color = 'red';
        rec.incSwaps();
        return x;
      };
      const flip = (h) => {
        h.color = h.color === 'red' ? 'black' : 'red';
        if (h.left) h.left.color = h.left.color === 'red' ? 'black' : 'red';
        if (h.right) h.right.color = h.right.color === 'red' ? 'black' : 'red';
        rec.incOperations();
      };
      function put(h, val) {
        if (!h) return makeNode(val, null, null, { color: 'red' });
        rec.incComparisons();
        if (val < h.value) h.left = put(h.left, val);
        else if (val > h.value) h.right = put(h.right, val);
        if (isRed(h.right) && !isRed(h.left)) h = rotL(h);
        if (isRed(h.left) && isRed(h.left.left)) h = rotR(h);
        if (isRed(h.left) && isRed(h.right)) flip(h);
        return h;
      }
      for (const v of vals) {
        root = put(root, v);
        root.color = 'black';
        rec.record({
          state: { tree: cloneSafe(root) },
          auxiliaryData: { activeNodeIds: [String(v)] },
          lines: 7,
          explanation: `Inserted ${v} (RED), rebalanced & recolored, root enforced BLACK.`,
        });
      }
      return rec.build();
    },
  },

  // 6. Min/Max Binary Heap (Sift-Up & Sift-Down)
  {
    id: 'binary-heap',
    category: 'trees-heaps-tries',
    name: 'Binary Min-Heap (Sift-Up / Sift-Down)',
    shortName: 'Binary Heap',
    difficulty: 'Medium',
    visualizer: 'tree',
    patternName: 'Implicit Array Complete Binary Tree',
    tags: ['heap', 'priority-queue', 'sift-up', 'sift-down'],
    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(n)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Top-K elements, Merge K Sorted Lists, Median stream, Dijkstra Priority Queue.',
      coreIntuition: 'Complete binary tree stored in array: children of i are `2i+1` and `2i+2`; parent is `(i-1)//2`.',
      keyTrap: 'Pop root by swapping with last element, popping tail, and sifting down — never shift array[0].',
    },
    leetcodeProblems: [
      lc(703, 'Kth Largest Element in a Stream', 'Easy', 'kth-largest-element-in-a-stream', 'Min Heap'),
      lc(295, 'Find Median from Data Stream', 'Hard', 'find-median-from-data-stream', 'Two Heaps'),
    ],
    inputConfig: { kind: 'array', label: 'Heap Push Sequence', defaultData: [45, 20, 35, 10, 50, 15, 5], allowPresets: false },
    code: makeCodeBundle({
      py: `def heappush(h, x):
  h.append(x); i = len(h) - 1
  while i > 0 and h[(i - 1) // 2] > h[i]:
    h[(i - 1) // 2], h[i] = h[i], h[(i - 1) // 2]
    i = (i - 1) // 2`,
      js: `// Push to end and sift-up while parent > child; pop root by swapping with tail and sift-down`,
      ts: `// Push to end and sift-up while parent > child; pop root by swapping with tail and sift-down`,
      java: `// Push to end and sift-up while parent > child; pop root by swapping with tail and sift-down`,
      cpp: `// Push to end and sift-up while parent > child; pop root by swapping with tail and sift-down`,
    }),
    generateSteps: (input) => {
      const vals = Array.isArray(input) && input.length ? input : [45, 20, 35, 10, 50, 15, 5];
      const heap = [];
      const rec = new StepRecorder();
      const buildTree = (arr, i = 0) => {
        if (i >= arr.length) return null;
        return makeNode(arr[i], buildTree(arr, 2 * i + 1), buildTree(arr, 2 * i + 2), { id: `h-${i}` });
      };
      for (const x of vals) {
        heap.push(x);
        let i = heap.length - 1;
        rec.record({
          state: { tree: buildTree(heap), array: [...heap] },
          activeIndices: [i],
          auxiliaryData: { activeNodeIds: [`h-${i}`], arrayLabel: 'Min-Heap Array' },
          lines: 2,
          explanation: `Push ${x} at index ${i}, begin sift-up.`,
        });
        while (i > 0) {
          const p = (i - 1) >> 1;
          rec.incComparisons();
          if (heap[p] > heap[i]) {
            [heap[p], heap[i]] = [heap[i], heap[p]];
            rec.incSwaps();
            rec.record({
              state: { tree: buildTree(heap), array: [...heap] },
              activeIndices: [p, i],
              auxiliaryData: { activeNodeIds: [`h-${p}`], arrayLabel: 'Min-Heap Array' },
              lines: 4,
              explanation: `Sift-up: swap child ${heap[p]} with parent ${heap[i]}.`,
            });
            i = p;
          } else break;
        }
      }
      // Extract-min + sift-down demo
      if (heap.length > 1) {
        const minVal = heap[0];
        heap[0] = heap.pop();
        rec.incSwaps();
        let i = 0;
        while (true) {
          let sm = i;
          const l = 2 * i + 1;
          const r = 2 * i + 2;
          if (l < heap.length && heap[l] < heap[sm]) sm = l;
          if (r < heap.length && heap[r] < heap[sm]) sm = r;
          if (sm === i) break;
          [heap[i], heap[sm]] = [heap[sm], heap[i]];
          rec.incSwaps();
          i = sm;
        }
        rec.record({
          state: { tree: buildTree(heap), array: [...heap] },
          auxiliaryData: { extractedMin: minVal, arrayLabel: 'Min-Heap After Extract-Min' },
          lines: 5,
          explanation: `Extracted Min (${minVal}), moved tail to root & sifted down.`,
        });
      }
      return rec.build();
    },
  },

  // 7. Trie (Prefix Tree + Live Autocomplete)
  {
    id: 'trie-prefix',
    category: 'trees-heaps-tries',
    name: 'Trie (Prefix Tree + Autocomplete)',
    shortName: 'Trie Autocomplete',
    difficulty: 'Medium',
    visualizer: 'trie',
    patternName: 'Character-Keyed Prefix DAG',
    tags: ['trie', 'prefix-tree', 'autocomplete', 'leetcode-208'],
    complexity: {
      timeBest: 'O(L)',
      timeAverage: 'O(L)',
      timeWorst: 'O(L)',
      spaceWorst: 'O(N·L)',
      curveBest: '1',
      curveAverage: 'logn',
      curveWorst: 'n',
    },
    patternTell: {
      whenToUse: 'Prefix search, autocomplete, spell-checker, or Word Search II pruning.',
      coreIntuition: 'Share common character prefixes down from root; mark `isEnd = true` on complete words.',
      keyTrap: 'Confusing `search(word)` (requires `isEnd`) with `startsWith(prefix)` (only requires path existence).',
    },
    leetcodeProblems: [
      lc(208, 'Implement Trie (Prefix Tree)', 'Medium', 'implement-trie-prefix-tree', 'Trie'),
      lc(1268, 'Search Suggestions System', 'Medium', 'search-suggestions-system', 'Trie Autocomplete'),
      lc(212, 'Word Search II', 'Hard', 'word-search-ii', 'Trie + Backtracking'),
    ],
    inputConfig: { kind: 'string', label: 'Autocomplete Prefix', defaultData: 'app' },
    code: makeCodeBundle({
      py: `def insert(root, word):
  cur = root
  for ch in word:
    cur = cur.children.setdefault(ch, TrieNode())
  cur.is_end = True`,
      js: `function insert(root, word) {
  let cur = root;
  for (const ch of word) cur = cur.children[ch] ||= new TrieNode();
  cur.isEnd = true;
}`,
      ts: `// Walk character edges; DFS from prefix node to collect all autocomplete words`,
      java: `// Walk character edges; DFS from prefix node to collect all autocomplete words`,
      cpp: `// Walk character edges; DFS from prefix node to collect all autocomplete words`,
    }),
    generateSteps: (input) => {
      const prefix = typeof input === 'string' && input.trim() ? input.trim().toLowerCase() : 'app';
      const dict = ['app', 'apple', 'apply', 'apt', 'bat', 'ball'];
      const rec = new StepRecorder();
      const root = { id: 'root', value: 'ROOT', children: [], map: {}, isEnd: false };

      const toTree = (node) => ({
        id: node.id,
        value: node.value,
        isEnd: node.isEnd,
        meta: node.isEnd ? '★' : undefined,
        children: node.children.map(toTree),
      });

      for (const word of dict) {
        let cur = root;
        for (let i = 0; i < word.length; i++) {
          const ch = word[i];
          if (!cur.map[ch]) {
            const child = { id: `${cur.id}-${ch}`, value: ch, children: [], map: {}, isEnd: false };
            cur.map[ch] = child;
            cur.children.push(child);
          }
          cur = cur.map[ch];
        }
        cur.isEnd = true;
        rec.incSwaps();
        rec.record({
          state: { tree: toTree(root) },
          auxiliaryData: { activeNodeIds: [cur.id], insertedWord: word },
          lines: 4,
          explanation: `Inserted "${word}" into Trie (★ marks end-of-word).`,
        });
      }

      // Trace autocomplete for prefix
      let cur = root;
      const pathIds = ['root'];
      let valid = true;
      for (const ch of prefix) {
        rec.incComparisons();
        if (!cur.map[ch]) {
          valid = false;
          break;
        }
        cur = cur.map[ch];
        pathIds.push(cur.id);
      }
      const suggestions = [];
      if (valid) {
        const dfs = (node, str) => {
          if (node.isEnd) suggestions.push(str);
          for (const kid of node.children) dfs(kid, str + kid.value);
        };
        dfs(cur, prefix);
      }
      rec.record({
        state: { tree: toTree(root) },
        auxiliaryData: { visitedNodeIds: pathIds, activeNodeIds: [cur.id], output: suggestions, prefix },
        lines: 5,
        explanation: valid
          ? `Autocomplete("${prefix}") → [${suggestions.join(', ')}].`
          : `Prefix "${prefix}" not found in Trie.`,
      });
      return rec.build();
    },
  },

  // 8. Segment Tree
  {
    id: 'segment-tree',
    category: 'trees-heaps-tries',
    name: 'Segment Tree (Range Query + Update)',
    shortName: 'Segment Tree',
    difficulty: 'Hard',
    visualizer: 'segment-tree',
    patternName: 'Binary Range-Partition Tree',
    tags: ['segment-tree', 'range-query', 'O(log n)', 'leetcode-307'],
    complexity: {
      timeBest: 'O(log n)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(4n)',
      curveBest: 'logn',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Interleaved point/range updates AND range sum/min/max queries in O(log n).',
      coreIntuition: 'Each node stores aggregate of [l..r]; query splits into <= 4log(n) completely covered segments.',
      keyTrap: 'Allocate size `4 * n` for the 1-indexed segment tree array.',
    },
    leetcodeProblems: [
      lc(307, 'Range Sum Query - Mutable', 'Medium', 'range-sum-query-mutable', 'Segment Tree'),
      lc(315, 'Count of Smaller Numbers After Self', 'Hard', 'count-of-smaller-numbers-after-self', 'Segment Tree'),
    ],
    inputConfig: { kind: 'array', label: 'Base Array', defaultData: [2, 5, 1, 4, 9, 3], allowPresets: false },
    code: makeCodeBundle({
      py: `def query(idx, l, r, ql, qr):
  if qr < l or r < ql: return 0
  if ql <= l and r <= qr: return tree[idx]
  mid = (l + r) // 2
  return query(2*idx, l, mid, ql, qr) + query(2*idx+1, mid+1, r, ql, qr)`,
      js: `// Build in O(n), query(ql, qr) and update(pos, val) in O(log n)`,
      ts: `// Build in O(n), query(ql, qr) and update(pos, val) in O(log n)`,
      java: `// Build in O(n), query(ql, qr) and update(pos, val) in O(log n)`,
      cpp: `// Build in O(n), query(ql, qr) and update(pos, val) in O(log n)`,
    }),
    generateSteps: (input) => {
      const arr = Array.isArray(input) && input.length ? input.slice(0, 8) : [2, 5, 1, 4, 9, 3];
      const n = arr.length;
      const tree = new Array(4 * n).fill(0);
      const rec = new StepRecorder();

      function build(idx, l, r) {
        if (l === r) {
          tree[idx] = arr[l];
          return;
        }
        const mid = (l + r) >> 1;
        build(2 * idx, l, mid);
        build(2 * idx + 1, mid + 1, r);
        tree[idx] = tree[2 * idx] + tree[2 * idx + 1];
      }
      build(1, 0, n - 1);

      const toVisTree = (idx, l, r) => {
        const node = makeNode(`${tree[idx]}`, null, null, { id: `st-${idx}`, meta: `[${l}..${r}]` });
        if (l < r) {
          const mid = (l + r) >> 1;
          node.left = toVisTree(2 * idx, l, mid);
          node.right = toVisTree(2 * idx + 1, mid + 1, r);
        }
        return node;
      };

      rec.record({
        state: { tree: toVisTree(1, 0, n - 1), array: [...arr] },
        auxiliaryData: { arrayLabel: 'Underlying Array' },
        lines: 1,
        explanation: `Built Segment Tree over [${0}..${n - 1}] (root sum = ${tree[1]}).`,
      });

      const ql = 1;
      const qr = Math.min(n - 1, 4);
      const hitNodes = [];
      function query(idx, l, r) {
        if (qr < l || r < ql) return 0;
        rec.incComparisons();
        if (ql <= l && r <= qr) {
          hitNodes.push(`st-${idx}`);
          return tree[idx];
        }
        const mid = (l + r) >> 1;
        return query(2 * idx, l, mid) + query(2 * idx + 1, mid + 1, r);
      }
      const sum = query(1, 0, n - 1);
      rec.record({
        state: { tree: toVisTree(1, 0, n - 1), array: [...arr] },
        auxiliaryData: { activeNodeIds: hitNodes, rangeQuery: `[${ql}..${qr}]`, querySum: sum },
        lines: 3,
        explanation: `Query sum([${ql}..${qr}]) combined ${hitNodes.length} covered nodes → ${sum}.`,
      });
      return rec.build();
    },
  },

  // 9. Fenwick Tree (Binary Indexed Tree)
  {
    id: 'fenwick-tree',
    category: 'trees-heaps-tries',
    name: 'Fenwick Tree (Binary Indexed Tree)',
    shortName: 'Fenwick / BIT',
    difficulty: 'Hard',
    visualizer: 'tree',
    patternName: 'Lowest-Set-Bit Prefix Indexing (i & -i)',
    tags: ['fenwick-tree', 'bit', 'prefix-sum', 'O(log n)'],
    complexity: {
      timeBest: 'O(log n)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(log n)',
      spaceWorst: 'O(n)',
      curveBest: 'logn',
      curveAverage: 'logn',
      curveWorst: 'logn',
    },
    patternTell: {
      whenToUse: 'Compact O(n) space prefix-sum queries + point updates (4x smaller & faster than Segment Tree).',
      coreIntuition: 'Update walks upward `i += i & -i`; Prefix query walks downward `i -= i & -i`.',
      keyTrap: 'Fenwick Trees are strictly 1-indexed (`1..n`) so `i & -i` terminates cleanly at 0.',
    },
    leetcodeProblems: [
      lc(307, 'Range Sum Query - Mutable', 'Medium', 'range-sum-query-mutable', 'Fenwick BIT'),
    ],
    inputConfig: { kind: 'array', label: 'Base Array', defaultData: [3, 2, -1, 6, 5, 4, -3, 3], allowPresets: false },
    code: makeCodeBundle({
      py: `def update(bit, i, delta):
  while i < len(bit):
    bit[i] += delta; i += i & -i
def prefix_sum(bit, i):
  s = 0
  while i > 0:
    s += bit[i]; i -= i & -i
  return s`,
      js: `// Update: i += i & -i ; Query: i -= i & -i`,
      ts: `// Update: i += i & -i ; Query: i -= i & -i`,
      java: `// Update: i += i & -i ; Query: i -= i & -i`,
      cpp: `// Update: i += i & -i ; Query: i -= i & -i`,
    }),
    generateSteps: (input) => {
      const arr = Array.isArray(input) && input.length ? input.slice(0, 8) : [3, 2, -1, 6, 5, 4, -3, 3];
      const n = arr.length;
      const bit = new Array(n + 1).fill(0);
      const rec = new StepRecorder();
      const buildBitTree = () => ({
        id: 'bit-0',
        value: 'BIT[0]',
        children: Array.from({ length: n }, (_, k) => k + 1)
          .filter((idx) => idx - (idx & -idx) === 0)
          .map((idx) => {
            const kids = [];
            for (let j = idx + 1; j <= n; j++) {
              if (j - (j & -j) === idx) kids.push(makeNode(bit[j], null, null, { id: `bit-${j}`, meta: `[${j}]` }));
            }
            return { id: `bit-${idx}`, value: bit[idx], meta: `[${idx}]`, children: kids };
          }),
      });

      for (let idx = 0; idx < n; idx++) {
        let i = idx + 1;
        while (i <= n) {
          bit[i] += arr[idx];
          rec.incSwaps();
          i += i & -i;
        }
        rec.record({
          state: { tree: buildBitTree(), array: [...bit] },
          auxiliaryData: { activeNodeIds: [`bit-${idx + 1}`], arrayLabel: '1-Indexed BIT Array' },
          lines: 3,
          explanation: `Added arr[${idx}]=${arr[idx]} along BIT update chain i += (i & -i).`,
        });
      }
      // Query prefix(6)
      let qi = Math.min(n, 6);
      let sum = 0;
      const visited = [];
      while (qi > 0) {
        sum += bit[qi];
        visited.push(`bit-${qi}`);
        rec.incOperations();
        rec.record({
          state: { tree: buildBitTree(), array: [...bit] },
          auxiliaryData: { activeNodeIds: [`bit-${qi}`], visitedNodeIds: [...visited], runningPrefixSum: sum, arrayLabel: '1-Indexed BIT Array' },
          lines: 7,
          explanation: `Prefix query: add BIT[${qi}]=${bit[qi]} → sum=${sum}. Next i -= (${qi} & -${qi}) = ${qi - (qi & -qi)}.`,
        });
        qi -= qi & -qi;
      }
      return rec.build();
    },
  },
];
