import assert from "node:assert/strict";
import test from "node:test";
import { teamParticipationError } from "../lib/teams";

const TEAM_EVENT = "Individual or team of 2-4";

test("pending invitation does not make a registered player eligible", () => {
  assert.equal(
    teamParticipationError(TEAM_EVENT, "p2", [{ playerId: "p1" }]),
    "Team has not reached the minimum size",
  );
});

test("accepted member is eligible once the team reaches the minimum size", () => {
  assert.equal(
    teamParticipationError(TEAM_EVENT, "p2", [{ playerId: "p1" }, { playerId: "p2" }]),
    null,
  );
});

test("accepted member is not eligible while the team is below the minimum size", () => {
  assert.equal(teamParticipationError(TEAM_EVENT, "p1", [{ playerId: "p1" }]), "Team has not reached the minimum size");
});

test("individual events do not require team eligibility", () => {
  assert.equal(teamParticipationError("Individual", "p1", []), null);
});
