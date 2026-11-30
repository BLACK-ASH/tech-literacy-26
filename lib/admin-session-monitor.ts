import type { PrismaClient } from "@prisma/client";
import { prisma } from "./db";
import { computeRemaining } from "./sessions";

export const MONITOR_CAPS = {
  participantsPerBucket: 200,
  announcements: 20,
  activity: 20,
} as const;

export type MonitorBucket = "waiting" | "active" | "finished" | "terminated";

export type MonitorParticipantRow = {
  id: string;
  playerId: string;
  playerName: string | null;
  rollNumber: string | null;
  status: MonitorBucket;
  joinedAt: Date;
  lastSeenAt: Date | null;
  warningsCount: number;
  terminatedReason: string | null;
  score: number;
  progress: { completed: number; total: number };
};

export type MonitorSession = {
  id: string;
  eventId: string;
  eventSlug: string;
  eventName: string;
  status: string;
  passCode: string;
  remainingSeconds: number;
  startedAt: Date | null;
  pausedAt: Date | null;
  endedAt: Date | null;
};

export type MonitorAnnouncement = {
  id: string;
  message: string;
  createdAt: Date;
};

export type MonitorActivity = {
  id: string;
  at: Date;
  kind: "submission" | "quiz" | "typing" | "join" | "termination" | "announcement" | "audit";
  description: string;
};

export type MonitorPayload = {
  session: MonitorSession;
  participants: {
    waiting: MonitorParticipantRow[];
    active: MonitorParticipantRow[];
    finished: MonitorParticipantRow[];
    terminated: MonitorParticipantRow[];
  };
  totals: {
    registered: number;
    joined: number;
    submissions: number;
    warned: number;
  };
  announcements: MonitorAnnouncement[];
  activity: MonitorActivity[];
  generatedAt: Date;
};

export type MonitorParticipantInput = {
  id: string;
  playerId: string;
  player: { playerName: string | null; rollNumber: string | null } | null;
  status: string;
  joinedAt: Date;
  lastSeenAt: Date | null;
  warningsCount: number;
  terminatedReason: string | null;
};

export type AggregateInputs = {
  eventSlug: string;
  sessionStatus: string;
  submissions: Array<{ challengeId: string; scoreDelta: number; completedAt: Date | null }>;
  quizAttempts: Array<{ score: number; finalizedReason: string | null }>;
  typingAttempts: Array<{ passageId: string; passageCompleted: boolean }>;
  challengeIds: string[];
  quizQuestionCount: number;
  typingPassageCount: number;
  results: Array<{ totalScore: number }>;
};

export type ProgressCounts = {
  completedSubmissions: number;
  quizAttempts: number;
  completedPassages: number;
  challengeIds: string[];
  quizQuestionCount: number;
  typingPassageCount: number;
};

/** Only the active event's entity count is a valid progress denominator. */
export function progressForEvent(eventSlug: string, counts: ProgressCounts): { completed: number; total: number } {
  switch (eventSlug) {
    case "code-rush":
    case "bug-hunt":
      return { completed: counts.completedSubmissions, total: counts.challengeIds.length };
    case "tech-quiz-arena":
      return { completed: counts.quizAttempts, total: counts.quizQuestionCount };
    case "keyboard-ninjas":
      return { completed: counts.completedPassages, total: counts.typingPassageCount };
    default:
      return { completed: 0, total: 0 };
  }
}

export type AggregateResult = { score: number; progress: { completed: number; total: number }; final: boolean };

export type ProvisionalResultRow = {
  id: string;
  participantId: string;
  playerName: string | null;
  rollNumber: string | null;
  bucket: MonitorBucket;
  score: number;
  progress: { completed: number; total: number };
  final: false;
};

/** Flatten bounded monitor buckets for display; scoring stays in the aggregate. */
export function provisionalResultRows(payload: MonitorPayload): ProvisionalResultRow[] {
  const rows: ProvisionalResultRow[] = [];
  for (const bucket of ["waiting", "active", "finished", "terminated"] as const) {
    for (const participant of payload.participants[bucket]) {
      rows.push({
        id: participant.id,
        participantId: participant.playerId,
        playerName: participant.playerName,
        rollNumber: participant.rollNumber,
        bucket,
        score: participant.score,
        progress: participant.progress,
        final: false,
      });
    }
  }
  return rows;
}

/** Publication needs a stored Result with a timestamp, not just a status string. */
export function resultStateLabel(row: {
  final?: boolean;
  status?: string | null;
  publishedAt?: Date | null;
}): "PROVISIONAL" | "FINAL" | "PUBLISHED" {
  if (!row.final) return "PROVISIONAL";
  return row.status === "published" && row.publishedAt ? "PUBLISHED" : "FINAL";
}

/** v1 typing has no stored numeric score; hide the derived subscore for keyboard-ninjas. */
export function provisionalScoreDisplay(eventSlug: string, score: number): number | "—" {
  return eventSlug === "keyboard-ninjas" ? "—" : score;
}

export type ParticipantIdentity = { rollNumber: string; fullName?: string; year?: string };

export type ParticipantAdmission =
  | { kind: "eligible"; walkIn: boolean; createProfile: boolean; ensureRegistration: boolean }
  | { kind: "not_registered" };

/** Accept only an explicit roll number; walk-in fields must be strings when present. */
export function parseParticipantIdentity(body: unknown): ParticipantIdentity | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const input = body as Record<string, unknown>;
  const rollNumber = typeof input.rollNumber === "string" ? input.rollNumber.trim() : "";
  if (!rollNumber) return null;
  const identity: ParticipantIdentity = { rollNumber };
  for (const key of ["fullName", "year"] as const) {
    const value = input[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string" || !value.trim()) return null;
    identity[key] = value.trim();
  }
  return identity;
}

/** Created/waiting players join the waiting room; live/paused players join directly. */
export function participantStatusForSession(status: string): "joined" | "active" {
  return status === "live" || status === "paused" ? "active" : "joined";
}

/** Eligibility order: active registration, explicit walk-in identity, otherwise reject. */
export function decideParticipantAdmission(
  identity: ParticipantIdentity,
  profile: { id: string } | null,
  registration: { status: string } | null,
): ParticipantAdmission {
  if (!profile) {
    return identity.fullName
      ? { kind: "eligible", walkIn: true, createProfile: true, ensureRegistration: true }
      : { kind: "not_registered" };
  }
  if (registration?.status === "active") {
    return { kind: "eligible", walkIn: false, createProfile: false, ensureRegistration: false };
  }
  return identity.fullName
    ? { kind: "eligible", walkIn: true, createProfile: false, ensureRegistration: true }
    : { kind: "not_registered" };
}

/** Map a stored participant status to a monitor bucket. `joined` players wait. */
export function participantBucket(status: string): MonitorBucket {
  if (status === "joined") return "waiting";
  if (status === "active") return "active";
  if (status === "finished") return "finished";
  return "terminated";
}

/** Pick exactly the monitor-safe fields; sensitive fields are never exposed. */
export function pickMonitorRow(
  participant: MonitorParticipantInput,
  bucket: MonitorBucket,
  score: number,
  progress: { completed: number; total: number },
): MonitorParticipantRow {
  const player = participant.player ?? null;
  return {
    id: participant.id,
    playerId: participant.playerId,
    playerName: player?.playerName ?? null,
    rollNumber: player?.rollNumber ?? null,
    status: bucket,
    joinedAt: participant.joinedAt,
    lastSeenAt: participant.lastSeenAt,
    warningsCount: participant.warningsCount,
    terminatedReason: participant.terminatedReason,
    score,
    progress,
  };
}

/**
 * Compute a participant's score/progress. Provisional score is
 * sum(Submission.scoreDelta) + sum(QuizAttempt.score) over finalized attempts;
 * no de-duplication is applied because each stored attempt is a distinct
 * graded answer sheet. Typing contributes progress only. After the session
 * stops, the final score comes from Result.totalScore when a result exists.
 */
export function computeParticipantAggregate(inputs: AggregateInputs): AggregateResult {
  const {
    eventSlug,
    sessionStatus,
    submissions,
    quizAttempts,
    typingAttempts,
    challengeIds,
    quizQuestionCount,
    typingPassageCount,
    results,
  } = inputs;
  const result = results[0];
  const final = sessionStatus === "ended" && !!result;

  const codeScore = submissions.reduce((sum, s) => sum + s.scoreDelta, 0);
  const finalized = quizAttempts.filter((a) => a.finalizedReason !== null);
  const quizScore = finalized.reduce((sum, a) => sum + a.score, 0);
  const provisionalScore = codeScore + quizScore;

  const progress = progressForEvent(eventSlug, {
    completedSubmissions: new Set(
      submissions.filter((s) => s.completedAt !== null).map((s) => s.challengeId),
    ).size,
    quizAttempts: finalized.length,
    completedPassages: new Set(
      typingAttempts.filter((t) => t.passageCompleted).map((t) => t.passageId),
    ).size,
    challengeIds,
    quizQuestionCount,
    typingPassageCount,
  });

  return { score: final ? Number(result.totalScore) : provisionalScore, progress, final };
}

/**
 * Build the admin monitor payload for a session. Read-only, admin-only,
 * bounded queries. `db` is injected so the pure logic can be tested without a
 * live database.
 */
export async function getAdminSessionMonitor(
  sessionId: string,
  db: PrismaClient = prisma,
): Promise<MonitorPayload> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    include: {
      event: { select: { id: true, name: true, slug: true } },
      participants: {
        include: { player: { select: { id: true, playerName: true, rollNumber: true } } },
        orderBy: { joinedAt: "asc" },
        take: 1000,
      },
      announcements: { orderBy: { createdAt: "desc" }, take: MONITOR_CAPS.announcements },
      _count: { select: { submissions: true } },
    },
  });
  if (!session) {
    const error = new Error("Session not found") as Error & { statusCode?: number };
    error.statusCode = 404;
    throw error;
  }

  const event = session.event!;
  const participants = session.participants ?? [];
  const sessionStatus = session.status;

  const [registrations, submissions, quizAttempts, typingAttempts, challenges, questions, results, auditLogs] =
    await Promise.all([
      db.eventRegistration.count({ where: { eventId: event.id } }),
      db.submission.findMany({
        where: { sessionId },
        take: 500,
        orderBy: { createdAt: "desc" },
      }),
      db.quizAttempt.findMany({ where: { sessionId }, take: 500, orderBy: { submittedAt: "desc" } }),
      db.typingAttempt.findMany({ where: { sessionId }, take: 500, orderBy: { completedAt: "desc" } }),
      db.challenge.findMany({ where: { eventId: event.id } }),
      db.quizQuestion.findMany({ where: { eventId: event.id } }),
      db.result.findMany({ where: { sessionId } }),
      db.auditLog.findMany({ where: { entityId: sessionId }, take: 50, orderBy: { createdAt: "desc" } }),
    ]);

  const challengeIds = challenges.map((c) => c.id);
  const quizQuestionCount = questions.length;
  const typingPassageCount = await db.typingPassage.count({ where: { eventId: event.id } });

  const byParticipant = new Map<string, { submissions: typeof submissions; quizAttempts: typeof quizAttempts; typingAttempts: typeof typingAttempts; results: typeof results }>();
  for (const s of submissions) {
    const g = byParticipant.get(s.participantId) ?? { submissions: [], quizAttempts: [], typingAttempts: [], results: [] };
    g.submissions.push(s);
    byParticipant.set(s.participantId, g);
  }
  for (const a of quizAttempts) {
    const g = byParticipant.get(a.participantId) ?? { submissions: [], quizAttempts: [], typingAttempts: [], results: [] };
    g.quizAttempts.push(a);
    byParticipant.set(a.participantId, g);
  }
  for (const t of typingAttempts) {
    const g = byParticipant.get(t.participantId) ?? { submissions: [], quizAttempts: [], typingAttempts: [], results: [] };
    g.typingAttempts.push(t);
    byParticipant.set(t.participantId, g);
  }
  for (const r of results) {
    const g = byParticipant.get(r.participantId) ?? { submissions: [], quizAttempts: [], typingAttempts: [], results: [] };
    g.results.push(r);
    byParticipant.set(r.participantId, g);
  }

  const playerById = new Map(participants.map((p) => [p.id, p]));

  const rows: MonitorParticipantRow[] = [];
  let warned = 0;
  for (const p of participants) {
    const g = byParticipant.get(p.id) ?? { submissions: [], quizAttempts: [], typingAttempts: [], results: [] };
    const { score, progress } = computeParticipantAggregate({
      sessionStatus,
      eventSlug: event.slug,
      submissions: g.submissions.map((s) => ({
        challengeId: s.challengeId,
        scoreDelta: s.scoreDelta,
        completedAt: s.completedAt,
      })),
      quizAttempts: g.quizAttempts.map((a) => ({ score: a.score, finalizedReason: a.finalizedReason })),
      typingAttempts: g.typingAttempts.map((t) => ({
        passageId: t.passageId,
        passageCompleted: t.passageCompleted,
      })),
      challengeIds,
      quizQuestionCount,
      typingPassageCount,
      results: g.results.map((r) => ({ totalScore: r.totalScore })),
    });
    if ((p.warningsCount ?? 0) > 0) warned++;
    rows.push(pickMonitorRow(p, participantBucket(p.status), score, progress));
  }

  const buckets: Record<MonitorBucket, MonitorParticipantRow[]> = { waiting: [], active: [], finished: [], terminated: [] };
  for (const row of rows) buckets[row.status].push(row);
  for (const key of Object.keys(buckets) as MonitorBucket[]) {
    buckets[key] = buckets[key].slice(0, MONITOR_CAPS.participantsPerBucket);
  }

  const announcements: MonitorAnnouncement[] = (session.announcements ?? []).map((a) => ({
    id: a.id,
    message: a.message,
    createdAt: a.createdAt,
  }));

  const nameOf = (participantId: string) => playerById.get(participantId)?.player?.playerName ?? "Unknown player";
  const activity: MonitorActivity[] = [];
  for (const s of submissions) {
    activity.push({
      id: `sub:${s.id}`,
      at: s.createdAt,
      kind: "submission",
      description: `${nameOf(s.participantId)} submitted a solution`,
    });
  }
  for (const a of quizAttempts) {
    activity.push({
      id: `quiz:${a.id}`,
      at: a.submittedAt,
      kind: "quiz",
      description: `${nameOf(a.participantId)} submitted a quiz attempt`,
    });
  }
  for (const t of typingAttempts) {
    activity.push({
      id: `typing:${t.id}`,
      at: t.completedAt,
      kind: "typing",
      description: `${nameOf(t.participantId)} recorded a typing attempt`,
    });
  }
  for (const p of participants) {
    const name = p.player?.playerName ?? "Unknown player";
    activity.push({ id: `join:${p.id}`, at: p.joinedAt, kind: "join", description: `${name} joined the session` });
    if (p.status === "terminated") {
      activity.push({
        id: `term:${p.id}`,
        at: p.joinedAt,
        kind: "termination",
        description: `${name} was removed from the session${p.terminatedReason ? ` (${p.terminatedReason})` : ""}`,
      });
    }
  }
  for (const a of session.announcements ?? []) {
    activity.push({ id: `ann:${a.id}`, at: a.createdAt, kind: "announcement", description: `Announcement: ${a.message}` });
  }
  for (const al of auditLogs ?? []) {
    activity.push({
      id: `audit:${al.id}`,
      at: al.createdAt,
      kind: "audit",
      description: `Audit ${al.action} on ${al.entityType}`,
    });
  }
  activity.sort((a, b) => b.at.getTime() - a.at.getTime());
  activity.length = Math.min(activity.length, MONITOR_CAPS.activity);

  return {
    session: {
      id: session.id,
      eventId: session.eventId,
      eventSlug: event.slug,
      eventName: event.name,
      status: session.status,
      passCode: session.passCode,
      remainingSeconds: computeRemaining(session),
      startedAt: session.startedAt,
      pausedAt: session.pausedAt,
      endedAt: session.endedAt,
    },
    participants: buckets,
    totals: {
      registered: registrations,
      joined: buckets.waiting.length + buckets.active.length + buckets.finished.length + buckets.terminated.length,
      submissions: session._count.submissions ?? 0,
      warned,
    },
    announcements,
    activity,
    generatedAt: new Date(),
  };
}
