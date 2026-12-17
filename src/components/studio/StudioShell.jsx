import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Command,
  Download,
  HelpCircle,
  Home,
  Menu,
  Share2,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../types/algorithm';
import { ThemeSwitcher } from '../common/ThemeSwitcher';
import { ComplexityLab } from '../common/ComplexityLab';
import { VisualizerRouter } from '../visualizers/VisualizerRouter';
import { PlaybackBar } from './PlaybackBar';
import { CodeDrawer } from './CodeDrawer';
import { VariableWatcher } from './VariableWatcher';
import { PatternTellCard } from './PatternTellCard';
import { PredictQuizModal } from './PredictQuizModal';
import { InputBuilder } from './InputBuilder';
import { VersusArena } from './VersusArena';
import { speakStepExplanation, stopSpeaking } from '../../engine/speechEngine';
import { downloadTextFile, encodeStudioStateToUrl, exportTraceSummaryMarkdown } from '../../engine/urlState';

export function StudioShell({
  algorithms,
  selectedAlgoId,
  onSelectAlgo,
  customInput,
  onChangeInput,
  initialStep = 0,
  mode,
  onChangeMode,
  theme,
  themeId,
  onSelectTheme,
  progress,
  onMarkComplete,
  onToggleBookmark,
  onQuizResult,
  onLanguageChange,
  onOpenPalette,
}) {
  const algorithm = useMemo(
    () => algorithms.find((a) => a.id === selectedAlgoId) || algorithms[0],
    [algorithms, selectedAlgoId]
  );

  const [expandedCat, setExpandedCat] = useState(algorithm?.category || 'sorting-searching');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [rightTab, setRightTab] = useState('code'); // 'code' | 'intuition' | 'input' | 'complexity'
  const [stepState, setStepState] = useState({ algoId: algorithm?.id, step: initialStep });
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(800);
  const [quizEnabled, setQuizEnabled] = useState(false);
  const [answeredPrompts, setAnsweredPrompts] = useState({});
  const [copiedShare, setCopiedShare] = useState(false);
  const [speechOptions, setSpeechOptions] = useState({ enabled: false, rate: 1.0, voiceURI: '' });

  const currentAlgoId = algorithm?.id;
  const currentStep = stepState.algoId === currentAlgoId ? stepState.step : 0;

  const setCurrentStep = useCallback(
    (updater) => {
      setStepState((prev) => {
        const base = prev.algoId === currentAlgoId ? prev.step : 0;
        const nextVal = typeof updater === 'function' ? updater(base) : updater;
        return { algoId: currentAlgoId, step: nextVal };
      });
    },
    [currentAlgoId]
  );

  const handleSelectAlgorithm = useCallback(
    (algoId) => {
      const targetAlgo = algorithms.find((a) => a.id === algoId);
      if (targetAlgo?.category) setExpandedCat(targetAlgo.category);
      setCurrentStep(0);
      setIsPlaying(false);
      setAnsweredPrompts({});
      stopSpeaking();
      onSelectAlgo(algoId);
    },
    [algorithms, onSelectAlgo, setCurrentStep]
  );

  const effectiveInput = useMemo(() => {
    if (customInput !== undefined && customInput !== null) return customInput;
    return algorithm?.inputConfig?.defaultData;
  }, [customInput, algorithm]);

  const steps = useMemo(() => {
    if (!algorithm) return [];
    try {
      return algorithm.generateSteps(effectiveInput);
    } catch (err) {
      console.error('Step generation error:', err);
      return [];
    }
  }, [algorithm, effectiveInput]);

  const safeStepIndex = Math.min(currentStep, Math.max(0, steps.length - 1));
  const step = steps[safeStepIndex] || steps[0];
  const activePrompt =
    quizEnabled && step?.decisionPrompt && !answeredPrompts[step.decisionPrompt.id]
      ? step.decisionPrompt
      : null;

  // Playback timer (stops cleanly when reaching end or Active Recall prompt)
  useEffect(() => {
    if (!isPlaying || activePrompt || steps.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        const nextIdx = prev + 1;
        const nextStep = steps[nextIdx];
        if (
          quizEnabled &&
          nextStep?.decisionPrompt &&
          !answeredPrompts[nextStep.decisionPrompt.id]
        ) {
          setIsPlaying(false);
        }
        return nextIdx;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [isPlaying, activePrompt, steps, speedMs, quizEnabled, answeredPrompts, setCurrentStep]);

  // Auto mark complete when reaching the final step
  useEffect(() => {
    if (algorithm && steps.length > 0 && safeStepIndex === steps.length - 1) {
      onMarkComplete(algorithm.id);
    }
  }, [algorithm, safeStepIndex, steps.length, onMarkComplete]);

  // Narrated speech sync
  useEffect(() => {
    if (speechOptions.enabled && step?.explanation && mode === 'studio') {
      speakStepExplanation(step.explanation, speechOptions);
    }
    return () => {
      if (!speechOptions.enabled) stopSpeaking();
    };
  }, [safeStepIndex, step?.explanation, speechOptions, mode]);

  const handleNext = useCallback(() => {
    if (activePrompt) return;
    setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1));
  }, [activePrompt, steps.length, setCurrentStep]);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, [setCurrentStep]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
    setAnsweredPrompts({});
    stopSpeaking();
  }, [setCurrentStep]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenPalette();
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (mode !== 'studio') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (!activePrompt) setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleReset();
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const speeds = { '1': 1400, '2': 800, '3': 400, '4': 180, '5': 65 };
        setSpeedMs(speeds[e.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, activePrompt, handleNext, handlePrev, handleReset, onOpenPalette]);

  const groupedAlgorithms = useMemo(() => {
    const map = {};
    CATEGORIES.forEach((c) => {
      map[c.id] = [];
    });
    algorithms.forEach((a) => {
      if (map[a.category]) map[a.category].push(a);
    });
    return map;
  }, [algorithms]);

  const handleShareUrl = async () => {
    const url = encodeStudioStateToUrl({
      algoId: algorithm.id,
      step: safeStepIndex,
      input: customInput,
      mode,
    });
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      window.history.replaceState(null, '', url);
    }
  };

  const handleExportTrace = () => {
    const md = exportTraceSummaryMarkdown(algorithm, steps, progress.preferredLanguage);
    downloadTextFile(`${algorithm.id}-trace-summary.md`, md, 'text/markdown');
  };

  const isCompleted = progress.completedAlgorithms.includes(algorithm?.id);
  const isBookmarked = progress.bookmarkedAlgorithms.includes(algorithm?.id);
  const quizAccuracy =
    progress.quizTotal > 0 ? Math.round((progress.quizCorrect / progress.quizTotal) * 100) : 100;

  const inputSizeForComplexity = Array.isArray(effectiveInput)
    ? effectiveInput.length
    : Array.isArray(effectiveInput?.array)
    ? effectiveInput.array.length
    : effectiveInput?.nodes?.length || 16;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: theme.border }}>
        <button
          type="button"
          onClick={() => onChangeMode('landing')}
          className="flex items-center gap-2 text-left cursor-pointer"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-black text-sm"
            style={{ backgroundColor: theme.primary, color: theme.isDark ? '#060913' : '#fff' }}
          >
            AV
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight" style={{ color: theme.text }}>
              AlgoViz Studio
            </div>
            <div className="text-[10px] font-mono uppercase" style={{ color: theme.textMuted }}>
              {progress.completedAlgorithms.length}/{algorithms.length} Mastered
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 rounded-lg"
          style={{ color: theme.textMuted }}
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={onOpenPalette}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer"
          style={{
            backgroundColor: theme.bgElevated,
            border: `1px solid ${theme.border}`,
            color: theme.textMuted,
          }}
        >
          <span className="flex items-center gap-2">
            <Command className="w-3.5 h-3.5" style={{ color: theme.primary }} />
            Search patterns...
          </span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: theme.surface }}>
            ⌘K
          </kbd>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4 space-y-1" aria-label="Algorithm curriculum">
        {CATEGORIES.map((cat) => {
          const list = groupedAlgorithms[cat.id] || [];
          const isOpen = expandedCat === cat.id;
          const doneCount = list.filter((a) => progress.completedAlgorithms.includes(a.id)).length;

          return (
            <div key={cat.id} className="rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedCat(isOpen ? '' : cat.id)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: isOpen ? theme.surfaceHover : 'transparent',
                  color: theme.text,
                }}
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded text-[10px] font-mono font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${cat.accentColor}22`, color: cat.accentColor }}
                  >
                    {cat.number}
                  </span>
                  <span className="text-xs font-semibold truncate">{cat.shortName}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono" style={{ color: theme.textMuted }}>
                    {doneCount}/{list.length}
                  </span>
                  <ChevronRight
                    className="w-3.5 h-3.5 transition-transform"
                    style={{
                      color: theme.textMuted,
                      transform: isOpen ? 'rotate(90deg)' : 'none',
                    }}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="pl-4 pr-1 py-1 space-y-0.5">
                  {list.map((algo) => {
                    const active = algo.id === algorithm?.id && mode === 'studio';
                    const done = progress.completedAlgorithms.includes(algo.id);
                    return (
                      <button
                        key={algo.id}
                        type="button"
                        onClick={() => {
                          handleSelectAlgorithm(algo.id);
                          onChangeMode('studio');
                          setMobileNavOpen(false);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active ? `${theme.primary}1e` : 'transparent',
                          color: active ? theme.primary : theme.textMuted,
                          borderLeft: active ? `2px solid ${theme.primary}` : '2px solid transparent',
                        }}
                      >
                        <span className="truncate font-medium">{algo.shortName || algo.name}</span>
                        {done && <CheckCircle2 className="w-3 h-3 shrink-0" style={{ color: theme.success }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: theme.bg, color: theme.text }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-72 shrink-0 border-r sticky top-0 h-screen"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside
            className="relative z-10 w-72 max-w-[85vw] h-full border-r"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Studio Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Toolbar */}
        <header
          className="sticky top-0 z-20 px-4 py-2.5 border-b flex items-center justify-between gap-2 flex-wrap"
          style={{
            backgroundColor: `${theme.surface}ee`,
            borderColor: theme.border,
            backdropFilter: 'blur(10px)',
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg"
              style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
              aria-label="Open curriculum sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('landing')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
              style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
            >
              <Home className="w-3.5 h-3.5" style={{ color: theme.primary }} />
              <span className="hidden sm:inline">Curriculum</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode(mode === 'versus' ? 'studio' : 'versus')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: mode === 'versus' ? theme.secondary : theme.bgElevated,
                color: mode === 'versus' ? '#ffffff' : theme.text,
                border: `1px solid ${mode === 'versus' ? theme.secondary : theme.border}`,
              }}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Versus Arena</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {mode === 'studio' && (
              <>
                <button
                  type="button"
                  onClick={() => setQuizEnabled((q) => !q)}
                  aria-pressed={quizEnabled}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: quizEnabled ? `${theme.accent}26` : theme.bgElevated,
                    color: quizEnabled ? theme.accent : theme.textMuted,
                    border: `1px solid ${quizEnabled ? theme.accent : theme.border}`,
                  }}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Predict Mode</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareUrl}
                  title="Copy shareable link with current input & step"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
                >
                  <Share2 className="w-3.5 h-3.5" style={{ color: theme.primary }} />
                  <span className="hidden sm:inline">{copiedShare ? 'Copied!' : 'Share'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportTrace}
                  title="Export trace summary & code as Markdown"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}`, color: theme.text }}
                >
                  <Download className="w-3.5 h-3.5" style={{ color: theme.success }} />
                  <span className="hidden sm:inline">Export</span>
                </button>
              </>
            )}

            <div
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono"
              style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
              title="XP & Active Recall Accuracy"
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: theme.warning }} />
              <span style={{ color: theme.text }}>{progress.xp} XP</span>
              {progress.quizTotal > 0 && (
                <span style={{ color: theme.success }}>• {quizAccuracy}%</span>
              )}
            </div>

            <ThemeSwitcher theme={theme} currentThemeId={themeId} onSelectTheme={onSelectTheme} />
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 lg:p-5">
          {mode === 'versus' ? (
            <VersusArena algorithms={algorithms} theme={theme} />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              {/* Left/Top Visualization Stage */}
              <div className="xl:col-span-7 space-y-3">
                {/* Algorithm Header Card */}
                <div
                  className="rounded-xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap"
                  style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-lg font-bold m-0" style={{ color: theme.text }}>
                        {algorithm?.name}
                      </h1>
                      <span
                        className="text-[11px] font-mono px-2 py-0.5 rounded"
                        style={{ backgroundColor: `${theme.primary}20`, color: theme.primary }}
                      >
                        {algorithm?.complexity?.timeAverage}
                      </span>
                      <span
                        className="text-[11px] font-mono px-2 py-0.5 rounded"
                        style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
                      >
                        {algorithm?.patternName}
                      </span>
                    </div>
                    <p className="text-xs m-0 mt-1" style={{ color: theme.textMuted }}>
                      Shortcuts: <code className="px-1">Space</code> Play/Pause • <code className="px-1">←/→</code> Step • <code className="px-1">R</code> Reset • <code className="px-1">1-5</code> Speed
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(algorithm.id)}
                      aria-label="Bookmark algorithm"
                      className="p-2 rounded-lg cursor-pointer"
                      style={{
                        backgroundColor: theme.bgElevated,
                        border: `1px solid ${theme.border}`,
                        color: isBookmarked ? theme.warning : theme.textMuted,
                      }}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkComplete(algorithm.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: isCompleted ? `${theme.success}22` : theme.bgElevated,
                        color: isCompleted ? theme.success : theme.text,
                        border: `1px solid ${isCompleted ? theme.success : theme.border}`,
                      }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isCompleted ? 'Mastered' : 'Mark Done'}</span>
                    </button>
                  </div>
                </div>

                {/* Active Step Narrative Banner */}
                <div
                  className="rounded-xl px-4 py-3 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: theme.bgElevated,
                    border: `1px solid ${theme.borderStrong}`,
                  }}
                >
                  <div className="text-sm font-medium" style={{ color: theme.text }}>
                    {step?.explanation || 'Ready to trace algorithm execution.'}
                  </div>
                  <span
                    className="text-[11px] font-mono px-2 py-0.5 rounded shrink-0"
                    style={{ backgroundColor: theme.surface, color: theme.primary }}
                  >
                    Frame #{(step?.id ?? 0) + 1}
                  </span>
                </div>

                {/* Active Recall Prediction Card */}
                {activePrompt && (
                  <PredictQuizModal
                    prompt={activePrompt}
                    theme={theme}
                    onAnswer={(ok) => onQuizResult(ok)}
                    onContinue={() => {
                      setAnsweredPrompts((prev) => ({ ...prev, [activePrompt.id]: true }));
                      setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1));
                    }}
                  />
                )}

                {/* High-FPS Canvas / SVG Stage */}
                <div
                  className="rounded-2xl p-4 min-h-[360px] flex flex-col justify-center relative overflow-hidden"
                  style={{
                    backgroundColor: theme.surface,
                    border: `1px solid ${theme.border}`,
                  }}
                >
                  <VisualizerRouter
                    algorithm={algorithm}
                    step={step}
                    theme={theme}
                    customInput={effectiveInput}
                    onUpdateInput={onChangeInput}
                  />
                </div>

                {/* Playback + Narration Controls */}
                <PlaybackBar
                  currentStep={safeStepIndex}
                  totalSteps={steps.length}
                  isPlaying={isPlaying}
                  speedMs={speedMs}
                  onTogglePlay={() => !activePrompt && setIsPlaying((p) => !p)}
                  onPrev={handlePrev}
                  onNext={handleNext}
                  onReset={handleReset}
                  onSeek={(s) => {
                    setIsPlaying(false);
                    setCurrentStep(s);
                  }}
                  onSpeedChange={setSpeedMs}
                  speechOptions={speechOptions}
                  onSpeechChange={setSpeechOptions}
                  theme={theme}
                />
              </div>

              {/* Right/Bottom Synchronized Code, Watcher & Pattern Drawer */}
              <div className="xl:col-span-5 space-y-3">
                {/* Drawer Tabs */}
                <div
                  className="grid grid-cols-4 gap-1 p-1 rounded-xl"
                  style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
                  role="tablist"
                >
                  {[
                    { id: 'code', label: 'Code & Vars' },
                    { id: 'intuition', label: 'Pattern Tell' },
                    { id: 'input', label: 'Inputs' },
                    { id: 'complexity', label: 'Big-O Lab' },
                  ].map((tab) => {
                    const active = rightTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setRightTab(tab.id)}
                        className="py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                        style={{
                          backgroundColor: active ? theme.primary : 'transparent',
                          color: active ? (theme.isDark ? '#060913' : '#ffffff') : theme.textMuted,
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {rightTab === 'code' && (
                  <div className="space-y-3">
                    <CodeDrawer
                      algorithm={algorithm}
                      language={progress.preferredLanguage}
                      onLanguageChange={onLanguageChange}
                      activeLines={step?.highlightedCodeLines?.[progress.preferredLanguage] || []}
                      theme={theme}
                    />
                    <VariableWatcher step={step} theme={theme} />
                  </div>
                )}

                {rightTab === 'intuition' && (
                  <PatternTellCard algorithm={algorithm} theme={theme} />
                )}

                {rightTab === 'input' && (
                  <InputBuilder
                    algorithm={algorithm}
                    currentInput={effectiveInput}
                    onChangeInput={(next) => {
                      onChangeInput(next);
                      setCurrentStep(0);
                      setIsPlaying(false);
                    }}
                    theme={theme}
                  />
                )}

                {rightTab === 'complexity' && (
                  <div className="space-y-3">
                    <ComplexityLab
                      complexity={algorithm.complexity}
                      inputSize={inputSizeForComplexity}
                      theme={theme}
                    />
                    <VariableWatcher step={step} theme={theme} />
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
