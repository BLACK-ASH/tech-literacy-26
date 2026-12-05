// Generated from the production database by scripts/export-static-data.py.
export * from "./types";
import { ARCHIVED_ANNOUNCEMENTS } from "./announcements";
import { ARCHIVED_AUDIT_LOGS } from "./audit-logs";
import { ARCHIVED_EVENTS } from "./events";
import { ARCHIVED_PLAYERS } from "./players";
import { ARCHIVED_REGISTRATIONS } from "./registrations";
import { ARCHIVED_RESULTS } from "./results";
import { ARCHIVED_SESSIONS } from "./sessions";
import { ARCHIVED_TEAMS } from "./teams";
import type {
  ArchivedAnnouncement,
  ArchivedEvent,
  ArchivedPlayer,
  ArchivedRegistration,
  ArchivedResult,
  ArchivedSession,
  ArchivedTeam,
} from "./types";

export {
  ARCHIVED_ANNOUNCEMENTS,
  ARCHIVED_AUDIT_LOGS,
  ARCHIVED_EVENTS,
  ARCHIVED_PLAYERS,
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_RESULTS,
  ARCHIVED_SESSIONS,
  ARCHIVED_TEAMS,
};

export const ARCHIVE_COUNTS = {
  "events": 7,
  "players": 60,
  "registrations": 170,
  "teams": 15,
  "announcements": 4,
  "sessions": 4,
  "results": 85,
  "auditLogs": 236
} as const;

export const EVENT_BY_SLUG: Record<string, ArchivedEvent> = Object.fromEntries(
  ARCHIVED_EVENTS.map((event) => [event.slug, event]),
);
export const EVENT_BY_ID: Record<string, ArchivedEvent> = Object.fromEntries(
  ARCHIVED_EVENTS.map((event) => [event.id, event]),
);
export const PLAYER_BY_ID: Record<string, ArchivedPlayer> = Object.fromEntries(
  ARCHIVED_PLAYERS.map((player) => [player.id, player]),
);
export const TEAM_BY_ID: Record<string, ArchivedTeam> = Object.fromEntries(
  ARCHIVED_TEAMS.map((team) => [team.id, team]),
);
export const SESSION_BY_ID: Record<string, ArchivedSession> = Object.fromEntries(
  ARCHIVED_SESSIONS.map((session) => [session.id, session]),
);
export const ANNOUNCEMENTS_BY_EVENT: Record<string, ArchivedAnnouncement[]> = Object.fromEntries(
  ARCHIVED_EVENTS.map((event) => [
    event.id,
    ARCHIVED_ANNOUNCEMENTS.filter((item) => item.eventId === event.id),
  ]),
);
export const RESULTS_BY_EVENT: Record<string, ArchivedResult[]> = Object.fromEntries(
  ARCHIVED_EVENTS.map((event) => [
    event.id,
    ARCHIVED_RESULTS.filter((result) => result.eventId === event.id).sort(
      (a, b) => a.rank - b.rank,
    ),
  ]),
);
export const REGISTRATIONS_BY_EVENT: Record<string, ArchivedRegistration[]> = Object.fromEntries(
  ARCHIVED_EVENTS.map((event) => [
    event.id,
    ARCHIVED_REGISTRATIONS.filter(
      (registration) => registration.eventId === event.id && registration.status === "active",
    ),
  ]),
);
export const TEAMS_BY_EVENT: Record<string, ArchivedTeam[]> = Object.fromEntries(
  ARCHIVED_EVENTS.map((event) => [
    event.id,
    ARCHIVED_TEAMS.filter((team) => team.eventId === event.id),
  ]),
);
