import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { joinFailure } from "../app/join/page";

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("dashboard offers a bounded active-session Join Arena entry for eligible players", () => {
  const page = source("app/dashboard/page.tsx");

  assert.ok(page.includes("Join Arena"), "dashboard must show a visible Join Arena entry");
  assert.match(page, /prisma\.session\.findMany\(/);
  assert.match(page, /status:\s*\{\s*in:\s*\["waiting",\s*"live",\s*"paused"\]/);
  assert.match(page, /take:\s*5/);
  assert.match(page, /orderBy:\s*\{\s*createdAt:\s*"desc"/);
  assert.match(page, /registrations:\s*\{\s*some:\s*\{[^}]*playerId:\s*profile\.id/);
  assert.match(page, /participants:\s*\{\s*some:\s*\{\s*playerId:\s*profile\.id/);
  assert.match(page, /participants:\s*\{\s*where:\s*\{\s*playerId:\s*profile\.id/);
  const client = source("components/dashboard-arena-list.tsx");
  assert.ok(
    client.includes('session.hasParticipant ? `/arena/${session.id}` : "/join"'),
    "direct arena entry requires an existing participant row; everyone else uses pass-code join",
  );
  assert.doesNotMatch(page, /passCode/, "dashboard must not expose session pass codes");
  const sessionQuery = page.slice(page.indexOf("prisma.session.findMany"), page.indexOf("const teams"));
  assert.match(sessionQuery, /select:\s*\{/, "active sessions use a narrow select, not include");
  assert.match(sessionQuery, /status:\s*true/);
  assert.doesNotMatch(sessionQuery, /include:/, "no root scalars such as passCode are over-fetched");
});

test("join page keeps pass-code flow and adds back and authentication paths", () => {
  const page = source("app/join/page.tsx");

  assert.match(page, /\/api\/sessions\/join/);
  assert.match(page, /JSON\.stringify\(\{\s*passCode\s*\}\)/);
  assert.match(page, /placeholder="Pass code"/);
  assert.ok(page.includes("value={passCode}"), "entered pass code must stay in the input");
  assert.match(page, /:\s*"Join"/, "Join CTA must remain");
  assert.ok(page.includes('href="/dashboard"'), "join page needs a back path to dashboard");
  assert.ok(page.includes('href="/login"'), "unauthenticated players need a login link");
  assert.match(
    page,
    /if \(!res\.ok\) \{\s*const failure = joinFailure\(res\.status, data\.error\);\s*setError\(failure\.message\);\s*setNeedsAuth\(failure\.needsAuth\);\s*return;\s*\}/,
    "join errors must flow through the status-aware helper",
  );
  assert.doesNotMatch(page, /res\.status === 401 \|\| res\.status === 403/, "401 and 403 must not share one message");
  assert.match(page, /\{needsAuth && \(/, "login guidance only renders when the helper requests it");
  assert.doesNotMatch(page, /setPassCode\(""\)/, "auth errors must not clear the pass code");
  assert.ok(page.includes("requestFullscreenThenNavigate(router, `/arena/${data.session.id}`)"));
  assert.doesNotMatch(page, /href=["'`{}]*\/arena/, "join page must not bypass the join API");
});

test("join failures distinguish missing auth from registration errors", () => {
  assert.deepEqual(joinFailure(401, "Unauthorized"), {
    message: "Sign in to join this session.",
    needsAuth: true,
  });
  assert.deepEqual(joinFailure(403, "Not registered for this event"), {
    message: "Not registered for this event",
    needsAuth: false,
  });
  assert.deepEqual(joinFailure(403, undefined), {
    message: "Not registered for this event",
    needsAuth: false,
  });
  assert.deepEqual(joinFailure(404, "Invalid pass code"), {
    message: "Invalid pass code",
    needsAuth: false,
  });
});
