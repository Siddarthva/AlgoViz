import React, { useState } from 'react';
import { SlidersHorizontal, Shuffle, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { generateArrayPreset } from '../../engine/stepEngine';

const PRESETS = [
  { id: 'random', label: 'Random' },
  { id: 'nearly-sorted', label: 'Nearly Sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'duplicates', label: 'Duplicates' },
  { id: 'edge-case', label: 'Edge Cases' },
];

function deriveInitialFields(cfg, currentInput) {
  if (!cfg) return { text: '', target: '', size: 14, from: 'A', to: 'B' };
  if (cfg.kind === 'array') {
    const arr = Array.isArray(currentInput) ? currentInput : cfg.defaultData;
    return { text: arr.join(', '), target: '', size: arr.length, from: 'A', to: 'B' };
  }
  if (cfg.kind === 'array-target') {
    const obj = currentInput || cfg.defaultData;
    return { text: (obj.array || []).join(', '), target: String(obj.target ?? ''), size: 14, from: 'A', to: 'B' };
  }
  if (cfg.kind === 'string') {
    return { text: String(currentInput ?? cfg.defaultData), target: '', size: 14, from: 'A', to: 'B' };
  }
  if (cfg.kind === 'two-strings') {
    const obj = currentInput || cfg.defaultData;
    return { text: obj.text || obj.str1 || '', target: obj.pattern || obj.str2 || '', size: 14, from: 'A', to: 'B' };
  }
  if (cfg.kind === 'number') {
    return { text: String(currentInput ?? cfg.defaultData), target: '', size: 14, from: 'A', to: 'B' };
  }
  if (cfg.kind === 'graph') {
    const nodes = currentInput?.nodes || [];
    return { text: '', target: '', size: 14, from: nodes[0]?.id || 'A', to: nodes[1]?.id || 'B' };
  }
  return { text: '', target: '', size: 14, from: 'A', to: 'B' };
}

function InputBuilderInner({ algorithm, currentInput, onChangeInput, theme }) {
  const cfg = algorithm?.inputConfig;
  const init = deriveInitialFields(cfg, currentInput);

  const [textValue, setTextValue] = useState(init.text);
  const [targetValue, setTargetValue] = useState(init.target);
  const [arraySize, setArraySize] = useState(init.size);
  const [error, setError] = useState('');
  const [edgeFrom, setEdgeFrom] = useState(init.from);
  const [edgeTo, setEdgeTo] = useState(init.to);
  const [edgeWeight, setEdgeWeight] = useState('3');

  if (!cfg) return null;

  const handleApplyText = () => {
    setError('');
    try {
      if (cfg.kind === 'array') {
        const nums = textValue.split(/[,\s]+/).filter(Boolean).map((n) => Number(n));
        if (nums.length < 2 || nums.some((n) => Number.isNaN(n))) {
          setError('Enter at least 2 valid numbers separated by commas.');
          return;
        }
        onChangeInput(nums.slice(0, 150));
      } else if (cfg.kind === 'array-target') {
        const nums = textValue.split(/[,\s]+/).filter(Boolean).map((n) => Number(n));
        const t = Number(targetValue);
        if (nums.length < 2 || nums.some((n) => Number.isNaN(n)) || Number.isNaN(t)) {
          setError('Enter valid comma-separated numbers and a numeric target.');
          return;
        }
        onChangeInput({ ...(currentInput || {}), array: nums.slice(0, 80), target: t });
      } else if (cfg.kind === 'string') {
        if (!textValue.trim()) {
          setError('Enter a non-empty string.');
          return;
        }
        onChangeInput(textValue.trim().slice(0, 48));
      } else if (cfg.kind === 'two-strings') {
        const obj = currentInput || cfg.defaultData;
        const key1 = 'text' in obj ? 'text' : 'str1';
        const key2 = 'pattern' in obj ? 'pattern' : 'str2';
        if (!textValue.trim() || !targetValue.trim()) {
          setError('Both strings must be non-empty.');
          return;
        }
        onChangeInput({
          ...obj,
          [key1]: textValue.trim().slice(0, 32),
          [key2]: targetValue.trim().slice(0, 16),
        });
      } else if (cfg.kind === 'number') {
        const n = parseInt(textValue, 10);
        if (Number.isNaN(n) || n < 1 || n > 60) {
          setError('Enter an integer between 1 and 60.');
          return;
        }
        onChangeInput(n);
      }
    } catch {
      setError('Invalid input format.');
    }
  };

  const handlePreset = (presetId) => {
    const arr = generateArrayPreset(presetId, arraySize);
    if (cfg.kind === 'array') {
      onChangeInput(arr);
    } else if (cfg.kind === 'array-target') {
      const sorted = [...arr].sort((a, b) => a - b);
      const pick = sorted[Math.floor(sorted.length * 0.65)];
      onChangeInput({ ...(currentInput || {}), array: arr, target: pick });
    }
  };

  const handleAddGraphNode = () => {
    const g = currentInput || cfg.defaultData;
    const nodes = g.nodes || [];
    if (nodes.length >= 12) return;
    const nextChar = String.fromCharCode(65 + nodes.length);
    const angle = (nodes.length / 8) * Math.PI * 2;
    const newNode = {
      id: nextChar,
      label: nextChar,
      x: Math.round(240 + Math.cos(angle) * 110),
      y: Math.round(160 + Math.sin(angle) * 95),
    };
    onChangeInput({ ...g, nodes: [...nodes, newNode] });
  };

  const handleAddGraphEdge = () => {
    const g = currentInput || cfg.defaultData;
    if (!edgeFrom || !edgeTo || edgeFrom === edgeTo) return;
    const w = Math.max(1, parseInt(edgeWeight, 10) || 1);
    const filtered = (g.edges || []).filter((e) => !(e.from === edgeFrom && e.to === edgeTo));
    onChangeInput({ ...g, edges: [...filtered, { from: edgeFrom, to: edgeTo, weight: w }] });
  };

  const handleToggleGridWall = (r, c) => {
    const g = currentInput || cfg.defaultData;
    if (!g?.grid) return;
    if ((g.start && g.start[0] === r && g.start[1] === c) || (g.end && g.end[0] === r && g.end[1] === c)) {
      return;
    }
    const nextGrid = g.grid.map((row, ri) =>
      ri === r ? row.map((cell, ci) => (ci === c ? (cell === 1 ? 0 : 1) : cell)) : [...row]
    );
    onChangeInput({ ...g, grid: nextGrid });
  };

  return (
    <div
      className="rounded-xl p-3.5 space-y-3"
      style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" style={{ color: theme.primary }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text }}>
            Custom Input &amp; Presets
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChangeInput(cfg.defaultData)}
          className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-1 rounded cursor-pointer"
          style={{ backgroundColor: theme.surface, color: theme.textMuted, border: `1px solid ${theme.border}` }}
        >
          <RotateCcw className="w-3 h-3" /> Default
        </button>
      </div>

      {['array', 'array-target', 'string', 'two-strings', 'number'].includes(cfg.kind) && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder={cfg.placeholder || cfg.label}
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
              style={{ backgroundColor: theme.surface, color: theme.text, border: `1px solid ${theme.border}` }}
              aria-label={cfg.label}
            />
            {(cfg.kind === 'array-target' || cfg.kind === 'two-strings') && (
              <input
                type="text"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                placeholder={cfg.kind === 'array-target' ? 'Target' : 'Pattern / Str2'}
                className="w-28 px-2.5 py-1.5 rounded-lg text-xs font-mono outline-none"
                style={{ backgroundColor: theme.surface, color: theme.text, border: `1px solid ${theme.border}` }}
                aria-label="Secondary input parameter"
              />
            )}
            <button
              type="button"
              onClick={handleApplyText}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
              style={{ backgroundColor: theme.primary, color: theme.isDark ? '#060913' : '#ffffff' }}
            >
              Apply
            </button>
          </div>

          {(cfg.kind === 'array' || cfg.allowPresets) && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Shuffle className="w-3.5 h-3.5" style={{ color: theme.textMuted }} />
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePreset(p.id)}
                    className="px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors"
                    style={{ backgroundColor: theme.surface, color: theme.textMuted, border: `1px solid ${theme.border}` }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {cfg.kind === 'array' && (
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-[11px]" style={{ color: theme.textMuted }}>
                    N = {arraySize}
                  </span>
                  <input
                    type="range"
                    min={6}
                    max={150}
                    value={arraySize}
                    onChange={(e) => {
                      const nextSize = Number(e.target.value);
                      setArraySize(nextSize);
                      onChangeInput(generateArrayPreset('random', nextSize));
                    }}
                    className="flex-1 h-1.5 cursor-pointer"
                    style={{ accentColor: theme.primary }}
                    aria-label="Array size slider up to 150 elements"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {cfg.kind === 'graph' && currentInput?.nodes && (
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleAddGraphNode}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium cursor-pointer"
              style={{ backgroundColor: theme.surface, color: theme.primary, border: `1px solid ${theme.border}` }}
            >
              <Plus className="w-3.5 h-3.5" /> Node
            </button>
            <select
              value={edgeFrom}
              onChange={(e) => setEdgeFrom(e.target.value)}
              className="px-2 py-1 rounded bg-transparent font-mono"
              style={{ border: `1px solid ${theme.border}`, color: theme.text }}
              aria-label="Edge source node"
            >
              {currentInput.nodes.map((n) => (
                <option key={n.id} value={n.id} style={{ backgroundColor: theme.surface }}>{n.id}</option>
              ))}
            </select>
            <span style={{ color: theme.textMuted }}>→</span>
            <select
              value={edgeTo}
              onChange={(e) => setEdgeTo(e.target.value)}
              className="px-2 py-1 rounded bg-transparent font-mono"
              style={{ border: `1px solid ${theme.border}`, color: theme.text }}
              aria-label="Edge target node"
            >
              {currentInput.nodes.map((n) => (
                <option key={n.id} value={n.id} style={{ backgroundColor: theme.surface }}>{n.id}</option>
              ))}
            </select>
            <input
              type="number"
              min={-20}
              max={99}
              value={edgeWeight}
              onChange={(e) => setEdgeWeight(e.target.value)}
              className="w-14 px-2 py-1 rounded font-mono"
              style={{ backgroundColor: theme.surface, color: theme.text, border: `1px solid ${theme.border}` }}
              aria-label="Edge weight"
            />
            <button
              type="button"
              onClick={handleAddGraphEdge}
              className="px-2.5 py-1 rounded-md font-semibold cursor-pointer"
              style={{ backgroundColor: theme.primary, color: theme.isDark ? '#060913' : '#fff' }}
            >
              Connect
            </button>
            <button
              type="button"
              onClick={() => onChangeInput({ ...currentInput, edges: currentInput.edges.slice(0, -1) })}
              title="Remove last edge"
              className="p-1.5 rounded-md cursor-pointer"
              style={{ backgroundColor: theme.surface, color: theme.error, border: `1px solid ${theme.border}` }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] m-0" style={{ color: theme.textMuted }}>
            Tip: Drag nodes directly on the canvas to rearrange your custom graph topology.
          </p>
        </div>
      )}

      {cfg.kind === 'grid' && currentInput?.grid && (
        <div className="space-y-2">
          <div className="text-[11px]" style={{ color: theme.textMuted }}>
            Click cells below to toggle walls/obstacles on the live pathfinding grid:
          </div>
          <div
            className="inline-grid gap-1 p-2 rounded-lg"
            style={{
              gridTemplateColumns: `repeat(${currentInput.grid[0].length}, minmax(0, 1fr))`,
              backgroundColor: theme.surface,
            }}
          >
            {currentInput.grid.map((row, r) =>
              row.map((val, c) => {
                const isStart = currentInput.start?.[0] === r && currentInput.start?.[1] === c;
                const isEnd = currentInput.end?.[0] === r && currentInput.end?.[1] === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleToggleGridWall(r, c)}
                    className="w-5 h-5 rounded text-[9px] font-mono cursor-pointer transition-colors"
                    style={{
                      backgroundColor: isStart
                        ? theme.success
                        : isEnd
                        ? theme.secondary
                        : val === 1
                        ? theme.borderStrong
                        : theme.bgElevated,
                      color: '#fff',
                    }}
                    title={`Cell (${r},${c})`}
                  >
                    {isStart ? 'S' : isEnd ? 'T' : val === 1 ? '█' : ''}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="text-xs font-medium" style={{ color: theme.error }}>
          {error}
        </div>
      )}
    </div>
  );
}

export function InputBuilder(props) {
  const inputKey = `${props.algorithm?.id || 'none'}:${JSON.stringify(props.currentInput ?? null)}`;
  return <InputBuilderInner key={inputKey} {...props} />;
}
