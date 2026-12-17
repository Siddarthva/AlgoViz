import React from 'react';
import { ArrowRight, ArrowLeftRight } from 'lucide-react';

export function LinkedStructureVisualizer({ step, theme, kind }) {
  const state = step?.state || {};
  const aux = step?.auxiliaryData || {};

  // Hash Table View (Separate Chaining or Open Addressing)
  if (kind === 'hash-table' || Array.isArray(state.buckets)) {
    const buckets = state.buckets || [];
    return (
      <div className="w-full space-y-2.5">
        <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
          Hash Table Buckets (Capacity = {buckets.length})
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {buckets.map((bucket, idx) => {
            const isActive = step.activeIndices?.includes(idx);
            const isCollision = aux.collisionIndex === idx;
            return (
              <div
                key={idx}
                className="flex items-center gap-2 px-3 py-2 rounded-xl font-mono text-xs"
                style={{
                  backgroundColor: theme.bgElevated,
                  border: `1.5px solid ${isCollision ? theme.error : isActive ? theme.primary : theme.border}`,
                }}
              >
                <span
                  className="w-7 h-7 rounded-md flex items-center justify-center font-bold shrink-0"
                  style={{ backgroundColor: theme.surface, color: theme.primary }}
                >
                  {idx}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: theme.textMuted }} />
                <div className="flex flex-wrap gap-1.5 items-center">
                  {Array.isArray(bucket) ? (
                    bucket.length === 0 ? (
                      <span style={{ color: theme.textMuted }}>null</span>
                    ) : (
                      bucket.map((item, j) => (
                        <span
                          key={j}
                          className="px-2 py-0.5 rounded"
                          style={{ backgroundColor: `${theme.accent}25`, color: theme.text, border: `1px solid ${theme.accent}55` }}
                        >
                          {item}
                        </span>
                      ))
                    )
                  ) : bucket !== null && bucket !== undefined ? (
                    <span className="px-2 py-0.5 rounded font-bold" style={{ backgroundColor: `${theme.primary}22`, color: theme.primary }}>
                      {bucket}
                    </span>
                  ) : (
                    <span style={{ color: theme.textMuted }}>EMPTY</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // LRU Cache View (Doubly Linked List + HashMap Side-by-Side)
  if (kind === 'lru-cache' || state.cacheList) {
    const list = state.cacheList || [];
    const map = state.cacheMap || {};
    return (
      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-3">
        <div
          className="md:col-span-7 rounded-xl p-3 space-y-2.5"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="flex justify-between text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            <span>MRU (Head)</span>
            <span>Doubly Linked List (cap={state.capacity})</span>
            <span>LRU (Tail)</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {list.length === 0 ? (
              <span className="text-xs font-mono" style={{ color: theme.textMuted }}>Cache Empty</span>
            ) : (
              list.map((entry, idx) => {
                const isActive = step.activeIndices?.includes(idx);
                return (
                  <React.Fragment key={entry.key}>
                    <div
                      className="px-3 py-2 rounded-lg font-mono text-xs text-center"
                      style={{
                        backgroundColor: isActive ? `${theme.primary}24` : theme.surface,
                        border: `1.5px solid ${isActive ? theme.primary : theme.border}`,
                      }}
                    >
                      <div className="text-[10px]" style={{ color: theme.textMuted }}>k:{entry.key}</div>
                      <div className="font-bold text-sm" style={{ color: theme.text }}>v:{entry.val}</div>
                    </div>
                    {idx < list.length - 1 && (
                      <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" style={{ color: theme.primary }} />
                    )}
                  </React.Fragment>
                );
              })
            )}
          </div>
        </div>

        <div
          className="md:col-span-5 rounded-xl p-3 space-y-2"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            O(1) HashMap Lookup
          </div>
          <div className="space-y-1 font-mono text-xs">
            {Object.entries(map).map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between px-2.5 py-1 rounded"
                style={{ backgroundColor: theme.surface }}
              >
                <span style={{ color: theme.accent }}>key {k}</span>
                <span style={{ color: theme.primary }}>→ Node({k}:{v})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Stack / Queue / Monotonic Stack & Deque
  if (kind === 'stack-queue' || state.stack || state.queue) {
    const items = state.array || [];
    const container = state.stack || state.queue || [];
    const isStack = Boolean(state.stack);
    return (
      <div className="w-full space-y-4">
        {items.length > 0 && (
          <div className="flex flex-wrap gap-1.5 justify-center">
            {items.map((val, idx) => {
              const active = step.activeIndices?.includes(idx);
              return (
                <div
                  key={idx}
                  className="px-3 py-2 rounded-lg font-mono text-xs text-center"
                  style={{
                    backgroundColor: active ? `${theme.primary}25` : theme.bgElevated,
                    border: `1.5px solid ${active ? theme.primary : theme.border}`,
                    color: theme.text,
                  }}
                >
                  <div className="text-[9px]" style={{ color: theme.textMuted }}>[{idx}]</div>
                  <div className="font-bold">{val}</div>
                </div>
              );
            })}
          </div>
        )}

        <div
          className="rounded-xl p-4 space-y-2"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <div className="text-[11px] font-mono uppercase" style={{ color: theme.textMuted }}>
            {aux.containerTitle || (isStack ? 'Stack (LIFO)' : 'Queue / Deque (FIFO)')}
          </div>
          <div className="flex flex-wrap gap-2 items-center min-h-[44px]">
            {container.length === 0 ? (
              <span className="text-xs font-mono" style={{ color: theme.textMuted }}>[ Empty ]</span>
            ) : (
              container.map((item, idx) => (
                <div
                  key={idx}
                  className="px-3 py-1.5 rounded-lg font-mono text-xs font-bold"
                  style={{
                    backgroundColor: idx === container.length - 1 && isStack ? `${theme.secondary}28` : `${theme.primary}22`,
                    border: `1px solid ${idx === container.length - 1 && isStack ? theme.secondary : theme.primary}`,
                    color: theme.text,
                  }}
                >
                  {typeof item === 'object' ? JSON.stringify(item) : String(item)}
                </div>
              ))
            )}
          </div>
        </div>

        {Array.isArray(aux.result) && (
          <div className="rounded-xl p-3 font-mono text-xs" style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}>
            <span style={{ color: theme.textMuted }}>Result: </span>
            <span style={{ color: theme.success }}>[{aux.result.join(', ')}]</span>
          </div>
        )}
      </div>
    );
  }

  // Linked List (Singly, Doubly, In-Place Reversal, Floyd Cycle Detection)
  const nodes = state.nodes || [];
  const ptrsByIdx = {};
  (step.pointers || []).forEach((p) => {
    if (!ptrsByIdx[p.index]) ptrsByIdx[p.index] = [];
    ptrsByIdx[p.index].push(p);
  });

  return (
    <div className="w-full space-y-4 overflow-x-auto py-4">
      <div className="flex items-center justify-center gap-2 min-w-max pt-6 px-3">
        {nodes.map((node, idx) => {
          const isActive = step.activeIndices?.includes(idx);
          const isFound = step.foundIndices?.includes(idx);
          const ptrs = ptrsByIdx[idx] || [];
          const nextIdx = node.next;
          const reversedArrow = nextIdx !== null && nextIdx !== undefined && nextIdx < idx;

          return (
            <React.Fragment key={node.id ?? idx}>
              <div className="relative flex flex-col items-center">
                {ptrs.length > 0 && (
                  <div className="absolute -top-7 flex gap-1">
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
                  className="w-14 h-12 rounded-xl flex items-center justify-center font-mono font-bold text-sm shadow"
                  style={{
                    backgroundColor: isFound
                      ? `${theme.success}2e`
                      : isActive
                      ? `${theme.primary}2e`
                      : theme.bgElevated,
                    border: `2px solid ${isFound ? theme.success : isActive ? theme.primary : theme.border}`,
                    color: theme.text,
                  }}
                >
                  {node.val}
                </div>
                <span className="text-[9px] font-mono mt-1" style={{ color: theme.textMuted }}>
                  next→{nextIdx === null || nextIdx === undefined ? 'null' : nodes[nextIdx]?.val ?? nextIdx}
                </span>
              </div>

              {idx < nodes.length - 1 && (
                <div className="flex items-center">
                  {state.doubly ? (
                    <ArrowLeftRight className="w-4 h-4" style={{ color: theme.primary }} />
                  ) : (
                    <ArrowRight
                      className="w-4 h-4 transition-transform"
                      style={{
                        color: reversedArrow ? theme.secondary : theme.primary,
                        transform: reversedArrow ? 'rotate(180deg)' : 'none',
                      }}
                    />
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {aux.cycleTarget !== undefined && aux.cycleTarget !== null && (
        <div className="text-center text-xs font-mono" style={{ color: theme.warning }}>
          Tail links back to node index [{aux.cycleTarget}] (val={nodes[aux.cycleTarget]?.val})
        </div>
      )}
    </div>
  );
}
