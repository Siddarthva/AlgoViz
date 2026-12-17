import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export function GraphVisualizer({ step, theme, kind, customInput, onUpdateInput }) {
  const [zoom, setZoom] = useState(1);
  const [dragNodeId, setDragNodeId] = useState(null);
  const state = step?.state || {};
  const aux = step?.auxiliaryData || {};

  // 1. Sieve of Eratosthenes Grid
  if (kind === 'sieve' || Array.isArray(state.sieve)) {
    const sieve = state.sieve || [];
    return (
      <div className="w-full space-y-3">
        <div
          className="rounded-xl p-3 grid grid-cols-6 sm:grid-cols-10 gap-1.5"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          {sieve.map((cell) => {
            const isActive = step.activeIndices?.includes(cell.num);
            const isPrime = cell.status === 'prime';
            const isComposite = cell.status === 'composite';
            return (
              <div
                key={cell.num}
                className="py-2 rounded-lg text-center font-mono text-xs font-bold transition-all"
                style={{
                  backgroundColor: isActive
                    ? `${theme.warning}33`
                    : isPrime
                    ? `${theme.success}28`
                    : isComposite
                    ? theme.surface
                    : theme.bg,
                  border: `1.5px solid ${
                    isActive ? theme.warning : isPrime ? theme.success : theme.border
                  }`,
                  color: isComposite ? theme.textMuted : theme.text,
                  opacity: isComposite ? 0.45 : 1,
                }}
              >
                {cell.num}
              </div>
            );
          })}
        </div>
        {Array.isArray(aux.primes) && (
          <div className="text-xs font-mono" style={{ color: theme.success }}>
            Primes Found ({aux.primes.length}): [{aux.primes.join(', ')}]
          </div>
        )}
      </div>
    );
  }

  // 2. Computational Geometry (Convex Hull)
  if (kind === 'geometry' || Array.isArray(state.points)) {
    const points = state.points || [];
    const hull = state.hull || [];
    const candidateIdx = aux.candidateIndex;
    const hullPath =
      hull.length >= 2
        ? hull.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') +
          (aux.closed ? ' Z' : '')
        : '';

    return (
      <div className="w-full space-y-2">
        <div
          className="rounded-xl overflow-hidden h-72"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <svg viewBox="0 0 480 280" className="w-full h-full">
            {hullPath && (
              <path
                d={hullPath}
                fill={`${theme.primary}18`}
                stroke={theme.primary}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            )}
            {points.map((pt, idx) => {
              const inHull = hull.some((h) => h.x === pt.x && h.y === pt.y);
              const isCand = candidateIdx === idx;
              return (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isCand ? 7 : inHull ? 6 : 4.5}
                    fill={isCand ? theme.secondary : inHull ? theme.success : theme.textMuted}
                    stroke="#fff"
                    strokeWidth={1.2}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="monospace"
                    fill={theme.textMuted}
                  >
                    P{idx}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  // 3. 2D Grid / Pathfinding Canvas (Multi-Source BFS / A* Search)
  if (kind === 'grid' || Array.isArray(state.grid)) {
    const grid = state.grid || [];
    const activeCells = new Set((aux.activeCells || []).map(([r, c]) => `${r},${c}`));
    const visitedCells = new Set((aux.visitedCells || []).map(([r, c]) => `${r},${c}`));
    const pathCells = new Set((aux.pathCells || []).map(([r, c]) => `${r},${c}`));
    const costs = aux.cellCosts || {};

    return (
      <div className="w-full space-y-3 flex flex-col items-center">
        <div
          className="inline-grid gap-1.5 p-3 rounded-xl"
          style={{
            gridTemplateColumns: `repeat(${grid[0]?.length || 1}, minmax(0, 1fr))`,
            backgroundColor: theme.bgElevated,
            border: `1px solid ${theme.border}`,
          }}
        >
          {grid.map((row, r) =>
            row.map((val, c) => {
              const key = `${r},${c}`;
              const isStart = state.start?.[0] === r && state.start?.[1] === c;
              const isEnd = state.end?.[0] === r && state.end?.[1] === c;
              const isWall = val === 1 || val === -1;
              const isRotten = val === 2;
              const isFresh = val === 1 && aux.mode === 'oranges';
              const isPath = pathCells.has(key);
              const isActive = activeCells.has(key);
              const isVisited = visitedCells.has(key);

              let bg = theme.surface;
              if (aux.mode === 'oranges') {
                if (isRotten) bg = theme.secondary;
                else if (isFresh) bg = theme.warning;
                else if (val === 0) bg = theme.bg;
              } else {
                if (isStart) bg = theme.success;
                else if (isEnd) bg = theme.secondary;
                else if (isWall) bg = theme.borderStrong;
                else if (isPath) bg = theme.success;
                else if (isActive) bg = theme.primary;
                else if (isVisited) bg = `${theme.accent}44`;
              }

              return (
                <div
                  key={key}
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg flex flex-col items-center justify-center font-mono text-[10px] font-bold transition-all"
                  style={{
                    backgroundColor: bg,
                    border: `1px solid ${isActive ? theme.primary : theme.border}`,
                    color:
                      (aux.mode !== 'oranges' && (isStart || isEnd || isPath || isActive))
                        ? theme.bg
                        : theme.text,
                  }}
                >
                  {aux.mode === 'oranges' ? (
                    <span>{isRotten ? '🦠' : isFresh ? '🍊' : '·'}</span>
                  ) : (
                    <>
                      <span>{isStart ? 'S' : isEnd ? 'T' : isWall ? '█' : isPath ? '★' : ''}</span>
                      {costs[key] !== undefined && !isWall && (
                        <span className="text-[9px] opacity-85">f:{costs[key]}</span>
                      )}
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // 4. Interactive Node-Edge Graph Canvas (+ PQ / Floyd Matrix / DSU Tables)
  const graph = state.graph || { nodes: [], edges: [] };
  const activeNodes = new Set(aux.activeNodeIds || []);
  const visitedNodes = new Set(aux.visitedNodeIds || []);
  const activeEdges = aux.activeEdges || [];
  const mstEdges = aux.mstEdges || [];

  const nodeMap = {};
  (graph.nodes || []).forEach((n) => {
    nodeMap[n.id] = n;
  });

  const handleSvgMouseMove = (e) => {
    if (!dragNodeId || !onUpdateInput || !customInput?.nodes) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 480);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 300);
    onUpdateInput({
      ...customInput,
      nodes: customInput.nodes.map((n) =>
        n.id === dragNodeId ? { ...n, x: Math.max(28, Math.min(452, x)), y: Math.max(28, Math.min(272, y)) } : n
      ),
    });
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-[11px]" style={{ color: theme.textMuted }}>
          Drag any node to reposition • Zoom: {Math.round(zoom * 100)}%
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
            aria-label="Zoom out graph"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
            aria-label="Zoom in graph"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
            aria-label="Reset graph zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div
        className="w-full h-72 rounded-xl overflow-hidden"
        style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
      >
        <svg
          viewBox="0 0 480 300"
          className="w-full h-full select-none"
          onMouseMove={handleSvgMouseMove}
          onMouseUp={() => setDragNodeId(null)}
          onMouseLeave={() => setDragNodeId(null)}
        >
          <defs>
            <marker id="arrow-head" markerWidth="8" markerHeight="6" refX="22" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill={theme.textMuted} />
            </marker>
            <marker id="arrow-active" markerWidth="8" markerHeight="6" refX="22" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill={theme.primary} />
            </marker>
          </defs>

          <g transform={`translate(${240 * (1 - zoom)}, ${150 * (1 - zoom)}) scale(${zoom})`}>
            {(graph.edges || []).map((edge, idx) => {
              const from = nodeMap[edge.from];
              const to = nodeMap[edge.to];
              if (!from || !to) return null;
              const isAct = activeEdges.some((e) => e.from === edge.from && e.to === edge.to);
              const isMst = mstEdges.some(
                (e) =>
                  (e.from === edge.from && e.to === edge.to) ||
                  (!graph.directed && e.from === edge.to && e.to === edge.from)
              );
              const stroke = isMst ? theme.success : isAct ? theme.primary : theme.edge;
              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2;
              const flowVal = aux.flows?.[`${edge.from}->${edge.to}`];

              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={stroke}
                    strokeWidth={isMst || isAct ? 3 : 1.6}
                    markerEnd={
                      graph.directed || edge.directed
                        ? isAct
                          ? 'url(#arrow-active)'
                          : 'url(#arrow-head)'
                        : undefined
                    }
                  />
                  {(edge.weight !== undefined || edge.capacity !== undefined) && (
                    <g>
                      <rect
                        x={midX - 16}
                        y={midY - 10}
                        width={32}
                        height={16}
                        rx={4}
                        fill={theme.surface}
                        stroke={isAct ? theme.primary : theme.border}
                      />
                      <text
                        x={midX}
                        y={midY + 2}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="monospace"
                        fontWeight="bold"
                        fill={isAct ? theme.primary : theme.text}
                      >
                        {edge.capacity !== undefined ? `${flowVal ?? 0}/${edge.capacity}` : edge.weight}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {(graph.nodes || []).map((node) => {
              const isCurr = activeNodes.has(node.id);
              const isVis = visitedNodes.has(node.id);
              const dist = aux.distances?.[node.id];
              const sccColor = aux.sccColors?.[node.id];

              const fill = sccColor
                ? sccColor
                : isCurr
                ? theme.nodeActive
                : isVis
                ? theme.nodeVisited
                : theme.node;

              return (
                <g
                  key={node.id}
                  className="cursor-grab active:cursor-grabbing"
                  onMouseDown={() => setDragNodeId(node.id)}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill={fill}
                    stroke={isCurr ? theme.primary : theme.borderStrong}
                    strokeWidth={isCurr ? 3 : 1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="bold"
                    fontFamily="monospace"
                    fill={isCurr ? theme.bg : '#fafafa'}
                  >
                    {node.label || node.id}
                  </text>
                  {dist !== undefined && (
                    <text
                      x={node.x}
                      y={node.y + 30}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="bold"
                      fill={theme.primary}
                    >
                      d={dist === Infinity ? '∞' : dist}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Dijkstra Live Priority Queue Table */}
      {Array.isArray(aux.pq) && (
        <div className="rounded-xl p-3 font-mono text-xs" style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}>
          <div className="text-[10px] uppercase mb-1.5" style={{ color: theme.textMuted }}>
            Min-Heap Priority Queue
          </div>
          <div className="flex flex-wrap gap-1.5">
            {aux.pq.length === 0 ? (
              <span style={{ color: theme.textMuted }}>Empty</span>
            ) : (
              aux.pq.map((item, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 rounded"
                  style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}`, color: theme.primary }}
                >
                  ({item.node}, d={item.dist})
                </span>
              ))
            )}
          </div>
        </div>
      )}

      {/* Floyd-Warshall 2D Distance Matrix */}
      {Array.isArray(aux.matrix) && (
        <div className="rounded-xl p-3 overflow-x-auto" style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}>
          <div className="text-[10px] font-mono uppercase mb-2" style={{ color: theme.textMuted }}>
            All-Pairs Distance Matrix (k={aux.k ?? '-'})
          </div>
          <table className="font-mono text-xs border-collapse">
            <tbody>
              {aux.matrix.map((row, r) => (
                <tr key={r}>
                  {row.map((val, c) => {
                    const isCell = aux.i === r && aux.j === c;
                    return (
                      <td
                        key={c}
                        className="w-10 h-8 text-center rounded"
                        style={{
                          backgroundColor: isCell ? `${theme.primary}33` : theme.surface,
                          border: `1px solid ${isCell ? theme.primary : theme.border}`,
                          color: val === Infinity ? theme.textMuted : theme.text,
                        }}
                      >
                        {val === Infinity ? '∞' : val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
