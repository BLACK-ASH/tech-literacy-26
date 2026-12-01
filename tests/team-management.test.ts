import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const TEAM_DETAIL_SHELLS = [
  "components/event-details/lackathon-detail.tsx",
  "components/event-details/codequest-detail.tsx",
  "components/event-details/event-detail-fallback.tsx",
];

test("team event detail shells provide team management on the event page", () => {
  for (const path of TEAM_DETAIL_SHELLS) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /TeamEventPanel/, `${path} must render team management on the event page`);
    assert.doesNotMatch(source, /href="\/dashboard#teams"/, `${path} must not send team management back to the dashboard`);
  }
});

test("dashboard exposes the team section anchor", () => {
  assert.equal(existsSync("app/dashboard/page.tsx"), true);
  const dashboard = readFileSync("app/dashboard/page.tsx", "utf8");
  assert.match(dashboard, /id="teams"/);
});

test("dashboard links team management to the event page", () => {
  const dashboard = readFileSync("app/dashboard/page.tsx", "utf8");
  assert.match(dashboard, /Manage on event page/, "dashboard must point players to the event page for team management");
  assert.doesNotMatch(dashboard, /TeamCreateForm/, "dashboard must not create teams");
  assert.doesNotMatch(dashboard, /InviteForm/, "dashboard must not invite from the dashboard");
});
