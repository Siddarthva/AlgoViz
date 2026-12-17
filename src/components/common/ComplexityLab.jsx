import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';

const CURVE_EVAL = {
  '1': () => 1,
  logn: (n) => Math.log2(Math.max(2, n)),
  n: (n) => n,
  nlogn: (n) => n * Math.log2(Math.max(2, n)),
  n2: (n) => n * n,
  '2n': (n) => Math.min(2000, Math.pow(2, Math.min(11, n / 3))),
};

export function ComplexityLab({ complexity, inputSize = 16, theme }) {
  const nVal = Math.max(4, Math.min(150, inputSize));

  const chartData = useMemo(() => {
    const width = 320;
    const height = 140;
    const padX = 28;
    const padY = 16;
    const plotW = width - padX * 2;
    const plotH = height - padY * 2;
    const maxN = Math.max(32, nVal + 8);
    const samples = 24;

    const curves = [
      { key: 'worst', label: `Worst: ${complexity.timeWorst}`, type: complexity.curveWorst, color: '#71717a', dash: '4 3' },
      { key: 'avg', label: `Avg: ${complexity.timeAverage}`, type: complexity.curveAverage, color: '#fafafa', dash: undefined },
      { key: 'best', label: `Best: ${complexity.timeBest}`, type: complexity.curveBest, color: '#a1a1aa', dash: '2 2' },
    ];

    const maxY = Math.max(
      10,
      ...curves.map((c) => (CURVE_EVAL[c.type] || CURVE_EVAL.n)(maxN))
    );

    const buildPath = (type) => {
      const fn = CURVE_EVAL[type] || CURVE_EVAL.n;
      const pts = [];
      for (let i = 0; i <= samples; i++) {
        const n = 2 + (i / samples) * (maxN - 2);
        const yVal = fn(n);
        const x = padX + (i / samples) * plotW;
        const y = padY + plotH - Math.min(1, yVal / maxY) * plotH;
        pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const currentRatio = (nVal - 2) / (maxN - 2);
    const markerX = padX + Math.max(0, Math.min(1, currentRatio)) * plotW;

    const markers = curves.map((c) => {
      const fn = CURVE_EVAL[c.type] || CURVE_EVAL.n;
      const yVal = fn(nVal);
      const markerY = padY + plotH - Math.min(1, yVal / maxY) * plotH;
      return { ...c, path: buildPath(c.type), markerY };
    });

    return { width, height, padX, padY, plotW, plotH, maxN, markerX, markers };
  }, [complexity, nVal]);

  return (
    <div
      className="rounded-xl p-3.5 space-y-3"
      style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4" style={{ color: theme.primary }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text }}>
            Time & Space Complexity Lab
          </span>
        </div>
        <span
          className="text-[11px] font-mono px-2 py-0.5 rounded"
          style={{ backgroundColor: theme.surface, color: theme.primary, border: `1px solid ${theme.border}` }}
        >
          N = {nVal} • Space {complexity.spaceWorst}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${chartData.width} ${chartData.height}`}
        className="w-full h-36 rounded-lg"
        style={{ backgroundColor: theme.codeBg }}
        role="img"
        aria-label="Big-O growth curve comparison"
      >
        <line
          x1={chartData.padX}
          y1={chartData.padY}
          x2={chartData.padX}
          y2={chartData.padY + chartData.plotH}
          stroke={theme.border}
          strokeWidth={1}
        />
        <line
          x1={chartData.padX}
          y1={chartData.padY + chartData.plotH}
          x2={chartData.padX + chartData.plotW}
          y2={chartData.padY + chartData.plotH}
          stroke={theme.border}
          strokeWidth={1}
        />
        <line
          x1={chartData.markerX}
          y1={chartData.padY}
          x2={chartData.markerX}
          y2={chartData.padY + chartData.plotH}
          stroke={theme.warning}
          strokeDasharray="3 3"
          strokeWidth={1.2}
        />
        {chartData.markers.map((m) => (
          <g key={m.key}>
            <path d={m.path} fill="none" stroke={m.color} strokeWidth={m.key === 'avg' ? 2.2 : 1.6} strokeDasharray={m.dash} strokeLinecap="round" />
            <circle cx={chartData.markerX} cy={m.markerY} r={3.5} fill={m.color} />
          </g>
        ))}
        <text
          x={chartData.markerX}
          y={chartData.padY + chartData.plotH + 12}
          textAnchor="middle"
          fontSize="9"
          fontFamily="monospace"
          fill={theme.warning}
        >
          N={nVal}
        </text>
      </svg>

      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
        {chartData.markers.map((m) => (
          <div
            key={m.key}
            className="px-2 py-1.5 rounded-md truncate"
            style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
          >
            <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: m.color }} />
            <span style={{ color: theme.text }}>{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
