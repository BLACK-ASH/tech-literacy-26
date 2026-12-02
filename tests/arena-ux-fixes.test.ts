import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

function source(rel: string) {
  return readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
}

test("session status hook polls every five seconds with abort and pending guards", () => {
  assert.ok(existsSync(new URL("../lib/use-session-status.ts", import.meta.url)));
  const hook = source("lib/use-session-status.ts");
  assert.match(hook, /SESSION_POLL_INTERVAL_MS\s*=\s*5000/);
  assert.match(hook, /AbortController/);
  assert.match(hook, /pendingRef/);
  assert.match(hook, /\/api\/sessions\/\$\{sessionId\}/);
  assert.doesNotMatch(hook, /router\.refresh/);
});

test("arena timer renders remaining seconds as M:SS", () => {
  assert.ok(existsSync(new URL("../components/arena-timer.tsx", import.meta.url)));
  const timer = source("components/arena-timer.tsx");
  assert.match(timer, /remainingSeconds/);
  assert.match(timer, /padStart\(2,\s*"0"\)/);
});

test("final submit is the shared finish label", () => {
  const finish = source("components/finish-arena.tsx");
  assert.match(finish, /Final Submit/);
  assert.doesNotMatch(finish, /Finish Arena/);
});

test("typing arena auto-finishes after the final round", () => {
  const client = source("components/typing-client.tsx");
  const finish = source("components/finish-arena.tsx");
  assert.match(client, /autoFinish/);
  assert.match(finish, /autoFinish/);
  assert.match(finish, /autoStartedRef/);
  assert.match(finish, /void finish\(\)/);
});

test("arena pages pass an initial timer value to their clients", () => {
  for (const page of [
    "app/arena/[sessionId]/page.tsx",
    "app/quiz/[sessionId]/page.tsx",
    "app/typing/[sessionId]/page.tsx",
  ]) {
    assert.match(source(page), /initialRemainingSeconds=\{computeRemaining\(session\)\}/, `${page} passes the server timer`);
  }
});

test("arena client memoizes challenges and guards late draft restores", () => {
  const client = source("components/arena-client.tsx");
  assert.match(client, /useMemo\(\(\) => rounds\.flat\(\), \[rounds\]\)/);
  assert.match(client, /userEditedRef/);
  assert.match(client, /if \(cancelled \|\| userEditedRef\.current\) return;/);
  assert.doesNotMatch(client, /\[sessionId, selectedId, challenges\]/);
});

test("typing completion helper advances after the full passage length is typed", async () => {
  const loaded = await import("../lib/typing-complete").catch(() => null);
  assert.ok(loaded);
  assert.equal(loaded.isTypingComplete("abc", "abc"), true);
  assert.equal(loaded.isTypingComplete("ab", "abc"), false);
  assert.equal(loaded.isTypingComplete("abx", "abc"), true);
  assert.equal(loaded.isTypingComplete("abcd", "abc"), true);
});

test("result detail pages show a derived score breakdown", async () => {
  const loaded = await import("../lib/result-details").catch(() => null);
  assert.ok(loaded, "result details helper must exist");
  const breakdown = loaded.resultBreakdown({
    challenges: [{ id: "c1", title: "Sum" }],
    submissions: [{ challengeId: "c1", status: "completed", scoreDelta: 10 }],
    quizAttempt: { answers: { q1: "A" }, score: 10 },
    quizQuestions: [{ id: "q1", correctOption: "A" }],
    typingAttempts: [{ passageId: "p1", wpm: 42, accuracy: 99 }],
  });
  assert.deepEqual(breakdown.challenges, [{ id: "c1", title: "Sum", bestScore: 10, attempts: 1, passed: true }]);
  assert.deepEqual(breakdown.quiz, { correct: 1, total: 1, score: 10 });
  assert.deepEqual(breakdown.typing, [{ passageId: "p1", wpm: 42, accuracy: 99 }]);

  assert.ok(existsSync(new URL("../app/results/[id]/page.tsx", import.meta.url)));
  const playerPage = source("app/results/[id]/page.tsx");
  assert.match(playerPage, /getCurrentPlayer\(\)/);
  assert.match(playerPage, /status !== "published"|status:\s*"published"/);
  assert.match(playerPage, /redirect\("\/dashboard"\)/);

  const adminPage = source("app/admin/results/[id]/page.tsx");
  assert.match(adminPage, /Score breakdown|Breakdown/);
  assert.match(adminPage, /resultBreakdown\(/);
});

test("dashboard join list polls and renders results as a table with detail links", () => {
  const page = source("app/dashboard/page.tsx");
  assert.match(page, /<DashboardArenaList/);
  assert.match(page, /<table/);
  assert.match(page, /href=\{`\/results\/\$\{r\.id\}`\}/);

  const client = source("components/dashboard-arena-list.tsx");
  assert.match(client, /\/api\/dashboard\/arena-sessions/);
  assert.match(client, /setInterval/);
  assert.match(client, /5000/);

  const route = source("app/api/dashboard/arena-sessions/route.ts");
  assert.match(route, /getCurrentPlayer\(\)/);
  assert.match(route, /isArenaEventSlug/);
});

test("quiz client shows one question at a time with a numbered sidebar", () => {
  const client = source("components/quiz-client.tsx");
  assert.match(client, /questionIndex/);
  assert.match(client, /questions\[questionIndex\]/);
  assert.match(client, /questions\.map\(\(question, index\)/);
  assert.doesNotMatch(client, /currentRound\.map/);
});

test("typing client is keyboard-only, centered, and auto-submits at full passage length", () => {
  const client = source("components/typing-client.tsx");
  assert.doesNotMatch(client, /<textarea/);
  assert.match(client, /<input/);
  assert.match(client, /className="sr-only"/);
  assert.match(client, /onPaste=\{\(event\) => event\.preventDefault\(\)\}/);
  assert.match(client, /pointer-events-none/);
  assert.match(client, /text-center/);
  assert.match(client, /text-2xl/);
  assert.doesNotMatch(client, /Submit Round/);
  assert.match(client, /isTypingComplete\(value, target\)/);
  assert.match(client, /passageCompleted: typedText === passage\.text/);
});

test("control room combines all participant buckets sorted by score", async () => {
  const loaded = await import("../lib/participant-rows").catch(() => null);
  assert.ok(loaded, "participant row helper must exist");
  const row = (id: string, score: number) => ({
    id,
    playerId: id,
    playerName: id,
    rollNumber: null,
    status: "active",
    joinedAt: new Date(0),
    lastSeenAt: null,
    warningsCount: 0,
    terminatedReason: null,
    score,
    progress: { completed: 0, total: 1 },
  });
  const rows = loaded.allParticipantRows({
    waiting: [row("w", 10)],
    active: [row("a", 30)],
    finished: [row("f", 20)],
    terminated: [row("t", 0)],
  });
  assert.deepEqual(rows.map((entry) => entry.id), ["a", "f", "w", "t"]);
  const component = source("components/admin/session-control-room.tsx");
  assert.match(component, /\{ key: "status", label: "Status" \}/);
  assert.match(component, /title="All participants"/);
  assert.match(component, /rows=\{allParticipantRows\(participants\)\}/);
});
