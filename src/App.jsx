import React, { useCallback, useEffect, useState } from 'react';
import { ALL_ALGORITHMS, getAlgorithmById } from './algorithms/registry';
import { MONOCHROME_THEME } from './themes/themes';
import {
  loadUserProgress,
  markAlgorithmCompleted,
  recordQuizResult,
  toggleBookmarkAlgorithm,
  updateLanguagePreference,
} from './engine/storage';
import { decodeStudioStateFromUrl } from './engine/urlState';
import { StudioShell } from './components/studio/StudioShell';
import { CommandPalette } from './components/common/CommandPalette';

export default function App() {
  const [urlBoot] = useState(() => decodeStudioStateFromUrl());
  const [progress, setProgress] = useState(() => loadUserProgress());
  const [mode, setMode] = useState(() => urlBoot.mode || 'studio'); // 'studio' | 'versus'
  const [selectedAlgoId, setSelectedAlgoId] = useState(
    () => (urlBoot.algoId && getAlgorithmById(urlBoot.algoId)?.id) || ALL_ALGORITHMS[0].id
  );
  const [customInputs, setCustomInputs] = useState(() =>
    urlBoot.algoId && urlBoot.input !== undefined ? { [urlBoot.algoId]: urlBoot.input } : {}
  );
  const [paletteOpen, setPaletteOpen] = useState(false);

  const theme = MONOCHROME_THEME;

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
        progress={progress}
        onMarkComplete={handleMarkComplete}
        onToggleBookmark={handleToggleBookmark}
        onQuizResult={handleQuizResult}
        onLanguageChange={handleLanguageChange}
        onOpenPalette={() => setPaletteOpen(true)}
      />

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
