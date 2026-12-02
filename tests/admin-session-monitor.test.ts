import assert from "node:assert/strict";
import type { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  computeParticipantAggregate,
  getAdminSessionMonitor,
  MONITOR_CAPS,
  participantBucket,
  pickMonitorRow,
  progressForEvent,
} from "../lib/admin-session-monitor";
import { computeRemaining } from "../lib/sessions";

test("admin session monitor helper is exported", () => {
  assert.equal(typeof getAdminSessionMonitor, "function");
});

test("participantBucket maps DB statuses to non-overlapping buckets; joined goes to waiting", () => {
  assert.equal(participantBucket("joined"), "waiting");
  assert.equal(participantBucket("active"), "active");
  assert.equal(participantBucket("finished"), "finished");
  assert.equal(participantBucket("terminated"), "terminated");
  const buckets = new Set([
    participantBucket("joined"),
    participantBucket("active"),
    participantBucket("finished"),
    participantBucket("terminated"),
  ]);
  assert.equal(buckets.size, 4);
});

test("pickMonitorRow exposes exactly the allowed fields and no sensitive fields", () => {
  const participant = {
    id: "p1",
    playerId: "pl1",
    player: { playerName: "Ada", rollNumber: "R1" },
    status: "joined",
    joinedAt: new Date("2026-01-01T00:00:00Z"),
    lastSeenAt: new Date("2026-01-02T00:00:00Z"),
    warningsCount: 2,
    terminatedReason: null,
  };
  const row = pickMonitorRow(participant, "waiting", 42, { completed: 3, total: 10 });
  assert.deepEqual(
    Object.keys(row).sort(),
    [
      "id",
      "playerId",
      "playerName",
      "rollNumber",
      "status",
      "joinedAt",
      "lastSeenAt",
      "warningsCount",
      "terminatedReason",
      "score",
      "progress",
    ].sort(),
  );
  assert.equal(row.status, "waiting");
  assert.equal(row.playerName, "Ada");
  assert.equal(row.rollNumber, "R1");
  assert.equal(row.warningsCount, 2);
  assert.deepEqual(row.progress, { completed: 3, total: 10 });
  assert.equal(row.id, "p1");
  assert.equal(row.playerId, "pl1");
  assert.ok(!("code" in row));
  assert.ok(!("answers" in row));
  assert.ok(!("ipAddress" in row));
});

test("computeParticipantAggregate sums stored scoreDelta and every finalized quiz attempt", () => {
  const out = computeParticipantAggregate({
    eventSlug: "code-rush",
    sessionStatus: "live",
    submissions: [
      { challengeId: "c1", scoreDelta: 70, completedAt: new Date("2026-01-01T00:01:00Z") },
      { challengeId: "c1", scoreDelta: -2, completedAt: new Date("2026-01-01T00:02:00Z") },
    ],
    quizAttempts: [
      { score: 5, finalizedReason: "submitted" },
      { score: 3, finalizedReason: "auto-stop" },
      { score: 999, finalizedReason: null },
    ],
    typingAttempts: [{ passageId: "t1", passageCompleted: true }],
    challengeIds: ["c1", "c2"],
    quizQuestionCount: 5,
    typingPassageCount: 2,
    results: [],
  });
  assert.equal(out.final, false);
  assert.equal(out.score, 70 - 2 + 5 + 3, "scoreDelta is stored, never recomputed from points/tests/penalty");
  assert.deepEqual(out.progress, { completed: 1, total: 2 }, "code events use the Challenge denominator only");
});

test("progressForEvent selects the event-specific denominator and zeroes offline events", () => {
  const counts = {
    completedSubmissions: 3,
    quizAttempts: 2,
    completedPassages: 1,
    challengeIds: ["c1", "c2", "c3", "c4"],
    quizQuestionCount: 6,
    typingPassageCount: 5,
  };
  assert.deepEqual(progressForEvent("code-rush", counts), { completed: 3, total: 4 });
  assert.deepEqual(progressForEvent("bug-hunt", counts), { completed: 3, total: 4 });
  assert.deepEqual(progressForEvent("tech-quiz-arena", counts), { completed: 2, total: 6 });
  assert.deepEqual(progressForEvent("keyboard-ninjas", counts), { completed: 1, total: 5 });
  assert.deepEqual(progressForEvent("ui-battle", counts), { completed: 0, total: 0 });
  assert.deepEqual(progressForEvent("lackathon", counts), { completed: 0, total: 0 });
});

test("quiz progress counts every finalized attempt against the QuizQuestion denominator", () => {
  const out = computeParticipantAggregate({
    eventSlug: "tech-quiz-arena",
    sessionStatus: "live",
    submissions: [],
    quizAttempts: [
      { score: 4, finalizedReason: "submitted" },
      { score: 6, finalizedReason: "auto-stop" },
    ],
    typingAttempts: [],
    challengeIds: ["c1"],
    quizQuestionCount: 3,
    typingPassageCount: 9,
    results: [],
  });
  assert.equal(out.score, 10, "no de-duplication: each finalized attempt contributes its stored score once");
  assert.deepEqual(out.progress, { completed: 2, total: 3 });
});

test("typing progress counts submitted passages and never adds to the provisional score", () => {
  const out = computeParticipantAggregate({
    eventSlug: "keyboard-ninjas",
    sessionStatus: "live",
    submissions: [],
    quizAttempts: [],
    typingAttempts: [
      { passageId: "t1", passageCompleted: true },
      { passageId: "t1", passageCompleted: true },
      { passageId: "t2", passageCompleted: false },
    ],
    challengeIds: ["c1"],
    quizQuestionCount: 3,
    typingPassageCount: 4,
    results: [],
  });
  assert.equal(out.score, 0);
  assert.deepEqual(out.progress, { completed: 2, total: 4 }, "distinct submitted passages, one denominator");
});

test("offline events report zero progress", () => {
  for (const eventSlug of ["ui-battle", "lackathon"]) {
    const out = computeParticipantAggregate({
      eventSlug,
      sessionStatus: "live",
      submissions: [],
      quizAttempts: [],
      typingAttempts: [],
      challengeIds: ["c1"],
      quizQuestionCount: 3,
      typingPassageCount: 4,
      results: [],
    });
    assert.deepEqual(out.progress, { completed: 0, total: 0 }, `${eventSlug} is offline`);
  }
});

test("computeParticipantAggregate is final from Result.totalScore after stop", () => {
  const out = computeParticipantAggregate({
    eventSlug: "code-rush",
    sessionStatus: "ended",
    submissions: [],
    quizAttempts: [],
    typingAttempts: [],
    challengeIds: [],
    quizQuestionCount: 0,
    typingPassageCount: 0,
    results: [{ totalScore: 95 }],
  });
  assert.equal(out.final, true);
  assert.equal(out.score, 95);
});

test("computeParticipantAggregate falls back to provisional when ended but no result exists", () => {
  const out = computeParticipantAggregate({
    eventSlug: "code-rush",
    sessionStatus: "ended",
    submissions: [{ challengeId: "c1", scoreDelta: 23, completedAt: new Date("2026-01-01T00:01:00Z") }],
    quizAttempts: [],
    typingAttempts: [],
    challengeIds: ["c1"],
    quizQuestionCount: 0,
    typingPassageCount: 0,
    results: [],
  });
  assert.equal(out.final, false);
  assert.equal(out.score, 23);
});

test("MONITOR_CAPS bound queries", () => {
  assert.equal(MONITOR_CAPS.participantsPerBucket, 200);
  assert.equal(MONITOR_CAPS.announcements, 20);
  assert.equal(MONITOR_CAPS.activity, 20);
});

test("computeRemaining is used for session remainingSeconds", () => {
  const startedAt = new Date(Date.now() - 10_000);
  assert.equal(computeRemaining({ status: "live", durationSeconds: 300, remainingSeconds: 300, startedAt }), 290);
  assert.equal(computeRemaining({ status: "paused", durationSeconds: 300, remainingSeconds: 120, startedAt: null }), 120);
  assert.equal(computeRemaining({ status: "ended", durationSeconds: 300, remainingSeconds: 120, startedAt }), 0);
});

test("route source: GET is admin-only and delegates to the monitor helper", () => {
  const route = readFileSync(new URL("../app/api/admin/sessions/[id]/route.ts", import.meta.url), "utf8");
  assert.ok(route.includes('import { requireAdmin } from "@/lib/admin"'), "route imports requireAdmin");
  assert.ok(route.includes("export async function GET"), "route exports GET handler");
  assert.ok(
    route.includes('if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });'),
    "GET returns 403 without admin",
  );
  assert.ok(route.includes("getAdminSessionMonitor"), "GET delegates to monitor helper");
  assert.ok(!route.includes("export async function PATCH"), "monitor route must not accept PATCH");
  assert.ok(!route.includes("export async function DELETE"), "monitor route must not accept DELETE");
});

test("monitor source: progress denominators come from event-specific counts", () => {
  const lib = readFileSync(new URL("../lib/admin-session-monitor.ts", import.meta.url), "utf8");
  assert.ok(lib.includes("db.challenge.findMany({ where: { eventId: event.id } })"), "lib queries Challenge rows by event");
  assert.ok(lib.includes("progressForEvent("), "aggregate delegates denominators to the pure helper");
  assert.ok(lib.includes("sum(Submission.scoreDelta)"), "score policy is documented next to the formula");
  assert.ok(
    !lib.includes("scoreCodeChallenge(") && !lib.includes("scoreTyping("),
    "monitor does not recompute stored scores",
  );
});

// --- Runtime: getAdminSessionMonitor with an injected read-only Prisma-shaped fake ---

type FakeMonitorOptions = {
  eventSlug?: string;
  status?: string;
  participants?: Array<Record<string, unknown>>;
  submissions?: Array<Record<string, unknown>>;
  quizAttempts?: Array<Record<string, unknown>>;
  typingAttempts?: Array<Record<string, unknown>>;
  challenges?: Array<{ id: string }>;
  questions?: Array<{ id: string }>;
  typingPassageCount?: number;
  announcements?: Array<{ id: string; message: string; createdAt: Date }>;
  auditLogs?: Array<{ id: string; action: string; entityType: string; createdAt: Date }>;
};

function fakeMonitorDb(options: FakeMonitorOptions = {}): PrismaClient {
  const participants = options.participants ?? [];
  const submissions = options.submissions ?? [];
  const quizAttempts = options.quizAttempts ?? [];
  const typingAttempts = options.typingAttempts ?? [];
  return {
    session: {
      findUnique: async () => ({
        id: "s1",
        eventId: "e1",
        status: options.status ?? "live",
        passCode: "PASS",
        durationSeconds: 300,
        remainingSeconds: 300,
        startedAt: null,
        pausedAt: null,
        endedAt: null,
        event: { id: "e1", name: "Event", slug: options.eventSlug ?? "code-rush" },
        participants,
        announcements: options.announcements ?? [],
        _count: { submissions: submissions.length },
      }),
    },
    eventRegistration: { count: async () => 0 },
    submission: { findMany: async () => submissions },
    quizAttempt: { findMany: async () => quizAttempts },
    typingAttempt: { findMany: async () => typingAttempts },
    challenge: { findMany: async () => options.challenges ?? [] },
    quizQuestion: { findMany: async () => options.questions ?? [] },
    typingPassage: { count: async () => options.typingPassageCount ?? 0 },
    scoringConfig: { findUnique: async () => null },
    result: { findMany: async () => [] },
    auditLog: { findMany: async () => options.auditLogs ?? [] },
  } as unknown as PrismaClient;
}

function fakeParticipant(index: number, status = "joined", playerName = `Player ${index}`) {
  return {
    id: `p${index}`,
    playerId: `pl${index}`,
    player: { id: `pl${index}`, playerName, rollNumber: `R${index}` },
    status,
    joinedAt: new Date("2026-01-01T10:00:00Z"),
    lastSeenAt: null,
    warningsCount: 0,
    terminatedReason: null,
  };
}

test("monitor runtime uses the event-specific denominator for each event", async () => {
  const common: FakeMonitorOptions = {
    challenges: [{ id: "c1" }, { id: "c2" }],
    questions: [{ id: "q1" }, { id: "q2" }, { id: "q3" }],
    typingPassageCount: 4,
    submissions: [{ id: "s1", participantId: "p1", challengeId: "c1", scoreDelta: 25, createdAt: new Date("2026-01-01T10:01:00Z"), completedAt: new Date("2026-01-01T10:01:00Z") }],
    quizAttempts: [{ participantId: "p1", score: 7, finalizedReason: "submitted", submittedAt: new Date("2026-01-01T10:02:00Z") }],
    typingAttempts: [{ participantId: "p1", passageId: "t1", passageCompleted: true, completedAt: new Date("2026-01-01T10:03:00Z") }],
    participants: [fakeParticipant(1, "active", "Ada")],
  };
  const code = await getAdminSessionMonitor("s1", fakeMonitorDb({ ...common, eventSlug: "code-rush" }));
  assert.deepEqual(code.participants.active[0].progress, { completed: 1, total: 2 });
  assert.equal(code.participants.active[0].score, 32);

  const quiz = await getAdminSessionMonitor("s1", fakeMonitorDb({ ...common, eventSlug: "tech-quiz-arena" }));
  assert.deepEqual(quiz.participants.active[0].progress, { completed: 1, total: 3 });

  const typing = await getAdminSessionMonitor("s1", fakeMonitorDb({ ...common, eventSlug: "keyboard-ninjas" }));
  assert.deepEqual(typing.participants.active[0].progress, { completed: 1, total: 4 });

  const offline = await getAdminSessionMonitor("s1", fakeMonitorDb({ ...common, eventSlug: "ui-battle" }));
  assert.deepEqual(offline.participants.active[0].progress, { completed: 0, total: 0 });
});

test("monitor runtime totals.joined equals the visible capped buckets", async () => {
  const participants = Array.from({ length: 250 }, (_, i) => fakeParticipant(i));
  participants.push(fakeParticipant(1000, "active"), fakeParticipant(1001, "finished"), fakeParticipant(1002, "terminated"));
  const payload = await getAdminSessionMonitor("s1", fakeMonitorDb({ participants }));
  const visible = payload.participants.waiting.length + payload.participants.active.length
    + payload.participants.finished.length + payload.participants.terminated.length;
  assert.equal(payload.participants.waiting.length, MONITOR_CAPS.participantsPerBucket);
  assert.equal(visible, 203);
  assert.equal(payload.totals.joined, visible, "the total agrees with the rows actually returned");
  const ids = Object.values(payload.participants).flat().map((row) => row.id);
  assert.equal(new Set(ids).size, ids.length, "no row appears in more than one bucket");
});

test("monitor runtime emits only {id,at,kind,description} activity with readable descriptions", async () => {
  const payload = await getAdminSessionMonitor("s1", fakeMonitorDb({
    participants: [fakeParticipant(1, "joined", "Ada"), fakeParticipant(2, "terminated", "Grace")],
    submissions: [{ id: "s1", participantId: "p1", challengeId: "c1", scoreDelta: 25, createdAt: new Date("2026-01-01T10:01:00Z"), completedAt: new Date("2026-01-01T10:01:00Z") }],
    quizAttempts: [{ id: "q1", participantId: "p1", score: 7, finalizedReason: "submitted", submittedAt: new Date("2026-01-01T10:02:00Z") }],
    typingAttempts: [{ id: "t1", participantId: "p1", passageId: "t1", passageCompleted: true, completedAt: new Date("2026-01-01T10:03:00Z") }],
    announcements: [{ id: "a1", message: "Session started", createdAt: new Date("2026-01-01T10:05:00Z") }],
    auditLogs: [{ id: "al1", action: "session.participant.add", entityType: "Session", createdAt: new Date("2026-01-01T10:06:00Z") }],
  }));
  assert.equal(payload.activity.length, 8);
  for (const entry of payload.activity) {
    assert.deepEqual(Object.keys(entry).sort(), ["at", "description", "id", "kind"]);
    assert.ok(entry.at instanceof Date);
    assert.ok(entry.description.length > 0);
  }
  assert.deepEqual(payload.activity.map((entry) => entry.kind), [
    "audit", "announcement", "typing", "quiz", "submission", "join", "join", "termination",
  ] as const);
  assert.match(payload.activity[5].description, /Ada joined/);
  assert.match(payload.activity[7].description, /Grace.*remov/);
  assert.match(payload.activity[3].description, /Ada.*quiz/i);
  assert.match(payload.activity[4].description, /Ada submitted/);
  assert.match(payload.activity[0].description, /session\.participant\.add/);
  assert.match(payload.activity[1].description, /Session started/);
});

test("monitor runtime caps activity at 20 newest entries", async () => {
  const participants = [fakeParticipant(1, "active", "Ada")];
  const submissions = Array.from({ length: 25 }, (_, i) => ({
    id: `s${i}`,
    participantId: "p1",
    challengeId: "c1",
    scoreDelta: 1,
    createdAt: new Date(Date.UTC(2026, 0, 1, 10, i)),
  }));
  const payload = await getAdminSessionMonitor("s1", fakeMonitorDb({ participants, submissions }));
  assert.equal(payload.activity.length, MONITOR_CAPS.activity);
  assert.equal(payload.activity[0].id, "sub:s24");
});
