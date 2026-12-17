import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Copy, Check, Download } from 'lucide-react';
import { CODE_LANGUAGES } from '../../types/algorithm';
import { downloadTextFile } from '../../engine/urlState';

const KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'True', 'False', 'None', 'class', 'import', 'from', 'break', 'continue', 'range', 'len',
  'function', 'const', 'let', 'var', 'true', 'false', 'null', 'undefined', 'new', 'of', 'typeof', 'switch', 'case',
  'interface', 'type', 'number', 'string', 'boolean', 'void',
  'public', 'private', 'static', 'int', 'long', 'double', 'char', 'boolean', 'String', 'List', 'Map', 'Set',
  'vector', 'auto', 'bool', 'include', 'using', 'namespace', 'std', 'size_t',
]);

function highlightLineTokens(line, theme) {
  const commentIdx = Math.min(
    line.includes('//') ? line.indexOf('//') : Infinity,
    line.includes('#') && !line.trim().startsWith('#include') ? line.indexOf('#') : Infinity
  );
  const codePart = commentIdx === Infinity ? line : line.slice(0, commentIdx);
  const commentPart = commentIdx === Infinity ? '' : line.slice(commentIdx);

  const tokens = codePart.split(/(\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b|"[^"]*"|'[^']*')/g);

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (/^(".*"|'.*')$/.test(tok)) {
          return (
            <span key={i} style={{ color: theme.success }}>
              {tok}
            </span>
          );
        }
        if (/^\d+$/.test(tok)) {
          return (
            <span key={i} style={{ color: theme.warning }}>
              {tok}
            </span>
          );
        }
        if (KEYWORDS.has(tok)) {
          return (
            <span key={i} style={{ color: theme.secondary, fontWeight: 600 }}>
              {tok}
            </span>
          );
        }
        return <span key={i}>{tok}</span>;
      })}
      {commentPart && (
        <span style={{ color: theme.textMuted, fontStyle: 'italic' }}>{commentPart}</span>
      )}
    </>
  );
}

export function CodeDrawer({
  algorithm,
  language,
  onLanguageChange,
  activeLines = [],
  theme,
}) {
  const [copied, setCopied] = useState(false);
  const lineRefs = useRef({});

  const codeText = useMemo(
    () => algorithm?.code?.[language] || algorithm?.code?.python || '',
    [algorithm, language]
  );

  const lines = useMemo(() => codeText.split('\n'), [codeText]);

  useEffect(() => {
    const firstActive = activeLines?.[0];
    if (firstActive && lineRefs.current[firstActive]) {
      lineRefs.current[firstActive].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeLines, language, algorithm?.id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownload = () => {
    const extMap = { python: 'py', javascript: 'js', typescript: 'ts', java: 'java', cpp: 'cpp' };
    const ext = extMap[language] || 'txt';
    downloadTextFile(`${algorithm.id}.${ext}`, codeText);
  };

  return (
    <div
      className="flex flex-col rounded-xl overflow-hidden"
      style={{
        backgroundColor: theme.codeBg,
        border: `1px solid ${theme.border}`,
      }}
    >
      <div
        className="flex items-center justify-between gap-2 px-3 py-2 border-b flex-wrap"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
      >
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4" style={{ color: theme.primary }} />
          <span className="text-xs font-semibold tracking-wide" style={{ color: theme.text }}>
            Live Code Sync
          </span>
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          {CODE_LANGUAGES.map((lang) => {
            const active = language === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => onLanguageChange(lang.id)}
                className="px-2 py-1 rounded text-[11px] font-mono font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? theme.primary : 'transparent',
                  color: active ? (theme.isDark ? '#060913' : '#ffffff') : theme.textMuted,
                }}
                aria-pressed={active}
              >
                {lang.short}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            aria-label="Copy code"
            className="p-1.5 rounded hover:opacity-80 transition-opacity cursor-pointer ml-1"
            style={{ color: theme.textMuted }}
          >
            {copied ? <Check className="w-3.5 h-3.5" style={{ color: theme.success }} /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            title="Download snippet"
            aria-label="Download code snippet"
            className="p-1.5 rounded hover:opacity-80 transition-opacity cursor-pointer"
            style={{ color: theme.textMuted }}
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-auto max-h-72 py-2 font-mono text-xs leading-6">
        {lines.map((line, index) => {
          const lineNum = index + 1;
          const isHighlighted = activeLines.includes(lineNum);
          return (
            <div
              key={lineNum}
              ref={(el) => {
                lineRefs.current[lineNum] = el;
              }}
              className="flex items-start px-3 transition-colors"
              style={{
                backgroundColor: isHighlighted ? theme.codeHighlight : 'transparent',
                borderLeft: isHighlighted ? `3px solid ${theme.primary}` : '3px solid transparent',
              }}
            >
              <span
                className="w-8 shrink-0 select-none text-right pr-3 text-[11px]"
                style={{ color: isHighlighted ? theme.primary : theme.textMuted }}
              >
                {lineNum}
              </span>
              <pre className="m-0 whitespace-pre" style={{ color: theme.text }}>
                {highlightLineTokens(line, theme)}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
