import React from 'react';

export function PointerStringVisualizer({ step, theme, kind }) {
  const state = step?.state || {};
  const aux = step?.auxiliaryData || {};

  // Bit Manipulation Register View
  if (kind === 'bit-register' || state.bitsA !== undefined) {
    const registers = state.registers || [];
    return (
      <div className="w-full space-y-4">
        {registers.map((reg) => (
          <div
            key={reg.label}
            className="rounded-xl p-3 space-y-2"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold" style={{ color: theme.primary }}>{reg.label}</span>
              <span style={{ color: theme.textMuted }}>Decimal: {reg.decimal} (0x{reg.decimal.toString(16).toUpperCase()})</span>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {reg.bits.map((bit, idx) => {
                const bitPos = reg.bits.length - 1 - idx;
                const isChanged = reg.changedBits?.includes(bitPos);
                const isOne = bit === 1;
                return (
                  <div
                    key={idx}
                    className="rounded-lg py-2 text-center font-mono transition-all"
                    style={{
                      backgroundColor: isChanged
                        ? `${theme.secondary}33`
                        : isOne
                        ? `${theme.primary}26`
                        : theme.surface,
                      border: `1px solid ${isChanged ? theme.secondary : isOne ? theme.primary : theme.border}`,
                    }}
                  >
                    <div className="text-[9px]" style={{ color: theme.textMuted }}>2^{bitPos}</div>
                    <div className="text-base font-bold" style={{ color: isOne ? theme.primary : theme.textMuted }}>
                      {bit}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Intervals View (Merge Intervals / Activity Selection)
  if (Array.isArray(state.intervals)) {
    const intervals = state.intervals;
    const maxEnd = Math.max(12, ...intervals.flatMap((iv) => [iv[1] || 0]));
    return (
      <div className="w-full space-y-3">
        <div
          className="rounded-xl p-4 space-y-2.5"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            Interval Timeline (0 .. {maxEnd})
          </div>
          {intervals.map((iv, idx) => {
            const active = step.activeIndices?.includes(idx);
            const merged = step.sortedIndices?.includes(idx);
            const leftPct = (iv[0] / maxEnd) * 100;
            const widthPct = Math.max(4, ((iv[1] - iv[0]) / maxEnd) * 100);
            return (
              <div key={idx} className="relative h-7 rounded-md flex items-center" style={{ backgroundColor: theme.surface }}>
                <div
                  className="absolute h-5 rounded-md flex items-center justify-center text-[11px] font-mono font-bold transition-all"
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    backgroundColor: active ? theme.primary : merged ? theme.nodeSorted : theme.node,
                    color: active || merged ? theme.bg : theme.text,
                  }}
                >
                  [{iv[0]}, {iv[1]}]
                </div>
              </div>
            );
          })}
        </div>

        {Array.isArray(aux.merged) && (
          <div className="flex flex-wrap gap-2 items-center text-xs font-mono">
            <span style={{ color: theme.textMuted }}>Output:</span>
            {aux.merged.map((m, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg font-bold"
                style={{ backgroundColor: `${theme.success}22`, color: theme.success, border: `1px solid ${theme.success}` }}
              >
                [{m[0]}, {m[1]}]
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // String / Character / Array Cell Strip + Pattern Table (KMP, Rabin-Karp, Z-Algo, Sliding Window)
  const items = state.chars || state.array || [];
  const pattern = state.pattern || [];
  const activeSet = new Set(step.activeIndices || []);
  const secondarySet = new Set(step.secondaryIndices || []);
  const foundSet = new Set(step.foundIndices || []);
  const pointersByIdx = {};
  (step.pointers || []).forEach((p) => {
    if (!pointersByIdx[p.index]) pointersByIdx[p.index] = [];
    pointersByIdx[p.index].push(p);
  });

  return (
    <div className="w-full space-y-4">
      <div
        className="rounded-xl p-4 overflow-x-auto"
        style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
      >
        <div className="flex gap-1.5 min-w-max pt-6 pb-2">
          {items.map((ch, idx) => {
            const isFound = foundSet.has(idx);
            const isActive = activeSet.has(idx);
            const isSec = secondarySet.has(idx);
            const inWindow = aux.window && idx >= aux.window[0] && idx <= aux.window[1];
            const ptrs = pointersByIdx[idx] || [];

            return (
              <div key={idx} className="flex flex-col items-center relative">
                {ptrs.length > 0 && (
                  <div className="absolute -top-6 flex gap-0.5">
                    {ptrs.map((p, k) => (
                      <span
                        key={k}
                        className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold"
                        style={{
                          backgroundColor: theme[p.color || 'primary'] || theme.primary,
                          color: theme.isDark ? '#060913' : '#fff',
                        }}
                      >
                        {p.label}
                      </span>
                    ))}
                  </div>
                )}

                <div
                  className="w-10 h-11 rounded-lg flex items-center justify-center font-mono font-bold text-sm transition-all"
                  style={{
                    backgroundColor: isFound
                      ? `${theme.success}2e`
                      : isActive
                      ? `${theme.primary}2e`
                      : isSec
                      ? `${theme.secondary}2e`
                      : inWindow
                      ? `${theme.accent}22`
                      : theme.surface,
                    border: `1.5px solid ${
                      isFound
                        ? theme.success
                        : isActive
                        ? theme.primary
                        : isSec
                        ? theme.secondary
                        : inWindow
                        ? theme.accent
                        : theme.border
                    }`,
                    color: theme.text,
                  }}
                >
                  {ch}
                </div>
                <span className="text-[10px] font-mono mt-1" style={{ color: theme.textMuted }}>
                  {idx}
                </span>
              </div>
            );
          })}
        </div>

        {/* Pattern alignment row (KMP / Rabin-Karp / Boyer-Moore) */}
        {pattern.length > 0 && (
          <div className="mt-3 pt-3 border-t" style={{ borderColor: theme.border }}>
            <div className="text-[10px] font-mono uppercase mb-1.5" style={{ color: theme.textMuted }}>
              Pattern Alignment (offset {aux.patternOffset ?? 0})
            </div>
            <div className="flex gap-1.5 min-w-max">
              {Array.from({ length: Math.max(0, aux.patternOffset || 0) }).map((_, s) => (
                <div key={`sp-${s}`} className="w-10 h-9" />
              ))}
              {pattern.map((ch, j) => (
                <div
                  key={j}
                  className="w-10 h-9 rounded-lg flex items-center justify-center font-mono font-bold text-xs"
                  style={{
                    backgroundColor: aux.patternActive === j ? `${theme.secondary}33` : theme.surface,
                    border: `1px solid ${aux.patternActive === j ? theme.secondary : theme.border}`,
                    color: theme.text,
                  }}
                >
                  {ch}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Live LPS / Z-Array / Prefix Sum / Difference Array / Frequency Map */}
      {Array.isArray(aux.lps) && (
        <div className="rounded-xl p-3" style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}>
          <div className="text-[11px] font-mono uppercase mb-2" style={{ color: theme.textMuted }}>
            {aux.tableLabel || 'Auxiliary Table (LPS / Z-Array)'}
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            {aux.lps.map((val, i) => (
              <div key={i} className="px-2.5 py-1 rounded-md text-center" style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}>
                <div className="text-[9px]" style={{ color: theme.textMuted }}>[{i}]</div>
                <div className="font-bold" style={{ color: theme.primary }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {aux.freqMap && (
        <div className="rounded-xl p-3" style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}>
          <div className="text-[11px] font-mono uppercase mb-2" style={{ color: theme.textMuted }}>
            Live Window Frequency Map
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            {Object.entries(aux.freqMap).map(([k, v]) => (
              <span
                key={k}
                className="px-2.5 py-1 rounded-md"
                style={{ backgroundColor: `${theme.accent}22`, color: theme.text, border: `1px solid ${theme.accent}55` }}
              >
                &lsquo;{k}&rsquo;: <strong style={{ color: theme.primary }}>{v}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
