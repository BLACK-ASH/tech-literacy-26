export function computeTypingMetrics({ typedText, errors, timeMs }: { typedText: string; errors: number; timeMs: number }) {
  const totalChars = typedText.length;
  const correctChars = Math.max(0, totalChars - errors);
  const accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 0;
  const minutes = Math.max(timeMs, 60_000) / 60_000;
  return { wpm: correctChars > 0 ? correctChars / 5 / minutes : 0, accuracy };
}
