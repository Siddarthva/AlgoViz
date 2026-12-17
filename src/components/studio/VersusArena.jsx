import React, { useEffect, useMemo, useState } from 'react';
import { Swords, Play, Pause, RotateCcw, Shuffle } from 'lucide-react';
import { generateArrayPreset } from '../../engine/stepEngine';
import { VisualizerRouter } from '../visualizers/VisualizerRouter';

export function VersusArena({ algorithms, theme }) {
  const comparableAlgos = useMemo(
    () => algorithms.filter((a) => a.inputConfig.kind === 'array'),
    [algorithms]
  );

  const [leftId, setLeftId] = useState(() => comparableAlgos[0]?.id || 'bubble-sort');
  const [rightId, setRightId] = useState(() => comparableAlgos[4]?.id || comparableAlgos[1]?.id || 'merge-sort');
  const [sharedArray, setSharedArray] = useState(() => generateArrayPreset('random', 18));
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const leftAlgo = comparableAlgos.find((a) => a.id === leftId) || comparableAlgos[0];
  const rightAlgo = comparableAlgos.find((a) => a.id === rightId) || comparableAlgos[1] || comparableAlgos[0];

  const leftSteps = useMemo(
    () => (leftAlgo ? leftAlgo.generateSteps(sharedArray) : []),
    [leftAlgo, sharedArray]
  );
  const rightSteps = useMemo(
    () => (rightAlgo ? rightAlgo.generateSteps(sharedArray) : []),
    [rightAlgo, sharedArray]
  );

  const maxSteps = Math.max(leftSteps.length, rightSteps.length, 1);

  const handleSelectLeft = (id) => {
    setLeftId(id);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleSelectRight = (id) => {
    setRightId(id);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleSetSharedArray = (nextArr) => {
    setSharedArray(nextArr);
    setStepIdx(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= maxSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [isPlaying, maxSteps]);

  const leftStep = leftSteps[Math.min(stepIdx, leftSteps.length - 1)];
  const rightStep = rightSteps[Math.min(stepIdx, rightSteps.length - 1)];

  const renderRunner = (algo, steps, currentStep, selectedId, onSelectId, sideLabel) => {
    const finished = stepIdx >= steps.length - 1;
    return (
      <div
        className="rounded-2xl p-4 flex flex-col gap-3"
        style={{ backgroundColor: theme.surface, border: `1px solid ${finished ? theme.success : theme.border}` }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-mono uppercase px-2 py-0.5 rounded"
              style={{ backgroundColor: `${theme.primary}22`, color: theme.primary }}
            >
              {sideLabel}
            </span>
            <select
              value={selectedId}
              onChange={(e) => onSelectId(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-sm font-semibold outline-none cursor-pointer"
              style={{ backgroundColor: theme.bgElevated, color: theme.text, border: `1px solid ${theme.border}` }}
              aria-label={`${sideLabel} algorithm selector`}
            >
              {comparableAlgos.map((a) => (
                <option key={a.id} value={a.id} style={{ backgroundColor: theme.surface }}>
                  {a.name} ({a.complexity.timeAverage})
                </option>
              ))}
            </select>
          </div>
          <span
            className="text-xs font-mono px-2 py-1 rounded"
            style={{
              backgroundColor: finished ? `${theme.success}22` : theme.bgElevated,
              color: finished ? theme.success : theme.textMuted,
            }}
          >
            {finished ? `Finished in ${steps.length} steps` : `Step ${Math.min(stepIdx + 1, steps.length)}/${steps.length}`}
          </span>
        </div>

        <div
          className="rounded-xl p-3 min-h-[260px] flex items-center justify-center"
          style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
        >
          <VisualizerRouter algorithm={algo} step={currentStep} theme={theme} compact />
        </div>

        <div className="grid grid-cols-4 gap-2 text-center font-mono">
          {[
            { k: 'Compares', v: currentStep?.metrics?.comparisons ?? 0, c: theme.primary },
            { k: 'Writes', v: currentStep?.metrics?.swapsOrWrites ?? 0, c: theme.secondary },
            { k: 'Mem Depth', v: currentStep?.metrics?.memoryDepth ?? 1, c: theme.accent },
            { k: 'Total Steps', v: steps.length, c: theme.success },
          ].map((m) => (
            <div key={m.k} className="rounded-lg p-2" style={{ backgroundColor: theme.bgElevated }}>
              <div className="text-[10px] uppercase" style={{ color: theme.textMuted }}>{m.k}</div>
              <div className="text-base font-bold" style={{ color: m.c }}>{m.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div
        className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
      >
        <div className="flex items-center gap-2.5">
          <Swords className="w-5 h-5" style={{ color: theme.secondary }} />
          <div>
            <h2 className="text-base font-bold m-0" style={{ color: theme.text }}>
              Side-by-Side Versus Benchmark Arena
            </h2>
            <p className="text-xs m-0" style={{ color: theme.textMuted }}>
              Race two algorithms simultaneously on the identical N={sharedArray.length} input dataset.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handleSetSharedArray(generateArrayPreset('random', sharedArray.length))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, color: theme.text, border: `1px solid ${theme.border}` }}
          >
            <Shuffle className="w-3.5 h-3.5" /> Randomize Input
          </button>
          <button
            type="button"
            onClick={() => handleSetSharedArray(generateArrayPreset('reversed', sharedArray.length))}
            className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, color: theme.text, border: `1px solid ${theme.border}` }}
          >
            Worst-Case (Reversed)
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            className="p-2 rounded-lg cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, color: theme.text, border: `1px solid ${theme.border}` }}
            aria-label="Reset versus race"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: theme.primary, color: theme.isDark ? '#060913' : '#fff' }}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause Race' : 'Start Race'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderRunner(leftAlgo, leftSteps, leftStep, leftId, handleSelectLeft, 'Contender A')}
        {renderRunner(rightAlgo, rightSteps, rightStep, rightId, handleSelectRight, 'Contender B')}
      </div>
    </div>
  );
}
