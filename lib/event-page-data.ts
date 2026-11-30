import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { getOrCreatePlayerProfile, type AuthUser } from "@/lib/player";
import { eventRosterLabels, isTeamEvent, teamSummary as buildTeamSummary, type TeamSummary } from "@/lib/teams";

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

export type EventTeamManagement = {
  id: string;
  leaderId: string;
  eventId: string;
  registrationOpen: boolean;
  members: { playerId: string; playerName: string; rollNumber: string }[];
  invitations: { inviteeId: string; playerName: string }[];
};

export type EventDetailData = {
  event: EventDetailEvent;
  authenticated: boolean;
  registered: boolean;
  announcements: EventAnnouncement[];
  registeredPlayers: { id: string; playerName: string }[];
  teamSummary: TeamSummary | null;
  teamManagement: EventTeamManagement | null;
  playerId: string | null;
};

export async function getEventDetailData(slug: string): Promise<EventDetailData | null> {
  const event = await prisma.event.findFirst({ where: { slug, published: true } }).catch(() => null);
  if (!event) return null;

  const announcements = await prisma.announcement
    .findMany({
      where: { OR: [{ eventId: event.id }, { eventId: null }] },
      orderBy: { publishedAt: "desc" },
      take: 8,
    })
    .catch(() => []);

  const registrations = await prisma.eventRegistration
    .findMany({
      where: { eventId: event.id, status: "active" },
      select: { id: true, playerId: true, player: { select: { playerName: true } } },
      orderBy: { registeredAt: "asc" },
    })
    .catch(() => []);

  const rosterLinks = isTeamEvent(event.participationType)
    ? await Promise.all([
        prisma.teamMember
          .findMany({
            where: { playerId: { in: registrations.map((registration) => registration.playerId) }, team: { eventId: event.id } },
            select: { playerId: true, team: { select: { id: true, name: true } } },
          })
          .catch(() => []),
        prisma.teamInvitation
          .findMany({
            where: { inviteeId: { in: registrations.map((registration) => registration.playerId) }, team: { eventId: event.id } },
            select: { inviteeId: true, team: { select: { id: true, name: true } } },
          })
          .catch(() => []),
      ]).then(([memberships, invitations]) => [
        ...memberships,
        ...invitations.map((invitation) => ({ playerId: invitation.inviteeId, team: invitation.team })),
      ])
    : [];

  const session = await getSession().catch(() => null);
  let registered = false;
  let teamSummaryData: TeamSummary | null = null;
  let teamManagement: EventTeamManagement | null = null;
  let playerId: string | null = null;
  if (session?.user) {
    try {
      const profile = await getOrCreatePlayerProfile(session.user as AuthUser);
      playerId = profile.id;
      const registration = await prisma.eventRegistration.findUnique({
        where: { eventId_playerId: { eventId: event.id, playerId: profile.id } },
      });
      registered = registration?.status === "active";
      if (isTeamEvent(event.participationType)) {
        const [membership, invitation] = await Promise.all([
          prisma.teamMember.findFirst({
            where: { playerId: profile.id, team: { eventId: event.id } },
            include: { team: { include: { members: { include: { player: true } }, invitations: { include: { invitee: true } } } } },
          }),
          prisma.teamInvitation.findFirst({
            where: { inviteeId: profile.id, team: { eventId: event.id } },
            include: { team: { include: { members: { include: { player: true } }, invitations: { include: { invitee: true } } } } },
          }),
        ]);
        const team = membership?.team ?? invitation?.team;
        if (team) {
          teamSummaryData = buildTeamSummary(team, profile.id);
          if (team.members.some((member) => member.playerId === profile.id)) {
            teamManagement = {
              id: team.id,
              leaderId: team.leaderId,
              eventId: event.id,
              registrationOpen: event.registrationOpen,
              members: team.members.map((member) => ({
                playerId: member.playerId,
                playerName: member.player.playerName,
                rollNumber: member.player.rollNumber,
              })),
              invitations: team.invitations.map((inv) => ({
                inviteeId: inv.inviteeId,
                playerName: inv.invitee.playerName,
              })),
            };
          }
        }
      }
    } catch {
      registered = false;
      teamSummaryData = null;
      teamManagement = null;
      playerId = null;
    }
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
      scheduleStart: event.scheduleStart?.toISOString() ?? null,
      scheduleEnd: event.scheduleEnd?.toISOString() ?? null,
      venue: event.venue,
    },
    authenticated: Boolean(session?.user),
    registered,
    announcements: announcements.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      publishedAt: item.publishedAt.toISOString(),
    })),
    registeredPlayers: eventRosterLabels(isTeamEvent(event.participationType), registrations, rosterLinks),
    teamSummary: teamSummaryData,
    teamManagement,
    playerId,
  };
}
