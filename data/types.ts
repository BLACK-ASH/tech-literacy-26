export type ArchivedEvent = {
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
  published: boolean;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  venue: string | null;
  createdAt: string;
};

export type ArchivedPlayer = {
  id: string;
  playerName: string;
  year: string | null;
  walkIn: boolean;
  createdAt: string;
};

export type ArchivedRegistration = {
  id: string;
  eventId: string;
  playerId: string;
  status: string;
  registeredAt: string;
  cancelledAt: string | null;
};

export type ArchivedTeam = {
  id: string;
  eventId: string;
  name: string;
  status: string;
  createdAt: string;
  leaderPlayerId: string;
  memberPlayerIds: string[];
  pendingInvitePlayerIds: string[];
};

export type ArchivedAnnouncement = {
  id: string;
  scope: string;
  eventId: string | null;
  title: string;
  body: string;
  publishedAt: string;
};

export type ArchivedSession = {
  id: string;
  eventId: string;
  durationSeconds: number;
  status: string;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
};

export type ArchivedAuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
};

export type ArchivedResult = {
  id: string;
  sessionId: string;
  eventId: string;
  eventSlug: string;
  eventName: string;
  playerId: string;
  playerName: string;
  totalScore: number;
  rank: number;
  timeTakenMs: number | null;
  status: "published";
  publishedAt: string;
};
