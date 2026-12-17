import React from 'react';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { THEME_LIST } from '../../themes/themes';

const ICONS = {
  'cyber-dark': Sparkles,
  'midnight-pro': Moon,
  'light-lab': Sun,
};

export function ThemeSwitcher({ theme, currentThemeId, onSelectTheme }) {
  return (
    <div
      className="inline-flex items-center rounded-lg p-0.5 gap-0.5"
      style={{ backgroundColor: theme.bgElevated, border: `1px solid ${theme.border}` }}
      role="group"
      aria-label="Theme selector"
    >
      {THEME_LIST.map((t) => {
        const Icon = ICONS[t.id] || Sparkles;
        const active = currentThemeId === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectTheme(t.id)}
            aria-pressed={active}
            title={t.name}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer"
            style={{
              backgroundColor: active ? theme.primary : 'transparent',
              color: active ? (theme.isDark ? '#060913' : '#ffffff') : theme.textMuted,
            }}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t.name}</span>
          </button>
        );
      })}
    </div>
  );
}
