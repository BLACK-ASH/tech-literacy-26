import {
  ANNOUNCEMENTS_BY_EVENT,
  ARCHIVED_EVENTS,
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_TEAMS,
  EVENT_BY_SLUG,
  PLAYER_BY_ID,
} from "@/data";
import { isTeamEvent } from "@/lib/teams";

export type EventDetailEvent = {
  id: string;
  slug: string;
  name: string;
  category: string;
  mode: string;
  participationType: string;
  durationMinutes: number;
  prepDescription: string | null;
  description: string;
  rules: string;
  instructions: string;
  registrationOpen: boolean;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  venue: string | null;
};

export type EventAnnouncement = {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
};

export type EventDetailData = {
  event: EventDetailEvent;
  announcements: EventAnnouncement[];
  registeredPlayers: { id: string; playerName: string }[];
};

export function getEventDetailData(slug: string): EventDetailData | null {
  const event = EVENT_BY_SLUG[slug];
  if (!event || !event.published) return null;

  const announcements = ANNOUNCEMENTS_BY_EVENT[event.id] ?? [];
  const registrations = ARCHIVED_REGISTRATIONS.filter(
    (registration) => registration.eventId === event.id && registration.status === "active",
  );

  let registeredPlayers = registrations
    .map((registration) => ({
      id: registration.id,
      playerName: PLAYER_BY_ID[registration.playerId]?.playerName ?? "Archived player",
    }))
    .sort((a, b) => a.playerName.localeCompare(b.playerName));

  if (isTeamEvent(event.participationType)) {
    const teams = ARCHIVED_TEAMS.filter((team) => team.eventId === event.id);
    const seen = new Set<string>();
    registeredPlayers = registrations.flatMap((registration) => {
      const team = teams.find((entry) => entry.memberPlayerIds.includes(registration.playerId));
      const name = team?.name ?? PLAYER_BY_ID[registration.playerId]?.playerName ?? "Archived player";
      const key = team ? `team:${team.id}` : `player:${registration.playerId}`;
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ id: registration.id, playerName: name }];
    });
  }

  return {
    event: {
      id: event.id,
      slug: event.slug,
      name: event.name,
      category: event.category,
      mode: event.mode,
      participationType: event.participationType,
      durationMinutes: event.durationMinutes,
      prepDescription: event.prepDescription,
      description: event.description,
      rules: event.rules,
      instructions: event.instructions,
      registrationOpen: event.registrationOpen,
      scheduleStart: event.scheduleStart,
      scheduleEnd: event.scheduleEnd,
      venue: event.venue,
    },
    announcements: announcements.map(({ id, title, body, publishedAt }) => ({
      id,
      title,
      body,
      publishedAt,
    })),
    registeredPlayers,
  };
}

export function getEventSlugs() {
  return ARCHIVED_EVENTS.filter((event) => event.published).map((event) => ({ slug: event.slug }));
}
