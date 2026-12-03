import assert from "node:assert/strict";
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
