type ArenaRouter = { push: (href: string) => void };

export async function requestFullscreenThenNavigate(router: ArenaRouter, href: string): Promise<void> {
  const element = typeof document === "undefined" ? null : document.documentElement;
  if (element?.requestFullscreen) {
    try {
      await element.requestFullscreen();
    } catch {
      // Fullscreen is best-effort: a denial must not block arena entry.
    }
  }
  router.push(href);
}
