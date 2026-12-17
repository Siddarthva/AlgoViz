import React from 'react';
import { ArrayBarVisualizer } from './ArrayBarVisualizer';
import { PointerStringVisualizer } from './PointerStringVisualizer';
import { LinkedStructureVisualizer } from './LinkedStructureVisualizer';
import { TreeVisualizer } from './TreeVisualizer';
import { GraphVisualizer } from './GraphVisualizer';
import { DPVisualizer } from './DPVisualizer';
import { BacktrackingVisualizer } from './BacktrackingVisualizer';

export function VisualizerRouter({
  algorithm,
  step,
  theme,
  compact = false,
  customInput,
  onUpdateInput,
}) {
  if (!algorithm || !step) {
    return (
      <div className="text-xs font-mono text-center py-10" style={{ color: theme.textMuted }}>
        Initializing visualizer engine...
      </div>
    );
  }

  switch (algorithm.visualizer) {
    case 'array':
      return <ArrayBarVisualizer step={step} theme={theme} compact={compact} />;
    case 'string-pattern':
    case 'bit-register':
      return <PointerStringVisualizer step={step} theme={theme} kind={algorithm.visualizer} />;
    case 'linked-list':
    case 'stack-queue':
    case 'lru-cache':
    case 'hash-table':
      return <LinkedStructureVisualizer step={step} theme={theme} kind={algorithm.visualizer} />;
    case 'tree':
    case 'trie':
    case 'segment-tree':
      return <TreeVisualizer step={step} theme={theme} />;
    case 'graph':
    case 'grid':
    case 'geometry':
    case 'sieve':
      return (
        <GraphVisualizer
          step={step}
          theme={theme}
          kind={algorithm.visualizer}
          customInput={customInput}
          onUpdateInput={onUpdateInput}
        />
      );
    case 'dp-table':
      return <DPVisualizer step={step} theme={theme} />;
    case 'backtracking':
      return <BacktrackingVisualizer step={step} theme={theme} />;
    default:
      return <ArrayBarVisualizer step={step} theme={theme} compact={compact} />;
  }
}
