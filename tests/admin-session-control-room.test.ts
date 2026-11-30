import assert from "node:assert/strict";
import test from "node:test";
import {
  formatRemaining,
  liveScoreSummary,
  pollingIntervalMs,
  statusLabel,
} from "../components/admin/session-control-room";
import { readFileSync } from "node:fs";

function source(rel: string) {
  return readFileSync(new URL(rel, import.meta.url), "utf8");
}

const sessionsPage = source("../app/admin/sessions/page.tsx");
const controlRoom = source("../components/admin/session-control-room.tsx");
const detailPage = source("../app/admin/sessions/[id]/page.tsx");

// --- Runtime / pure helper tests ---

test("polling interval is fixed at 5000 ms", () => {
  assert.equal(pollingIntervalMs, 5000);
});

test("formatRemaining renders seconds as M:SS", () => {
  assert.equal(formatRemaining(0), "0:00");
  assert.equal(formatRemaining(60), "1:00");
  assert.equal(formatRemaining(90), "1:30");
  assert.equal(formatRemaining(3661), "61:01");
});

test("statusLabel capitalizes a session status", () => {
  assert.equal(statusLabel("live"), "Live");
  assert.equal(statusLabel("paused"), "Paused");
  assert.equal(statusLabel("ended"), "Ended");
});

test("liveScoreSummary totals and ranks active scores", () => {
  assert.deepEqual(liveScoreSummary([{ score: 10 }, { score: 25 }, { score: 0 }]), {
    total: 35,
    highest: 25,
  });
  assert.deepEqual(liveScoreSummary([]), { total: 0, highest: 0 });
});

// --- Source-structure tests (no React renderer available in this environment) ---

test("sessions list links to the session detail page", () => {
  assert.ok(
    sessionsPage.includes(`/admin/sessions/`),
    "sessions page contains detail-page link URL",
  );
  assert.ok(
    sessionsPage.includes("Link") || sessionsPage.includes('href="'),
    "sessions page renders links",
  );
  assert.ok(sessionsPage.includes("Open control room"), "link is labeled for admins");
});

test("control room renders waiting and live participant sections separately", () => {
  assert.ok(
    /participants\??\.waiting/.test(controlRoom),
    "control room renders waiting bucket",
  );
  assert.ok(
    /participants\??\.active/.test(controlRoom),
    "control room renders active/live bucket",
  );
  // Waiting and live are separate tables/sections, not one mixed list.
  assert.ok(
    controlRoom.includes("Waiting") || controlRoom.includes("waiting"),
    "control room has a waiting section label",
  );
  assert.ok(
    controlRoom.includes("Live") || controlRoom.includes("active"),
    "control room has a live section label",
  );
});

test("participant tables render their titles as visible section labels", () => {
  assert.match(
    controlRoom,
    /<h3[^>]*>\{title\}<\/h3>/,
    "SessionTable renders its title prop",
  );
  assert.ok(controlRoom.includes('title="Waiting room"'), "waiting table is labeled");
  assert.ok(controlRoom.includes('title="Live participants"'), "live table is labeled");
});

test("session-dependent controls and composer are gated on loaded data", () => {
  assert.doesNotMatch(controlRoom, /session!\./, "no non-null session access before load");
  assert.match(
    controlRoom,
    /\{session && \([\s\S]*?startSessionAction/,
    "action controls render only with a session",
  );
  assert.match(
    controlRoom,
    /\{session && \([\s\S]*?announceSessionAction/,
    "announcement composer renders only with a session",
  );
});

test("control room polls at 5000 ms with AbortController, interval cleanup, and skip-pending", () => {
  assert.ok(controlRoom.includes("5000"), "control room uses a 5000 ms interval");
  assert.ok(controlRoom.includes("AbortController"), "control room uses AbortController");
  assert.ok(controlRoom.includes("clearInterval"), "control room clears interval on unmount");
  assert.ok(controlRoom.includes("clearTimeout"), "control room cancels the initial poll on unmount");
  assert.ok(controlRoom.includes(".abort()"), "control room aborts in-flight fetch on unmount");
  assert.ok(
    controlRoom.includes("pending") || controlRoom.includes("skip"),
    "control room skips a tick while a request is pending",
  );
});

test("control room exposes start pause resume extend stop controls", () => {
  assert.ok(
    controlRoom.includes("startSessionAction") || controlRoom.includes('"Start"') || controlRoom.includes(">Start<"),
    "control room has a Start control",
  );
  assert.ok(
    controlRoom.includes("pauseSessionAction") || controlRoom.includes('"Pause"') || controlRoom.includes(">Pause<"),
    "control room has a Pause control",
  );
  assert.ok(
    controlRoom.includes("resumeSessionAction") || controlRoom.includes('"Resume"') || controlRoom.includes(">Resume<"),
    "control room has a Resume control",
  );
  assert.ok(
    controlRoom.includes("extendSessionAction") || controlRoom.includes('"Extend"') || controlRoom.includes(">Extend<"),
    "control room has an Extend control",
  );
  assert.ok(
    controlRoom.includes("stopSessionAction") || controlRoom.includes('"Stop"') || controlRoom.includes(">Stop<"),
    "control room has a Stop control",
  );
});

test("stop confirms with a consequence summary", () => {
  assert.ok(
    controlRoom.includes("confirm") || controlRoom.includes("Confirm"),
    "stop has a confirmation step",
  );
  assert.ok(
    controlRoom.includes("consequence") ||
      controlRoom.includes("will end") ||
      controlRoom.includes("Ending this session") ||
      controlRoom.includes("results"),
    "stop shows a consequence summary",
  );
  assert.ok(
    controlRoom.includes("activeCount") && controlRoom.includes("waitingCount"),
    "summary counts live and waiting players",
  );
});

test("control room has an activity and score panel", () => {
  assert.ok(controlRoom.includes("activity"), "control room renders activity panel");
  assert.ok(controlRoom.includes("score"), "control room renders score panel");
});

test("activity panel renders the binding at/description shape", () => {
  assert.match(controlRoom, /new Date\(ev\.at\)\.toLocaleTimeString/, "activity timestamp comes from `at`");
  assert.match(controlRoom, /\{ev\.description\}/, "activity copy comes from `description`");
  assert.doesNotMatch(controlRoom, /ev\.playerName/, "old playerName field is gone");
  assert.doesNotMatch(controlRoom, /ev\.createdAt/, "old createdAt field is gone");
});

test("extend form requires a positive number on the client", () => {
  assert.match(
    controlRoom,
    /<Input[^>]*name="seconds"[^>]*type="number"[^>]*min="1"[^>]*required/,
    "extend input constraints prevent empty/negative submissions",
  );
});

test("control room renders an aggregate live-score panel from monitor data", () => {
  assert.ok(controlRoom.includes("Live scores"), "aggregate score panel is labeled");
  assert.match(
    controlRoom,
    /liveScoreSummary\(participants\?\.active \?\? \[\]\)/,
    "aggregate panel derives from existing active monitor rows",
  );
  assert.ok(
    controlRoom.includes("Active total") && controlRoom.includes("Highest active"),
    "panel shows total and highest active scores",
  );
});

test("stop dialog closes after confirmation and when the session is already ended", () => {
  assert.match(
    controlRoom,
    /stopSessionAction\(formData\)[\s\S]{0,120}setStopConfirm\(null\)/,
    "confirming dismisses the dialog once the action resolves",
  );
  assert.match(
    controlRoom,
    /\{stopConfirm && session\?\.status !== "ended"/,
    "dialog is absent once polling reports an ended session",
  );
});

test("control room has announcement composer and history", () => {
  assert.ok(
    controlRoom.includes("announceSessionAction") || controlRoom.includes("Announce"),
    "control room has an announcement composer",
  );
  assert.ok(
    controlRoom.includes("announcements") || controlRoom.includes("Announcements"),
    "control room renders announcement history",
  );
  assert.ok(controlRoom.includes("message"), "announcement composer accepts a message");
});

test("pass code is copyable but not visually noisy", () => {
  assert.ok(controlRoom.includes("passCode"), "control room displays the pass code");
  assert.ok(
    controlRoom.includes("clipboard") ||
      controlRoom.includes("navigator.clipboard") ||
      controlRoom.includes("Copy") ||
      controlRoom.includes("copy"),
    "pass code can be copied",
  );
});

test("no create-event behavior in control room or detail page", () => {
  assert.ok(
    !controlRoom.includes("createSessionAction") && !controlRoom.includes("Create Session"),
    "control room has no create-session control",
  );
  assert.ok(
    !detailPage.includes("createSessionAction") && !detailPage.includes("Create Session"),
    "detail page has no create-session control",
  );
  assert.ok(
    !controlRoom.includes("createEvent") && !detailPage.includes("createEvent"),
    "no create-event UI anywhere in the control room pages",
  );
});

test("detail page renders the control room for a session id", () => {
  assert.ok(detailPage.includes("SessionControlRoom"), "detail page mounts SessionControlRoom");
  assert.ok(detailPage.includes("sessionId"), "detail page passes session id to control room");
});

test("detail page gates admin access and awaits dynamic params", () => {
  assert.ok(detailPage.includes("requireAdmin"), "detail page checks admin access");
  assert.ok(detailPage.includes("params: Promise<{ id: string }>"), "params is a promise");
  assert.ok(detailPage.includes("await params"), "params is awaited before use");
});
