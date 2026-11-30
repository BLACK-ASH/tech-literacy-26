import assert from "node:assert/strict";
import test from "node:test";
import { isTeamEvent, teamRegistrationError } from "../lib/teams";

const TEAM_EVENT = "Individual or team of 2-4";

test("team events are identified from participation type", () => {
  assert.equal(isTeamEvent(TEAM_EVENT), true);
  assert.equal(isTeamEvent("Individual"), false);
});

test("team event registration requires a team relationship", () => {
  assert.equal(teamRegistrationError(TEAM_EVENT, false), "Team registration required");
});

test("team event registration accepts a player linked to a team", () => {
  assert.equal(teamRegistrationError(TEAM_EVENT, true), null);
});
