import React from 'react';

export function BacktrackingVisualizer({ step, theme }) {
  const state = step?.state || {};
  const aux = step?.auxiliaryData || {};

  const renderDecisionTree = () => {
    const nodes = aux.decisionTree || [];
    if (!nodes.length) return null;

    return (
      <div
        className="rounded-xl p-3 space-y-2 max-h-64 overflow-auto"
        style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
      >
        <div className="text-[10px] font-mono uppercase" style={{ color: theme.textMuted }}>
          State-Space Decision Tree ({nodes.length} states explored)
        </div>
        <div className="space-y-1 font-mono text-xs">
          {nodes.slice(-18).map((node, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-2 py-1 rounded"
              style={{
                marginLeft: `${Math.min(4, node.depth || 0) * 14}px`,
                backgroundColor: node.active
                  ? `${theme.primary}25`
                  : node.solution
                  ? `${theme.success}25`
                  : node.pruned
                  ? `${theme.error}1a`
                  : theme.surface,
                borderLeft: `2px solid ${
                  node.solution ? theme.success : node.pruned ? theme.error : theme.primary
                }`,
              }}
            >
              <span style={{ color: theme.text }}>{node.label}</span>
              {node.solution && (
                <span className="text-[10px] ml-auto" style={{ color: theme.success }}>
                  SOLUTION
                </span>
              )}
              {node.pruned && (
                <span className="text-[10px] ml-auto" style={{ color: theme.error }}>
                  BACKTRACK
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
      <div className="md:col-span-6 flex flex-col items-center justify-center">
        {/* Chessboard / Sudoku / Maze Grid */}
        {Array.isArray(state.board) && (
          <div
            className="inline-grid gap-1 p-3 rounded-xl"
            style={{
              gridTemplateColumns: `repeat(${state.board[0]?.length || 1}, minmax(0, 1fr))`,
              backgroundColor: theme.bgElevated,
              border: `1px solid ${theme.border}`,
            }}
          >
            {state.board.map((row, r) =>
              row.map((cell, c) => {
                const isActive = aux.activeCell?.[0] === r && aux.activeCell?.[1] === c;
                const isDarkSq = (r + c) % 2 === 1;
                const isQueen = cell === 'Q';
                const isWall = cell === '#';
                const isPath = cell === '*';
                return (
                  <div
                    key={`${r}-${c}`}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded flex items-center justify-center font-mono font-bold text-xs sm:text-sm transition-all"
                    style={{
                      backgroundColor: isActive
                        ? `${theme.primary}38`
                        : isPath
                        ? `${theme.success}2e`
                        : isWall
                        ? theme.borderStrong
                        : isDarkSq && state.chess
                        ? theme.surface
                        : theme.bg,
                      border: `1.5px solid ${isActive ? theme.primary : theme.border}`,
                      color: isQueen ? theme.warning : isPath ? theme.success : theme.text,
                    }}
                  >
                    {isQueen ? '♛' : cell === 0 ? '' : cell}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Subsets / Permutations / Combination Sum Path */}
        {Array.isArray(state.currentPath) && (
          <div
            className="w-full rounded-xl p-4 space-y-3"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
          >
            <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
              Current Recursion Path
            </div>
            <div className="flex flex-wrap gap-2 min-h-[40px] items-center">
              {state.currentPath.length === 0 ? (
                <span className="font-mono text-xs" style={{ color: theme.textMuted }}>[ ] (empty)</span>
              ) : (
                state.currentPath.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-lg font-mono font-bold text-sm"
                    style={{ backgroundColor: `${theme.primary}25`, border: `1px solid ${theme.primary}`, color: theme.text }}
                  >
                    {item}
                  </span>
                ))
              )}
            </div>
            {Array.isArray(aux.solutions) && aux.solutions.length > 0 && (
              <div className="pt-2 border-t space-y-1" style={{ borderColor: theme.border }}>
                <div className="text-[10px] font-mono uppercase" style={{ color: theme.success }}>
                  Collected Solutions ({aux.solutions.length})
                </div>
                <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                  {aux.solutions.map((sol, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${theme.success}22`, color: theme.success }}
                    >
                      [{sol.join(',')}]
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="md:col-span-6">{renderDecisionTree()}</div>
    </div>
  );
}
