import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { teamSummary } from "../lib/teams";

const team = {
  id: "team-1",
  name: "Code Crushers",
  leaderId: "p1",
  members: [
    { playerId: "p1", player: { playerName: "Arena One" } },
    { playerId: "p2", player: { playerName: "Arena Two" } },
  ],
  invitations: [
    { inviteeId: "p3", status: "pending", invitee: { playerName: "Arena Admin" } },
  ],
};

test("team summary reports leader, members, pending invitations and eligibility", () => {
  assert.deepEqual(teamSummary(team, "p2"), {
    name: "Code Crushers",
    leader: "Arena One",
    members: ["Arena One", "Arena Two"],
    pending: ["Arena Admin"],
    eligible: true,
  });
  assert.equal(teamSummary(team, "p3").eligible, false);
});

test("team event detail pages render the shared team summary", () => {
  for (const path of [
    "components/event-details/lackathon-detail.tsx",
    "components/event-details/event-detail-fallback.tsx",
  ]) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /teamSummary/, `${path} must render the current player's team summary`);
    assert.match(source, /TeamSummary/, `${path} must use the shared team summary component`);
  }
});

test("team creation shows the team size rule and selected teammate names", () => {
  const source = readFileSync("components/team-create-form.tsx", "utf8");
  assert.match(source, /2.{0,3}4/, "team creation must explain the 2 to 4 member rule");
  assert.match(source, /members\.map/, "team creation must show selected teammate names");
});

test("dashboard shows team name on registrations and team summary on cards", () => {
  const source = readFileSync("app/dashboard/page.tsx", "utf8");
  assert.match(source, /Team: \{team\.name\}/, "team-event registrations must show the team name");
  assert.match(source, /teamSummary\(team, profile\.id\)/, "team cards must use the shared summary");
});
