import type { PrismaClient } from "@prisma/client";
import { prisma } from "./db";
import { computeRemaining } from "./sessions";
import { scoreCodeChallenge, scoreTyping } from "./results";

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
  kind: "submission" | "quiz" | "typing" | "join" | "termination" | "announcement" | "audit";
  participantId: string | null;
  playerName: string | null;
  createdAt: Date;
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
  sessionStatus: string;
  submissions: Array<{
    challengeId: string;
    points: number;
    passedTests: number;
    totalTests: number;
    status: string;
  }>;
  quizAttempts: Array<{ score: number; finalizedReason: string | null; submittedAt: Date }>;
  typingAttempts: Array<{ wpm: number; accuracy: number; passageCompleted: boolean; completedAt: Date }>;
  challengeIds: string[];
  quizQuestionCount: number;
  typingPassageCount: number;
  config: { penaltyPerFailure?: number | null; quizNegativeMarking?: number | null };
  results: Array<{ totalScore: number }>;
};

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
 * Compute a participant's score/progress.
 * While the session is live/paused the score is provisional (computed from
 * attempts/submissions). After the session stops, the final score comes from
 * Result.totalScore when a result exists. The provisional/final distinction is
 * visible through `session.status` (live/paused = provisional, ended = final).
 */
export function computeParticipantAggregate(inputs: AggregateInputs): AggregateResult {
  const {
    sessionStatus,
    submissions,
    quizAttempts,
    typingAttempts,
    challengeIds,
    quizQuestionCount,
    typingPassageCount,
    config,
    results,
  } = inputs;
  const penalty = config.penaltyPerFailure ?? 2;
  const result = results[0];
  const ended = sessionStatus === "ended";
  const final = ended && !!result;

  const byChallenge = new Map<string, Array<{ points: number; passedTests: number; totalTests: number }>>();
  for (const s of submissions) {
    if (s.status !== "completed") continue;
    const group = byChallenge.get(s.challengeId) ?? [];
    group.push({ points: s.points, passedTests: s.passedTests, totalTests: s.totalTests });
    byChallenge.set(s.challengeId, group);
  }
  let codeScore = 0;
  for (const group of byChallenge.values()) {
    codeScore += scoreCodeChallenge(group, penalty).score;
  }

  const finalized = quizAttempts.filter((a) => a.finalizedReason !== null);
  let quizScore = 0;
  if (finalized.length) {
    finalized.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
    quizScore = finalized[0].score;
  }

  let typingScore = 0;
  for (const t of typingAttempts) {
    const s = scoreTyping(t.wpm, t.accuracy);
    if (s > typingScore) typingScore = s;
  }

  const provisionalScore = codeScore + quizScore + typingScore;

  const completedChallenges = new Set(
    submissions.filter((s) => s.status === "completed").map((s) => s.challengeId),
  ).size;
  const quizCompleted = quizAttempts.some((a) => a.finalizedReason !== null) ? 1 : 0;
  const typingCompleted = typingAttempts.some((t) => t.passageCompleted) ? 1 : 0;

  return {
    score: final ? Number(result.totalScore) : provisionalScore,
    progress: {
      completed: completedChallenges + quizCompleted + typingCompleted,
      total: challengeIds.length + quizQuestionCount + typingPassageCount,
    },
    final,
  };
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

  const [registrations, submissions, quizAttempts, typingAttempts, challenges, questions, config, results, auditLogs] =
    await Promise.all([
      db.eventRegistration.count({ where: { eventId: event.id } }),
      db.submission.findMany({
        where: { sessionId },
        take: 500,
        orderBy: { createdAt: "desc" },
        include: { challenge: { select: { points: true } } },
      }),
      db.quizAttempt.findMany({ where: { sessionId }, take: 500, orderBy: { submittedAt: "desc" } }),
      db.typingAttempt.findMany({ where: { sessionId }, take: 500, orderBy: { completedAt: "desc" } }),
      db.challenge.findMany({ where: { eventId: event.id } }),
      db.quizQuestion.findMany({ where: { eventId: event.id } }),
      db.scoringConfig.findUnique({ where: { eventId: event.id } }),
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
      submissions: g.submissions.map((s) => ({
        challengeId: s.challengeId,
        points: s.challenge?.points ?? 0,
        passedTests: s.passedTests,
        totalTests: s.totalTests,
        status: s.status,
      })),
      quizAttempts: g.quizAttempts.map((a) => ({ score: a.score, finalizedReason: a.finalizedReason, submittedAt: a.submittedAt })),
      typingAttempts: g.typingAttempts.map((t) => ({
        wpm: Number(t.wpm),
        accuracy: Number(t.accuracy),
        passageCompleted: t.passageCompleted,
        completedAt: t.completedAt,
      })),
      challengeIds,
      quizQuestionCount,
      typingPassageCount,
      config: config ?? {},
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

  const activity: MonitorActivity[] = [];
  for (const s of submissions) {
    const p = playerById.get(s.participantId);
    activity.push({
      id: `sub:${s.id}`,
      kind: "submission",
      participantId: s.participantId,
      playerName: p?.player?.playerName ?? null,
      createdAt: s.createdAt,
    });
  }
  for (const a of quizAttempts) {
    const p = playerById.get(a.participantId);
    activity.push({
      id: `quiz:${a.id}`,
      kind: "quiz",
      participantId: a.participantId,
      playerName: p?.player?.playerName ?? null,
      createdAt: a.submittedAt,
    });
  }
  for (const t of typingAttempts) {
    const p = playerById.get(t.participantId);
    activity.push({
      id: `typing:${t.id}`,
      kind: "typing",
      participantId: t.participantId,
      playerName: p?.player?.playerName ?? null,
      createdAt: t.completedAt,
    });
  }
  for (const p of participants) {
    activity.push({
      id: `join:${p.id}`,
      kind: "join",
      participantId: p.id,
      playerName: p.player?.playerName ?? null,
      createdAt: p.joinedAt,
    });
    if (p.status === "terminated") {
      activity.push({
        id: `term:${p.id}`,
        kind: "termination",
        participantId: p.id,
        playerName: p.player?.playerName ?? null,
        createdAt: p.joinedAt,
      });
    }
  }
  for (const a of session.announcements ?? []) {
    activity.push({ id: `ann:${a.id}`, kind: "announcement", participantId: null, playerName: null, createdAt: a.createdAt });
  }
  for (const al of auditLogs ?? []) {
    activity.push({ id: `audit:${al.id}`, kind: "audit", participantId: null, playerName: null, createdAt: al.createdAt });
  }
  activity.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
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
      joined: participants.length,
      submissions: session._count.submissions ?? 0,
      warned,
    },
    announcements,
    activity,
    generatedAt: new Date(),
  };
}
