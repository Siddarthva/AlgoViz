import React, { useState } from 'react';

const POINTER_COLORS = {
  primary: 'primary',
  secondary: 'secondary',
  accent: 'accent',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

export function ArrayBarVisualizer({ step, theme, compact = false }) {
  const [showMergeTree, setShowMergeTree] = useState(true);
  const state = step?.state || {};
  const array = state.array || [];
  const aux = step?.auxiliaryData || {};

  if (!array.length) {
    return (
      <div className="text-xs font-mono text-center py-8" style={{ color: theme.textMuted }}>
        No array elements to display.
      </div>
    );
  }

  const maxVal = Math.max(1, ...array.map((v) => Math.abs(v)));
  const isDense = array.length > 32;
  const activeSet = new Set(step.activeIndices || []);
  const secondarySet = new Set(step.secondaryIndices || []);
  const sortedSet = new Set(step.sortedIndices || []);
  const foundSet = new Set(step.foundIndices || []);

  const pointersByIndex = {};
  (step.pointers || []).forEach((p) => {
    if (!pointersByIndex[p.index]) pointersByIndex[p.index] = [];
    pointersByIndex[p.index].push(p);
  });

  const heightClass = compact ? 'h-36 sm:h-40' : 'h-44 sm:h-56';

  return (
    <div className="w-full space-y-4">
      {/* Range / Window / Partition indicator */}
      {aux.range && (
        <div className="flex items-center justify-between text-[11px] font-mono px-2">
          <span style={{ color: theme.textMuted }}>
            Active Window: [{aux.range[0]} .. {aux.range[1]}]
          </span>
          {aux.mergeTree && (
            <button
              type="button"
              onClick={() => setShowMergeTree((v) => !v)}
              className="px-2 py-0.5 rounded cursor-pointer"
              style={{ backgroundColor: theme.bgElevated, color: theme.primary, border: `1px solid ${theme.border}` }}
            >
              {showMergeTree ? 'Hide D&C Tree' : 'Show D&C Tree'}
            </button>
          )}
        </div>
      )}

      {/* Main Bar Chart (virtualized styling for up to 150 bars at 60fps) */}
      <div
        className={`w-full ${heightClass} flex items-end justify-center pt-7 pb-6 px-2 rounded-xl relative`}
        style={{
          backgroundColor: theme.bgElevated,
          border: `1px solid ${theme.border}`,
          gap: isDense ? '1px' : '4px',
        }}
      >
        {array.map((val, idx) => {
          const isFound = foundSet.has(idx);
          const isActive = activeSet.has(idx);
          const isSecondary = secondarySet.has(idx);
          const isSorted = sortedSet.has(idx);
          const isOutsideWindow =
            aux.range && (idx < aux.range[0] || idx > aux.range[1]);

          let barColor = theme.node;
          if (isFound) barColor = theme.success;
          else if (isActive) barColor = theme.primary;
          else if (isSecondary) barColor = theme.secondary;
          else if (isSorted) barColor = theme.nodeSorted;

          const heightPct = Math.max(8, Math.round((Math.abs(val) / maxVal) * 100));
          const ptrs = pointersByIndex[idx] || [];

          return (
            <div
              key={idx}
              className="flex-1 h-full flex flex-col justify-end items-center relative"
              style={{ opacity: isOutsideWindow ? 0.38 : 1 }}
            >
              {/* Pointer badges above bar */}
              {ptrs.length > 0 && (
                <div className="absolute -top-6 flex gap-0.5 z-10">
                  {ptrs.map((p, pIdx) => {
                    const c = theme[POINTER_COLORS[p.color] || 'primary'];
                    return (
                      <span
                        key={`${p.label}-${pIdx}`}
                        className="px-1 py-0.5 rounded text-[9px] font-mono font-bold leading-none shadow"
                        style={{ backgroundColor: c, color: theme.isDark ? '#060913' : '#fff' }}
                      >
                        {p.label}
                      </span>
                    );
                  })}
                </div>
              )}

              <div
                className="w-full rounded-t transition-all duration-150"
                style={{
                  height: `${heightPct}%`,
                  backgroundColor: barColor,
                  boxShadow: isActive ? `0 0 12px ${theme.primaryGlow}` : 'none',
                }}
              />

              {!isDense && (
                <span
                  className="mt-1 text-[10px] font-mono leading-none select-none"
                  style={{ color: isActive ? theme.primary : theme.text }}
                >
                  {val}
                </span>
              )}
              {!isDense && (
                <span
                  className="text-[9px] font-mono leading-none mt-0.5 select-none opacity-60"
                  style={{ color: theme.textMuted }}
                >
                  {idx}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Buckets / Counting Array Overlay (Radix, Counting, Bucket Sort) */}
      {Array.isArray(aux.buckets) && aux.buckets.length > 0 && (
        <div
          className="rounded-xl p-3 space-y-2"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            Distribution Buckets
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
            {aux.buckets.map((b, bIdx) => (
              <div
                key={bIdx}
                className="rounded-lg p-1.5 text-center font-mono text-[10px]"
                style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <div className="font-bold mb-1" style={{ color: theme.primary }}>#{bIdx}</div>
                <div className="flex flex-col gap-0.5">
                  {b.length === 0 ? (
                    <span style={{ color: theme.textMuted }}>—</span>
                  ) : (
                    b.map((item, j) => (
                      <span key={j} className="px-1 rounded" style={{ backgroundColor: `${theme.accent}22`, color: theme.text }}>
                        {item}
                      </span>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(aux.counts) && aux.counts.length > 0 && (
        <div
          className="rounded-xl p-3 space-y-1.5 overflow-x-auto"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            Frequency / Cumulative Count Array
          </div>
          <div className="flex gap-1.5">
            {aux.counts.map((c, idx) => (
              <div
                key={idx}
                className="px-2 py-1 rounded text-center font-mono text-xs min-w-[32px]"
                style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <div className="text-[9px]" style={{ color: theme.textMuted }}>{idx}</div>
                <div className="font-bold" style={{ color: theme.primary }}>{c}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Merge Sort Divide & Conquer Tree View */}
      {aux.mergeTree && showMergeTree && (
        <div
          className="rounded-xl p-3 space-y-1.5"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            Divide &amp; Conquer Call Tree
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            {aux.mergeTree.map((node, i) => (
              <span
                key={i}
                className="px-2 py-1 rounded-md"
                style={{
                  backgroundColor: node.active ? `${theme.primary}25` : theme.surface,
                  border: `1px solid ${node.active ? theme.primary : theme.border}`,
                  color: node.active ? theme.primary : theme.textMuted,
                }}
              >
                [{node.range}]: [{node.values.join(',')}]
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
