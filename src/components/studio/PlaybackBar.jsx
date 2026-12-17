import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Gauge,
} from 'lucide-react';
import { getAvailableVoices, isSpeechSupported } from '../../engine/speechEngine';

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 1400, shortcut: '1' },
  { label: '1x', ms: 800, shortcut: '2' },
  { label: '2x', ms: 400, shortcut: '3' },
  { label: '4x', ms: 180, shortcut: '4' },
  { label: 'Max', ms: 65, shortcut: '5' },
];

export function PlaybackBar({
  currentStep,
  totalSteps,
  isPlaying,
  speedMs,
  onTogglePlay,
  onPrev,
  onNext,
  onReset,
  onSeek,
  onSpeedChange,
  speechOptions,
  onSpeechChange,
  theme,
}) {
  const [voices, setVoices] = useState([]);
  const speechOk = isSpeechSupported();

  useEffect(() => {
    if (!speechOk) return;
    const sync = () => setVoices(getAvailableVoices());
    sync();
    window.speechSynthesis.onvoiceschanged = sync;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [speechOk]);

  const progressPct = totalSteps > 1 ? Math.round((currentStep / (totalSteps - 1)) * 100) : 100;

  return (
    <div
      className="rounded-xl px-4 py-3 space-y-2.5"
      style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}` }}
      role="region"
      aria-label="Animation playback controls"
    >
      {/* Scrubbing timeline */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-mono w-20 shrink-0" style={{ color: theme.textMuted }}>
          Step {currentStep + 1}/{Math.max(1, totalSteps)}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStep}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="w-full h-1.5 rounded-lg cursor-pointer"
          style={{ accentColor: theme.primary }}
          aria-label="Timeline step scrubber"
        />
        <span className="text-[11px] font-mono w-10 text-right shrink-0" style={{ color: theme.primary }}>
          {progressPct}%
        </span>
      </div>

      {/* Transport + Speed + Narration */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onReset}
            title="Reset (R)"
            aria-label="Reset animation"
            className="p-2 rounded-lg transition-colors cursor-pointer"
            style={{ backgroundColor: theme.bgElevated, color: theme.text, border: `1px solid ${theme.border}` }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onPrev}
            disabled={currentStep <= 0}
            title="Previous Step (←)"
            aria-label="Previous step"
            className="p-2 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: theme.bgElevated, color: theme.text, border: `1px solid ${theme.border}` }}
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            title="Play / Pause (Space)"
            aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs transition-all cursor-pointer"
            style={{
              backgroundColor: theme.primary,
              color: theme.isDark ? '#060913' : '#ffffff',
              boxShadow: `0 0 18px ${theme.primaryGlow}`,
            }}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={currentStep >= totalSteps - 1}
            title="Next Step (→)"
            aria-label="Next step"
            className="p-2 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: theme.bgElevated, color: theme.text, border: `1px solid ${theme.border}` }}
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Speed pills */}
          <div
            className="inline-flex items-center rounded-lg p-0.5 gap-0.5"
            style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
            role="group"
            aria-label="Playback speed"
          >
            <Gauge className="w-3.5 h-3.5 ml-1.5 mr-1" style={{ color: theme.textMuted }} />
            {SPEED_OPTIONS.map((opt) => {
              const active = speedMs === opt.ms;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onSpeedChange(opt.ms)}
                  title={`Speed ${opt.label} (Key ${opt.shortcut})`}
                  className="px-2 py-1 rounded text-[11px] font-mono font-medium cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.accent : 'transparent',
                    color: active ? '#ffffff' : theme.textMuted,
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Web Speech API Narrator */}
          {speechOk && (
            <div
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1"
              style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
            >
              <button
                type="button"
                onClick={() =>
                  onSpeechChange({ ...speechOptions, enabled: !speechOptions.enabled })
                }
                title={speechOptions.enabled ? 'Mute Narrator' : 'Enable Narrated Walkthrough'}
                aria-label="Toggle voice narration"
                aria-pressed={speechOptions.enabled}
                className="flex items-center gap-1 text-xs font-medium cursor-pointer"
                style={{ color: speechOptions.enabled ? theme.primary : theme.textMuted }}
              >
                {speechOptions.enabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
                <span className="hidden md:inline">Voice</span>
              </button>

              {speechOptions.enabled && voices.length > 0 && (
                <select
                  value={speechOptions.voiceURI || ''}
                  onChange={(e) =>
                    onSpeechChange({ ...speechOptions, voiceURI: e.target.value })
                  }
                  aria-label="Narrator voice"
                  className="text-[11px] rounded px-1.5 py-0.5 max-w-[110px] bg-transparent outline-none"
                  style={{ color: theme.text, border: `1px solid ${theme.border}` }}
                >
                  <option value="" style={{ backgroundColor: theme.surface }}>
                    Default Voice
                  </option>
                  {voices.slice(0, 12).map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI} style={{ backgroundColor: theme.surface }}>
                      {v.name.slice(0, 18)}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
