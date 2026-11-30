import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  computeParticipantAggregate,
  getAdminSessionMonitor,
  MONITOR_CAPS,
  participantBucket,
  pickMonitorRow,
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

test("computeParticipantAggregate is provisional while live/paused", () => {
  const now = new Date();
  const out = computeParticipantAggregate({
    sessionStatus: "live",
    submissions: [{ challengeId: "c1", points: 100, passedTests: 2, totalTests: 2, status: "completed" }],
    quizAttempts: [{ score: 8, finalizedReason: "submitted", submittedAt: now }],
    typingAttempts: [{ wpm: 40, accuracy: 100, passageCompleted: true, completedAt: now }],
    challengeIds: ["c1"],
    quizQuestionCount: 5,
    typingPassageCount: 2,
    config: { penaltyPerFailure: 2 },
    results: [],
  });
  assert.equal(out.final, false);
  assert.equal(out.score, 100 + 8 + 40);
  assert.deepEqual(out.progress, { completed: 3, total: 8 });
});

test("computeParticipantAggregate is final from Result.totalScore after stop", () => {
  const out = computeParticipantAggregate({
    sessionStatus: "ended",
    submissions: [],
    quizAttempts: [],
    typingAttempts: [],
    challengeIds: [],
    quizQuestionCount: 0,
    typingPassageCount: 0,
    config: {},
    results: [{ totalScore: 95 }],
  });
  assert.equal(out.final, true);
  assert.equal(out.score, 95);
});

test("computeParticipantAggregate falls back to provisional when ended but no result exists", () => {
  const out = computeParticipantAggregate({
    sessionStatus: "ended",
    submissions: [{ challengeId: "c1", points: 50, passedTests: 1, totalTests: 2, status: "completed" }],
    quizAttempts: [],
    typingAttempts: [],
    challengeIds: ["c1"],
    quizQuestionCount: 0,
    typingPassageCount: 0,
    config: { penaltyPerFailure: 2 },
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
  assert.ok(route.includes("import { requireAdmin,"), "route imports requireAdmin");
  assert.ok(route.includes("export async function GET"), "route exports GET handler");
  assert.ok(
    route.includes('if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });'),
    "GET returns 403 without admin",
  );
  assert.ok(route.includes("getAdminSessionMonitor"), "GET delegates to monitor helper");
  assert.ok(route.includes("export async function PATCH"), "PATCH preserved (pre-existing, not part of monitor contract)");
  assert.ok(route.includes("export async function DELETE"), "DELETE preserved (pre-existing, not part of monitor contract)");
});

test("monitor source: progress total counts code challenges, not quiz questions", () => {
  const lib = readFileSync(new URL("../lib/admin-session-monitor.ts", import.meta.url), "utf8");
  // Code challenges are queried by event, so progress.total uses the real challenge denominator.
  assert.ok(lib.includes("db.challenge.findMany({ where: { eventId: event.id } })"), "lib queries Challenge rows by event");
  assert.ok(lib.includes("const challengeIds = challenges.map((c) => c.id);"), "challengeIds derived from code challenges");
  assert.ok(
    !lib.includes("const challengeIds = questions.map((q) => q.id);"),
    "challengeIds no longer derived from quiz questions",
  );
  assert.ok(lib.includes("const quizQuestionCount = questions.length;"), "quiz question count kept separate");
});
