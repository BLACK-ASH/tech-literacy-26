import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

type CompletionModule = {
  completionFrom: (input: {
    challengeIds: string[];
    questionIds: string[];
    passageIds: string[];
    completedChallengeIds: string[];
    answeredQuestionIds: string[];
    attemptedPassageIds: string[];
  }) => { ready: boolean; missing: Array<{ kind: string; id: string }> };
};

async function loadCompletion(): Promise<CompletionModule> {
  const loaded = await import("../lib/arena-completion").catch(() => null);
  assert.ok(loaded, "arena completion helper must exist");
  return loaded as CompletionModule;
}

function source(rel: string) {
  return readFileSync(new URL(rel, import.meta.url), "utf8");
}

const empty = {
  challengeIds: [] as string[],
  questionIds: [] as string[],
  passageIds: [] as string[],
  completedChallengeIds: [] as string[],
  answeredQuestionIds: [] as string[],
  attemptedPassageIds: [] as string[],
};

test("completion is ready when every selected item has been attempted", async () => {
  const { completionFrom } = await loadCompletion();
  const status = completionFrom({
    ...empty,
    challengeIds: ["c1", "c2"],
    questionIds: ["q1"],
    passageIds: ["p1"],
    completedChallengeIds: ["c1", "c2"],
    answeredQuestionIds: ["q1"],
    attemptedPassageIds: ["p1"],
  });
  assert.equal(status.ready, true);
  assert.deepEqual(status.missing, []);
});

test("completion lists unattempted challenges, questions, and passages", async () => {
  const { completionFrom } = await loadCompletion();
  const status = completionFrom({
    ...empty,
    challengeIds: ["c1", "c2"],
    questionIds: ["q1", "q2"],
    passageIds: ["p1"],
    completedChallengeIds: ["c1"],
    answeredQuestionIds: ["q1"],
  });
  assert.equal(status.ready, false);
  assert.deepEqual(status.missing, [
    { kind: "challenge", id: "c2" },
    { kind: "question", id: "q2" },
    { kind: "passage", id: "p1" },
  ]);
});

test("an event with only one mode ignores the other content types", async () => {
  const { completionFrom } = await loadCompletion();
  const status = completionFrom({
    ...empty,
    challengeIds: ["c1"],
    completedChallengeIds: ["c1"],
  });
  assert.equal(status.ready, true);
});

test("the finish route validates completion and keeps the session live", () => {
  const route = source("../app/api/arena/[sessionId]/finish/route.ts");
  assert.match(route, /getCurrentPlayer\(\)/);
  assert.match(route, /canParticipantAct\(participant\.status\)/);
  assert.match(route, /completionStatus\(sessionId, participant\.id\)/);
  assert.match(route, /status:\s*"finished"/);
  assert.match(route, /terminatedReason:\s*"completed"/);
  assert.match(route, /finalizeParticipantQuiz\(sessionId, participant\.id, "completed"\)/);
  assert.match(route, /computeSessionResults\(sessionId, \{ participantId: participant\.id \}\)/);
  assert.doesNotMatch(route, /session\.update|status:\s*"ended"/, "finish must not end the session");
});

test("the finish control is available from every arena client", () => {
  for (const path of [
    "../components/arena-client.tsx",
    "../components/quiz-client.tsx",
    "../components/typing-client.tsx",
  ]) {
    const client = source(path);
    assert.match(client, /FinishArena/, `${path} must render FinishArena`);
  }
});
