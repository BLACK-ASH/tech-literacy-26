import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const TEAM_LINK_SHELLS = [
  "components/event-details/lackathon-detail.tsx",
  "components/event-details/event-detail-fallback.tsx",
];

test("manage team links target the dashboard team section", () => {
  for (const path of TEAM_LINK_SHELLS) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /href="\/dashboard#teams"/, `${path} must not link to the missing /dashboard/teams route`);
  }
});

test("dashboard exposes the team section anchor", () => {
  assert.equal(existsSync("app/dashboard/page.tsx"), true);
  const dashboard = readFileSync("app/dashboard/page.tsx", "utf8");
  assert.match(dashboard, /id="teams"/);
});

test("dashboard offers team creation for open team events without a registration", () => {
  const dashboard = readFileSync("app/dashboard/page.tsx", "utf8");
  assert.match(dashboard, /prisma\.event\.findMany\(/, "dashboard must load team events");
  assert.match(dashboard, /published: true/, "dashboard must only show published team events");
  assert.match(dashboard, /participationType: \{ contains: "team" \}/i, "dashboard must filter for team events");
  assert.match(dashboard, /openTeamEvents\.map\(/, "dashboard must render team creation options");
});
