import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  LOBBY_POLL_INTERVAL_MS,
  isLiveTransition,
  isTerminalParticipant,
  lobbyState,
  lobbyStatusLabel,
  mergeAnnouncements,
} from "../components/arena-lobby";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const lobby = source("components/arena-lobby.tsx");
const route = source("app/api/sessions/[id]/route.ts");
const page = source("app/arena/[sessionId]/page.tsx");

test("lobby poll cadence is fixed at 5000 ms", () => {
  assert.equal(LOBBY_POLL_INTERVAL_MS, 5000);
});

test("lobbyState distinguishes waiting, paused, ended and live", () => {
  assert.equal(lobbyState("created"), "waiting");
  assert.equal(lobbyState("waiting"), "waiting");
  assert.equal(lobbyState("paused"), "paused");
  assert.equal(lobbyState("ended"), "ended");
  assert.equal(lobbyState("live"), "live");
  assert.equal(lobbyStatusLabel("paused"), "Session paused");
  assert.notEqual(lobbyStatusLabel("paused"), lobbyStatusLabel("waiting"));
  assert.equal(lobbyStatusLabel("ended"), "Session ended");
});

test("terminal participant statuses override the session status with an ended state", () => {
  assert.equal(isTerminalParticipant("finished"), true);
  assert.equal(isTerminalParticipant("terminated"), true);
  assert.equal(isTerminalParticipant("joined"), false);
  assert.equal(isTerminalParticipant("active"), false);
  assert.equal(isTerminalParticipant(undefined), false);
  assert.equal(lobbyState("waiting", "terminated"), "ended");
  assert.equal(lobbyState("live", "finished"), "ended");
  assert.equal(lobbyStatusLabel("waiting", "finished"), "Session ended");
  assert.notEqual(lobbyStatusLabel("waiting", "joined"), lobbyStatusLabel("waiting", "terminated"));
});

test("mergeAnnouncements dedupes by id, sorts newest first and stays bounded", () => {
  const merged = mergeAnnouncements(
    [
      { id: "a", message: "old", createdAt: "2026-01-01T00:00:00.000Z" },
      { id: "b", message: "middle", createdAt: "2026-01-02T00:00:00.000Z" },
    ],
    [
      { id: "a", message: "old", createdAt: "2026-01-01T00:00:00.000Z" },
      { id: "c", message: "new", createdAt: "2026-01-03T00:00:00.000Z" },
    ],
  );
  assert.deepEqual(merged.map((a) => a.id), ["c", "b", "a"]);
  assert.equal(merged.length, new Set(merged.map((a) => a.id)).size);
  const many = Array.from({ length: 25 }, (_, i) => ({
    id: `id-${i}`,
    message: `m${i}`,
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
  }));
  assert.equal(mergeAnnouncements(many, []).length, 20);
});

test("isLiveTransition fires on entering live only", () => {
  assert.equal(isLiveTransition("waiting", "live"), true);
  assert.equal(isLiveTransition("paused", "live"), true);
  assert.equal(isLiveTransition("live", "live"), false);
  assert.equal(isLiveTransition("waiting", "paused"), false);
  assert.equal(isLiveTransition("live", "ended"), false);
});

test("lobby polls the bounded session endpoint with abort, cleanup and skip-pending", () => {
  assert.ok(lobby.includes('"/api/sessions/${sessionId}"') || lobby.includes("`/api/sessions/${sessionId}`"), "polls the player session endpoint");
  assert.ok(lobby.includes("{ signal: controller.signal }"), "fetch uses the AbortController signal");
  assert.ok(lobby.includes("setInterval(fetchData, LOBBY_POLL_INTERVAL_MS)"), "uses a 5000 ms poll interval");
  assert.ok(lobby.includes("pendingRef.current) return"), "skips a tick while a request is pending");
  assert.ok(lobby.includes("clearInterval(intervalRef.current)"), "clears interval on cleanup");
  assert.ok(lobby.includes("abortRef.current.abort()"), "aborts in-flight request on cleanup");
  assert.ok(lobby.includes("abortRef.current = controller"), "stores controller in a ref");
  assert.ok(lobby.includes("mergeAnnouncements("), "merges announcements without duplicating ids");
  assert.ok(!lobby.includes("setTimeout(() =>"), "no client-side authoritative countdown timer");
});

test("lobby renders recent announcements and explicit waiting, paused and ended states", () => {
  assert.ok(lobby.includes("announcements.map("), "renders announcement rows");
  assert.ok(lobby.includes("{announcement.message}"), "renders announcement messages");
  assert.ok(lobby.includes("lobbyStatusLabel("), "shows the current lobby state");
  assert.ok(lobby.includes("Session paused"), "paused state has its own message");
  assert.ok(lobby.includes("Session ended"), "ended state has its own message");
  assert.ok(lobby.includes("Waiting for"), "waiting state has its own message");
  assert.ok(lobby.includes("remainingSeconds"), "re-syncs countdown from server payload");
});

test("lobby refreshes exactly once on a live transition, including a fresh session", () => {
  assert.ok(lobby.includes("isLiveTransition(statusRef.current, status)"), "detects the live transition");
  assert.match(lobby, /const refreshedRef = useRef\(false\);/, "each lobby instance starts with an unused refresh guard");
  assert.ok(lobby.includes("router.refresh()"), "refreshes the server-rendered arena");
  assert.match(
    lobby,
    /isLiveTransition\(statusRef\.current, status\)[\s\S]{0,240}router\.refresh\(\)/,
    "refresh is gated on the live transition",
  );
  assert.match(
    page,
    /<ArenaLobby\s+key=\{sessionId\}[\s\S]{0,300}initialStatus=\{session\.status\}/,
    "a new session id remounts the lobby with fresh status and refresh refs",
  );
  assert.equal(isLiveTransition("waiting", "live"), true, "a fresh session still detects its own start");
});

test("a terminal participant observed while polling shows ended copy and stops polling", () => {
  assert.match(lobby, /isTerminalParticipant\(participant\?\.status\)/, "terminal detection uses the polled participant");
  assert.match(
    lobby,
    /lobbyStatusLabel\(status, participant\?\.status\)/,
    "the label uses the polled participant status, not only the stale session status",
  );
  assert.match(
    lobby,
    /if \(!terminal\) return;[\s\S]{0,240}clearInterval\(intervalRef\.current\)/,
    "terminal participants stop the polling interval",
  );
  assert.match(
    lobby,
    /state === "ended" && \([\s\S]{0,360}terminatedReason/,
    "ended copy includes the polled termination reason",
  );
});

test("player session GET returns a bounded payload with no pass code or hidden data", () => {
  assert.ok(route.includes('getCurrentPlayer()'), "requires an authenticated player");
  assert.ok(route.includes('{ status: 401 }'), "401 for unauthenticated players");
  assert.ok(route.includes('{ status: 404 }'), "404 for an unknown session");
  assert.ok(route.includes('{ status: 403 }'), "403 for non-participants");
  assert.ok(route.includes('error: "Not a participant"'), "keeps the participant auth rule");
  assert.ok(!isAdminAndParticipantCheckMissing(route), "checks admin or participant before responding");
  assert.doesNotMatch(route, /passCode/, "must never expose the pass code");
  assert.doesNotMatch(route, /\.\.\.session/, "must not spread the whole session row");
  assert.doesNotMatch(route, /testCases|hidden/, "must not expose hidden test cases");
  assert.ok(route.includes("take: 20"), "announcements are bounded to 20");
  assert.ok(route.includes('createdAt: "desc"'), "announcements are newest first");
  for (const field of ["id: true", "message: true", "createdAt: true"]) {
    assert.ok(route.includes(field), `announcement select includes ${field}`);
  }
  for (const field of [
    "eventName: session.event.name",
    "remainingSeconds: computeRemaining(session)",
    "startedAt: session.startedAt",
    "pausedAt: session.pausedAt",
    "endedAt: session.endedAt",
    "createdAt: session.createdAt",
  ]) {
    assert.ok(route.includes(field), `session response includes ${field}`);
  }
  assert.ok(route.includes("terminatedReason: true"), "participant response includes terminatedReason");
  assert.ok(route.includes("lastSeenAt: true"), "participant response includes lastSeenAt");
});

function isAdminAndParticipantCheckMissing(routeSource: string) {
  return !/!isAdmin\s*&&\s*!participant/.test(routeSource);
}

test("arena page renders the lobby for non-live participants and keeps the live path", () => {
  assert.ok(page.includes('session.status !== "live"'), "standby branch still targets non-live sessions");
  assert.ok(page.includes("<ArenaLobby"), "non-live participants get the polling lobby");
  assert.ok(page.includes("initialStatus={session.status}"), "lobby gets the initial server status");
  assert.ok(page.includes("initialRemainingSeconds={computeRemaining(session)}"), "lobby gets the server-synced countdown");
  assert.ok(page.includes("canParticipantAct(participant.status)"), "ended/terminated participants keep their screen");
  assert.ok(page.includes("You are not checked in to this session."), "access denied screen preserved");
  assert.ok(page.includes("<SessionGuard sessionId={sessionId}>"), "live path still guarded");
  assert.ok(page.includes("<ArenaClient"), "live path renders ArenaClient");
  assert.ok(page.includes("rounds={rounds}"), "live path passes round-selected challenges");
  assert.ok(!page.includes("DIGITAL ARENA / STANDBY"), "static standby card replaced by the lobby");
});
