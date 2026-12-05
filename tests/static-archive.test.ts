import assert from "node:assert/strict";
import test from "node:test";
import {
  ARCHIVED_ANNOUNCEMENTS,
  ARCHIVED_AUDIT_LOGS,
  ARCHIVED_EVENTS,
  ARCHIVED_PLAYERS,
  ARCHIVED_REGISTRATIONS,
  ARCHIVED_RESULTS,
  ARCHIVED_SESSIONS,
  ARCHIVED_TEAMS,
  EVENT_BY_ID,
  PLAYER_BY_ID,
  SESSION_BY_ID,
} from "../data";
import { getEventDetailData } from "../lib/event-page-data";

const EXPECTED_EVENTS = [
  ["code-rush", "Code Rush"],
  ["bug-hunt", "Bug Hunt"],
  ["tech-quiz-arena", "Tech Quiz Arena"],
  ["keyboard-ninjas", "Keyboard Ninjas"],
  ["ui-battle", "UI Battle"],
  ["lackathon", "Hackathon — Lackathon"],
  ["codequest", "CODEQUEST — Tech Treasure Relay"],
];

test("archive contains the seven real published events", () => {
  assert.deepEqual(
    ARCHIVED_EVENTS.map((event) => [event.slug, event.name]),
    EXPECTED_EVENTS,
  );
  assert.ok(ARCHIVED_EVENTS.every((event) => event.published));

  for (const [slug] of EXPECTED_EVENTS) {
    const data = getEventDetailData(slug);
    assert.ok(data, `${slug} detail data is missing`);
    assert.ok(data.registeredPlayers.length > 0, `${slug} has no public roster`);
  }
});

test("archive record counts match the production export", () => {
  assert.equal(ARCHIVED_EVENTS.length, 7);
  assert.equal(ARCHIVED_PLAYERS.length, 60);
  assert.equal(ARCHIVED_REGISTRATIONS.length, 170);
  assert.equal(ARCHIVED_TEAMS.length, 15);
  assert.equal(ARCHIVED_ANNOUNCEMENTS.length, 4);
  assert.equal(ARCHIVED_SESSIONS.length, 4);
  assert.equal(ARCHIVED_RESULTS.length, 85);
  assert.equal(ARCHIVED_AUDIT_LOGS.length, 236);
});

test("every exported identifier and relationship resolves", () => {
  assert.equal(new Set(ARCHIVED_PLAYERS.map((player) => player.id)).size, ARCHIVED_PLAYERS.length);
  assert.equal(new Set(ARCHIVED_RESULTS.map((result) => result.id)).size, ARCHIVED_RESULTS.length);

  for (const registration of ARCHIVED_REGISTRATIONS) {
    assert.ok(PLAYER_BY_ID[registration.playerId], `unknown player ${registration.playerId}`);
    assert.ok(EVENT_BY_ID[registration.eventId], `unknown event ${registration.eventId}`);
  }
  for (const team of ARCHIVED_TEAMS) {
    assert.ok(EVENT_BY_ID[team.eventId], `unknown event ${team.eventId}`);
    assert.ok(PLAYER_BY_ID[team.leaderPlayerId], `unknown leader ${team.leaderPlayerId}`);
    for (const id of [...team.memberPlayerIds, ...team.pendingInvitePlayerIds]) {
      assert.ok(PLAYER_BY_ID[id], `unknown team player ${id}`);
    }
  }
  for (const result of ARCHIVED_RESULTS) {
    assert.equal(result.status, "published");
    assert.ok(PLAYER_BY_ID[result.playerId], `unknown player ${result.playerId}`);
    assert.ok(EVENT_BY_ID[result.eventId], `unknown event ${result.eventId}`);
    assert.ok(SESSION_BY_ID[result.sessionId], `unknown session ${result.sessionId}`);
  }
});

test("public constants contain no private fields or credentials", () => {
  const archive = [
    ...ARCHIVED_EVENTS,
    ...ARCHIVED_PLAYERS,
    ...ARCHIVED_REGISTRATIONS,
    ...ARCHIVED_TEAMS,
    ...ARCHIVED_ANNOUNCEMENTS,
    ...ARCHIVED_SESSIONS,
    ...ARCHIVED_RESULTS,
    ...ARCHIVED_AUDIT_LOGS,
  ];
  const serialized = JSON.stringify(archive);

  assert.doesNotMatch(serialized, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);

  const forbiddenKeys = new Set([
    "email",
    "rollNumber",
    "fullName",
    "phone",
    "passCode",
    "password",
    "token",
    "secret",
    "auditLog",
    "payload",
    "actorId",
    "actorEmail",
  ]);
  const keys = new Set<string>();
  const collect = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(collect);
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) {
        keys.add(key);
        collect(child);
      }
    }
  };
  collect(archive);
  for (const key of keys) assert.ok(!forbiddenKeys.has(key), `private field exported: ${key}`);

  for (const announcement of ARCHIVED_ANNOUNCEMENTS) {
    assert.doesNotMatch(announcement.title, /[0-9A-F]{8}\s*$/, "session pass code leaked");
  }
});
