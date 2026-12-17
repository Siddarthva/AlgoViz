import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Command, ArrowRight, CheckCircle2, Bookmark } from 'lucide-react';
import { CATEGORIES } from '../../types/algorithm';

const MotionDiv = motion.div;

const DIFFICULTY_STYLES = {
  Easy: { bg: 'rgba(250, 250, 250, 0.08)', color: '#d4d4d8' },
  Medium: { bg: 'rgba(250, 250, 250, 0.14)', color: '#fafafa' },
  Hard: { bg: 'rgba(250, 250, 250, 0.22)', color: '#ffffff' },
};

export function CommandPalette({
  isOpen,
  onClose,
  algorithms,
  onSelectAlgorithm,
  theme,
  completedIds = [],
  bookmarkedIds = [],
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const categoryLookup = useMemo(() => {
    const map = {};
    CATEGORIES.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return algorithms;
    const tokens = q.split(/\s+/);
    return algorithms.filter((algo) => {
      const cat = categoryLookup[algo.category]?.name || '';
      const haystack = [
        algo.name,
        algo.patternName,
        algo.difficulty,
        algo.complexity.timeAverage,
        algo.complexity.timeWorst,
        cat,
        ...(algo.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [algorithms, query, categoryLookup]);

  useEffect(() => {
    if (isOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [isOpen]);

  const handleClose = () => {
    setQuery('');
    setSelectedIndex(0);
    onClose();
  };

  const safeSelectedIndex = Math.min(selectedIndex, Math.max(0, filtered.length - 1));

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[safeSelectedIndex]) {
      e.preventDefault();
      onSelectAlgorithm(filtered[safeSelectedIndex].id);
      handleClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <MotionDiv
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
          style={{ backgroundColor: 'rgba(2, 6, 23, 0.72)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette search"
        >
          <MotionDiv
            className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl"
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.borderStrong}`,
              boxShadow: `0 25px 60px -15px ${theme.primaryGlow}`,
            }}
            initial={{ scale: 0.96, y: -12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: -12 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <div
              className="flex items-center gap-3 px-4 py-3.5 border-b"
              style={{ borderColor: theme.border }}
            >
              <Search className="w-5 h-5 shrink-0" style={{ color: theme.primary }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Search algorithms, LeetCode patterns, Big-O, or difficulty (e.g., dijkstra, sliding window, O(n log n))..."
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: theme.text }}
                aria-label="Search algorithms and patterns"
              />
              <kbd
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono"
                style={{
                  backgroundColor: theme.bgElevated,
                  color: theme.textMuted,
                  border: `1px solid ${theme.border}`,
                }}
              >
                ESC
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto divide-y" style={{ borderColor: theme.border }}>
              {filtered.length === 0 ? (
                <div className="py-12 text-center text-sm" style={{ color: theme.textMuted }}>
                  No matching algorithms or patterns found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((algo, idx) => {
                  const active = idx === safeSelectedIndex;
                  const cat = categoryLookup[algo.category];
                  const isDone = completedIds.includes(algo.id);
                  const isBookmarked = bookmarkedIds.includes(algo.id);

                  return (
                    <button
                      key={algo.id}
                      type="button"
                      onClick={() => {
                        onSelectAlgorithm(algo.id);
                        handleClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.surfaceHover : 'transparent',
                        borderColor: theme.border,
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm truncate" style={{ color: theme.text }}>
                            {algo.name}
                          </span>
                          <span
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: DIFFICULTY_STYLES[algo.difficulty]?.bg,
                              color: DIFFICULTY_STYLES[algo.difficulty]?.color,
                            }}
                          >
                            {algo.difficulty}
                          </span>
                          <span
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: theme.bgElevated,
                              color: theme.textMuted,
                              border: `1px solid ${theme.border}`,
                            }}
                          >
                            {algo.patternName}
                          </span>
                          {isDone && (
                            <CheckCircle2 className="w-3.5 h-3.5" style={{ color: theme.success }} />
                          )}
                          {isBookmarked && (
                            <Bookmark className="w-3.5 h-3.5 fill-current" style={{ color: theme.warning }} />
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: theme.textMuted }}>
                          <span>{cat?.shortName}</span>
                          <span>•</span>
                          <span className="font-mono">{algo.complexity.timeAverage}</span>
                          <span>•</span>
                          <span className="truncate">{algo.patternTell.whenToUse}</span>
                        </div>
                      </div>

                      <ArrowRight
                        className="w-4 h-4 shrink-0 transition-transform"
                        style={{
                          color: active ? theme.primary : theme.textMuted,
                          transform: active ? 'translateX(2px)' : 'none',
                        }}
                      />
                    </button>
                  );
                })
              )}
            </div>

            <div
              className="flex items-center justify-between px-4 py-2 text-[11px] border-t"
              style={{
                backgroundColor: theme.bgElevated,
                borderColor: theme.border,
                color: theme.textMuted,
              }}
            >
              <span className="flex items-center gap-1.5">
                <Command className="w-3.5 h-3.5" />
                <span>{filtered.length} algorithms indexed</span>
              </span>
              <span className="font-mono">↑↓ Navigate • ↵ Open</span>
            </div>
          </MotionDiv>
        </MotionDiv>
      )}
    </AnimatePresence>
  );
}
