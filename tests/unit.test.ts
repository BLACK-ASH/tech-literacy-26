import assert from "node:assert/strict";
import test from "node:test";
import { scoreCodeChallenge, scoreTyping, rankResults } from "../lib/results";
import { computeRemaining, generatePassCode, isLiveTransitionAllowed } from "../lib/sessions";
import { joinSchema, codeSubmissionSchema, typingSubmissionSchema } from "../lib/validation";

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

test("code score never goes below zero", () => {
  assert.equal(scoreCodeChallenge([{ points: 10, passedTests: 0, totalTests: 4 }], 5).score, 0);
});

test("typing score rounds WPM weighted by accuracy", () => {
  assert.equal(scoreTyping(26.4, 100), 26);
  assert.equal(scoreTyping(40, 75), 30);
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

test("request validation rejects invalid join, submission and typing payloads", () => {
  assert.equal(joinSchema.safeParse({ passCode: "bad" }).success, false);
  assert.equal(joinSchema.safeParse({ passCode: "ab12cd34" }).success, true);
  assert.equal(codeSubmissionSchema.safeParse({ challengeId: "c1", code: "x" }).data?.language, "javascript");
  assert.equal(codeSubmissionSchema.safeParse({ challengeId: "c1", language: "ruby", code: "x" }).success, false);
  assert.equal(typingSubmissionSchema.safeParse({ passageId: "p1", errors: -1 }).success, false);
});
