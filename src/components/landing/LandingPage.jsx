import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div;
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Command,
  Cpu,
  Layers,
  Play,
  Sparkles,
  Swords,
  Volume2,
} from 'lucide-react';
import { CATEGORIES } from '../../types/algorithm';
import { ThemeSwitcher } from '../common/ThemeSwitcher';

const PREVIEW_BARS = [42, 78, 25, 92, 54, 18, 67, 84, 36];

export function LandingPage({
  algorithms,
  progress,
  theme,
  themeId,
  onSelectTheme,
  onLaunchStudio,
  onOpenVersus,
  onOpenPalette,
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % PREVIEW_BARS.length), 700);
    return () => clearInterval(id);
  }, []);

  const totalCount = algorithms.length;
  const completedCount = progress.completedAlgorithms.length;

  return (
    <div className="min-h-screen" style={{ backgroundColor: theme.bg, color: theme.text }}>
      {/* Top Navbar */}
      <header
        className="sticky top-0 z-20 border-b px-6 py-3 flex items-center justify-between gap-4"
        style={{
          backgroundColor: `${theme.bgElevated}dd`,
          borderColor: theme.border,
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-sm shadow-lg"
            style={{
              backgroundColor: theme.primary,
              color: theme.isDark ? '#060913' : '#fff',
              boxShadow: `0 0 20px ${theme.primaryGlow}`,
            }}
          >
            AV
          </div>
          <div>
            <span className="font-bold text-base tracking-tight">AlgoViz</span>
            <span
              className="ml-2 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full"
              style={{ backgroundColor: `${theme.accent}24`, color: theme.accent }}
            >
              Pattern Mastery
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
            style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}`, color: theme.textMuted }}
          >
            <Command className="w-3.5 h-3.5" style={{ color: theme.primary }} />
            <span>Quick Search</span>
            <kbd className="font-mono text-[10px]">⌘K</kbd>
          </button>
          <ThemeSwitcher theme={theme} currentThemeId={themeId} onSelectTheme={onSelectTheme} />
          <button
            type="button"
            onClick={() => onLaunchStudio(algorithms[0]?.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: theme.primary,
              color: theme.isDark ? '#060913' : '#fff',
            }}
          >
            <span>Open Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono"
            style={{
              backgroundColor: `${theme.primary}18`,
              border: `1px solid ${theme.primary}44`,
              color: theme.primary,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>100% Client-Side • {totalCount} Interactive Visualizers • 10 CS Core Tracks</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.1] m-0">
            Master DSA &amp;{' '}
            <span style={{ color: theme.primary }}>LeetCode Patterns</span>{' '}
            Through Live Execution.
          </h1>

          <p className="text-base leading-relaxed max-w-2xl m-0" style={{ color: theme.textMuted }}>
            Step forward and backward through deterministic execution traces with synchronized
            5-language code highlighting, active recall prediction quizzes, side-by-side Versus
            benchmarks, and narrated walkthroughs.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onLaunchStudio(algorithms[0]?.id)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer transition-transform hover:scale-[1.02]"
              style={{
                backgroundColor: theme.primary,
                color: theme.isDark ? '#060913' : '#fff',
                boxShadow: `0 12px 30px -8px ${theme.primaryGlow}`,
              }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch Learning Studio</span>
            </button>
            <button
              type="button"
              onClick={onOpenVersus}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm cursor-pointer"
              style={{
                backgroundColor: theme.surface,
                border: `1px solid ${theme.border}`,
                color: theme.text,
              }}
            >
              <Swords className="w-4 h-4" style={{ color: theme.secondary }} />
              <span>Versus Benchmark Arena</span>
            </button>
          </div>

          <div className="flex items-center gap-6 pt-2 text-xs font-mono" style={{ color: theme.textMuted }}>
            <span>✓ {completedCount}/{totalCount} Algorithms Mastered</span>
            <span>✓ {progress.xp} XP Earned</span>
            <span>✓ Zero Backend Required</span>
          </div>
        </div>

        {/* Interactive Live Mini-Preview Card */}
        <div className="lg:col-span-5">
          <div
            className="rounded-2xl p-5 space-y-4 shadow-2xl"
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.borderStrong}`,
              boxShadow: `0 25px 60px -20px ${theme.primaryGlow}`,
            }}
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span style={{ color: theme.primary }}>LIVE TRACE PREVIEW • QUICK SORT</span>
              <span style={{ color: theme.textMuted }}>Step {tick + 1}/{PREVIEW_BARS.length}</span>
            </div>

            <div
              className="h-44 rounded-xl p-4 flex items-end justify-center gap-2"
              style={{ backgroundColor: theme.codeBg, border: `1px solid ${theme.border}` }}
            >
              {PREVIEW_BARS.map((val, idx) => {
                const isActive = idx === tick || idx === (tick + 2) % PREVIEW_BARS.length;
                const isPivot = idx === 3;
                return (
                  <MotionDiv
                    key={idx}
                    className="flex-1 rounded-t-md relative"
                    animate={{
                      height: `${val}%`,
                      backgroundColor: isPivot
                        ? theme.secondary
                        : isActive
                        ? theme.primary
                        : theme.node,
                    }}
                    transition={{ duration: 0.25 }}
                  >
                    {isActive && (
                      <span
                        className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold px-1 rounded"
                        style={{ backgroundColor: theme.primary, color: '#060913' }}
                      >
                        {idx === tick ? 'L' : 'R'}
                      </span>
                    )}
                  </MotionDiv>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2 rounded-lg" style={{ backgroundColor: theme.bgElevated }}>
                <div className="text-[10px]" style={{ color: theme.textMuted }}>Languages</div>
                <div className="font-bold" style={{ color: theme.text }}>PY • JS • TS • JAVA • C++</div>
              </div>
              <div className="p-2 rounded-lg" style={{ backgroundColor: theme.bgElevated }}>
                <div className="text-[10px]" style={{ color: theme.textMuted }}>Predict Mode</div>
                <div className="font-bold" style={{ color: theme.success }}>Active Recall</div>
              </div>
              <div className="p-2 rounded-lg" style={{ backgroundColor: theme.bgElevated }}>
                <div className="text-[10px]" style={{ color: theme.textMuted }}>Voiceover</div>
                <div className="font-bold" style={{ color: theme.primary }}>Web Speech</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Code2,
              title: 'Line-by-Line Code Sync',
              desc: 'Python, JS, TS, Java & C++ code panels glow and auto-scroll in lockstep with every animation frame.',
              color: theme.primary,
            },
            {
              icon: Cpu,
              title: 'Active Recall Quiz Mode',
              desc: 'Pause before key branch decisions to predict pointer moves, swaps, or DP choices and earn XP.',
              color: theme.accent,
            },
            {
              icon: Swords,
              title: 'Versus Benchmark Arena',
              desc: 'Run two algorithms side-by-side on identical arrays and compare comparisons, writes & memory depth.',
              color: theme.secondary,
            },
            {
              icon: Volume2,
              title: 'Narrated + Custom Builder',
              desc: 'Synthesized voice walkthroughs paired with custom array presets, graph editors & maze walls.',
              color: theme.success,
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl p-4 space-y-2"
                style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${feat.color}1e`, color: feat.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold m-0" style={{ color: theme.text }}>{feat.title}</h3>
                <p className="text-xs leading-relaxed m-0" style={{ color: theme.textMuted }}>{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10-Category Curriculum Roadmap */}
      <section className="max-w-7xl mx-auto px-6 pb-20 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5" style={{ color: theme.primary }} />
            <h2 className="text-xl font-bold m-0">Complete 10-Track Curriculum Roadmap</h2>
          </div>
          <span className="text-xs font-mono" style={{ color: theme.textMuted }}>
            Click any algorithm to jump directly into its Studio trace
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CATEGORIES.map((cat) => {
            const catAlgos = algorithms.filter((a) => a.category === cat.id);
            const doneCount = catAlgos.filter((a) =>
              progress.completedAlgorithms.includes(a.id)
            ).length;

            return (
              <div
                key={cat.id}
                className="rounded-2xl p-5 space-y-3"
                style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-mono font-bold px-2 py-0.5 rounded"
                        style={{ backgroundColor: `${cat.accentColor}22`, color: cat.accentColor }}
                      >
                        Track {cat.number}
                      </span>
                      <h3 className="text-base font-bold m-0">{cat.name}</h3>
                    </div>
                    <p className="text-xs mt-1 m-0" style={{ color: theme.textMuted }}>
                      {cat.description}
                    </p>
                  </div>
                  <span
                    className="text-xs font-mono px-2 py-1 rounded shrink-0"
                    style={{ backgroundColor: theme.bgElevated, color: theme.primary }}
                  >
                    {doneCount}/{catAlgos.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {catAlgos.map((algo) => {
                    const done = progress.completedAlgorithms.includes(algo.id);
                    return (
                      <button
                        key={algo.id}
                        type="button"
                        onClick={() => onLaunchStudio(algo.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor: done ? `${theme.success}1e` : theme.bgElevated,
                          border: `1px solid ${done ? theme.success : theme.border}`,
                          color: done ? theme.success : theme.text,
                        }}
                      >
                        {done && <CheckCircle2 className="w-3 h-3" />}
                        <span>{algo.shortName || algo.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
