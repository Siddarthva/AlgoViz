const STORAGE_KEY = 'algoviz_mastery_progress_v2';

const DEFAULT_PROGRESS = {
  xp: 0,
  streak: 1,
  completedAlgorithms: [],
  bookmarkedAlgorithms: [],
  quizCorrect: 0,
  quizTotal: 0,
  theme: 'cyber-dark',
  preferredLanguage: 'python',
};

export function loadUserProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedAlgorithms: Array.isArray(parsed.completedAlgorithms) ? parsed.completedAlgorithms : [],
      bookmarkedAlgorithms: Array.isArray(parsed.bookmarkedAlgorithms) ? parsed.bookmarkedAlgorithms : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveUserProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateThemePreference(progress, theme) {
  const next = { ...progress, theme };
  saveUserProgress(next);
  return next;
}

export function updateLanguagePreference(progress, preferredLanguage) {
  const next = { ...progress, preferredLanguage };
  saveUserProgress(next);
  return next;
}

export function markAlgorithmCompleted(progress, algorithmId) {
  const alreadyDone = progress.completedAlgorithms.includes(algorithmId);
  const next = {
    ...progress,
    xp: alreadyDone ? progress.xp : progress.xp + 50,
    completedAlgorithms: alreadyDone
      ? progress.completedAlgorithms
      : [...progress.completedAlgorithms, algorithmId],
  };
  saveUserProgress(next);
  return next;
}

export function toggleBookmarkAlgorithm(progress, algorithmId) {
  const exists = progress.bookmarkedAlgorithms.includes(algorithmId);
  const next = {
    ...progress,
    bookmarkedAlgorithms: exists
      ? progress.bookmarkedAlgorithms.filter((id) => id !== algorithmId)
      : [...progress.bookmarkedAlgorithms, algorithmId],
  };
  saveUserProgress(next);
  return next;
}

export function recordQuizResult(progress, isCorrect) {
  const next = {
    ...progress,
    xp: progress.xp + (isCorrect ? 25 : 5),
    quizCorrect: progress.quizCorrect + (isCorrect ? 1 : 0),
    quizTotal: progress.quizTotal + 1,
  };
  saveUserProgress(next);
  return next;
}
