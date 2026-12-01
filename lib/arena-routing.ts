const ARENA_BASE_PATHS = new Map<string, string>([
  ["code-rush", "/arena"],
  ["bug-hunt", "/arena"],
  ["tech-quiz-arena", "/quiz"],
  ["keyboard-ninjas", "/typing"],
]);

export function arenaPathForEvent(slug: string, sessionId: string): string | null {
  const basePath = ARENA_BASE_PATHS.get(slug);
  return basePath ? `${basePath}/${sessionId}` : null;
}

export function isArenaEventSlug(slug: string): boolean {
  return ARENA_BASE_PATHS.has(slug);
}
