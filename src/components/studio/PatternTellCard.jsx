import React from 'react';
import { Lightbulb, AlertTriangle, Target, ExternalLink } from 'lucide-react';

const DIFF_STYLES = {
  Easy: { bg: 'rgba(250, 250, 250, 0.08)', color: '#d4d4d8' },
  Medium: { bg: 'rgba(250, 250, 250, 0.14)', color: '#fafafa' },
  Hard: { bg: 'rgba(250, 250, 250, 0.22)', color: '#ffffff' },
};

export function PatternTellCard({ algorithm, theme }) {
  if (!algorithm) return null;
  const { patternTell, leetcodeProblems, patternName } = algorithm;

  return (
    <div
      className="rounded-xl p-3.5 space-y-3"
      style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4" style={{ color: theme.warning }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text }}>
            Pattern Tell & Intuition
          </span>
        </div>
        <span
          className="text-[11px] font-mono px-2 py-0.5 rounded-full"
          style={{ backgroundColor: `${theme.accent}22`, color: theme.accent }}
        >
          {patternName}
        </span>
      </div>

      <div className="space-y-2 text-xs leading-relaxed">
        <div className="p-2.5 rounded-lg" style={{ backgroundColor: theme.surface }}>
          <div className="flex items-center gap-1.5 font-semibold mb-0.5" style={{ color: theme.primary }}>
            <Target className="w-3.5 h-3.5" />
            When to Use (LeetCode Clues)
          </div>
          <p className="m-0" style={{ color: theme.text }}>{patternTell.whenToUse}</p>
        </div>

        <div className="p-2.5 rounded-lg" style={{ backgroundColor: theme.surface }}>
          <div className="flex items-center gap-1.5 font-semibold mb-0.5" style={{ color: theme.success }}>
            <Lightbulb className="w-3.5 h-3.5" />
            Core Intuition
          </div>
          <p className="m-0" style={{ color: theme.text }}>{patternTell.coreIntuition}</p>
        </div>

        <div className="p-2.5 rounded-lg" style={{ backgroundColor: theme.surface }}>
          <div className="flex items-center gap-1.5 font-semibold mb-0.5" style={{ color: theme.warning }}>
            <AlertTriangle className="w-3.5 h-3.5" />
            Common Edge Case / Trap
          </div>
          <p className="m-0" style={{ color: theme.text }}>{patternTell.keyTrap}</p>
        </div>
      </div>

      {leetcodeProblems && leetcodeProblems.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: theme.textMuted }}>
            Curated LeetCode Practice (Easy → Hard)
          </div>
          <div className="space-y-1.5">
            {leetcodeProblems.map((prob) => (
              <a
                key={prob.id}
                href={prob.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors hover:opacity-90"
                style={{
                  backgroundColor: theme.surface,
                  border: `1px solid ${theme.border}`,
                  color: theme.text,
                  textDecoration: 'none',
                }}
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span className="font-mono text-[11px]" style={{ color: theme.textMuted }}>
                    #{prob.id}
                  </span>
                  <span className="font-medium truncate">{prob.title}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: DIFF_STYLES[prob.difficulty]?.bg,
                      color: DIFF_STYLES[prob.difficulty]?.color,
                    }}
                  >
                    {prob.difficulty}
                  </span>
                  <ExternalLink className="w-3 h-3" style={{ color: theme.primary }} />
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
