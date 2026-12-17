import React, { useCallback, useEffect, useState } from 'react';
import { ALL_ALGORITHMS, getAlgorithmById } from './algorithms/registry';
import { THEMES } from './themes/themes';
import {
  loadUserProgress,
  markAlgorithmCompleted,
  recordQuizResult,
  toggleBookmarkAlgorithm,
  updateLanguagePreference,
  updateThemePreference,
} from './engine/storage';
import { decodeStudioStateFromUrl } from './engine/urlState';
import { LandingPage } from './components/landing/LandingPage';
import { StudioShell } from './components/studio/StudioShell';
import { CommandPalette } from './components/common/CommandPalette';

export default function App() {
  const [urlBoot] = useState(() => decodeStudioStateFromUrl());
  const [progress, setProgress] = useState(() => loadUserProgress());
  const [mode, setMode] = useState(() => urlBoot.mode || 'landing'); // 'landing' | 'studio' | 'versus'
  const [selectedAlgoId, setSelectedAlgoId] = useState(
    () => (urlBoot.algoId && getAlgorithmById(urlBoot.algoId)?.id) || ALL_ALGORITHMS[0].id
  );
  const [customInputs, setCustomInputs] = useState(() =>
    urlBoot.algoId && urlBoot.input !== undefined ? { [urlBoot.algoId]: urlBoot.input } : {}
  );
  const [paletteOpen, setPaletteOpen] = useState(false);

  const theme = THEMES[progress.theme] || THEMES['cyber-dark'];

  useEffect(() => {
    const onGlobalShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalShortcut);
    return () => window.removeEventListener('keydown', onGlobalShortcut);
  }, []);

  const handleSelectTheme = useCallback((themeId) => {
    setProgress((prev) => updateThemePreference(prev, themeId));
  }, []);

  const handleLanguageChange = useCallback((lang) => {
    setProgress((prev) => updateLanguagePreference(prev, lang));
  }, []);

  const handleMarkComplete = useCallback((algoId) => {
    setProgress((prev) => markAlgorithmCompleted(prev, algoId));
  }, []);

  const handleToggleBookmark = useCallback((algoId) => {
    setProgress((prev) => toggleBookmarkAlgorithm(prev, algoId));
  }, []);

  const handleQuizResult = useCallback((isCorrect) => {
    setProgress((prev) => recordQuizResult(prev, isCorrect));
  }, []);

  const handleLaunchAlgo = useCallback((algoId) => {
    if (algoId) setSelectedAlgoId(algoId);
    setMode('studio');
  }, []);

  const handleUpdateCustomInput = useCallback(
    (nextInput) => {
      setCustomInputs((prev) => ({ ...prev, [selectedAlgoId]: nextInput }));
    },
    [selectedAlgoId]
  );

  return (
    <>
      {mode === 'landing' ? (
        <LandingPage
          algorithms={ALL_ALGORITHMS}
          progress={progress}
          theme={theme}
          themeId={theme.id}
          onSelectTheme={handleSelectTheme}
          onLaunchStudio={handleLaunchAlgo}
          onOpenVersus={() => setMode('versus')}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      ) : (
        <StudioShell
          algorithms={ALL_ALGORITHMS}
          selectedAlgoId={selectedAlgoId}
          onSelectAlgo={setSelectedAlgoId}
          customInput={customInputs[selectedAlgoId]}
          onChangeInput={handleUpdateCustomInput}
          initialStep={urlBoot.step || 0}
          mode={mode}
          onChangeMode={setMode}
          theme={theme}
          themeId={theme.id}
          onSelectTheme={handleSelectTheme}
          progress={progress}
          onMarkComplete={handleMarkComplete}
          onToggleBookmark={handleToggleBookmark}
          onQuizResult={handleQuizResult}
          onLanguageChange={handleLanguageChange}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      )}

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        algorithms={ALL_ALGORITHMS}
        onSelectAlgorithm={handleLaunchAlgo}
        theme={theme}
        completedIds={progress.completedAlgorithms}
        bookmarkedIds={progress.bookmarkedAlgorithms}
      />
    </>
  );
}
