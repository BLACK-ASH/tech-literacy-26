import assert from "node:assert/strict";
import test from "node:test";
import { scoreCodeChallenge, scoreTyping, rankResults, mergeResultRows } from "../lib/results";
import { computeRemaining, generatePassCode, isLiveTransitionAllowed } from "../lib/sessions";
import { joinSchema, codeSubmissionSchema, typingSubmissionSchema, scoringConfigSchema } from "../lib/validation";
import { canParticipantAct } from "../lib/participants";
import { rateLimitForAction, consumeRateLimit } from "../lib/rate-limit";
import { computeTypingMetrics } from "../lib/typing";
import { scoreQuiz } from "../lib/quiz";
import { truncateOutput } from "../lib/judge0";
import { withSubmissionLock } from "../lib/submission-lock";

test("code partial credit uses best attempt and deducts penalty per failed submit", () => {
  const result = scoreCodeChallenge(
    [
      { points: 100, passedTests: 1, totalTests: 2 },
      { points: 100, passedTests: 2, totalTests: 2 },
    ],
    15,
  );
  assert.deepEqual(result, { score: 85, failedAttempts: 1 });
});

test("recompute preserves manually adjusted scores and re-ranks", () => {
  const rows = mergeResultRows(
    [{ participantId: "a", totalScore: 90, manuallyAdjusted: true }],
    [
      { participantId: "a", totalScore: 50, timeTakenMs: 100, failedAttempts: 0 },
      { participantId: "b", totalScore: 40, timeTakenMs: 200, failedAttempts: 0 },
    ],
    "asc",
  );
  assert.deepEqual(rows, [
    { participantId: "a", totalScore: 90, timeTakenMs: 100, failedAttempts: 0, rank: 1 },
    { participantId: "b", totalScore: 40, timeTakenMs: 200, failedAttempts: 0, rank: 2 },
  ]);
});

test("code score never goes below zero", () => {
  assert.equal(scoreCodeChallenge([{ points: 10, passedTests: 0, totalTests: 4 }], 5).score, 0);
});

test("typing score rounds WPM weighted by accuracy", () => {
  assert.equal(scoreTyping(26.4, 100), 26);
  assert.equal(scoreTyping(40, 75), 30);
});

test("scoring config schema rejects invalid values", () => {
  assert.equal(scoringConfigSchema.parse({ eventId: "e1", penaltyPerFailure: "5" }).penaltyPerFailure, 5);
  assert.equal(scoringConfigSchema.safeParse({ eventId: "e1", penaltyPerFailure: -10 }).success, false);
  assert.equal(scoringConfigSchema.safeParse({ eventId: "e1", penaltyPerFailure: 25 }).success, false);
  assert.equal(scoringConfigSchema.safeParse({ eventId: "e1", timeTieBreak: "sideways" }).success, false);
  assert.equal(scoringConfigSchema.safeParse({ eventId: "e1", quizNegativeMarking: 2 }).success, false);
});

test("quiz score applies configured negative marking to wrong answers", () => {
  const questions = [
    { id: "q1", correctOption: "A", points: 5 },
    { id: "q2", correctOption: "B", points: 5 },
  ];
  assert.equal(scoreQuiz(questions, { q1: "A", q2: "C" }, -1), 4);
  assert.equal(scoreQuiz(questions, { q1: "A", q2: "C" }), 5);
});

test("typing metrics use correct characters and a minimum one-minute window", () => {
  assert.deepEqual(
    computeTypingMetrics({ typedText: "x".repeat(200), errors: 0, timeMs: 30_000 }),
    { wpm: 40, accuracy: 100 },
  );
  assert.deepEqual(
    computeTypingMetrics({ typedText: "x".repeat(200), errors: 20, timeMs: 30_000 }),
    { wpm: 36, accuracy: 90 },
  );
  assert.deepEqual(computeTypingMetrics({ typedText: "", errors: 0, timeMs: 0 }), { wpm: 0, accuracy: 0 });
});

test("ranking breaks ties by time then failed attempts", () => {
  const ranked = rankResults(
    [
      { participantId: "slow", totalScore: 100, timeTakenMs: 900, failedAttempts: 0 },
      { participantId: "fast", totalScore: 100, timeTakenMs: 400, failedAttempts: 2 },
      { participantId: "clean", totalScore: 100, timeTakenMs: 400, failedAttempts: 0 },
      { participantId: "low", totalScore: 90, timeTakenMs: 100, failedAttempts: 0 },
    ],
    "asc",
  );
  assert.deepEqual(ranked.map((r) => r.participantId), ["clean", "fast", "slow", "low"]);
  assert.deepEqual(ranked.map((r) => r.rank), [1, 2, 3, 4]);
});

test("server timer ignores client clock and returns zero when ended", () => {
  const startedAt = new Date(Date.now() - 10_000);
  assert.equal(computeRemaining({ status: "live", durationSeconds: 300, remainingSeconds: 300, startedAt }), 290);
  assert.equal(computeRemaining({ status: "paused", durationSeconds: 300, remainingSeconds: 120, startedAt: null }), 120);
  assert.equal(computeRemaining({ status: "ended", durationSeconds: 300, remainingSeconds: 120, startedAt }), 0);
});

test("session transitions follow the state machine", () => {
  assert.equal(isLiveTransitionAllowed("live", "paused"), true);
  assert.equal(isLiveTransitionAllowed("paused", "live"), true);
  assert.equal(isLiveTransitionAllowed("ended", "live"), false);
  assert.match(generatePassCode(), /^[A-F0-9]{8}$/);
});

test("terminated and finished participants cannot continue arena actions", () => {
  assert.equal(canParticipantAct("terminated"), false);
  assert.equal(canParticipantAct("finished"), false);
  assert.equal(canParticipantAct("active"), true);
  assert.equal(canParticipantAct("joined"), true);
});

test("arena rate limits are per user and action-specific", () => {
  assert.equal(rateLimitForAction("run"), 10);
  assert.equal(rateLimitForAction("submit"), 5);
  assert.equal(rateLimitForAction("typingSubmit"), 5);
  assert.equal(rateLimitForAction("unknown"), null);

  const key = `rate-test-${Math.random()}`;
  for (let i = 0; i < 5; i++) assert.equal(consumeRateLimit(key, "submit", 0), null);
  assert.ok((consumeRateLimit(key, "submit", 1000) ?? 0) > 0);
  assert.equal(consumeRateLimit(key, "run", 1000), null);
});

test("request validation rejects invalid join, submission and typing payloads", () => {
  assert.equal(joinSchema.safeParse({ passCode: "bad" }).success, false);
  assert.equal(joinSchema.safeParse({ passCode: "ab12cd34" }).success, true);
  assert.equal(codeSubmissionSchema.safeParse({ challengeId: "c1", code: "x" }).data?.language, "javascript");
  assert.equal(codeSubmissionSchema.safeParse({ challengeId: "c1", language: "ruby", code: "x" }).success, false);
  assert.equal(codeSubmissionSchema.safeParse({ challengeId: "c1", code: "x".repeat(65_537) }).success, false);
  assert.equal(typingSubmissionSchema.safeParse({ passageId: "p1", errors: -1 }).success, false);
});

test("submission lock serializes concurrent work for one key", async () => {
  const order: string[] = [];
  const pause = () => new Promise((resolve) => setTimeout(resolve, 10));
  const key = `submission-test-${Math.random()}`;
  await Promise.all([
    withSubmissionLock(key, async () => { order.push("a1"); await pause(); order.push("a2"); }),
    withSubmissionLock(key, async () => { order.push("b1"); await pause(); order.push("b2"); }),
  ]);
  assert.deepEqual(order, ["a1", "a2", "b1", "b2"]);
});

test("Judge0 output is capped before storage", () => {
  assert.equal(truncateOutput("abc"), "abc");
  assert.equal(truncateOutput("x".repeat(10_000)).length, 4096);
});
