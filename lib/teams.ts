import { prisma } from "./db";

export const TEAM_MIN_SIZE = 2;
export const TEAM_MAX_SIZE = 4;

export function isTeamEvent(participationType: string) {
  return participationType.toLowerCase().includes("team");
}

export function teamRegistrationError(participationType: string, hasTeamRelation: boolean) {
  return isTeamEvent(participationType) && !hasTeamRelation ? "Team registration required" : null;
}

type SearchablePlayer = {
  id: string;
  playerName: string;
  rollNumber: string;
  year: string;
};

export function searchPlayersByName<T extends SearchablePlayer>(players: T[], query: string, excludeIds: string[] = []) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  const excluded = new Set(excludeIds);
  const seen = new Set<string>();
  return players.filter((player) => {
    if (excluded.has(player.id) || seen.has(player.id)) return false;
    if (!player.playerName.toLowerCase().includes(needle)) return false;
    seen.add(player.id);
    return true;
  });
}

export function uniquePlayerIds(ids: string[]) {
  return [...new Set(ids.filter(Boolean))];
}

export function teamParticipationError(participationType: string, playerId: string, members: { playerId: string }[]) {
  if (!isTeamEvent(participationType)) return null;
  const isMember = members.some((member) => member.playerId === playerId);
  if (!isMember || members.length < TEAM_MIN_SIZE) return "Team has not reached the minimum size";
  return null;
}

export async function teamParticipationErrorForPlayer(eventId: string, participationType: string, playerId: string) {
  if (!isTeamEvent(participationType)) return null;
  const membership = await prisma.teamMember.findFirst({
    where: { playerId, team: { eventId } },
    include: { team: { include: { members: true } } },
  });
  return teamParticipationError(participationType, playerId, membership?.team.members ?? []);
}

export type TeamSummaryInput = {
  name: string;
  leaderId: string;
  members: { playerId: string; player: { playerName: string } }[];
  invitations?: { inviteeId: string; status: string; invitee: { playerName: string } }[];
};

export type TeamSummary = {
  name: string;
  leader: string;
  members: string[];
  pending: string[];
  eligible: boolean;
};

export function teamSummary(team: TeamSummaryInput, playerId: string): TeamSummary {
  return {
    name: team.name,
    leader: team.members.find((member) => member.playerId === team.leaderId)?.player.playerName ?? "Unknown",
    members: team.members.map((member) => member.player.playerName),
    pending: (team.invitations ?? []).filter((invitation) => invitation.status === "pending").map((invitation) => invitation.invitee.playerName),
    eligible: teamParticipationError("team", playerId, team.members) === null,
  };
}

type RosterRegistration = {
  id: string;
  playerId: string;
  player: { playerName: string };
};

type RosterTeamLink = {
  playerId: string;
  team: { id: string; name: string };
};

export function eventRosterLabels(
  teamEvent: boolean,
  registrations: RosterRegistration[],
  links: RosterTeamLink[],
): { id: string; playerName: string }[] {
  if (!teamEvent) {
    return registrations.map((registration) => ({ id: registration.id, playerName: registration.player.playerName }));
  }

  const seen = new Set<string>();
  return registrations.flatMap((registration) => {
    const link = links.find((entry) => entry.playerId === registration.playerId);
    const key = link ? `team:${link.team.id}` : `player:${registration.playerId}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ id: registration.id, playerName: link?.team.name ?? registration.player.playerName }];
  });
}

export async function lockTeamsForEvent(eventId: string) {
  const teams = await prisma.team.findMany({
    where: { eventId, status: "open" },
    include: { members: true },
  });
  for (const team of teams) {
    await prisma.team.update({
      where: { id: team.id },
      data: { status: team.members.length >= TEAM_MIN_SIZE ? "locked" : "invalid" },
    });
  }
}
