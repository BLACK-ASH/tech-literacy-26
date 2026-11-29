export type ArenaSeedUser = {
  email: string;
  name: string;
  fullName: string;
  playerName: string;
  year: string;
  rollNumber: string;
  role: "player" | "admin";
  emailVerified: boolean;
};

export const ARENA_SEED_PASSWORD = "ArenaTest123!";

export const ARENA_SEED_EVENT_SLUGS = [
  "code-rush",
  "bug-hunt",
  "tech-quiz-arena",
  "keyboard-ninjas",
];

export const ARENA_SEED_SESSION = {
  eventSlug: "tech-quiz-arena",
  passCode: "ABC12345",
  durationSeconds: 30 * 60,
};

export const ARENA_SEED_USERS: ArenaSeedUser[] = [
  {
    email: "arena-player-1@tld.test",
    name: "Arena Player One",
    fullName: "Arena Player One",
    playerName: "Arena One",
    year: "2026",
    rollNumber: "SEED-A1",
    role: "player",
    emailVerified: true,
  },
  {
    email: "arena-player-2@tld.test",
    name: "Arena Player Two",
    fullName: "Arena Player Two",
    playerName: "Arena Two",
    year: "2026",
    rollNumber: "SEED-A2",
    role: "player",
    emailVerified: true,
  },
  {
    email: "arena-admin@tld.test",
    name: "Arena Admin",
    fullName: "Arena Admin",
    playerName: "Arena Admin",
    year: "2026",
    rollNumber: "SEED-ADM",
    role: "admin",
    emailVerified: true,
  },
];
