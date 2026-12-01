import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  computeParticipantAggregate,
  provisionalResultRows,
  provisionalScoreDisplay,
  resultStateLabel,
  type MonitorBucket,
  type MonitorParticipantRow,
  type MonitorPayload,
} from "../lib/admin-session-monitor";
import { hideTypingScore } from "../components/admin/session-control-room";

function source(rel: string) {
  return readFileSync(new URL(rel, import.meta.url), "utf8");
}

const resultsPage = source("../app/admin/results/page.tsx");
const controlRoom = source("../components/admin/session-control-room.tsx");

function monitorRow(
  id: string,
  status: MonitorBucket,
  score: number,
  completed: number,
  total: number,
): MonitorParticipantRow {
  return {
    id,
    playerId: `player-${id}`,
    playerName: `Player ${id}`,
    rollNumber: `R-${id}`,
    status,
    joinedAt: new Date("2026-11-30T10:00:00Z"),
    lastSeenAt: null,
    warningsCount: 0,
    terminatedReason: null,
    score,
    progress: { completed, total },
  };
}

function livePayload(): MonitorPayload {
  return {
    session: {
      id: "session-live",
      eventId: "event-1",
      eventSlug: "code-rush",
      eventName: "Code Rush",
      status: "live",
      passCode: "SECRET",
      remainingSeconds: 120,
      startedAt: new Date("2026-11-30T10:00:00Z"),
      pausedAt: null,
      endedAt: null,
    },
    participants: {
      waiting: [monitorRow("w1", "waiting", 0, 0, 2)],
      active: [monitorRow("a1", "active", 100, 2, 4)],
      finished: [monitorRow("f1", "finished", 55, 3, 4)],
      terminated: [monitorRow("t1", "terminated", 0, 1, 4)],
    },
    totals: { registered: 4, joined: 4, submissions: 3, warned: 0 },
    announcements: [],
    activity: [],
    generatedAt: new Date("2026-11-30T10:05:00Z"),
  };
}

// --- Runtime: provisional rows from the existing monitor payload ---

test("provisionalResultRows flattens all four buckets with score, progress, and final:false", () => {
  const rows = provisionalResultRows(livePayload());
  assert.equal(rows.length, 4);
  assert.deepEqual(rows.map((row) => row.bucket), ["waiting", "active", "finished", "terminated"]);
  assert.equal(new Set(rows.map((row) => row.id)).size, 4);
  for (const row of rows) {
    assert.equal(row.final, false, "monitor-derived rows are never final results");
    assert.equal(typeof row.score, "number");
    assert.ok(Number.isInteger(row.progress.completed));
    assert.ok(Number.isInteger(row.progress.total));
  }
  const active = rows.find((row) => row.bucket === "active")!;
  assert.equal(active.score, 100);
  assert.deepEqual(active.progress, { completed: 2, total: 4 });
  assert.equal(active.participantId, "player-a1");
  assert.equal(active.playerName, "Player a1");
  assert.equal(active.rollNumber, "R-a1");
});

test("provisionalResultRows is pure and returns nothing for an empty monitor", () => {
  const payload = livePayload();
  assert.deepEqual(provisionalResultRows(payload), provisionalResultRows(payload));
  assert.deepEqual(
    provisionalResultRows({
      ...payload,
      participants: { waiting: [], active: [], finished: [], terminated: [] },
    }),
    [],
  );
});

// --- Runtime: provisional vs final vs published state ---

test("aggregate and label keep provisional attempts distinct from final Result totals", () => {
  const now = new Date("2026-11-30T10:05:00Z");
  const inputs = {
    eventSlug: "code-rush",
    sessionStatus: "live",
    submissions: [{ challengeId: "c1", scoreDelta: 100, completedAt: now }],
    quizAttempts: [{ score: 8, finalizedReason: "submitted" }],
    typingAttempts: [{ passageId: "t1", passageCompleted: true }],
    challengeIds: ["c1"],
    quizQuestionCount: 5,
    typingPassageCount: 2,
    results: [{ totalScore: 999 }],
  };
  const provisional = computeParticipantAggregate(inputs);
  assert.equal(provisional.final, false, "a Result row must not make a live session final");
  assert.equal(provisional.score, 108, "live score sums stored scoreDelta and finalized quiz scores, not Result.totalScore");
  assert.equal(resultStateLabel({ final: provisional.final }), "PROVISIONAL");

  const final = computeParticipantAggregate({ ...inputs, sessionStatus: "ended" });
  assert.equal(final.final, true);
  assert.equal(final.score, 999, "ended score comes from Result.totalScore");
  assert.equal(resultStateLabel({ final: true, status: "pending", publishedAt: null }), "FINAL");
  assert.equal(
    resultStateLabel({ final: true, status: "published", publishedAt: now }),
    "PUBLISHED",
  );
  assert.equal(
    resultStateLabel({ final: true, status: "published", publishedAt: null }),
    "FINAL",
    "published status alone is not a published result without publishedAt",
  );
});

test("typing contributes progress without inventing a numeric subscore", () => {
  const out = computeParticipantAggregate({
    eventSlug: "keyboard-ninjas",
    sessionStatus: "paused",
    submissions: [],
    quizAttempts: [],
    typingAttempts: [{ passageId: "t1", passageCompleted: true }],
    challengeIds: [],
    quizQuestionCount: 0,
    typingPassageCount: 2,
    results: [],
  });
  assert.equal(out.final, false);
  assert.equal(out.score, 0, "no numeric typing subscore is fabricated");
  assert.deepEqual(out.progress, { completed: 1, total: 2 });

  const payload = livePayload();
  payload.participants.active = [monitorRow("typer", "active", out.score, out.progress.completed, out.progress.total)];
  const [row] = provisionalResultRows(payload).filter((candidate) => candidate.id === "typer");
  assert.equal(row.score, 0);
  assert.deepEqual(row.progress, { completed: 1, total: 2 });
  assert.equal(row.final, false);
});

test("nonzero legacy typing score is suppressed for keyboard-ninjas while progress remains visible", () => {
  const out = computeParticipantAggregate({
    eventSlug: "keyboard-ninjas",
    sessionStatus: "live",
    submissions: [],
    quizAttempts: [],
    typingAttempts: [{ passageId: "t1", passageCompleted: true }],
    challengeIds: [],
    quizQuestionCount: 0,
    typingPassageCount: 2,
    results: [],
  });
  assert.equal(out.score, 0, "typing only moves progress now");

  const payload = livePayload();
  payload.session.eventSlug = "keyboard-ninjas";
  payload.participants.active = [monitorRow("typer", "active", 40, out.progress.completed, out.progress.total)];
  const [row] = provisionalResultRows(payload).filter((candidate) => candidate.id === "typer");
  assert.equal(row.score, 40, "helper preserves the monitor value; suppression happens at display time");
  assert.deepEqual(row.progress, { completed: 1, total: 2 });

  assert.equal(
    provisionalScoreDisplay(payload.session.eventSlug, row.score),
    "—",
    "keyboard-ninjas provisional score is suppressed even when a nonzero score reaches the display",
  );
  assert.equal(
    provisionalScoreDisplay("code-rush", row.score),
    40,
    "other events keep their provisional numeric score",
  );
  assert.deepEqual(row.progress, { completed: 1, total: 2 }, "progress survives score suppression");
});

test("control-room score suppression applies only to keyboard-ninjas", () => {
  assert.equal(hideTypingScore("keyboard-ninjas"), true);
  assert.equal(hideTypingScore("code-rush"), false);

  const suppressedTables = controlRoom.match(/suppressScore=\{suppressTypingScore\}/g);
  assert.equal(suppressedTables?.length, 1, "the participant table applies the score decision");
  assert.match(controlRoom, /\{suppressScore \? "—" : row\.score\}/, "score cell is suppressed, progress is not");
  assert.match(
    controlRoom,
    /\{row\.progress\.completed\}\/\{row\.progress\.total\}/,
    "progress cell is unchanged for keyboard-ninjas",
  );
  assert.match(controlRoom, /\{suppressTypingScore \? "—" : activeScores\.total\}/, "aggregate total is suppressed");
  assert.match(controlRoom, /\{suppressTypingScore \? "—" : activeScores\.highest\}/, "aggregate highest is suppressed");
});

// --- Source: results page behavior markers ---

test("results page shows a provisional live/paused section with score, progress, and status", () => {
  const provisionalSection = resultsPage.slice(
    resultsPage.indexOf("Provisional results"),
    resultsPage.indexOf("Final results"),
  );
  assert.ok(provisionalSection.length > 0, "provisional section precedes final results");
  assert.match(resultsPage, /status: \{ in: \["live", "paused"\] \}/, "only live/paused sessions are queried");
  assert.match(resultsPage, /getAdminSessionMonitor\(/, "provisional data comes from the existing monitor helper");
  assert.match(resultsPage, /provisionalResultRows\(/, "monitor buckets are flattened by the pure helper");
  assert.match(provisionalSection, /<th[^>]*>\s*Score\s*<\/th>/, "provisional score column");
  assert.match(provisionalSection, /<th[^>]*>\s*Progress\s*<\/th>/, "provisional progress column");
  assert.match(provisionalSection, /<th[^>]*>\s*Status\s*<\/th>/, "provisional status column");
  assert.match(
    provisionalSection,
    /\{row\.progress\.completed\}\/\{row\.progress\.total\}/,
    "progress renders completed/total",
  );
  assert.match(
    provisionalSection,
    /resultStateLabel\(\{ final: false \}\)/,
    "every provisional row is explicitly labeled provisional via the shared helper",
  );
  assert.ok(!provisionalSection.includes("Action"), "no publish/recompute/edit actions in provisional rows");
});

test("results page suppresses keyboard-ninjas score from the monitor eventSlug", () => {
  const provisionalSection = resultsPage.slice(
    resultsPage.indexOf("Provisional results"),
    resultsPage.indexOf("Final results"),
  );
  assert.match(
    resultsPage,
    /eventSlug: payload\.session\.eventSlug/,
    "provisional group carries the monitor event slug",
  );
  assert.match(
    provisionalSection,
    /provisionalScoreDisplay\(group\.eventSlug, row\.score\)/,
    "score cell applies the event-specific display decision",
  );
  assert.match(
    provisionalSection,
    /\{row\.progress\.completed\}\/\{row\.progress\.total\}/,
    "progress still renders for suppressed typing rows",
  );
});

test("results page labels final rows and keeps explicit publish, recompute, and manual edits", () => {
  assert.match(resultsPage, /<(?:span|th)[^>]*>\s*Progress\s*<\/(?:span|th)>/, "final rows have a progress column");
  assert.match(resultsPage, /<(?:span|th)[^>]*>\s*Status\s*<\/(?:span|th)>/, "final rows have a status column");
  assert.match(
    resultsPage,
    /resultStateLabel\(\{ final: true, status: result\.status, publishedAt: result\.publishedAt \}\)/,
    "final rows are labeled FINAL or PUBLISHED from stored Result data",
  );
  assert.match(
    resultsPage,
    /action=\{recomputeResultsAction\}[\s\S]{0,200}name="sessionId"/,
    "recompute is an explicit session-scoped action",
  );
  assert.match(
    resultsPage,
    /action=\{publishSessionResultsAction\}[\s\S]{0,200}name="sessionId"/,
    "publish remains an explicit session-scoped action",
  );
  assert.match(
    resultsPage,
    /action=\{updateResultAction\}[\s\S]{0,400}name="id" value=\{result\.id\}/,
    "manual edit targets a stored Result row",
  );
  assert.match(resultsPage, /name="totalScore"/, "manual score edits are preserved");
  assert.match(resultsPage, /name="status"/, "manual status edits are preserved");
  assert.match(resultsPage, /name="remarks"/, "manual remarks edits are preserved");
});

test("results page bounds live-session fan-out and discloses truncation", () => {
  assert.match(resultsPage, /const liveSessionLimit = 20/, "fan-out is capped at 20 monitor calls");
  assert.match(resultsPage, /take: liveSessionLimit \+ 1/, "one extra row detects truncation without unbounded loading");
  assert.match(resultsPage, /slice\(0, liveSessionLimit\)/, "only the capped set is polled");
  assert.match(resultsPage, /Showing first \{liveSessionLimit\}/, "truncated lists say what is shown");
});

test("control room labels its live score panel as provisional during live/paused sessions", () => {
  assert.match(
    controlRoom,
    /session\?\.status === "live" \|\| session\?\.status === "paused"/,
    "provisional labeling is tied to live/paused state",
  );
  assert.match(controlRoom, /\(provisional\)/, "live score panel carries the provisional label");
  assert.match(
    controlRoom,
    /liveScoreSummary\(participants\?\.active \?\? \[\]\)/,
    "panel still derives scores from the existing monitor data",
  );
});
