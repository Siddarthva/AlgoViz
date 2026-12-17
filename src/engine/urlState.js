export function encodeStudioStateToUrl(state) {
  const url = new URL(window.location.href);
  if (state.algoId) url.searchParams.set('algo', state.algoId);
  if (typeof state.step === 'number') url.searchParams.set('step', String(state.step));
  if (state.mode) url.searchParams.set('view', state.mode);
  if (state.input !== undefined) {
    try {
      const json = JSON.stringify(state.input);
      if (json.length < 1800) {
        url.searchParams.set('input', btoa(unescape(encodeURIComponent(json))));
      }
    } catch {
      // Skip oversized inputs
    }
  }
  return url.toString();
}

export function decodeStudioStateFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const algoId = params.get('algo') || undefined;
    const stepRaw = params.get('step');
    const step = stepRaw !== null ? Math.max(0, parseInt(stepRaw, 10) || 0) : undefined;
    const viewParam = params.get('view');
    const mode =
      viewParam === 'studio' || viewParam === 'versus' || viewParam === 'landing'
        ? viewParam
        : algoId
        ? 'studio'
        : undefined;
    let input = undefined;
    const encodedInput = params.get('input');
    if (encodedInput) {
      const json = decodeURIComponent(escape(atob(encodedInput)));
      input = JSON.parse(json);
    }
    return { algoId, step, input, mode };
  } catch {
    return {};
  }
}

export function downloadTextFile(filename, content, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTraceSummaryMarkdown(algo, steps, language) {
  const finalStep = steps[steps.length - 1];
  const lines = [
    `# ${algo.name} (${algo.patternName})`,
    ``,
    `- **Category:** ${algo.category}`,
    `- **Difficulty:** ${algo.difficulty}`,
    `- **Time Complexity:** Best \`${algo.complexity.timeBest}\` | Avg \`${algo.complexity.timeAverage}\` | Worst \`${algo.complexity.timeWorst}\``,
    `- **Space Complexity:** \`${algo.complexity.spaceWorst}\``,
    `- **Total Steps:** ${steps.length}`,
    ``,
    `## Intuition`,
    `- **When to use:** ${algo.patternTell.whenToUse}`,
    `- **Core intuition:** ${algo.patternTell.coreIntuition}`,
    `- **Key trap:** ${algo.patternTell.keyTrap}`,
    ``,
    `## Execution Metrics`,
    `- Comparisons: ${finalStep?.metrics?.comparisons ?? 0}`,
    `- Swaps / Writes: ${finalStep?.metrics?.swapsOrWrites ?? 0}`,
    `- Peak Memory Depth: ${finalStep?.metrics?.memoryDepth ?? 1}`,
    ``,
    `## Reference Code (${(language || 'python').toUpperCase()})`,
    `\`\`\`${language}`,
    algo.code?.[language] || '',
    `\`\`\``,
    ``,
    `## Step-by-Step Trace (${steps.length} frames)`,
    ...steps.slice(0, 120).map((s) => `${s.id + 1}. ${s.explanation}`),
  ];
  if (steps.length > 120) {
    lines.push(`... (${steps.length - 120} more steps omitted)`);
  }
  return lines.join('\n');
}
