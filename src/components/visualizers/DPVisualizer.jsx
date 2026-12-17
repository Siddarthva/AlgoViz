import React, { useState } from 'react';
import { GitBranch, Table } from 'lucide-react';
import { TreeVisualizer } from './TreeVisualizer';

export function DPVisualizer({ step, theme }) {
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'memo-tree'
  const state = step?.state || {};
  const aux = step?.auxiliaryData || {};
  const dp = state.dp;
  const tracebackSet = new Set((aux.traceback || []).map((cell) => `${cell[0]},${cell[1]}`));
  const hasMemoTree = Boolean(aux.memoTree);

  return (
    <div className="w-full space-y-3">
      {hasMemoTree && (
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            DP Visualization Mode
          </span>
          <div
            className="inline-flex rounded-lg p-0.5 gap-1"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
          >
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: viewMode === 'table' ? theme.primary : 'transparent',
                color: viewMode === 'table' ? (theme.isDark ? '#060913' : '#fff') : theme.textMuted,
              }}
            >
              <Table className="w-3.5 h-3.5" /> Bottom-Up Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('memo-tree')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: viewMode === 'memo-tree' ? theme.accent : 'transparent',
                color: viewMode === 'memo-tree' ? '#fff' : theme.textMuted,
              }}
            >
              <GitBranch className="w-3.5 h-3.5" /> Memo Recursion Tree
            </button>
          </div>
        </div>
      )}

      {viewMode === 'memo-tree' && hasMemoTree ? (
        <TreeVisualizer step={step} theme={theme} />
      ) : Array.isArray(dp) && Array.isArray(dp[0]) ? (
        <div
          className="rounded-xl p-3 overflow-auto max-h-72"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <table className="mx-auto border-collapse font-mono text-xs">
            {aux.colHeaders && (
              <thead>
                <tr>
                  <th className="p-1.5" />
                  {aux.colHeaders.map((ch, j) => (
                    <th key={j} className="p-1.5 text-center" style={{ color: theme.primary }}>
                      {ch}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {dp.map((row, i) => (
                <tr key={i}>
                  {aux.rowHeaders && (
                    <th className="p-1.5 text-right pr-2" style={{ color: theme.secondary }}>
                      {aux.rowHeaders[i] ?? i}
                    </th>
                  )}
                  {row.map((val, j) => {
                    const isActive = aux.activeCell && aux.activeCell[0] === i && aux.activeCell[1] === j;
                    const isTrace = tracebackSet.has(`${i},${j}`);
                    return (
                      <td
                        key={j}
                        className="w-10 h-9 text-center font-bold transition-all"
                        style={{
                          backgroundColor: isTrace
                            ? `${theme.success}33`
                            : isActive
                            ? `${theme.primary}33`
                            : theme.surface,
                          border: `1.5px solid ${
                            isTrace ? theme.success : isActive ? theme.primary : theme.border
                          }`,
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
      ) : Array.isArray(dp) ? (
        <div
          className="rounded-xl p-4 overflow-x-auto"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="flex gap-1.5 min-w-max justify-center">
            {dp.map((val, idx) => {
              const isActive = step.activeIndices?.includes(idx);
              const isTrace = aux.tracebackIndices?.includes(idx);
              return (
                <div key={idx} className="flex flex-col items-center">
                  <span className="text-[10px] font-mono mb-1" style={{ color: theme.textMuted }}>
                    dp[{idx}]
                  </span>
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center font-mono font-bold text-sm transition-all"
                    style={{
                      backgroundColor: isTrace
                        ? `${theme.success}2e`
                        : isActive
                        ? `${theme.primary}2e`
                        : theme.surface,
                      border: `1.5px solid ${
                        isTrace ? theme.success : isActive ? theme.primary : theme.border
                      }`,
                      color: val === Infinity ? theme.textMuted : theme.text,
                    }}
                  >
                    {val === Infinity ? '∞' : val}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {aux.tracebackSummary && (
        <div
          className="rounded-xl px-3 py-2 text-xs font-mono"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.success}`, color: theme.success }}
        >
          Traceback Solution: {aux.tracebackSummary}
        </div>
      )}
    </div>
  );
}
