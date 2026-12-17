import React, { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

function layoutBinaryTree(root, width = 620) {
  const nodes = [];
  const edges = [];

  function traverse(node, x, y, spread, depth) {
    if (!node) return;
    nodes.push({ ...node, x, y, depth });
    if (node.left) {
      const lx = x - spread;
      const ly = y + 66;
      edges.push({ fromX: x, fromY: y, toX: lx, toY: ly });
      traverse(node.left, lx, ly, Math.max(36, spread * 0.54), depth + 1);
    }
    if (node.right) {
      const rx = x + spread;
      const ry = y + 66;
      edges.push({ fromX: x, fromY: y, toX: rx, toY: ry });
      traverse(node.right, rx, ry, Math.max(36, spread * 0.54), depth + 1);
    }
  }

  traverse(root, width / 2, 42, 130, 0);
  return { nodes, edges };
}

function layoutNaryTree(root, width = 620) {
  const nodes = [];
  const edges = [];
  if (!root) return { nodes, edges };

  function countLeaves(node) {
    if (!node.children || node.children.length === 0) return 1;
    return node.children.reduce((acc, c) => acc + countLeaves(c), 0);
  }

  function place(node, xStart, xEnd, y) {
    const x = (xStart + xEnd) / 2;
    nodes.push({ ...node, x, y });
    const kids = node.children || [];
    const total = Math.max(1, countLeaves(node));
    let cursor = xStart;
    kids.forEach((child) => {
      const span = ((xEnd - xStart) * countLeaves(child)) / total;
      const cx = cursor + span / 2;
      const cy = y + 68;
      edges.push({ fromX: x, fromY: y, toX: cx, toY: cy });
      place(child, cursor, cursor + span, cy);
      cursor += span;
    });
  }

  place(root, 30, width - 30, 42);
  return { nodes, edges };
}

export function TreeVisualizer({ step, theme }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  const state = step?.state || {};
  const aux = step?.auxiliaryData || {};
  const root = state.tree || aux.memoTree || null;

  const layout = useMemo(() => {
    if (!root) return { nodes: [], edges: [] };
    if (Array.isArray(root.children)) {
      return layoutNaryTree(root, 640);
    }
    return layoutBinaryTree(root, 640);
  }, [root]);

  const activeIds = new Set(aux.activeNodeIds || []);
  const visitedIds = new Set(aux.visitedNodeIds || []);

  return (
    <div className="w-full space-y-3">
      {/* Pan / Zoom Toolbar */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-[11px]" style={{ color: theme.textMuted }}>
          Drag canvas to pan • Zoom: {Math.round(zoom * 100)}%
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
            aria-label="Zoom out tree"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
            aria-label="Zoom in tree"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
            aria-label="Reset tree view"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div
        className="w-full h-72 rounded-xl overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        onMouseDown={(e) => {
          setDragging(true);
          setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }}
        onMouseMove={(e) => {
          if (!dragging) return;
          setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
        }}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
      >
        <svg viewBox="0 0 640 310" className="w-full h-full">
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {layout.edges.map((e, i) => (
              <line
                key={i}
                x1={e.fromX}
                y1={e.fromY}
                x2={e.toX}
                y2={e.toY}
                stroke={theme.edge}
                strokeWidth={1.8}
              />
            ))}

            {layout.nodes.map((node, i) => {
              const isCurrent = activeIds.has(node.id) || activeIds.has(node.value);
              const isVisited = visitedIds.has(node.id) || visitedIds.has(node.value);
              const isRBRed = node.color === 'red';
              const isRBBlack = node.color === 'black';

              let fill = theme.node;
              if (isRBRed) fill = '#dc2626';
              else if (isRBBlack) fill = '#18181b';
              else if (isCurrent) fill = theme.nodeActive;
              else if (isVisited) fill = theme.nodeVisited;

              return (
                <g key={node.id || i}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill={fill}
                    stroke={isCurrent ? theme.primary : node.isEnd ? theme.warning : theme.borderStrong}
                    strokeWidth={isCurrent ? 2.5 : 1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                    fill={isCurrent && theme.isDark ? '#060913' : '#ffffff'}
                  >
                    {String(node.value).slice(0, 7)}
                  </text>
                  {node.meta && (
                    <text
                      x={node.x}
                      y={node.y - 22}
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="monospace"
                      fill={theme.warning}
                    >
                      {node.meta}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Heap Array / Fenwick / Segment Tree / Traversal Output */}
      {Array.isArray(state.array) && state.array.length > 0 && (
        <div className="flex flex-wrap gap-1.5 font-mono text-xs items-center">
          <span style={{ color: theme.textMuted }}>{aux.arrayLabel || 'Backing Array:'}</span>
          {state.array.map((val, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded"
              style={{
                backgroundColor: step.activeIndices?.includes(idx) ? `${theme.primary}25` : theme.bgElevated,
                border: `1px solid ${step.activeIndices?.includes(idx) ? theme.primary : theme.border}`,
                color: theme.text,
              }}
            >
              [{idx}]:{val}
            </span>
          ))}
        </div>
      )}

      {Array.isArray(aux.output) && (
        <div className="rounded-xl px-3 py-2 font-mono text-xs" style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}>
          <span style={{ color: theme.textMuted }}>Order / Matches: </span>
          <span style={{ color: theme.success }}>[{aux.output.join(' → ')}]</span>
        </div>
      )}
    </div>
  );
}
