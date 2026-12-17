import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, CheckCircle2, XCircle, ArrowRight, Sparkles } from 'lucide-react';

const MotionDiv = motion.div;

export function PredictQuizModal({
  prompt,
  onAnswer,
  onContinue,
  theme,
}) {
  const [selectedId, setSelectedId] = useState(null);

  if (!prompt) return null;

  const isAnswered = selectedId !== null;
  const isCorrect = selectedId === prompt.correctOptionId;

  const handleSelect = (optionId) => {
    if (isAnswered) return;
    setSelectedId(optionId);
    onAnswer(optionId === prompt.correctOptionId);
  };

  return (
    <AnimatePresence>
      <MotionDiv
        key={prompt.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="rounded-xl p-4 shadow-xl"
        style={{
          backgroundColor: theme.surface,
          border: `1.5px solid ${theme.primary}`,
          boxShadow: `0 10px 30px -10px ${theme.primaryGlow}`,
        }}
        role="region"
        aria-label="Predict next step challenge"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4" style={{ color: theme.primary }} />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.primary }}>
              Active Recall • Predict Next Step
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono" style={{ color: theme.warning }}>
            <Sparkles className="w-3 h-3" /> +25 XP
          </span>
        </div>

        <p className="text-sm font-medium mb-3" style={{ color: theme.text }}>
          {prompt.question}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {prompt.options.map((opt) => {
            const picked = selectedId === opt.id;
            const correct = opt.id === prompt.correctOptionId;
            let borderCol = theme.border;
            let bgCol = theme.bgElevated;

            if (isAnswered) {
              if (correct) {
                borderCol = theme.success;
                bgCol = `${theme.success}1a`;
              } else if (picked && !correct) {
                borderCol = theme.error;
                bgCol = `${theme.error}1a`;
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(opt.id)}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-left transition-all cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: bgCol,
                  border: `1px solid ${borderCol}`,
                  color: theme.text,
                }}
              >
                <span>{opt.label}</span>
                {isAnswered && correct && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: theme.success }} />}
                {isAnswered && picked && !correct && <XCircle className="w-4 h-4 shrink-0" style={{ color: theme.error }} />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: theme.border }}>
            <div className="text-xs" style={{ color: isCorrect ? theme.success : theme.textMuted }}>
              <strong className="mr-1">{isCorrect ? 'Spot on!' : 'Good try:'}</strong>
              {prompt.rationale}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                onContinue();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
              style={{
                backgroundColor: theme.primary,
                color: theme.isDark ? '#060913' : '#ffffff',
              }}
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </MotionDiv>
    </AnimatePresence>
  );
}
