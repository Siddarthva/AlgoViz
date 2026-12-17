import React from 'react';
import { Cpu, Layers, Hash } from 'lucide-react';

function formatValue(val) {
  if (val === null || val === undefined) return 'null';
  if (val === Infinity) return '∞';
  if (val === -Infinity) return '-∞';
  if (Array.isArray(val)) {
    if (val.length > 14) return `[${val.slice(0, 12).join(', ')}, … (${val.length})]`;
    return `[${val.map((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v))).join(', ')}]`;
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val);
    if (entries.length === 0) return '{}';
    return entries
      .slice(0, 8)
      .map(([k, v]) => `${k}: ${v === Infinity ? '∞' : JSON.stringify(v)}`)
      .join(' | ');
  }
  return String(val);
}

export function VariableWatcher({ step, theme }) {
  if (!step) return null;

  const metrics = step.metrics || { comparisons: 0, swapsOrWrites: 0, memoryDepth: 1, operations: 0 };
  const pointers = step.pointers || [];
  const aux = step.auxiliaryData || {};

  const auxEntries = Object.entries(aux).filter(
    ([key]) => !['memoTree', 'decisionTree', 'mergeTree', 'gridLabels'].includes(key)
  );

  return (
    <div className="space-y-3">
      {/* Live Execution Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: 'Comparisons', value: metrics.comparisons ?? 0, color: theme.primary },
          { label: 'Writes / Swaps', value: metrics.swapsOrWrites ?? 0, color: theme.secondary },
          { label: 'Mem / Stack', value: metrics.memoryDepth ?? 1, color: theme.accent },
          { label: 'Total Ops', value: metrics.operations ?? 0, color: theme.success },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg px-2.5 py-2"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
          >
            <div className="text-[10px] uppercase tracking-wider font-medium" style={{ color: theme.textMuted }}>
              {item.label}
            </div>
            <div className="text-lg font-bold font-mono mt-0.5" style={{ color: item.color }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Live Pointer Badges */}
      {pointers.length > 0 && (
        <div
          className="rounded-xl p-3 space-y-2"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: theme.textMuted }}>
            <Cpu className="w-3.5 h-3.5" style={{ color: theme.primary }} />
            Active Pointers
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pointers.map((ptr, idx) => {
              const colorMap = {
                primary: theme.primary,
                secondary: theme.secondary,
                accent: theme.accent,
                success: theme.success,
                warning: theme.warning,
                error: theme.error,
              };
              const c = colorMap[ptr.color] || theme.primary;
              return (
                <span
                  key={`${ptr.label}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-semibold"
                  style={{
                    backgroundColor: `${c}1f`,
                    color: c,
                    border: `1px solid ${c}55`,
                  }}
                >
                  <span>{ptr.label}</span>
                  <span style={{ color: theme.text }}>= {ptr.index}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Auxiliary Variables / HashMap / PQ / Stack */}
      {auxEntries.length > 0 && (
        <div
          className="rounded-xl p-3 space-y-2 max-h-48 overflow-y-auto"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: theme.textMuted }}>
            <Layers className="w-3.5 h-3.5" style={{ color: theme.accent }} />
            Live Variable Watcher
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            {auxEntries.map(([key, value]) => (
              <div
                key={key}
                className="flex items-start justify-between gap-3 px-2 py-1.5 rounded-md"
                style={{ backgroundColor: theme.surface }}
              >
                <span className="flex items-center gap-1 shrink-0" style={{ color: theme.accent }}>
                  <Hash className="w-3 h-3 opacity-70" />
                  {key}
                </span>
                <span className="text-right break-all" style={{ color: theme.text }}>
                  {formatValue(value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
