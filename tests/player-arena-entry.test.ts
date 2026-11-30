import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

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
  assert.ok(
    page.includes('participants.length > 0 ? `/arena/${session.id}` : "/join"'),
    "direct arena entry requires an existing participant row; everyone else uses pass-code join",
  );
  assert.doesNotMatch(page, /passCode/, "dashboard must not expose session pass codes");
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
  assert.ok(page.includes("res.status === 401 || res.status === 403"));
  assert.ok(page.includes("Sign in to join this session"));
  assert.match(page, /setNeedsAuth\(true\)/);
  assert.doesNotMatch(page, /setPassCode\(""\)/, "auth errors must not clear the pass code");
  assert.ok(page.includes("router.push(`/arena/${data.session.id}`)"));
  assert.doesNotMatch(page, /href=["'`{}]*\/arena/, "join page must not bypass the join API");
});
