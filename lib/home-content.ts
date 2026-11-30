export type HomeEvent = {
  name: string;
  slug: string;
  durationMinutes: number;
  mode: string;
  participationType: string;
  category?: string;
  description?: string | null;
};

export type HomeNavLink = { label: string; href: string };
export type ScheduleRow = { name: string; slug: string; meta: string; duration: string };

export const EVENT_DATE = "2 December 2026";
export const INTRO_HEADLINE = "ONE DAY. SIX CHALLENGES. ENDLESS POSSIBILITIES.";
export const FINAL_CTA_HEADLINE = "YOUR NEXT CHALLENGE STARTS HERE.";
export const TAGLINE = "EXPLORE. BUILD. COMPETE.";

export const FUN_EVENTS_EYEBROW = "NO REGISTRATION. JUST BE PRESENT.";
export const FUN_EVENTS_HEADLINE = "CODEQUEST — TECH TREASURE RELAY";
export const FUN_EVENTS_BODY =
  "A team-based indoor treasure hunt in the computer lab. Find clues, decode puzzles and pass the relay to your teammates. No registration — just show up and join in.";
export const FUN_EVENTS_NUDGE = "Bring your curiosity. Take a turn. Solve it together.";

export const NAV_LINKS: HomeNavLink[] = [
  { label: "Home", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Schedule", href: "/schedule" },
  { label: "Results", href: "/results" },
];

export const FEATURED_EVENT_SLUGS = ["code-rush", "bug-hunt", "tech-quiz-arena", "keyboard-ninjas"];

export function featuredEvents<T extends HomeEvent>(events: T[]) {
  return FEATURED_EVENT_SLUGS.map((slug) => events.find((event) => event.slug === slug)).filter(
    (event): event is T => Boolean(event),
  );
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} minutes`;
  const days = Math.floor(minutes / 1440);
  const remainingMinutes = minutes % 1440;
  if (days > 0 && remainingMinutes > 0) return `${days} day + ${remainingMinutes} minutes`;
  if (days > 0) return `${days} day`;
  return `${minutes} minutes`;
}

export function scheduleRows<T extends HomeEvent>(events: T[]): ScheduleRow[] {
  return events.map((event) => ({
    name: event.name,
    slug: event.slug,
    meta: `${event.participationType} · ${event.mode}`,
    duration: formatDuration(event.durationMinutes),
  }));
}
